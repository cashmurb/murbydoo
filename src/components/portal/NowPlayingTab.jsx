import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase.js';
import { embedUrl, serviceName } from '../../lib/embeds.js';

const ACCENT = '#D96614';
const S = {
  label: { fontSize: 12, color: '#B4B4B4', marginBottom: 6, display: 'block', textTransform: 'uppercase', letterSpacing: 1 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid #E0E0E0', borderRadius: 8, fontSize: 14, fontFamily: 'Kode Mono, monospace', outline: 'none', boxSizing: 'border-box' },
  btn: { padding: '8px 20px', background: ACCENT, color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontFamily: 'Kode Mono, monospace', cursor: 'pointer' },
  quiet: { padding: '8px 16px', background: 'transparent', color: '#555', border: '1px solid #D8D8D8', borderRadius: 8, fontSize: 13, fontFamily: 'Kode Mono, monospace', cursor: 'pointer' },
  pick: (on) => ({ padding: '8px 18px', borderRadius: 8, fontSize: 13, fontFamily: 'Kode Mono, monospace', cursor: 'pointer', border: `1px solid ${on ? ACCENT : '#D8D8D8'}`, background: on ? '#FFF4EC' : 'transparent', color: on ? ACCENT : '#555' }),
  card: { border: '1px solid #E0E0E0', borderRadius: 12, padding: 28, background: '#fafafa', display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 620 },
  note: { fontSize: 11, color: '#B4B4B4', marginTop: 4 },
};

const BLANK = { title: '', artist: '', kind: 'embed', source_url: '', cover_url: '' };

export default function NowPlayingTab() {
  const [form, setForm] = useState(BLANK);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    supabase.from('now_playing').select('*').eq('id', 1).single()
      .then(({ data }) => { if (data) setForm({ ...BLANK, ...data }); });
  }, []);

  const upload = async (file, folder, field) => {
    if (!file) return;
    setBusy(true);
    setStatus(null);
    const path = `${folder}/${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    const { error } = await supabase.storage.from('portfolio')
      .upload(path, file, { upsert: true, contentType: file.type });
    if (error) { setStatus({ ok: false, msg: error.message }); setBusy(false); return; }
    const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(path);
    set(field, publicUrl);
    setBusy(false);
    setStatus({ ok: true, msg: 'Uploaded. Remember to save.' });
  };

  const save = async () => {
    setStatus(null);
    const { error } = await supabase.from('now_playing').update({
      title: form.title, artist: form.artist, kind: form.kind,
      source_url: form.source_url, cover_url: form.cover_url,
    }).eq('id', 1);
    setStatus(error ? { ok: false, msg: error.message } : { ok: true, msg: 'Saved.' });
  };

  const playable = form.kind === 'embed' && form.source_url
    ? !!embedUrl(form.source_url) : true;

  return (
    <div>
      <h2 style={{ fontSize: 22, marginBottom: 8, fontWeight: 600 }}>Now playing</h2>
      <p style={{ fontSize: 13, color: '#B4B4B4', marginBottom: 24 }}>
        The record player on the phone home screen. Upload a file to play it on the
        site, or paste a link from Spotify, YouTube, SoundCloud or Apple Music.
      </p>

      <div style={S.card}>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={S.pick(form.kind === 'embed')} onClick={() => set('kind', 'embed')}>Link</button>
          <button style={S.pick(form.kind === 'upload')} onClick={() => set('kind', 'upload')}>Upload</button>
        </div>

        <div><label style={S.label}>Title</label>
          <input style={S.input} value={form.title || ''} onChange={e => set('title', e.target.value)} /></div>
        <div><label style={S.label}>Artist</label>
          <input style={S.input} value={form.artist || ''} onChange={e => set('artist', e.target.value)} /></div>

        {form.kind === 'embed' ? (
          <div>
            <label style={S.label}>Link</label>
            <input style={S.input} value={form.source_url || ''} onChange={e => set('source_url', e.target.value)}
              placeholder="https://open.spotify.com/track/..." />
            <p style={S.note}>
              {form.source_url
                ? (playable
                    ? `${serviceName(form.source_url)} plays on the page when tapped.`
                    : 'This one cannot play on the page, so tapping opens it in a new tab.')
                : 'Spotify, YouTube, SoundCloud and Apple Music play on the page.'}
            </p>
          </div>
        ) : (
          <div>
            <label style={S.label}>Audio file</label>
            <input type="file" accept="audio/*" style={S.input}
              onChange={e => upload(e.target.files[0], 'audio', 'source_url')} />
            {form.source_url && <audio src={form.source_url} controls style={{ width: '100%', marginTop: 10 }} />}
          </div>
        )}

        <div>
          <label style={S.label}>Cover</label>
          <input type="file" accept="image/*" style={S.input}
            onChange={e => upload(e.target.files[0], 'covers', 'cover_url')} />
          <p style={S.note}>Optional. Without one the panel shows the title and artist.</p>
          {form.cover_url && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10 }}>
              <img src={form.cover_url} alt="" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, border: '1px solid #E0E0E0' }} />
              <button style={S.quiet} onClick={() => set('cover_url', '')}>Remove</button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button style={S.btn} onClick={save} disabled={busy}>{busy ? 'Uploading...' : 'Save'}</button>
        </div>
        {status && <p style={{ fontSize: 13, color: status.ok ? '#2a9d2a' : '#cc3333', margin: 0 }}>{status.msg}</p>}
      </div>
    </div>
  );
}
