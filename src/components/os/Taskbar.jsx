import { useEffect, useState } from "react";
import Icon from "../../os/icons.jsx";
import { appById } from "../../os/apps.jsx";

export default function Taskbar({
  windows, focusedId, skin,
  onStart, onTask, onSkin,
  gadget, onGadget,
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="os-bar">
      <button className="os-start" onClick={(e) => { e.stopPropagation(); onStart(); }}>
        <Icon name="start" size={17} on />
        start
      </button>

      <div className="os-tasks">
        {windows.map((w) => {
          const app = appById(w.id);
          if (!app) return null;
          const live = w.id === focusedId && !w.hidden;
          return (
            <button
              key={w.id}
              className={"os-task" + (live ? " on" : "")}
              onClick={() => onTask(w.id)}
            >
              <Icon name={app.icon} size={14} on />
              <span>{app.label}</span>
            </button>
          );
        })}
      </div>

      <div className="os-tray">
        <button className="os-skin" type="button" onClick={onSkin}>
          skin: {skin === "luna" ? "luna" : "murb"}
        </button>
        <button
          className={"os-skin" + (gadget ? " on" : "")}
          type="button"
          onClick={onGadget}
          aria-label="Now playing"
          title="Now playing"
        >
          <Icon name="note" size={14} on />
        </button>

        <span className="os-clock">
          {now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}
