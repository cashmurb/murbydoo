import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import ScaleWrap from "../components/ScaleWrap.jsx";
import NavHeader from "../components/NavHeader.jsx";
import Markdown from "../components/Markdown.jsx";
import { useIsMobile } from "../hooks/useIsMobile.js";
import { useInOS } from "../os/OSContext.js";
import { supabase } from "../lib/supabase.js";

const MUTED = "#B4B4B4";

function BackArrow() {
  return (
    <svg width="14" height="10" viewBox="0 0 14 10">
      <path d="M5 0L0 5L5 10" stroke={MUTED} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <line x1="0" y1="5" x2="14" y2="5" stroke={MUTED} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const backStyle = {
  display: "inline-flex", alignItems: "center", gap: 8,
  fontSize: 13, color: MUTED, textDecoration: "none",
  background: "none", border: "none", padding: 0,
  fontFamily: "inherit", cursor: "pointer",
};

/* `subtopicId` comes as a prop inside the browser, and from the url when the
   page is reached as a route. `onBack` likewise: in the browser going back is
   the tab's own history, not a link to somewhere else. */
export default function NotesPage({ subtopicId: idProp, onBack }) {
  const params = useParams();
  const subtopicId = idProp || params.subtopicId;
  const isMobile = useIsMobile();
  const inOS = useInOS();
  const [subtopic, setSubtopic] = useState(null);
  const [node, setNode] = useState(null);
  const [notes, setNotes] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!subtopicId) return;
    supabase.from('subtopics').select('*, brain_nodes(*)').eq('id', subtopicId).single()
      .then(({ data }) => {
        if (data) {
          setSubtopic(data);
          setNode(data.brain_nodes);
        }
      });
    supabase.from('subtopic_notes').select('*').eq('subtopic_id', subtopicId).single()
      .then(({ data }) => {
        setNotes(data?.body ?? '');
        setLoading(false);
      });
  }, [subtopicId]);

  if (loading || !subtopic) return null;

  const hasNotes = notes && notes.trim() && notes.trim() !== 'Coming soon.';
  const backLabel = node ? (node.abbreviation || node.label) : "back";

  const column = (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 40 }}>
        {onBack ? (
          <button onClick={onBack} style={backStyle}><BackArrow />{backLabel}</button>
        ) : node ? (
          <Link to={`/topic/${node.id}`} style={backStyle}><BackArrow />{backLabel}</Link>
        ) : null}
      </div>

      <h1 style={{ fontSize: isMobile ? 26 : 36, fontWeight: 600, lineHeight: 1.2, marginBottom: 48 }}>
        {subtopic.title}
      </h1>

      {hasNotes ? (
        <Markdown text={notes} style={{ fontSize: 16, lineHeight: 1.85, color: "#333" }} />
      ) : (
        <div style={{ padding: "60px 0", textAlign: "center" }}>
          <div style={{ fontSize: 14, color: MUTED, marginBottom: 8 }}>No notes yet.</div>
          <div style={{ fontSize: 13, color: "#ccc" }}>Add notes in the portal → Topics tab.</div>
        </div>
      )}
    </>
  );

  /* In a window the page skips the 1440 canvas and uses the window's own
     width, so 16px type is really 16px. Scaled it lands near 12px, which is
     too small to read notes in. */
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
      <NavHeader active="brain" />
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
