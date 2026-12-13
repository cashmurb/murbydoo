/* ---------- wallpaper ----------
   Put a PNG in here and it becomes the desktop background. Use a path from
   /public, an imported asset, or a data URI. The keys are app and site ids,
   so each one can have its own. Anything left empty falls back to `default`,
   and an empty `default` leaves the plain gradient showing.
   fit: cover | contain | center | tile                                     */
export const WALLPAPER = {
  fit: "cover",
  default: "",
  home: "", web: "", about: "", exp: "", socials: "",
  guest: "", game: "", readme: "",
  brain: "", dump: "", wips: "", world: "",
};

// what the desktop looks like with nothing open
export const NEUTRAL = {
  id: "desktop",
  accent: "#52606B", a2: "#333D46",
  deskA: "#E9ECEE", deskB: "#C3CBD1",
};

// Luna, for the skin toggle. Overrides every per page accent when on.
export const LUNA = {
  id: "luna",
  accent: "#2C68D4", a2: "#13398C",
  deskA: "#7FB2E4", deskB: "#2F6FA8",
};

// the custom properties os.css reads, as a React style object
export function themeVars(source, skin) {
  const t = skin === "luna" ? LUNA : source || NEUTRAL;
  return {
    "--accent": t.accent,
    "--accent-2": t.a2,
    "--desk-a": t.deskA,
    "--desk-b": t.deskB,
  };
}

// background styles for the image layer, empty unless a wallpaper is set
export function wallpaperStyle(key) {
  const src = WALLPAPER[key] || WALLPAPER.default || "";
  if (!src) return {};
  const fit = WALLPAPER.fit;
  return {
    backgroundImage: `url("${src}")`,
    backgroundSize: fit === "tile" || fit === "center" ? "auto" : fit,
    backgroundRepeat: fit === "tile" ? "repeat" : "no-repeat",
    backgroundPosition: "center center",
  };
}
