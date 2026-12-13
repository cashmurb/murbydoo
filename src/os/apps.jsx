import About from "../pages/About.jsx";
import Wyd from "../pages/Wyd.jsx";
import Socials from "../pages/Socials.jsx";
import Guestbook from "../pages/Guestbook.jsx";
import Game from "../pages/Game.jsx";
import Avatar from "../pages/Avatar.jsx";
import BrainGraph from "../pages/BrainGraph.jsx";
import Dump from "../pages/Dump.jsx";
import Wips from "../pages/Wips.jsx";
import World from "../pages/World.jsx";

/* Everything the desktop knows about lives here.

   To put a real page inside a window, import it and set `Component`:

     import About from "../pages/About.jsx";
     ...
     { id: "about", ..., Component: About }

   Swap them in one at a time. A page keeps working as a normal route either
   way, because App.jsx still registers the route for it. */

export const APPS = [
  {
    id: "home", label: "murb.exe", title: "cashmere@blanche — ~ — zsh",
    icon: "term", route: "/home",
    accent: "#D96614", a2: "#A8490B", deskA: "#EFE8DE", deskB: "#D3C6B6",
    nav: ["hello", "ls", "cat"],
    size: { w: 580, h: 384 },
    terminal: true,
  },
  {
    id: "web", label: "web", title: "web",
    icon: "web", route: "/web",
    accent: "#52606B", a2: "#333D46", deskA: "#E9ECEE", deskB: "#C3CBD1",
    size: { w: 1060, h: 680 },
    browser: true,
  },
  {
    id: "about", label: "about me", title: "about me",
    icon: "about", route: "/about",
    accent: "#B4506B", a2: "#83324A", deskA: "#F3E6EA", deskB: "#DCBDC7",
    nav: ["the long version", "photo"],
    size: { w: 900, h: 600 },
    Component: About,
    blurb: "Who is she. The long version, with a photo.",
  },
  {
    id: "exp", label: "experience", title: "experience",
    icon: "exp", route: "/wyd",
    accent: "#43707A", a2: "#2A4C53", deskA: "#E3EDEF", deskB: "#BACDD2",
    nav: ["now", "before"],
    size: { w: 1020, h: 620 },
    Component: Wyd,
    exact: true,
    blurb: "What she is doing, and what she has done.",
  },
  {
    id: "socials", label: "socials", title: "socials",
    icon: "socials", route: "/socials",
    accent: "#C25A2E", a2: "#8D3B18", deskA: "#F4E8E1", deskB: "#DCC1B0",
    nav: ["four envelopes"],
    size: { w: 980, h: 600 },
    Component: Socials,
    exact: true,
    blurb: "Where to find her. Four envelope cards, one per platform.",
  },
  {
    id: "avatar", label: "avatar", title: "avatar",
    icon: "avatar", route: "/avatar",
    accent: "#B8873A", a2: "#8A6224", deskA: "#F4EDE0", deskB: "#DCCBA8",
    nav: ["build", "save"],
    size: { w: 1020, h: 620 },
    Component: Avatar,
    exact: true,
    blurb: "Build the little person who runs in the game and signs the guestbook.",
  },
  {
    id: "guest", label: "guestbook", title: "guestbook",
    icon: "guest", route: "/guestbook",
    accent: "#A8486C", a2: "#762E4A", deskA: "#F3E7EC", deskB: "#D9BCC8",
    nav: ["the board", "leave a mark"],
    size: { w: 820, h: 560 },
    Component: Guestbook,
    blurb: "Visitors build an avatar, leave a message, and pin it to the board. Best run from the game rides along on the card.",
  },
  {
    id: "game", label: "game", title: "game",
    icon: "game", route: "/game",
    accent: "#5B7A3A", a2: "#3B5423", deskA: "#E9EEE0", deskB: "#C5D2B2",
    nav: ["play", "scoreboard"],
    size: { w: 820, h: 560 },
    Component: Game,
    blurb: "The runner. Space to jump, your avatar is the runner, best run goes on the all-time board.",
  },
  {
    id: "readme", label: "read me.txt", title: "read me.txt",
    icon: "readme", route: "/readme",
    accent: "#6B6660", a2: "#44403B", deskA: "#EDEBE8", deskB: "#C9C5C0",
    nav: ["what this is"],
    size: { w: 480, h: 560 },
    readme: true,
  },
];

/* The four long form pages live inside the browser as tabs rather than as
   desktop icons. Same shape as an app, plus the url shown in the address bar. */
export const SITES = [
  {
    id: "brain", label: "brain", icon: "brain", url: "murbydoo.com/brain", route: "/brain",
    accent: "#4A6FA5", a2: "#2C4C77", deskA: "#E4E9F0", deskB: "#BCC8D8",
    Component: BrainGraph,
    exact: true,
    blurb: "The force-directed knowledge graph.",
  },
  {
    id: "dump", label: "dump", icon: "dump", url: "murbydoo.com/dump", route: "/dump",
    accent: "#8A6A3F", a2: "#5E4727", deskA: "#F0EADF", deskB: "#D2C4AD",
    Component: Dump,
    exact: true,
    blurb: "Essays, observations, and loose thoughts on Substack.",
  },
  {
    id: "wips", label: "wips", icon: "wips", url: "murbydoo.com/wips", route: "/wips",
    accent: "#7A5C9E", a2: "#523A70", deskA: "#EAE5F1", deskB: "#C7BCD8",
    Component: Wips,
    exact: true,
    blurb: "Works that I have yet to finish and ideas that have not come to life yet.",
  },
  {
    id: "world", label: "world", icon: "world", url: "murbydoo.com/world", route: "/world",
    accent: "#3F7D5C", a2: "#275740", deskA: "#E4EDE6", deskB: "#BCCFC1",
    Component: World,
    exact: true,
    blurb: "Code, films, and photobooks.",
  },
];

export const appById = (id) => APPS.find((a) => a.id === id);
export const siteById = (id) => SITES.find((s) => s.id === id);
export const appByRoute = (path) =>
  APPS.find((a) => a.route === path) || null;
export const siteByRoute = (path) =>
  SITES.find((s) => s.route === path) || null;
