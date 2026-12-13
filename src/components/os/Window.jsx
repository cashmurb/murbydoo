import { useRef } from "react";
import Icon from "../../os/icons.jsx";

const MIN_W = 300;
const MIN_H = 180;
const DIRS = ["n", "s", "w", "e", "nw", "ne", "sw", "se"];


export default function Window({
  app, win, focused, bounds, narrow,
  onFocus, onClose, onMinimise, onToggleMax, onGeometry,
  children,
}) {
  const ref = useRef(null);
  const drag = useRef(null);

  const startDrag = (e) => {
    if (e.target.closest(".os-tbtn") || narrow || win.max) return;
    drag.current = {
      sx: e.clientX, sy: e.clientY, x: win.x, y: win.y,
    };
    e.currentTarget.classList.add("dragging");
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const moveDrag = (e) => {
    const d = drag.current;
    if (!d) return;
    onGeometry({
      x: Math.max(-win.w + 110, Math.min(bounds.w - 80, d.x + e.clientX - d.sx)),
      y: Math.max(0, Math.min(bounds.h - 34, d.y + e.clientY - d.sy)),
    });
  };

  const endDrag = (e) => {
    drag.current = null;
    e.currentTarget.classList.remove("dragging");
  };

  const startResize = (e, dir) => {
    if (narrow || win.max) return;
    e.preventDefault();
    e.stopPropagation();
    onFocus();
    const s = { sx: e.clientX, sy: e.clientY, x: win.x, y: win.y, w: win.w, h: win.h };
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    const move = (ev) => {
      const dx = ev.clientX - s.sx;
      const dy = ev.clientY - s.sy;
      let x = s.x, y = s.y, w = s.w, h = s.h;
      if (dir.includes("e")) w = Math.max(MIN_W, s.w + dx);
      if (dir.includes("s")) h = Math.max(MIN_H, s.h + dy);
      if (dir.includes("w")) { w = Math.max(MIN_W, s.w - dx); x = s.x + (s.w - w); }
      if (dir.includes("n")) { h = Math.max(MIN_H, s.h - dy); y = s.y + (s.h - h); }
      if (y < 0) { h += y; y = 0; }
      // keep the whole frame on the desktop so a grip is never stranded
      w = Math.max(MIN_W, Math.min(w, bounds.w - x - 6));
      h = Math.max(MIN_H, Math.min(h, bounds.h - y - 6));
      onGeometry({ x, y, w, h });
    };
    const up = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  };

  const frame = win.max
    ? { left: 0, top: 0, width: "100%", height: "100%" }
    : { left: win.x, top: win.y, width: win.w, height: win.h };

  return (
    <div
      ref={ref}
      className={"os-win" + (focused ? "" : " behind")}
      style={{ ...frame, zIndex: win.z }}
      hidden={win.hidden}
      onPointerDown={onFocus}
    >
      <div
        className="os-title"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <Icon name={app.icon} size={16} on />
        <b>{app.title}</b>
        <button className="os-tbtn" title="Minimise" aria-label="Minimise"
          onClick={(e) => { e.stopPropagation(); onMinimise(); }}>&#8211;</button>
        <button className="os-tbtn" title="Maximise" aria-label="Maximise"
          onClick={(e) => { e.stopPropagation(); onToggleMax(); }}>&#9633;</button>
        <button className="os-tbtn close" title="Close" aria-label="Close"
          onClick={(e) => { e.stopPropagation(); onClose(); }}>&#10005;</button>
      </div>

      {app.nav && (
        <div className="os-menubar">
          {app.nav.map((n) => <button key={n} type="button">{n}</button>)}
          <span className="spacer" />
          <span className="where">{app.id === "home" ? "~" : app.route}</span>
        </div>
      )}

      {children}

      {!narrow && !win.max && DIRS.map((d) => (
        <div key={d} className="os-rs" data-d={d}
          onPointerDown={(e) => startResize(e, d)} />
      ))}
    </div>
  );
}
