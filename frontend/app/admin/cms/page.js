'use client';

import { useEffect, useRef, useState } from 'react';
import api from '../../../utils/api';
import { btn, input, Field, Toast, Spinner } from '../../../components/agreements/ui';
import { PageHeader } from '../../../components/admin/kit';
import { apiError } from '../../../lib/agreements';

// Only what the public site actually shows. Field names match components/home/CmsProof.js and components/site/ProjectGrid.js.
const SECTIONS = {
  stats: {
    label: 'Stats',
    key: 'stats',
    max: 4,
    where: 'Home page, below the services. Hidden while empty.',
    tip: 'Use real numbers only, e.g. "25+" websites delivered. Visitors and Google both punish made-up claims.',
    fields: [
      ['value', 'Number', 'e.g. 25+', 20],
      ['label', 'Label', 'e.g. Websites delivered', 60],
    ],
    blank: { value: '', label: '' },
    title: (x) => x.value || x.label,
  },
  testimonials: {
    label: 'Testimonials',
    key: 'testimonials',
    max: 3,
    where: 'Home page, "What our clients say". Hidden while empty.',
    tip: 'Only real words from real clients, with their permission. A short, specific quote works best.',
    fields: [
      ['quote', 'Quote', 'What the client said', 400, true],
      ['author', 'Name', 'e.g. Dr. R. Sharma', 80],
      ['company', 'Business', 'e.g. Sharma Clinic, Daltonganj', 80],
    ],
    blank: { quote: '', author: '', company: '' },
    title: (x) => x.author || (x.quote || '').slice(0, 40),
  },
  portfolio: {
    label: 'Portfolio',
    key: 'projects',
    max: 30,
    where: 'Portfolio page grid.',
    tip: 'Add live websites you built. Upload a screenshot at least 1200px wide (PNG, JPG or WebP, up to 5 MB), or paste an image link.',
    fields: [
      ['title', 'Project name', 'e.g. Sharma Clinic', 80],
      ['category', 'Category', 'e.g. Healthcare (used as a filter)', 40],
      ['description', 'One line about it', 'What it does for the client', 200, true],
      ['link', 'Live link', 'https://…', 300],
      ['image', 'Screenshot', 'Upload, or paste https://… link', 300],
    ],
    blank: { title: '', category: '', description: '', link: '', image: '' },
    title: (x) => x.title,
  },
};

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_IMAGE_MB = 5;

// Uploads a screenshot to the server and hands back its public URL
function ImageUpload({ onUploaded, onError }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const pick = async (file) => {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return onError('Only PNG, JPG, GIF or WebP images can be uploaded');
    if (file.size > MAX_IMAGE_MB * 1048576) return onError(`Images can be up to ${MAX_IMAGE_MB} MB. Try a JPG.`);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file, file.name || 'screenshot.png');
      const { data } = await api.post('/cms/images', fd);
      onUploaded(data.url);
    } catch (err) {
      onError(apiError(err, 'Upload failed. Please try again.'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <input ref={ref} type="file" accept={IMAGE_TYPES.join(',')} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      <button type="button" disabled={busy} onClick={() => ref.current?.click()} className={`${btn.secondary} shrink-0 whitespace-nowrap disabled:opacity-50`}>
        {busy ? 'Uploading…' : 'Upload'}
      </button>
    </>
  );
}

function ListEditor({ id, section, initialItems, initialData, onSaved }) {
  const [items, setItems] = useState(initialItems);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState(null);

  const update = (list) => {
    setItems(list);
    setDirty(true);
  };
  const setField = (i, k, v) => update(items.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const move = (i, d) => {
    const list = [...items];
    [list[i], list[i + d]] = [list[i + d], list[i]];
    update(list);
  };

  const save = async () => {
    setSaving(true);
    try {
      const clean = items.map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, String(v ?? '').trim()]))).filter((x) => Object.values(x).some(Boolean));
      // Keep any other keys stored in this section
      const data = { ...(initialData || {}), [section.key]: clean };
      await api.put(`/cms/${id}`, { data });
      onSaved(data);
      setItems(clean);
      setDirty(false);
      setToast({ type: 'success', message: `${section.label} saved. The website shows the change right away.` });
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Could not save') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="mb-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm">
        <p className="text-gray-300"><span className="text-gray-500">Shown on:</span> {section.where}</p>
        <p className="mt-1 text-gray-400">{section.tip}</p>
      </div>

      <ol className="space-y-3">
        {items.map((x, i) => (
          <li key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-white">
                <span className="mr-2 text-gray-500">{i + 1}.</span>
                {section.title(x) || 'New item'}
              </span>
              <span className="flex">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className={`${btn.ghost} disabled:opacity-30`} aria-label="Move up">↑</button>
                <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} className={`${btn.ghost} disabled:opacity-30`} aria-label="Move down">↓</button>
                <button type="button" onClick={() => update(items.filter((_, j) => j !== i))} className={`${btn.ghost} hover:text-red-300`}>Remove</button>
              </span>
            </div>
            <div className={`grid grid-cols-1 gap-3 ${section.fields.length > 2 ? 'md:grid-cols-2' : 'sm:grid-cols-2'}`}>
              {section.fields.map(([k, label, placeholder, max, long]) => (
                <Field key={k} label={label} className={long ? 'md:col-span-2' : ''}>
                  {long ? (
                    <textarea rows={2} maxLength={max} value={x[k] || ''} onChange={(e) => setField(i, k, e.target.value)} placeholder={placeholder} className={`${input} resize-y`} />
                  ) : k === 'image' ? (
                    <div className="flex gap-2">
                      <input maxLength={max} value={x[k] || ''} onChange={(e) => setField(i, k, e.target.value)} placeholder={placeholder} className={`${input} min-w-0 flex-1`} />
                      <ImageUpload onUploaded={(url) => setField(i, k, url)} onError={(message) => setToast({ type: 'error', message })} />
                    </div>
                  ) : (
                    <input maxLength={max} value={x[k] || ''} onChange={(e) => setField(i, k, e.target.value)} placeholder={placeholder} className={input} />
                  )}
                </Field>
              ))}
            </div>
            {section.key === 'projects' && x.image && /^(https?:\/\/|\/)/.test(x.image) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={x.image} alt="" className="mt-3 h-28 w-auto max-w-full rounded-lg border border-white/10 object-contain" />
            )}
          </li>
        ))}
      </ol>

      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-3 border-t border-white/[0.07] bg-[#07080d]/90 py-4 backdrop-blur">
        {items.length < section.max ? (
          <button type="button" onClick={() => update([...items, { ...section.blank }])} className={btn.secondary}>+ Add {section.label.toLowerCase().replace(/s$/, '')}</button>
        ) : (
          <span className="text-xs text-gray-500">The site shows up to {section.max}.</span>
        )}
        <button type="button" onClick={save} disabled={saving || !dirty} className={`${btn.primary} ml-auto`}>
          {saving ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}
        </button>
      </div>
    </div>
  );
}

export default function AdminCMS() {
  const [tab, setTab] = useState('stats');
  const [store, setStore] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all(Object.keys(SECTIONS).map((id) => api.get(`/cms/${id}`).then((r) => r.data?.data || {}).catch(() => ({})))).then(
      (list) => alive && setStore(Object.fromEntries(Object.keys(SECTIONS).map((id, i) => [id, list[i]])))
    );
    return () => {
      alive = false;
    };
  }, []);

  if (!store) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  const section = SECTIONS[tab];
  const data = store[tab] || {};
  const list = Array.isArray(data[section.key]) ? data[section.key] : [];

  return (
    <div className="max-w-4xl">
      <PageHeader title="Website content" text="Edit the parts of the public website that change often. No code or JSON needed." />
      <div className="mb-6 flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 w-fit">
        {Object.entries(SECTIONS).map(([id, s]) => {
          const n = (store[id]?.[s.key] || []).length;
          return (
            <button key={id} onClick={() => setTab(id)} className={`rounded-lg px-4 py-1.5 text-sm transition-colors ${tab === id ? 'bg-white/10 font-medium text-white' : 'text-gray-400 hover:text-white'}`}>
              {s.label} <span className="text-xs text-gray-500">{n}</span>
            </button>
          );
        })}
      </div>
      <ListEditor key={tab} id={tab} section={section} initialItems={list} initialData={data} onSaved={(d) => setStore((s) => ({ ...s, [tab]: d }))} />
    </div>
  );
}
