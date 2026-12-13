import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Window from "./Window.jsx";
import Taskbar from "./Taskbar.jsx";
import StartMenu from "./StartMenu.jsx";
import DesktopIcons from "./DesktopIcons.jsx";
import Browser from "./Browser.jsx";
import Terminal from "./Terminal.jsx";
import Readme from "./Readme.jsx";
import ShutDown from "./ShutDown.jsx";
import Phone from "../phone/Phone.jsx";
import RecordPlayer from "../player/RecordPlayer.jsx";
import { APPS, SITES, appById, siteById, appByRoute, siteByRoute } from "../../os/apps.jsx";
import { NEUTRAL, themeVars, wallpaperStyle } from "../../os/theme.js";
import { OSContext } from "../../os/OSContext.js";
import { OSNavContext } from "../../os/OSNav.js";
import "../../os/os.css";

const BAR_H = 46;
const narrowNow = () => window.innerWidth <= 720;

const VIEW_ROUTES = [
  { re: /^\/topic\/([^/]+)$/, site: "brain", view: "topic" },
  { re: /^\/notes\/([^/]+)$/, site: "brain", view: "note" },
];

const matchView = (path) => {
  for (const v of VIEW_ROUTES) {
    const m = path.match(v.re);
    if (m) return { site: v.site, view: v.view, id: m[1] };
  }
  return null;
};

export default function Desktop() {
  const navigate = useNavigate();
  const location = useLocation();
  const deskRef = useRef(null);

  const [boot] = useState(() => {
    const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
    let path = window.location.pathname;
    if (base && path.startsWith(base)) path = path.slice(base.length);
    path = path.replace(/\/$/, "") || "/home";
    const view = matchView(path);
    if (view) return { ...view, app: "web" };
    const site = siteByRoute(path);
    const app = appByRoute(path);
    return { site: site ? site.id : null, view: null, id: null, app: site ? "web" : (app ? app.id : "home") };
  });

  const [wins, setWins] = useState(() => {
    const a = appById(boot.app) || appById("home");
    return [{
      id: a.id, x: 240, y: 62, w: a.size.w, h: a.size.h,
      z: 31, hidden: false, max: false,
    }];
  });
  const [focusedId, setFocused] = useState(boot.app);
  const zTop = useRef(31);
  const [cascade, setCascade] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [skin, setSkin] = useState("murb");
  const [narrow, setNarrow] = useState(narrowNow);
  const [bounds, setBounds] = useState({ w: 1280, h: 700 });
  const [off, setOff] = useState(false);
  const [gadget, setGadget] = useState(true);

  const [tabs, setTabs] = useState(() => [boot.site
    ? { site: boot.site, view: boot.view, id: boot.id, past: [], future: [] }
    : { site: null, view: null, id: null, past: [], future: [] }]);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const onResize = () => {
      setNarrow(narrowNow());
      setBounds({ w: window.innerWidth, h: window.innerHeight - BAR_H });
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const topmostVisible = useCallback((list) => {
    let top = null, tz = -1;
    list.forEach((w) => { if (!w.hidden && w.z > tz) { tz = w.z; top = w.id; } });
    return top;
  }, []);

  const focus = useCallback((id) => {
    zTop.current += 1;
    const z = zTop.current;
    setWins((list) => list.map((w) => (w.id === id ? { ...w, z, hidden: false } : w)));
    setFocused(id);
  }, []);

  const open = useCallback((id) => {
    const app = appById(id);
    if (!app) return;
    setWins((list) => {
      if (list.some((w) => w.id === id)) return list;
      const off = (cascade % 7) * 28;
      const w = app.size.w;
      return [...list, {
        id,
        x: Math.max(206, Math.min(Math.round(window.innerWidth * 0.44) + off, window.innerWidth - w - 20)),
        y: 62 + off,
        w,
        h: app.size.h,
        z: 0, hidden: false, max: false,
      }];
    });
    setCascade((c) => c + 1);
    focus(id);
  }, [cascade, focus]);

  const shutDown = useCallback(() => {
    setMenuOpen(false);
    setWins([]);
    setFocused(null);
    setOff(true);
  }, []);

  const bootAgain = useCallback(() => {
    const a = appById("home");
    zTop.current += 1;
    setWins([{
      id: a.id, x: 240, y: 62, w: a.size.w, h: a.size.h,
      z: zTop.current, hidden: false, max: false,
    }]);
    setFocused("home");
    setTabs([{ site: null, view: null, id: null, past: [], future: [] }]);
    setActiveTab(0);
    setOff(false);
  }, []);

  const settle = useCallback((list) => {
    const next = topmostVisible(list);
    setFocused(next);
  }, [topmostVisible]);

  const close = useCallback((id) => {
    setWins((list) => {
      const next = list.filter((w) => w.id !== id);
      if (focusedId === id) settle(next);
      return next;
    });
  }, [focusedId, settle]);

  const minimise = useCallback((id) => {
    setWins((list) => {
      const next = list.map((w) => (w.id === id ? { ...w, hidden: true } : w));
      if (focusedId === id) settle(next);
      return next;
    });
  }, [focusedId, settle]);

  const toggleMax = useCallback((id) => {
    setWins((list) => list.map((w) => (w.id === id ? { ...w, max: !w.max } : w)));
  }, []);

  const setGeometry = useCallback((id, patch) => {
    setWins((list) => list.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }, []);

  const onTask = useCallback((id) => {
    const w = wins.find((x) => x.id === id);
    if (!w) return;
    if (w.hidden || id !== focusedId) focus(id);
    else minimise(id);
  }, [wins, focusedId, focus, minimise]);

  const browseTo = useCallback((id, view = null, viewId = null) => {
    setTabs((list) => {
      const here = (t) => t.site === id && (t.view || null) === view && (t.id || null) === viewId;
      const found = list.findIndex(here);
      if (found >= 0) { setActiveTab(found); return list; }

      const cur = list[activeTab];
      if (cur && cur.site === id) {
        return list.map((t, i) => (i === activeTab
          ? {
              site: id, view, id: viewId,
              past: [...(t.past || []), { site: t.site, view: t.view || null, id: t.id || null }],
              future: [],
            }
          : t));
      }

      const spot = { site: id, view, id: viewId, past: [], future: [] };
      const blank = list.findIndex((t) => !t.site);
      if (blank >= 0) { setActiveTab(blank); return list.map((t, i) => (i === blank ? spot : t)); }
      setActiveTab(list.length);
      return [...list, spot];
    });
    open("web");
  }, [open, activeTab]);

  const openRoute = useCallback((href) => {
    const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
    let path = href;
    if (base && path.startsWith(base)) path = path.slice(base.length);
    path = path.replace(/\/$/, "") || "/home";
    const view = matchView(path);
    if (view) { browseTo(view.site, view.view, view.id); return true; }
    const site = siteByRoute(path);
    if (site) { browseTo(site.id); return true; }
    const app = appByRoute(path);
    if (app) { open(app.id); return true; }
    return false;
  }, [browseTo, open]);

  const onLinkClick = useCallback((e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank") return;
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("/")) return;
    if (openRoute(href)) e.preventDefault();
  }, [openRoute]);

  const themeSource = (() => {
    if (!focusedId) return NEUTRAL;
    const app = appById(focusedId);
    if (!app) return NEUTRAL;
    if (app.browser) {
      const t = tabs[activeTab];
      return t && t.site ? siteById(t.site) : app;
    }
    return app;
  })();

  const activeRoute = (() => {
    if (narrow) return null;
    const app = appById(focusedId);
    if (app && app.browser) {
      const t = tabs[activeTab];
      if (t && t.view === "topic") return `/topic/${t.id}`;
      if (t && t.view === "note") return `/notes/${t.id}`;
      if (t && t.site) { const s = siteById(t.site); return s ? s.route : app.route; }
      return app.route;
    }
    return themeSource.route;
  })();

  useEffect(() => {
    if (activeRoute && location.pathname !== activeRoute) {
      navigate(activeRoute, { replace: true });
    }
  }, [activeRoute, location.pathname, navigate]);

  const renderBody = (app) => {
    if (app.terminal)
      return <Terminal focused={focusedId === app.id} narrow={narrow} onOpen={open} onBrowse={browseTo} onShutDown={shutDown} />;
    if (app.browser)
      return <Browser tabs={tabs} active={activeTab} onTabs={setTabs} onActive={setActiveTab} />;
    if (app.readme) return <Readme />;
    const C = app.Component;
    if (!C) return null;
    return (
      <div className={"os-body page" + (app.exact ? " exact" : "")}>
        <OSContext.Provider value={true}><C app={app} /></OSContext.Provider>
      </div>
    );
  };

  if (narrow) return <Phone />;

  if (off) return <ShutDown onBoot={bootAgain} />;

  return (
    <OSNavContext.Provider value={openRoute}>
    <div
      className={"os" + (skin === "luna" ? " luna" : "")}
      style={themeVars(themeSource, skin)}
      onPointerDown={() => setMenuOpen(false)}
      onClickCapture={onLinkClick}
    >
      <div className="os-desk" ref={deskRef}>
        <div className="os-wall" style={wallpaperStyle(themeSource.id)} />
        <DesktopIcons focusedId={focusedId} onOpen={open} />

        {gadget && <div className="rec-gadget"><RecordPlayer /></div>}

        {wins.map((w) => {
          const app = appById(w.id);
          if (!app) return null;
          return (
            <Window
              key={w.id}
              app={app}
              win={w}
              focused={w.id === focusedId}
              bounds={bounds}
              narrow={narrow}
              onFocus={() => focus(w.id)}
              onClose={() => close(w.id)}
              onMinimise={() => minimise(w.id)}
              onToggleMax={() => toggleMax(w.id)}
              onGeometry={(patch) => setGeometry(w.id, patch)}
            >
              {renderBody(app)}
            </Window>
          );
        })}
      </div>

      {menuOpen && (
        <StartMenu
          onOpen={(id) => { open(id); setMenuOpen(false); }}
          onShutDown={shutDown}
        />
      )}

      <Taskbar
        windows={wins}
        focusedId={focusedId}
        skin={skin}
        onStart={() => setMenuOpen((v) => !v)}
        onTask={onTask}
        onSkin={() => setSkin((s) => (s === "luna" ? "murb" : "luna"))}
        gadget={gadget}
        onGadget={() => setGadget((v) => !v)}
      />
    </div>
    </OSNavContext.Provider>
  );
}

export { APPS, SITES };
