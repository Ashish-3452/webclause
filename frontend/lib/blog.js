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

// Posts may be written as HTML or as plain text. Plain text becomes paragraphs.
// Script tags, inline event handlers and javascript: links are removed either way.
export function renderContent(content = '') {
  const html = /<\/?[a-z][\s\S]*>/i.test(content)
    ? content
    : content.split(/\n{2,}/).map((para) => `<p>${escapeHtml(para.trim()).replace(/\n/g, '<br />')}</p>`).join('');
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/?script[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["']?)\s*javascript:[^"'\s>]*\2/gi, '$1="#"');
}

export const safeImage = (u) => (typeof u === 'string' && /^(https?:\/\/|\/)/.test(u) ? u : '');
