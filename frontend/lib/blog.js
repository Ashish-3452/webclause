// Server-side helpers for the public blog. The Express API runs in the same Node process (server.js),
// so pages read it over the loopback address at request time.
const API = `http://127.0.0.1:${process.env.PORT || 3000}/api/blog`;

async function get(path) {
  try {
    const res = await fetch(API + path, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function getPosts() {
  const list = await get('');
  return Array.isArray(list) ? list.filter((p) => p?.slug && p?.title) : [];
}

export const getPost = (slug) => get(`/${encodeURIComponent(slug)}`);

const strip = (html = '') => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export const excerptOf = (p, n = 160) => {
  const t = (p.excerpt || strip(p.content)).trim();
  return t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}…` : t;
};

export const readingTime = (p) => Math.max(1, Math.round(strip(p.content).split(' ').length / 200));

export const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- Allowlist HTML sanitiser for post bodies ----------
// Only the tags and attributes below survive; everything else is dropped (dangerous containers with their
// content). Any "<" that does not start an allowed tag is escaped, so no raw markup can slip through.
const ALLOWED = new Set(['p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i', 'u', 's', 'del', 'mark', 'small', 'sup', 'sub', 'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'code', 'pre', 'hr', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'figure', 'figcaption', 'span', 'div']);
const VOID = new Set(['br', 'img', 'hr']);
const ATTRS = { a: ['href', 'title', 'target'], img: ['src', 'alt', 'title', 'width', 'height'], td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan', 'scope'], ol: ['start'] };
const GLOBAL_ATTRS = ['class', 'id'];
const DROP_WITH_CONTENT = /<(script|style|iframe|object|embed|template|noscript|svg|math|textarea|select|frameset|frame|applet|xmp|noembed|title|head)\b[\s\S]*?<\/\1\s*>/gi;

const decodeEntities = (v) =>
  v
    .replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16) || 32))
    .replace(/&#(\d+);?/g, (_, d) => String.fromCodePoint(Number(d) || 32))
    .replace(/&colon;/gi, ':')
    .replace(/&tab;|&newline;/gi, '')
    .replace(/&amp;/gi, '&');

// Links: http(s), mailto, tel, same-site paths and #anchors. Images: http(s) and same-site paths only.
const safeUrl = (raw, image) => {
  const v = decodeEntities(String(raw)).replace(/[\u0000-\u0020\u007f-\u009f]+/g, '');
  if (/^(https?:)?\/\//i.test(v) && !/^\/\//.test(v)) return v; // absolute http(s)
  if (/^\/(?!\/)/.test(v) || (!image && /^#/.test(v))) return v; // same site
  if (!image && /^(mailto|tel):/i.test(v)) return v;
  return null;
};
const attrEscape = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TAG = /^<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*\/?>/;
const ATTR = /([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

export function sanitizeHtml(html = '') {
  const src = String(html).replace(/<!--[\s\S]*?(-->|$)/g, '').replace(DROP_WITH_CONTENT, '');
  let out = '';
  let i = 0;
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    if (lt === -1) {
      out += src.slice(i);
      break;
    }
    out += src.slice(i, lt);
    const m = TAG.exec(src.slice(lt));
    if (!m) {
      out += '&lt;';
      i = lt + 1;
      continue;
    }
    i = lt + m[0].length;
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (!ALLOWED.has(tag)) continue; // unknown tag: drop the tag, keep the text around it
    if (closing) {
      if (!VOID.has(tag)) out += `</${tag}>`;
      continue;
    }
    const allowed = [...(ATTRS[tag] || []), ...GLOBAL_ATTRS];
    const attrs = [];
    let blank = false;
    for (const a of m[3].matchAll(ATTR)) {
      const name = a[1].toLowerCase();
      if (!allowed.includes(name)) continue;
      let value = a[2] ?? a[3] ?? a[4] ?? '';
      if (name === 'href' || name === 'src') {
        value = safeUrl(value, name === 'src');
        if (value === null) continue;
      }
      if (name === 'target') {
        if (value !== '_blank') continue;
        blank = true;
      }
      if (['width', 'height', 'colspan', 'rowspan', 'start'].includes(name) && !/^\d{1,4}$/.test(value)) continue;
      attrs.push(`${name}="${attrEscape(value)}"`);
    }
    if (tag === 'a' && blank) attrs.push('rel="noopener noreferrer"');
    if (tag === 'img' && !attrs.some((x) => x.startsWith('src='))) continue;
    if (tag === 'img') attrs.push('loading="lazy"');
    out += `<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}>`;
  }
  return out;
}

// Posts may be written as HTML or as plain text. Plain text becomes paragraphs. Either way the result is sanitised.
export function renderContent(content = '') {
  const html = /<\/?[a-z][\s\S]*>/i.test(content)
    ? content
    : content.split(/\n{2,}/).map((para) => `<p>${escapeHtml(para.trim()).replace(/\n/g, '<br />')}</p>`).join('');
  return sanitizeHtml(html);
}

export const safeImage = (u) => (typeof u === 'string' && /^(https?:\/\/|\/)/.test(u) ? u : '');
