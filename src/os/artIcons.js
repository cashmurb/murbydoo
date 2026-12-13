import about from "../assets/icons/about.svg";
import brain from "../assets/icons/brain.svg";
import avatar from "../assets/icons/avatar.svg";
import dump from "../assets/icons/dump.svg";
import exp from "../assets/icons/exp.svg";
import game from "../assets/icons/game.svg";
import guest from "../assets/icons/guest.svg";
import readme from "../assets/icons/readme.svg";
import socials from "../assets/icons/socials.svg";
import term from "../assets/icons/term.svg";
import web from "../assets/icons/web.svg";
import wips from "../assets/icons/wips.svg";
import world from "../assets/icons/world.svg";
import start from "../assets/icons/start.svg";
import startLight from "../assets/icons/start-light.svg";

/* Cashmere's own icons, keyed by the same ids apps.jsx uses. Importing them
   rather than pointing at a public path means Vite rewrites the url for the
   GitHub Pages base path and gives each file a cache name.

   Anything missing here falls back to the drawn line icon in icons.jsx. */
export const ART = {
  about, avatar, brain, dump, exp, game, guest, readme, socials, term, web,
  wips, world,
  start, "start-light": startLight,
};

export const hasArt = (name) => !!ART[name];
