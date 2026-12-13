export function embedUrl(raw) {
  const url = (raw || "").trim();
  if (!url) return null;

  let u;
  try { u = new URL(url); } catch { return null; }
  const host = u.hostname.replace(/^www\./, "");

  if (host === "open.spotify.com") {
    if (u.pathname.startsWith("/embed/")) return u.toString();
    return `https://open.spotify.com/embed${u.pathname}`;
  }

  if (host === "youtu.be") {
    return `https://www.youtube.com/embed${u.pathname}`;
  }

  if (host === "youtube.com" || host === "music.youtube.com") {
    const v = u.searchParams.get("v");
    if (v) return `https://www.youtube.com/embed/${v}`;
    if (u.pathname.startsWith("/embed/")) return u.toString();
    return null;
  }

  if (host === "soundcloud.com") {
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23731324`;
  }

  if (host === "music.apple.com") {
    return `https://embed.music.apple.com${u.pathname}${u.search}`;
  }

  if (host === "bandcamp.com" || host.endsWith(".bandcamp.com")) return null;

  return null;
}

export function serviceName(raw) {
  const url = (raw || "").trim();
  if (!url) return "";
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (host.includes("spotify")) return "Spotify";
    if (host.includes("youtu")) return "YouTube";
    if (host.includes("soundcloud")) return "SoundCloud";
    if (host.includes("apple")) return "Apple Music";
    if (host.includes("bandcamp")) return "Bandcamp";
    return host;
  } catch { return ""; }
}
