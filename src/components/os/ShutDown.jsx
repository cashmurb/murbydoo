import { useEffect, useState } from "react";

/* What you get after Shut Down, or after typing bye in the terminal. The old
   machines put up a black screen and a line of text, and waited. This does
   the same, and boots again on any click or key. */

export default function ShutDown({ onBoot }) {
  const [lit, setLit] = useState(false);

  // a beat of pure black first, the way a screen takes a moment to settle
  useEffect(() => {
    const t = setTimeout(() => setLit(true), 450);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const wake = () => onBoot();
    window.addEventListener("keydown", wake);
    return () => window.removeEventListener("keydown", wake);
  }, [onBoot]);

  return (
    <div
      onClick={onBoot}
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "#000",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 18,
        fontFamily: "Kode Mono, ui-monospace, monospace",
        cursor: "pointer", userSelect: "none",
        textAlign: "center", padding: 24,
      }}
    >
      <div style={{ opacity: lit ? 1 : 0, transition: "opacity .9s ease", display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontSize: 17, color: "#D96614", letterSpacing: 0.5 }}>
          It is now safe to turn off your computer.
        </div>
        <div style={{ fontSize: 13, color: "#8c8278", lineHeight: 1.7 }}>
          thanks for stopping by.
        </div>
        <div style={{ fontSize: 11, color: "#4a443e", marginTop: 20 }}>
          click anywhere to boot again
        </div>
      </div>
    </div>
  );
}
