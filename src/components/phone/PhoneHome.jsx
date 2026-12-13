import { useEffect, useState } from "react";
import Icon from "../../os/icons.jsx";
import { APPS } from "../../os/apps.jsx";
import { useUnreadPosts } from "../../os/newPosts.js";
import RecordPlayer from "../player/RecordPlayer.jsx";

export const WALLPAPER = null;

const DOCK = ["home", "web", "guest", "game"];

function clock() {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function Tile({ app, onOpen }) {
  return (
    <button className="ph-tile" onClick={() => onOpen(app.id)}>
      <span className="ico"><Icon name={app.icon} size={34} /></span>
      <span>{app.label}</span>
    </button>
  );
}

export default function PhoneHome({ onOpen, onDump }) {
  const [now, setNow] = useState(clock);
  const { latest } = useUnreadPosts();

  useEffect(() => {
    const t = setInterval(() => setNow(clock()), 20000);
    return () => clearInterval(t);
  }, []);

  const dock = DOCK.map((id) => APPS.find((a) => a.id === id)).filter(Boolean);
  const rest = APPS.filter((a) => !DOCK.includes(a.id));

  return (
    <>
      <div className="ph-wall" style={WALLPAPER ? { backgroundImage: `url(${WALLPAPER})` } : undefined} />

      <div className="ph-status">
        <span>{now}</span>
        <span className="dots">
          <i className="dot" /><i className="dot" /><i className="dot" />
          <span className="batt"><i /></span>
        </span>
      </div>

      <div className="ph-screen">
        {latest && (
          <button className="ph-widget" onClick={onDump}>
            <div className="cap">latest writing</div>
            <div className="ttl">{latest.title}</div>
            <div className="sub">
              {latest.published_at
                ? new Date(latest.published_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })
                : ""}
            </div>
          </button>
        )}

        <RecordPlayer />

        <div className="ph-grid">
          {rest.map((a) => <Tile key={a.id} app={a} onOpen={onOpen} />)}
        </div>

        <div className="ph-dock">
          {dock.map((a) => <Tile key={a.id} app={a} onOpen={onOpen} />)}
        </div>
      </div>
    </>
  );
}
