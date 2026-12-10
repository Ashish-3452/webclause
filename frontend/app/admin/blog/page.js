'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '../../../utils/api';
import { btn, input, Field, Modal, Toast, Spinner } from '../../../components/agreements/ui';
import { PageHeader, Badge, EmptyNote, table } from '../../../components/admin/kit';
import { formatDate, apiError } from '../../../lib/agreements';

const EMPTY = { title: '', content: '', excerpt: '', coverImage: '', tags: '', status: 'draft' };
const words = (s) => (String(s).replace(/<[^>]+>/g, ' ').match(/\S+/g) || []).length;
const validImage = (u) => /^(https?:\/\/|\/)/.test(u);

function Counter({ value, max, ideal }) {
  const n = value.length;
  const tone = n > max ? 'text-red-300' : ideal && n >= ideal[0] && n <= ideal[1] ? 'text-emerald-300' : 'text-gray-500';
  return <span className={`tabular-nums ${tone}`}>{n}/{max}</span>;
}

function PostForm({ initial, editing, onSaved, onCancel, onDelete }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (status) => {
    setBusy(true);
    setError('');
    try {
      const body = { ...form, status, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) };
      const r = editing ? await api.put(`/blog/${editing}`, body) : await api.post('/blog', body);
      onSaved(r.data, status === 'published' ? 'Post published' : 'Draft saved');
    } catch (err) {
      setError(apiError(err, 'Could not save the post'));
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    save(form.status);
  };

  const count = words(form.content);

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Title *">
        <input required maxLength={150} value={form.title} onChange={set('title')} className={`${input} text-base font-medium`} placeholder="e.g. How much does a website cost in India in 2026?" />
      </Field>
      <Field
        label={<span className="flex justify-between"><span>Summary (shown in Google and on the blog list)</span><Counter value={form.excerpt} max={300} ideal={[120, 160]} /></span>}
        hint="120 to 160 characters works best in Google. Left empty, the first lines of the post are used."
      >
        <textarea rows={2} maxLength={300} value={form.excerpt} onChange={set('excerpt')} className={`${input} resize-y`} />
      </Field>
      <Field label={<span className="flex justify-between"><span>Article *</span><span className="text-gray-500">{count} words · {Math.max(1, Math.round(count / 200))} min read</span></span>} hint="Leave a blank line between paragraphs. Basic HTML such as <h2>, <a href>, <ul><li> and <strong> also works.">
        <textarea required rows={16} value={form.content} onChange={set('content')} className={`${input} resize-y font-[inherit] leading-relaxed`} />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_200px]">
        <div className="space-y-4">
          <Field label="Cover image URL" hint="A 1200×630 image looks best. Use a full https:// link or a /path on this site.">
            <input value={form.coverImage} onChange={set('coverImage')} className={input} placeholder="https://…" />
          </Field>
          <Field label="Tags" hint="Comma separated, e.g. website cost, small business">
            <input value={form.tags} onChange={set('tags')} className={input} />
          </Field>
        </div>
        <div className="flex aspect-[1200/630] items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] text-xs text-gray-500 sm:mt-6">
          {form.coverImage && validImage(form.coverImage) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.coverImage} alt="" className="h-full w-full object-cover" />
          ) : (
            'Cover preview'
          )}
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-300">{error}</p>}

      <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-4">
        <button type="button" disabled={busy} onClick={() => save('published')} className={btn.primary}>
          {busy ? 'Saving…' : initial.status === 'published' ? 'Update post' : 'Publish'}
        </button>
        <button type="button" disabled={busy} onClick={() => save('draft')} className={btn.secondary}>
          {initial.status === 'published' ? 'Unpublish (save as draft)' : 'Save draft'}
        </button>
        <button type="button" onClick={onCancel} className={btn.ghost}>Cancel</button>
        {editing && <button type="button" onClick={onDelete} className={`${btn.danger} ml-auto`}>Delete</button>}
      </div>
    </form>
  );
}

export default function AdminBlog() {
  const [posts, setPosts] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(() => api.get('/blog/admin').then((r) => setPosts(Array.isArray(r.data) ? r.data : [])).catch(() => setPosts([])), []);
  useEffect(() => {
    load();
  }, [load]);

  const open = (p) =>
    setModal(
      p
        ? { id: p._id, initial: { title: p.title, content: p.content, excerpt: p.excerpt || '', coverImage: p.coverImage || '', tags: (p.tags || []).join(', '), status: p.status } }
        : { id: null, initial: EMPTY }
    );

  const remove = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await api.delete(`/blog/${modal.id}`);
      setModal(null);
      setToast({ type: 'success', message: 'Post deleted' });
      load();
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
    }
  };

  if (!posts) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  const published = posts.filter((p) => p.status === 'published').length;

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader title="Blog" text={`${published} published · ${posts.length - published} draft${posts.length - published === 1 ? '' : 's'}. Useful articles bring visitors from Google.`}>
        <button onClick={() => open(null)} className={btn.primary}>+ New post</button>
      </PageHeader>

      {posts.length ? (
        <div className={table.wrap}>
          <table className={table.table}>
            <thead className={table.head}>
              <tr>
                <th className={table.th}>Post</th>
                <th className={table.th}>Status</th>
                <th className={table.th}>Updated</th>
                <th className={table.th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p._id} className={table.row}>
                  <td className={table.td}>
                    <button onClick={() => open(p)} className="text-left">
                      <span className="block font-medium text-white hover:underline">{p.title}</span>
                      <span className="block max-w-xl truncate text-xs text-gray-500">{p.excerpt || `${words(p.content)} words`}</span>
                    </button>
                  </td>
                  <td className={table.td}>{p.status === 'published' ? <Badge tone="green">Published</Badge> : <Badge>Draft</Badge>}</td>
                  <td className={`${table.td} whitespace-nowrap text-gray-400`}>{formatDate(p.updatedAt || p.createdAt)}</td>
                  <td className={`${table.td} whitespace-nowrap text-right`}>
                    {p.status === 'published' && (
                      <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className={btn.ghost}>View ↗</a>
                    )}
                    <button onClick={() => open(p)} className={btn.ghost}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10">
          <EmptyNote>No posts yet. Answer the questions your customers ask you most, one post each.</EmptyNote>
        </div>
      )}

      <Modal open={Boolean(modal)} onClose={() => setModal(null)} title={modal?.id ? 'Edit post' : 'New post'} wide>
        {modal && (
          <PostForm
            key={modal.id || 'new'}
            initial={modal.initial}
            editing={modal.id}
            onCancel={() => setModal(null)}
            onDelete={remove}
            onSaved={(post, message) => {
              setModal(null);
              setToast({ type: 'success', message });
              load();
            }}
          />
        )}
      </Modal>
    </>
  );
}
