import { ART } from "./artIcons.js";

/* Draws one of Cashmere's icons. The art already carries its own colours, so
   unlike the drawn line icons it does not follow the window accent. */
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
