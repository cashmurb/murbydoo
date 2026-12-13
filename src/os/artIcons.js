import about from "../assets/icons/about.svg";
import avatar from "../assets/icons/avatar.svg";
import exp from "../assets/icons/exp.svg";
import game from "../assets/icons/game.svg";
import guest from "../assets/icons/guest.svg";
import readme from "../assets/icons/readme.svg";
import socials from "../assets/icons/socials.svg";
import term from "../assets/icons/term.svg";
import web from "../assets/icons/web.svg";
import start from "../assets/icons/start.svg";
import startLight from "../assets/icons/start-light.svg";

export const ART = {
  about, avatar, exp, game, guest, readme, socials, term, web,
  start, "start-light": startLight,
};

export const hasArt = (name) => !!ART[name];
