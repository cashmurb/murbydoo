import { useState, useEffect } from "react";
import ScaleWrap from "../components/ScaleWrap.jsx";
import NavHeader from "../components/NavHeader.jsx";
import Markdown from "../components/Markdown.jsx";
import { useIsMobile } from "../hooks/useIsMobile.js";
import { useInOS } from "../os/OSContext.js";
import { supabase } from "../lib/supabase.js";

const ACCENT = "#D96614";
const MUTED = "#B4B4B4";

/* a row is a post when it has a body, and a link when it has a url */
const isPost = (a) => !!(a && a.body && a.body.trim());

const showDate = (iso) => iso
  ? new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
  : "";

function SubstackMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path d="M22 5.892H2V8.3h20V5.892zM2 10.708V24l10-4.917L22 24V10.708H2zM22 0H2v2.408h20V0z" fill={ACCENT} />
    </svg>
  );
}

/* the same arrow the brain pages use, so going back feels the same everywhere */
function BackLink({ onBack }) {
  return (
    <button onClick={onBack} style={{
      display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 40,
      background: "none", border: "none", padding: 0,
      fontSize: 13, color: MUTED, fontFamily: "inherit", cursor: "pointer",
    }}>
      <svg width="14" height="10" viewBox="0 0 14 10">
        <path d="M5 0L0 5L5 10" stroke={MUTED} strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <line x1="0" y1="5" x2="14" y2="5" stroke={MUTED} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      back to dump
    </button>
  );
}

/* ---------------- reading a post ---------------- */

function PostView({ post, onBack, isMobile, inOS }) {
  const column = (
    <>
      <BackLink onBack={onBack} />
      <h1 style={{ fontSize: isMobile ? 26 : 36, fontWeight: 600, lineHeight: 1.2, margin: "0 0 12px" }}>
        {post.title}
      </h1>
      {post.subtitle && (
        <p style={{ fontSize: 15, color: "#555", lineHeight: 1.7, margin: "0 0 8px", maxWidth: 640 }}>
          {post.subtitle}
        </p>
      )}
      <div style={{ fontSize: 13, color: MUTED, marginBottom: 48 }}>{showDate(post.published_at)}</div>
      <Markdown text={post.body} style={{ fontSize: 16, lineHeight: 1.85, color: "#333" }} />
    </>
  );

  /* In a window the page skips the 1440 canvas and lays out at the window's
     own width. Scaled, 16px type lands near 12px on screen, which is too
     small to read an essay in. The window body clips, so the scroll lives
     here. */
  if (inOS) {
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "auto", background: "#fff" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", padding: isMobile ? "32px 20px 64px" : "56px 32px 96px" }}>
          {column}
        </div>
      </div>
    );
  }

  return (
    <ScaleWrap variant="fluid">
      <NavHeader active="dump" />
      <div style={{
        maxWidth: isMobile ? "100%" : 720,
        margin: "0 auto",
        padding: isMobile ? "120px 24px 80px" : "140px 24px 120px",
      }}>
        {column}
      </div>
    </ScaleWrap>
  );
}

/* ---------------- the index ---------------- */

function MobileDump({ articles, onRead }) {
  return (
    <div style={{ minHeight: "100vh" }}>
      <NavHeader active="dump" />
      <div style={{ padding: "32px 24px 72px", display: "flex", flexDirection: "column", gap: 20 }}>
        <h1 style={{ fontSize: 32, fontWeight: 400, margin: 0 }}>dump</h1>
        <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>Essays, observations, and loose thoughts.</p>

        {articles.map((a) => {
          const card = {
            border: "1px solid #000", borderRadius: 12, padding: "22px 20px",
            display: "flex", flexDirection: "column", gap: 10,
            textDecoration: "none", color: "#000", textAlign: "left",
            background: "none", fontFamily: "inherit", cursor: "pointer", width: "100%",
          };
          const inner = (
            <>
              <div style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.3 }}>{a.title}</div>
              {a.subtitle && <div style={{ fontSize: 13, color: MUTED }}>{a.subtitle}</div>}
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: MUTED }}>
                {isPost(a) ? <span style={{ color: ACCENT }}>read →</span> : <SubstackMark />}
                <span>{showDate(a.published_at)}</span>
              </div>
            </>
          );
          return isPost(a)
            ? <button key={a.id} style={card} onClick={() => onRead(a)}>{inner}</button>
            : <a key={a.id} href={a.url} target="_blank" rel="noopener" style={card}>{inner}</a>;
        })}
      </div>
    </div>
  );
}

export default function Dump() {
  const isMobile = useIsMobile();
  const inOS = useInOS();
  const [index, setIndex] = useState(0);
  const [reading, setReading] = useState(null);
  const [articles, setArticles] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.from('articles').select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        if (data?.length) setArticles(data);
        setReady(true);
      });
  }, []);

  if (!ready) return null;

  if (reading) {
    return <PostView post={reading} onBack={() => setReading(null)} isMobile={isMobile} inOS={inOS} />;
  }

  if (isMobile) return <ScaleWrap><MobileDump articles={articles} onRead={setReading} /></ScaleWrap>;

  if (!articles.length) return <ScaleWrap variant="fixed"><NavHeader active="dump" /></ScaleWrap>;

  const currentArticle = articles[index];
  const nextArticle = () => setIndex(i => (i + 1) % articles.length);
  const prevArticle = () => setIndex(i => (i + articles.length - 1) % articles.length);

  return (
    <ScaleWrap variant="fixed">
      <NavHeader active="dump" />
      <svg width="1440" height="1024" viewBox="0 0 1440 1024" style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}>
        <path d="M89.2952 102H146.715L171.555 139.08V212.34L156.435 228H89.2952V102Z M106.215 117.48V212.7H149.415L154.455 207.48V141.6L138.255 117.48H106.215Z" className="glyph-hover" />
        <path d="M152.655 332H169.755V458H152.655V450.08L139.875 458H102.615L87.3152 435.5V332H104.235V432.98L110.715 442.52H147.615L152.655 437.48V332Z" className="glyph-hover" />
        <path d="M87.4952 562H104.415V565.96L123.315 594.04L152.655 562H169.755V688H152.655V584.32L136.095 602.5V617.08H120.435V616L104.415 592.24V688H87.4952V562Z" className="glyph-hover" />
        <path d="M87.4952 792H154.635L169.575 814.5V844.56L154.455 859.86H104.415V918H87.4952V792Z M104.415 807.48V852.3L117.555 844.56H147.795L152.655 839.7V817.2L146.355 807.48H104.415Z" className="glyph-hover" />
      </svg>

      <div style={{ position: "absolute", left: 272, top: 247, fontSize: 15, color: MUTED }}>
        A collection of essays, observations, and loose thoughts.
      </div>
      <div style={{ position: "absolute", left: 270, top: 283, width: 899, height: 459, border: "1px solid #000000", borderRadius: 15 }}>
        <div onClick={prevArticle} style={{ position: "absolute", left: 56, top: 222, cursor: "pointer", fontSize: 24, userSelect: "none" }}>&#10094;</div>
        <div onClick={nextArticle} style={{ position: "absolute", right: 64, top: 222, cursor: "pointer", fontSize: 24, userSelect: "none" }}>&#10095;</div>

        {isPost(currentArticle) ? (
          <button onClick={() => setReading(currentArticle)}
            style={{ position: "absolute", inset: 0, left: 120, right: 120, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, textAlign: "center", background: "none", border: "none", color: "#000000", fontFamily: "inherit", cursor: "pointer" }}>
            <div style={{ fontSize: 32, fontWeight: 600 }}>{currentArticle.title}</div>
            {currentArticle.subtitle && <div style={{ fontSize: 12, color: MUTED, maxWidth: 600 }}>{currentArticle.subtitle}</div>}
            <div style={{ fontSize: 13, color: ACCENT, marginTop: 2 }}>read →</div>
            <div style={{ fontSize: 11, color: MUTED }}>{showDate(currentArticle.published_at)}</div>
          </button>
        ) : (
          <a href={currentArticle.url} target="_blank" rel="noopener"
            style={{ position: "absolute", inset: 0, left: 120, right: 120, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, textAlign: "center", textDecoration: "none", color: "#000000" }}>
            <div style={{ fontSize: 32, fontWeight: 600 }}>{currentArticle.title}</div>
            {currentArticle.subtitle && <div style={{ fontSize: 12, color: MUTED, maxWidth: 600 }}>{currentArticle.subtitle}</div>}
            <SubstackMark />
            <div style={{ fontSize: 11, color: MUTED }}>{showDate(currentArticle.published_at)}</div>
          </a>
        )}
      </div>
      <div style={{ position: "absolute", top: 770, left: 0, width: "100%", display: "flex", justifyContent: "center", gap: 29 }}>
        {articles.map((_, i) => (
          <div key={i} onClick={() => setIndex(i)} style={{ width: 72, height: 4, background: i === index ? ACCENT : "#BFBFBF", cursor: "pointer" }} />
        ))}
      </div>
    </ScaleWrap>
  );
}
