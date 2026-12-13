import { ART } from "./artIcons.js";

export default function ArtIcon({ name, size = 30 }) {
  const src = ART[name];
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      draggable={false}
      style={{ display: "block", objectFit: "contain" }}
    />
  );
}
