import Icon from "../../os/icons.jsx";
import Terminal from "../os/Terminal.jsx";
import Readme from "../os/Readme.jsx";
import TopicPage from "../TopicPage.jsx";
import NotesPage from "../../pages/NotesPage.jsx";
import { OSContext } from "../../os/OSContext.js";
import { SITES, appById, siteById } from "../../os/apps.jsx";

// the web app and anything reached from it wear browser chrome
const isWeb = (place) =>
  place.kind === "site" || place.kind === "topic" || place.kind === "note" ||
  (place.kind === "app" && place.id === "web");

function urlFor(place) {
  if (place.kind === "topic") return `murbydoo.com/topic/${place.id}`;
  if (place.kind === "note") return `murbydoo.com/notes/${place.id}`;
  if (place.kind === "site") { const s = siteById(place.id); return s ? s.url : "murbydoo.com"; }
  return "murbydoo.com";
}

function title(place) {
  const a = appById(place.id);
  return a ? a.title : "";
}

function Dial({ onSite }) {
  return (
    <div className="ph-dial">
      {SITES.map((s) => (
        <button key={s.id} onClick={() => onSite(s.id)}>
          <span className="ico"><Icon name={s.icon} size={36} on /></span>
          {s.label}
        </button>
      ))}
    </div>
  );
}

export default function PhoneApp({ place, canBack, onBack, onHome, onShutDown, onSite, onOpen }) {
  const app = place.kind === "app" ? appById(place.id) : null;

  const body = () => {
    if (place.kind === "topic") return <TopicPage nodeId={place.id} onBack={onBack} />;
    if (place.kind === "note") return <NotesPage subtopicId={place.id} onBack={onBack} />;
    if (place.kind === "site") {
      const s = siteById(place.id);
      return s && s.Component ? <s.Component /> : null;
    }
    if (!app) return null;
    if (app.terminal) return <Terminal focused narrow onOpen={onOpen} onBrowse={onSite} onShutDown={onShutDown} />;
    if (app.browser) return <Dial onSite={onSite} />;
    if (app.readme) return <Readme />;
    const C = app.Component;
    return C ? <C app={app} /> : null;
  };

  return (
    <div className="ph-app">
      {isWeb(place) ? (
        <div className="ph-urlbar">
          <button className="nav" onClick={onBack} disabled={!canBack} aria-label="Back">&#8249;</button>
          <span className="url">{urlFor(place)}</span>
          <button className="nav" onClick={onHome} aria-label="Home">&#10005;</button>
        </div>
      ) : (
        <div className="ph-appbar">
          <button onClick={onBack}>&#8249; back</button>
          <b>{title(place)}</b>
          <button onClick={onHome}>home</button>
        </div>
      )}
      <div className="ph-appbody">
        <OSContext.Provider value={true}>{body()}</OSContext.Provider>
      </div>
    </div>
  );
}
