'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../../utils/api';

const MAX_FILES = 5;
const MAX_MB = 4;
const TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf'];
export const ACCEPT = TYPES.join(',');

export const fileSize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const errorOf = (err) => err?.response?.data?.message || 'Upload failed';

// Files are uploaded as soon as they are picked or pasted; the message then sends their ids.
export function useUploads() {
  const [items, setItems] = useState([]);
  const seq = useRef(0);
  const patch = (key, p) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...p } : i)));

  const add = useCallback(
    (fileList) => {
      const files = Array.from(fileList || []);
      setItems((list) => {
        const room = MAX_FILES - list.length;
        const next = files.slice(0, Math.max(0, room)).map((file) => {
          const key = ++seq.current;
          const problem = !TYPES.includes(file.type) ? 'Only images and PDF files' : file.size > MAX_MB * 1048576 ? `Over ${MAX_MB} MB` : null;
          const item = { key, name: file.name || 'screenshot.png', size: file.size, status: problem ? 'error' : 'uploading', error: problem };
          if (!problem) {
            const fd = new FormData();
            fd.append('file', file, item.name);
            api
              .post('/tickets/files', fd)
              .then((r) => patch(key, { status: 'done', fileId: r.data.file.fileId, name: r.data.file.name }))
              .catch((err) => patch(key, { status: 'error', error: errorOf(err) }));
          }
          return item;
        });
        const skipped = files.length - next.length;
        if (skipped > 0) next.push({ key: ++seq.current, name: `${skipped} more file${skipped > 1 ? 's' : ''}`, size: 0, status: 'error', error: `Up to ${MAX_FILES} files per message` });
        return [...list, ...next];
      });
    },
    []
  );

  const onPaste = (e) => {
    const files = Array.from(e.clipboardData?.files || []).filter((f) => TYPES.includes(f.type));
    if (files.length) {
      e.preventDefault();
      add(files);
    }
  };

  const ready = items.filter((i) => i.status === 'done');
  return {
    items,
    add,
    onPaste,
    remove: (key) => setItems((list) => list.filter((i) => i.key !== key)),
    reset: () => setItems([]),
    ids: ready.map((i) => i.fileId),
    count: ready.length,
    busy: items.some((i) => i.status === 'uploading'),
  };
}

// "Attach files" button plus the list of picked files
export function AttachPicker({ uploads, className = '' }) {
  const ref = useRef(null);
  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-2">
        <input ref={ref} type="file" multiple accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { uploads.add(e.target.files); e.target.value = ''; }} />
        <button type="button" onClick={() => ref.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-gray-300 hover:bg-white/10 hover:text-white">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21.4 11.1 12.2 20.3a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Attach files
        </button>
        <span className="text-xs text-gray-500">Screenshots or PDF, up to {MAX_MB} MB. You can also paste a screenshot.</span>
      </div>
      {uploads.items.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {uploads.items.map((i) => (
            <li key={i.key} className={`flex max-w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${i.status === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-200' : 'border-white/10 bg-white/5 text-gray-300'}`}>
              <span className="max-w-[12rem] truncate" title={i.name}>{i.name}</span>
              <span className="shrink-0 text-gray-500">
                {i.status === 'uploading' ? 'Uploading…' : i.status === 'error' ? i.error : fileSize(i.size)}
              </span>
              <button type="button" onClick={() => uploads.remove(i.key)} className="shrink-0 rounded px-1 text-gray-400 hover:text-white" aria-label={`Remove ${i.name}`}>✕</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Files are behind login, so they are fetched with the token and shown from a local blob URL
const blobCache = new Map();
const loadBlob = (fileId) => {
  if (!blobCache.has(fileId)) {
    blobCache.set(
      fileId,
      api.get(`/tickets/files/${fileId}`, { responseType: 'blob' }).then((r) => URL.createObjectURL(r.data)).catch((e) => { blobCache.delete(fileId); throw e; })
    );
  }
  return blobCache.get(fileId);
};

function ImageThumb({ file }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    loadBlob(String(file.fileId)).then((u) => live && setUrl(u)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [file.fileId]);
  if (failed) return <span className="text-xs text-gray-500">{file.name} (unavailable)</span>;
  return (
    <a href={url || undefined} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border border-white/10 bg-black/20 hover:border-indigo-400/50" title={`${file.name} · ${fileSize(file.size)}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL, next/image cannot optimise it */}
      {url ? <img src={url} alt={file.name} className="h-28 w-auto max-w-[14rem] object-cover" /> : <span className="flex h-28 w-36 items-center justify-center text-xs text-gray-500">Loading…</span>}
    </a>
  );
}

function FileChip({ file }) {
  const [busy, setBusy] = useState(false);
  const open = async () => {
    setBusy(true);
    try {
      const url = await loadBlob(String(file.fileId));
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
    } catch {
      alert('Could not download this file');
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={open} className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-left text-xs hover:border-indigo-400/50">
      <span className="rounded bg-red-500/20 px-1.5 py-0.5 font-semibold text-red-200">PDF</span>
      <span className="max-w-[12rem] truncate text-gray-200">{file.name}</span>
      <span className="text-gray-500">{busy ? '…' : fileSize(file.size)}</span>
    </button>
  );
}

export function MessageFiles({ files = [] }) {
  if (!files.length) return null;
  return (
    <div className="mt-2.5 flex flex-wrap items-start gap-2">
      {files.map((f) => (f.mime?.startsWith('image/') ? <ImageThumb key={String(f.fileId)} file={f} /> : <FileChip key={String(f.fileId)} file={f} />))}
    </div>
  );
}
