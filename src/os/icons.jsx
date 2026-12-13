// One flat icon set, drawn in the same line weight as the rest of the site.
// `on` makes an icon inherit its colour, for use on a coloured title bar.
//
// Cashmere's own art takes over wherever there is some. It carries its own
// colours, so `on` only chooses the light start monogram for the dark bar.

import ArtIcon from "./ArtIcon.jsx";
import { hasArt } from "./artIcons.js";

const PATHS = {
  term: <><rect x="2.5" y="4" width="19" height="16" rx="2" /><path d="M6.3 9.6 9.3 12l-3 2.4" /><path d="M11.6 15.2h6" /></>,
  web: <><rect x="2.5" y="4" width="19" height="16" rx="2" /><path d="M2.5 8.6h19" /><circle cx="5.5" cy="6.3" r=".75" fill="currentColor" stroke="none" /><circle cx="7.9" cy="6.3" r=".75" fill="currentColor" stroke="none" /><path d="M6.5 12.4h8M6.5 15.6h11" /></>,
  brain: <><circle cx="6" cy="7" r="2.2" /><circle cx="17.5" cy="5.5" r="2" /><circle cx="19" cy="15" r="2.2" /><circle cx="8" cy="17.5" r="2.4" /><circle cx="12.5" cy="11" r="1.6" /><path d="M8 7.6 11 10.4M14.2 10.3 16.3 7M13.6 12 17 14.2M10.3 12.2 9 15.3M9.9 17 17 15.6" /></>,
  world: <><circle cx="12" cy="12" r="8.5" /><path d="M3.6 9.5h16.8M3.6 14.5h16.8" /><path d="M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5Z" /></>,
  dump: <><path d="M3 7.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2.2h8a1.5 1.5 0 0 1 1.5 1.5v8.8a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3 18.5Z" /><path d="M3 11h18" /></>,
  wips: <><path d="M14.8 3.6a4.8 4.8 0 0 0-6 6.1L3.5 15a2 2 0 1 0 2.8 2.8l5.3-5.3a4.8 4.8 0 0 0 6.1-6l-2.9 2.9-2.3-2.3Z" /><circle cx="5" cy="16.4" r=".7" fill="currentColor" stroke="none" /></>,
  about: <><circle cx="12" cy="8.2" r="3.6" /><path d="M4.8 20c.8-3.8 3.7-5.9 7.2-5.9s6.4 2.1 7.2 5.9" /></>,
  exp: <><rect x="3" y="7" width="18" height="13" rx="1.8" /><path d="M8.8 7V5.4A1.4 1.4 0 0 1 10.2 4h3.6a1.4 1.4 0 0 1 1.4 1.4V7" /><path d="M3 12.4h18" /></>,
  socials: <><rect x="2.6" y="5" width="18.8" height="14" rx="1.8" /><path d="m3.3 6.4 8.7 6.3 8.7-6.3" /></>,
  guest: <><path d="M4 4.4h6.4A2.6 2.6 0 0 1 12 6.6v13a2.2 2.2 0 0 0-1.6-.9H4Z" /><path d="M20 4.4h-6.4A2.6 2.6 0 0 0 12 6.6v13a2.2 2.2 0 0 1 1.6-.9H20Z" /></>,
  avatar: <><circle cx="12" cy="5.2" r="2.6" /><path d="M12 7.8v7.4" /><path d="M7.4 10.4h9.2" /><path d="m9.3 20.4 2.7-5.2 2.7 5.2" /></>,
  game: <><path d="M12 4.5v15" /><path d="M12 8.4h-3a2 2 0 0 1-2-2V5" /><path d="M12 12.2h3a2 2 0 0 0 2-2V8.6" /><path d="M8.6 19.5h6.8" /></>,
  readme: <><path d="M6 2.8h8l4.2 4.2v14.2H6Z" /><path d="M14 2.8V7h4.2" /><path d="M9 12h6M9 15.4h6M9 18.6h3.6" /></>,
  start: <><rect x="3.6" y="3.6" width="7.4" height="7.4" rx="1.2" /><rect x="13" y="3.6" width="7.4" height="7.4" rx="1.2" /><rect x="3.6" y="13" width="7.4" height="7.4" rx="1.2" /><rect x="13" y="13" width="7.4" height="7.4" rx="1.2" /></>,
  power: <><path d="M12 3v9" /><path d="M6.6 6.6a8 8 0 1 0 10.8 0" /></>,
};

export default function Icon({ name, size = 24, on = false }) {
  const art = name === "start" && on ? "start-light" : name;
  if (hasArt(art)) return <ArtIcon name={art} size={size} />;

  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={on ? "currentColor" : "var(--ink)"}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {d}
    </svg>
  );
}
