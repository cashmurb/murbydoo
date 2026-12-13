import { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase.js";
import { embedUrl, serviceName } from "../../lib/embeds.js";
import "./record.css";

const time = (s) => {
  if (!s || !isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

export default function RecordPlayer() {
  const [track, setTrack] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [len, setLen] = useState(0);
  const [open, setOpen] = useState(false);
  const audio = useRef(null);

  useEffect(() => {
    supabase.from("now_playing").select("*").eq("id", 1).single()
      .then(({ data }) => { if (data && data.source_url) setTrack(data); });
  }, []);

  if (!track) return null;

  const isFile = track.kind === "upload";
  const frame = isFile ? null : embedUrl(track.source_url);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) { el.play(); setPlaying(true); } else { el.pause(); setPlaying(false); }
  };

  const nudge = (by) => {
    const el = audio.current;
    if (el) el.currentTime = Math.min(Math.max(0, el.currentTime + by), el.duration || 0);
  };

  // an embed opens the real player underneath, or the service itself
  const tapEmbed = () => {
    if (frame) setOpen((o) => !o);
    else window.open(track.source_url, "_blank", "noopener");
  };

  const turning = isFile ? playing : open;
  const pct = len ? (at / len) * 100 : 0;
  const hit = isFile ? toggle : tapEmbed;

  return (
    <div className="rec">
      <div className="main">
        <div className={"disc" + (turning ? " spin" : "")} onClick={hit} role="button" aria-label="Play">
          <span className="label">
            {track.cover_url ? <img src={track.cover_url} alt="" /> : null}
          </span>
          <span className="pin" />
        </div>

        <div className="meta">
          <div className="t">{track.title || "untitled"}</div>
          <div className="a">{track.artist || ""}</div>

          {isFile ? (
            <>
              <audio
                ref={audio}
                src={track.source_url}
                preload="metadata"
                onLoadedMetadata={(e) => setLen(e.currentTarget.duration)}
                onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
                onEnded={() => setPlaying(false)}
              />
              <div
                className="bar"
                onClick={(e) => {
                  const box = e.currentTarget.getBoundingClientRect();
                  const el = audio.current;
                  if (el && len) el.currentTime = ((e.clientX - box.left) / box.width) * len;
                }}
              >
                <i style={{ width: `${pct}%` }} />
                <u style={{ left: `${pct}%` }} />
              </div>
              <div className="ctl">
                <button onClick={() => nudge(-10)} aria-label="Back ten seconds">&#9664;&#9664;</button>
                <button className="go" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
                  {playing ? <span className="pause" /> : <span className="play" />}
                </button>
                <button onClick={() => nudge(10)} aria-label="Forward ten seconds">&#9654;&#9654;</button>
              </div>
            </>
          ) : (
            <>
              <div className="bar still"><i style={{ width: "38%" }} /><u style={{ left: "38%" }} /></div>
              <div className="ctl">
                <button onClick={tapEmbed} aria-label="Back">&#9664;&#9664;</button>
                <button className="go" onClick={tapEmbed} aria-label="Play"><span className="play" /></button>
                <button onClick={tapEmbed} aria-label="Forward">&#9654;&#9654;</button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="under">
        {isFile
          ? `${time(at)} of ${time(len)}`
          : frame
            ? (open ? "tap the record to close" : `tap the record to play on ${serviceName(track.source_url)}`)
            : `open on ${serviceName(track.source_url)}`}
      </div>

      {open && frame && (
        <iframe
          className="rec-frame"
          src={frame}
          title={track.title || "now playing"}
          allow="autoplay; encrypted-media; clipboard-write; picture-in-picture"
          loading="lazy"
        />
      )}
    </div>
  );
}
