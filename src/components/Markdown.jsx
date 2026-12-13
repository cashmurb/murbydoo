const MUTED = "#B4B4B4";
const ACCENT = "#D96614";

/* Only these can be a link target. Anything else, such as a javascript: url,
   is dropped and the link renders as plain text. */
function safeHref(href) {
  const h = (href || "").trim();
  if (/^https?:\/\//i.test(h)) return h;
  if (/^mailto:/i.test(h)) return h;
  if (h.startsWith("/") || h.startsWith("#")) return h;
  return null;
}

/* inline: images, links, code, bold, italic */
const INLINE = /!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*(.+?)\*\*|\*(.+?)\*/g;

function parseLine(line) {
  const parts = [];
  let last = 0;
  let match;
  INLINE.lastIndex = 0;

  while ((match = INLINE.exec(line)) !== null) {
    if (match.index > last) parts.push(line.slice(last, match.index));
    const key = match.index;

    if (match[2] !== undefined) {
      const src = safeHref(match[2]);
      if (src) {
        parts.push(
          <img key={key} src={src} alt={match[1]}
            style={{ maxWidth: "100%", borderRadius: 8, display: "block", margin: "12px 0" }} />
        );
      }
    } else if (match[4] !== undefined) {
      const href = safeHref(match[4]);
      const external = href && /^https?:\/\//i.test(href);
      parts.push(href ? (
        <a key={key} href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          style={{ color: ACCENT, textDecoration: "underline" }}>
          {match[3]}
        </a>
      ) : match[3]);
    } else if (match[5] !== undefined) {
      parts.push(
        <code key={key} style={{ background: "#F2F2F2", borderRadius: 4, padding: "1px 5px", fontSize: "0.92em" }}>
          {match[5]}
        </code>
      );
    } else if (match[6] !== undefined) {
      parts.push(<strong key={key}>{match[6]}</strong>);
    } else if (match[7] !== undefined) {
      parts.push(<em key={key}>{match[7]}</em>);
    }

    last = match.index + match[0].length;
  }

  if (last < line.length) parts.push(line.slice(last));
  return parts;
}

export default function Markdown({ text, style = {} }) {
  if (!text) return null;

  const lines = text.split('\n');
  const elements = [];
  let bulletBuffer = [];
  let numberBuffer = [];
  let quoteBuffer = [];
  let codeBuffer = null;   // collecting a fenced block when this is an array
  let i = 0;

  const flushBullets = () => {
    if (bulletBuffer.length) {
      elements.push(
        <ul key={`ul-${i}`} style={{ margin: '8px 0', paddingLeft: 20 }}>
          {bulletBuffer.map((b, j) => (
            <li key={j} style={{ marginBottom: 4 }}>{parseLine(b)}</li>
          ))}
        </ul>
      );
      bulletBuffer = [];
    }
  };

  const flushNumbers = () => {
    if (numberBuffer.length) {
      elements.push(
        <ol key={`ol-${i}`} style={{ margin: '8px 0', paddingLeft: 22 }}>
          {numberBuffer.map((b, j) => (
            <li key={j} style={{ marginBottom: 4 }}>{parseLine(b)}</li>
          ))}
        </ol>
      );
      numberBuffer = [];
    }
  };

  const flushQuote = () => {
    if (quoteBuffer.length) {
      elements.push(
        <blockquote key={`bq-${i}`} style={{
          margin: '12px 0', padding: '4px 0 4px 16px',
          borderLeft: `2px solid ${ACCENT}`, fontStyle: 'italic',
        }}>
          {quoteBuffer.map((b, j) => <div key={j}>{parseLine(b)}</div>)}
        </blockquote>
      );
      quoteBuffer = [];
    }
  };

  // every block kind except the one about to be written
  const flushAll = () => { flushBullets(); flushNumbers(); flushQuote(); };

  for (const line of lines) {
    const trimmed = line.trim();

    // a fenced block swallows lines whole, so it is checked before anything else
    if (trimmed.startsWith('```')) {
      if (codeBuffer) {
        elements.push(
          <pre key={`pre-${i}`} style={{
            background: '#F7F7F7', border: '1px solid #ECECEC', borderRadius: 8,
            padding: '12px 14px', overflowX: 'auto', margin: '12px 0',
            fontSize: '0.88em', lineHeight: 1.6, fontFamily: 'inherit',
          }}>
            <code>{codeBuffer.join('\n')}</code>
          </pre>
        );
        codeBuffer = null;
      } else {
        flushAll();
        codeBuffer = [];
      }
      i++;
      continue;
    }
    if (codeBuffer) { codeBuffer.push(line); i++; continue; }

    if (trimmed.startsWith('### ')) {
      flushAll();
      elements.push(<h3 key={i} style={{ fontSize: 16, fontWeight: 600, margin: '16px 0 6px', color: '#000' }}>{parseLine(trimmed.slice(4))}</h3>);
    } else if (trimmed.startsWith('## ')) {
      flushAll();
      elements.push(<h2 key={i} style={{ fontSize: 18, fontWeight: 600, margin: '20px 0 8px', color: '#000' }}>{parseLine(trimmed.slice(3))}</h2>);
    } else if (trimmed.startsWith('# ')) {
      flushAll();
      elements.push(<h1 key={i} style={{ fontSize: 22, fontWeight: 600, margin: '24px 0 10px', color: '#000' }}>{parseLine(trimmed.slice(2))}</h1>);
    } else if (trimmed === '---' || trimmed === '***') {
      flushAll();
      elements.push(<hr key={i} style={{ border: 0, borderTop: '1px solid #E8E8E8', margin: '20px 0' }} />);
    } else if (trimmed.startsWith('> ')) {
      flushBullets(); flushNumbers();
      quoteBuffer.push(trimmed.slice(2));
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      flushNumbers(); flushQuote();
      bulletBuffer.push(trimmed.slice(2));
    } else if (/^\d+\.\s/.test(trimmed)) {
      flushBullets(); flushQuote();
      numberBuffer.push(trimmed.replace(/^\d+\.\s/, ''));
    } else if (trimmed === '') {
      flushAll();
      elements.push(<div key={i} style={{ height: 8 }} />);
    } else {
      flushAll();
      elements.push(<p key={i} style={{ margin: '0 0 6px' }}>{parseLine(trimmed)}</p>);
    }
    i++;
  }

  // a block that ran to the end of the text, and an unclosed fence
  flushAll();
  if (codeBuffer && codeBuffer.length) {
    elements.push(
      <pre key="pre-end" style={{
        background: '#F7F7F7', border: '1px solid #ECECEC', borderRadius: 8,
        padding: '12px 14px', overflowX: 'auto', margin: '12px 0',
        fontSize: '0.88em', lineHeight: 1.6, fontFamily: 'inherit',
      }}>
        <code>{codeBuffer.join('\n')}</code>
      </pre>
    );
  }

  return (
    <div style={{ fontSize: 15, lineHeight: 1.8, color: MUTED, ...style }}>
      {elements}
    </div>
  );
}
