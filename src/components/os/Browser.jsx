import Icon from "../../os/icons.jsx";
import { OSContext } from "../../os/OSContext.js";
import { SITES, siteById } from "../../os/apps.jsx";
import TopicPage from "../TopicPage.jsx";
import NotesPage from "../../pages/NotesPage.jsx";

/* A tab is a place, not just a site. `view` says what part of the site is
   showing: nothing for the site itself, "topic" for one brain topic, "note"
   for one set of notes, with `id` naming which. `past` and `future` give each
   tab its own history, so back and forward mean something. */

const blank = () => ({ site: null, view: null, id: null, past: [], future: [] });
const place = (t) => ({ site: t.site, view: t.view || null, id: t.id || null });

function urlFor(tab, site) {
  if (!site) return "murbydoo.com — new tab";
  if (tab.view === "topic") return `murbydoo.com/topic/${tab.id}`;
  if (tab.view === "note") return `murbydoo.com/notes/${tab.id}`;
  return site.url;
}

export default function Browser({ tabs, active, onTabs, onActive }) {
  const current = tabs[active] || blank();
  const site = current.site ? siteById(current.site) : null;

  const select = (i) => onActive(i);

  const close = (i) => {
    const next = tabs.filter((_, n) => n !== i);
    const list = next.length ? next : [blank()];
    const want = active >= i ? active - 1 : active;
    onTabs(list);
    onActive(Math.max(0, Math.min(want, list.length - 1)));
  };

  const addTab = () => {
    onTabs([...tabs, blank()]);
    onActive(tabs.length);
  };

  // going somewhere new pushes where you were onto the back stack
  const navTo = (loc) => {
    onTabs(tabs.map((t, i) => (i === active
      ? { ...loc, past: [...(t.past || []), place(t)], future: [] }
      : t)));
  };

  const goTo = (id) => navTo({ site: id, view: null, id: null });

  const back = () => {
    const past = current.past || [];
    if (!past.length) return;
    const to = past[past.length - 1];
    onTabs(tabs.map((t, i) => (i === active
      ? { ...to, past: past.slice(0, -1), future: [place(t), ...(t.future || [])] }
      : t)));
  };

  const forward = () => {
    const future = current.future || [];
    if (!future.length) return;
    const to = future[0];
    onTabs(tabs.map((t, i) => (i === active
      ? { ...to, past: [...(t.past || []), place(t)], future: future.slice(1) }
      : t)));
  };

  const canBack = !!(current.past || []).length;
  const canForward = !!(current.future || []).length;

  /* A topic or a note is a page like any other, so it gets the same body
     classes. Both scroll inside themselves, which is why exact can stay on. */
  const isPage = !!(site && (site.Component || current.view));

  const body = () => {
    if (!site) {
      return (
        <>
          <p className="os-note">murbydoo — pick a page</p>
          <div className="os-dial">
            {SITES.map((s) => (
              <button key={s.id} type="button" onClick={() => goTo(s.id)}>
                <Icon name={s.icon} size={30} />
                {s.label}
              </button>
            ))}
          </div>
        </>
      );
    }
    if (current.view === "topic") return <TopicPage nodeId={current.id} onBack={canBack ? back : null} />;
    if (current.view === "note") return <NotesPage subtopicId={current.id} onBack={canBack ? back : null} />;
    if (site.Component) return <site.Component />;
    return (<><h2>{site.label}</h2><p>{site.blurb}</p></>);
  };

  return (
    <>
      <div className="os-tabs">
        {tabs.map((t, i) => {
          const s = t.site ? siteById(t.site) : null;
          return (
            <button
              key={i}
              className={"os-tab" + (i === active ? " on" : "")}
              onClick={() => select(i)}
            >
              <Icon name={s ? s.icon : "web"} size={13} on={i !== active} />
              <em>{s ? s.label : "new tab"}</em>
              <span
                className="x"
                role="button"
                aria-label="Close tab"
                onClick={(e) => { e.stopPropagation(); close(i); }}
              >
                &#10005;
              </span>
            </button>
          );
        })}
        <button className="os-newtab" title="New tab" aria-label="New tab" onClick={addTab}>
          +
        </button>
      </div>

      <div className="os-addr">
        <button className="os-navb" aria-label="Back" onClick={back}
          style={{ opacity: canBack ? 1 : 0.35, cursor: canBack ? "pointer" : "default" }}>&#8249;</button>
        <button className="os-navb" aria-label="Forward" onClick={forward}
          style={{ opacity: canForward ? 1 : 0.35, cursor: canForward ? "pointer" : "default" }}>&#8250;</button>
        <div className="os-url">{urlFor(current, site)}</div>
      </div>

      <div className={"os-body" + (isPage ? " page" : "") + (site && site.exact ? " exact" : "")}>
        <OSContext.Provider value={true}>{body()}</OSContext.Provider>
      </div>
    </>
  );
}
