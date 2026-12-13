export const WALLPAPER = {
  fit: "cover",
  default: "",
  home: "", web: "", about: "", exp: "", socials: "",
  guest: "", game: "", readme: "",
  brain: "", dump: "", wips: "", world: "",
};

export const NEUTRAL = {
  id: "desktop",
  accent: "#52606B", a2: "#333D46",
  deskA: "#E9ECEE", deskB: "#C3CBD1",
};

export const LUNA = {
  id: "luna",
  accent: "#2C68D4", a2: "#13398C",
  deskA: "#7FB2E4", deskB: "#2F6FA8",
};

export function themeVars(source, skin) {
  const t = skin === "luna" ? LUNA : source || NEUTRAL;
  return {
    "--accent": t.accent,
    "--accent-2": t.a2,
    "--desk-a": t.deskA,
    "--desk-b": t.deskB,
  };
}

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
