import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase.js';
import Markdown from '../Markdown.jsx';

const ACCENT = '#D96614';
const S = {
  label: { fontSize: 12, color: '#B4B4B4', marginBottom: 6, display: 'block', textTransform: 'uppercase', letterSpacing: 1 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid #E0E0E0', borderRadius: 8, fontSize: 14, fontFamily: 'Kode Mono, monospace', outline: 'none', boxSizing: 'border-box' },
  area: { width: '100%', padding: '12px 14px', border: '1px solid #E0E0E0', borderRadius: 8, fontSize: 14, fontFamily: 'Kode Mono, monospace', outline: 'none', boxSizing: 'border-box', lineHeight: 1.7, resize: 'vertical', minHeight: 340 },
  btn: { padding: '8px 20px', background: ACCENT, color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontFamily: 'Kode Mono, monospace', cursor: 'pointer' },
  btnQuiet: { padding: '8px 16px', background: 'transparent', color: '#555', border: '1px solid #D8D8D8', borderRadius: 8, fontSize: 13, fontFamily: 'Kode Mono, monospace', cursor: 'pointer' },
  btnDanger: { padding: '8px 16px', background: 'transparent', color: '#cc3333', border: '1px solid #cc3333', borderRadius: 8, fontSize: 13, fontFamily: 'Kode Mono, monospace', cursor: 'pointer' },
  card: { border: '1px solid #E0E0E0', borderRadius: 12, padding: 32, marginBottom: 20, background: '#fafafa' },
  addCard: { border: '1px dashed #D96614', borderRadius: 12, padding: 20, marginBottom: 14, background: '#fff8f4' },
  status: (ok) => ({ marginTop: 8, fontSize: 13, color: ok ? '#2a9d2a' : '#cc3333' }),
  pill: (bg, fg) => ({ display: 'inline-block', background: bg, color: fg, borderRadius: 20, padding: '2px 10px', fontSize: 11, letterSpacing: 0.5, textTransform: 'uppercase' }),
  preview: { border: '1px solid #E8E8E8', borderRadius: 8, padding: '16px 18px', background: '#fff', minHeight: 340, maxHeight: 520, overflow: 'auto' },
};

/* a row is a post when it has a body, and a link when it has a url */
const isPost = (a) => !!(a.body && a.body.trim());

/* drafts first so unfinished work is in front of you, then newest published */
const ordered = (rows) => (rows || []).slice().sort((a, b) => {
  if ((a.status === 'draft') !== (b.status === 'draft')) return a.status === 'draft' ? -1 : 1;
  return new Date(b.published_at || 0) - new Date(a.published_at || 0);
});

const slugify = (s) => (s || '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 60);

function Pills({ article }) {
  const post = isPost(article);
  const draft = article.status === 'draft';
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
      <span style={S.pill(post ? '#EFE4F3' : '#E4ECF3', post ? '#6B4780' : '#38597A')}>
        {post ? 'post' : 'link'}
      </span>
      <span style={S.pill(draft ? '#FBEFD8' : '#E2F1E2', draft ? '#8A6210' : '#2a7d2a')}>
        {draft ? 'draft' : 'published'}
      </span>
      {article.published_at && !draft && (
        <span style={{ fontSize: 11, color: '#B4B4B4', alignSelf: 'center' }}>
          {new Date(article.published_at).toLocaleDateString()}
        </span>
      )}
    </div>
  );
}

/* the markdown body with a preview beside it */
function BodyEditor({ value, onChange }) {
  const [preview, setPreview] = useState(false);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <label style={{ ...S.label, marginBottom: 0 }}>Body</label>
        <button style={S.btnQuiet} onClick={() => setPreview(p => !p)}>
          {preview ? 'edit' : 'preview'}
        </button>
      </div>
      {preview ? (
        <div style={S.preview}><Markdown text={value} style={{ color: '#333' }} /></div>
      ) : (
        <textarea style={S.area} value={value} onChange={e => onChange(e.target.value)}
          placeholder={'Write in markdown.\n\n## A heading\n\nA paragraph with **bold**, *italic*, a [link](https://example.com) and `code`.\n\n- a bullet\n1. a numbered point\n> a quote'} />
      )}
      <p style={{ fontSize: 11, color: '#B4B4B4', marginTop: 6 }}>
        Markdown: # headings, **bold**, *italic*, [link](url), ![image](url), `code`, ```fenced blocks```, &gt; quote, - bullets, 1. numbers, --- rule
      </p>
    </div>
  );
}

function ArticleCard({ article, onChanged }) {
  const post = isPost(article);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: article.title,
    subtitle: article.subtitle || '',
    url: article.url || '',
    slug: article.slug || '',
    body: article.body || '',
  });
  const [status, setStatus] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async (patch = {}) => {
    setStatus(null);
    const next = { ...form, ...patch };
    if (post && !next.slug) next.slug = slugify(next.title);
    const { error } = await supabase.from('articles').update(next).eq('id', article.id);
    setStatus(error ? { ok: false, msg: error.message } : { ok: true, msg: 'Saved.' });
    if (!error) onChanged();
  };

  // publishing for the first time is also when the post gets its date
  const publish = () => save({
    status: 'published',
    published_at: article.published_at || new Date().toISOString(),
  });
  const unpublish = () => save({ status: 'draft' });

  const del = async () => {
    if (!confirm(`Delete "${article.title}"? This cannot be undone.`)) return;
    await supabase.from('articles').delete().eq('id', article.id);
    onChanged();
  };

  return (
    <div style={S.card}>
      <Pills article={article} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div><label style={S.label}>Title</label>
          <input style={S.input} value={form.title} onChange={e => set('title', e.target.value)} /></div>
        <div><label style={S.label}>Subtitle</label>
          <input style={S.input} value={form.subtitle} onChange={e => set('subtitle', e.target.value)} /></div>

        {post ? (
          <>
            <div><label style={S.label}>Slug</label>
              <input style={S.input} value={form.slug} onChange={e => set('slug', slugify(e.target.value))}
                placeholder={slugify(form.title)} /></div>
            {open
              ? <BodyEditor value={form.body} onChange={v => set('body', v)} />
              : <button style={S.btnQuiet} onClick={() => setOpen(true)}>
                  Edit body ({form.body.trim().split(/\s+/).filter(Boolean).length} words)
                </button>}
          </>
        ) : (
          <div><label style={S.label}>Substack URL</label>
            <input style={S.input} value={form.url} onChange={e => set('url', e.target.value)} /></div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button style={S.btn} onClick={() => save()}>Save</button>
          {article.status === 'draft'
            ? <button style={{ ...S.btn, background: '#2a7d2a' }} onClick={publish}>Publish</button>
            : <button style={S.btnQuiet} onClick={unpublish}>Unpublish</button>}
          <button style={S.btnDanger} onClick={del}>Delete</button>
        </div>
      </div>
      {status && <p style={S.status(status.ok)}>{status.msg}</p>}
    </div>
  );
}

function NewEntry({ kind, onDone, onCancel }) {
  const post = kind === 'post';
  const [form, setForm] = useState({ title: '', subtitle: '', url: '', slug: '', body: '' });
  const [status, setStatus] = useState(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const create = async (publishNow) => {
    if (!form.title.trim()) { setStatus({ ok: false, msg: 'Title is required.' }); return; }
    if (!post && !form.url.trim()) { setStatus({ ok: false, msg: 'A link needs a URL.' }); return; }
    setStatus(null);

    const { data: last } = await supabase.from('articles')
      .select('sort_order').order('sort_order', { ascending: false }).limit(1);
    const sort_order = last?.length ? last[0].sort_order + 1 : 0;

    const row = post
      ? {
          title: form.title, subtitle: form.subtitle, body: form.body,
          slug: form.slug || slugify(form.title), url: null, sort_order,
          status: publishNow ? 'published' : 'draft',
          published_at: publishNow ? new Date().toISOString() : null,
        }
      : {
          title: form.title, subtitle: form.subtitle, url: form.url,
          body: null, slug: null, sort_order,
          status: 'published', published_at: new Date().toISOString(),
        };

    const { error } = await supabase.from('articles').insert(row);
    if (error) { setStatus({ ok: false, msg: error.message }); return; }
    onDone();
  };

  return (
    <div style={{ ...S.addCard, marginBottom: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: ACCENT }}>
        {post ? 'New post' : 'New link'}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div><label style={S.label}>Title</label>
          <input style={S.input} value={form.title} onChange={e => set('title', e.target.value)}
            placeholder={post ? 'What the post is called' : 'Article title'} /></div>
        <div><label style={S.label}>Subtitle</label>
          <input style={S.input} value={form.subtitle} onChange={e => set('subtitle', e.target.value)}
            placeholder="One line, shown on the card" /></div>

        {post ? (
          <>
            <div><label style={S.label}>Slug</label>
              <input style={S.input} value={form.slug} onChange={e => set('slug', slugify(e.target.value))}
                placeholder={slugify(form.title) || 'made-from-the-title'} /></div>
            <BodyEditor value={form.body} onChange={v => set('body', v)} />
          </>
        ) : (
          <div><label style={S.label}>Substack URL</label>
            <input style={S.input} value={form.url} onChange={e => set('url', e.target.value)}
              placeholder="https://open.substack.com/..." /></div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {post && <button style={S.btnQuiet} onClick={() => create(false)}>Save as draft</button>}
          <button style={S.btn} onClick={() => create(true)}>{post ? 'Publish' : 'Add'}</button>
          <button style={S.btnQuiet} onClick={onCancel}>Cancel</button>
        </div>
      </div>
      {status && <p style={S.status(status.ok)}>{status.msg}</p>}
    </div>
  );
}

export default function ArticlesTab() {
  const [articles, setArticles] = useState([]);
  const [adding, setAdding] = useState(null);   // "post", "link", or nothing

  const load = async () => {
    const { data } = await supabase.from('articles').select('*');
    setArticles(ordered(data));
  };

  useEffect(() => {
    supabase.from('articles').select('*').then(({ data }) => setArticles(ordered(data)));
  }, []);

  const done = () => { setAdding(null); load(); };

  return (
    <div>
      <h2 style={{ fontSize: 22, marginBottom: 8, fontWeight: 600 }}>Dump / Writing</h2>
      <p style={{ fontSize: 13, color: '#B4B4B4', marginBottom: 24 }}>
        Posts are written here and read on the site. Links point at Substack. Both appear in
        one feed on the dump page, newest first. Drafts stay invisible until you publish them.
      </p>

      {adding
        ? <NewEntry kind={adding} onDone={done} onCancel={() => setAdding(null)} />
        : (
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <button style={S.btn} onClick={() => setAdding('post')}>+ Write a post</button>
            <button style={S.btnQuiet} onClick={() => setAdding('link')}>+ Link an article</button>
          </div>
        )}

      {articles.map(a => <ArticleCard key={a.id} article={a} onChanged={load} />)}
    </div>
  );
}
