import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PhoneHome from "./PhoneHome.jsx";
import PhoneApp from "./PhoneApp.jsx";
import ShutDown from "../os/ShutDown.jsx";
import { appByRoute, siteByRoute, appById, siteById } from "../../os/apps.jsx";
import { OSNavContext } from "../../os/OSNav.js";
import "./phone.css";

const VIEWS = [
  { re: /^\/topic\/([^/]+)$/, kind: "topic" },
  { re: /^\/notes\/([^/]+)$/, kind: "note" },
];

function clean(href) {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  let path = href;
  if (base && path.startsWith(base)) path = path.slice(base.length);
  return path.replace(/\/$/, "") || "/home";
}

function placeFor(path) {
  for (const v of VIEWS) {
    const m = path.match(v.re);
    if (m) return { kind: v.kind, id: m[1] };
  }
  const site = siteByRoute(path);
  if (site) return { kind: "site", id: site.id };
  const app = appByRoute(path);
  if (app && app.id !== "home") return { kind: "app", id: app.id };
  return null;
}

function routeFor(place) {
  if (!place) return "/home";
  if (place.kind === "topic") return `/topic/${place.id}`;
  if (place.kind === "note") return `/notes/${place.id}`;
  if (place.kind === "site") { const s = siteById(place.id); return s ? s.route : "/web"; }
  const a = appById(place.id);
  return a ? a.route : "/home";
}

export default function Phone() {
  const navigate = useNavigate();
  const location = useLocation();

  const [stack, setStack] = useState(() => {
    const p = placeFor(clean(window.location.pathname));
    return p ? [p] : [];
  });
  const [off, setOff] = useState(false);

  const top = stack.length ? stack[stack.length - 1] : null;

  const push = useCallback((place) => setStack((s) => [...s, place]), []);
  const back = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  const home = useCallback(() => setStack([]), []);

  const openApp = useCallback((id) => push({ kind: "app", id }), [push]);
  const openSite = useCallback((id) => push({ kind: "site", id }), [push]);

  // a path anywhere in the phone opens the matching screen
  const openRoute = useCallback((href) => {
    const place = placeFor(clean(href));
    if (!place) return false;
    push(place);
    return true;
  }, [push]);

  const onLinkClick = useCallback((e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank") return;
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("/")) return;
    if (openRoute(href)) e.preventDefault();
  }, [openRoute]);

  const shutDown = useCallback(() => { setStack([]); setOff(true); }, []);
  const bootAgain = useCallback(() => setOff(false), []);

  const route = routeFor(top);
  useEffect(() => {
    if (location.pathname !== route) navigate(route, { replace: true });
  }, [route, location.pathname, navigate]);

  if (off) return <ShutDown onBoot={bootAgain} />;

  return (
    <OSNavContext.Provider value={openRoute}>
      <div className="ph" onClickCapture={onLinkClick}>
        <PhoneHome onOpen={openApp} onDump={() => openSite("dump")} />

        {top && (
          <PhoneApp
            place={top}
            canBack={stack.length > 1}
            onBack={stack.length > 1 ? back : home}
            onHome={home}
            onShutDown={shutDown}
            onSite={openSite}
            onOpen={openApp}
          />
        )}

        <div className="ph-bar">
          <button aria-label="Home" onClick={home} />
        </div>
      </div>
    </OSNavContext.Provider>
  );
}
