import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../hooks/useIsMobile.js";
import { useInOS } from "../os/OSContext.js";
import { ScaleContext } from "../os/ScaleContext.js";

const CANVAS_W = 1440;
const CANVAS_H = 1024;

export default function ScaleWrap({ children, variant = "fixed" }) {
  const boxRef = useRef(null);
  const innerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [contentHeight, setContentHeight] = useState(CANVAS_H);
  const isMobile = useIsMobile();
  const inOS = useInOS();

  /* Outside the OS the canvas scales to the viewport, as it always has.
     Inside a window it scales to the window instead, so a page keeps its
     proportions at any window size. */
  useEffect(() => {
    if (isMobile) return;

    const box = () => {
      if (!inOS) return { w: window.innerWidth, h: window.innerHeight };
      const el = boxRef.current;
      return el ? { w: el.clientWidth, h: el.clientHeight } : { w: CANVAS_W, h: CANVAS_H };
    };
    /* In a window we fit the width only. Fitting the height too would shrink
       the page to match 1024px of canvas that is mostly empty, so the text
       comes out small with wide bands of white above and below. Fitting the
       width fills the window and the surplus canvas is simply clipped. */
    const measure = () => {
      const { w, h } = box();
      if (variant !== "fixed") { setScale(Math.min(w / CANVAS_W, 1)); return; }
      setScale(inOS ? Math.min(w / CANVAS_W, 1) : Math.min(w / CANVAS_W, h / CANVAS_H));
    };

    measure();
    window.addEventListener("resize", measure);

    // in a window the box changes without the viewport changing
    let boxObserver;
    if (inOS && boxRef.current && typeof ResizeObserver !== "undefined") {
      boxObserver = new ResizeObserver(measure);
      boxObserver.observe(boxRef.current);
    }

    let contentObserver;
    if (variant !== "fixed" && innerRef.current && typeof ResizeObserver !== "undefined") {
      const node = innerRef.current;
      contentObserver = new ResizeObserver(() => setContentHeight(node.scrollHeight));
      contentObserver.observe(node);
      setContentHeight(node.scrollHeight);
    }

    return () => {
      window.removeEventListener("resize", measure);
      if (boxObserver) boxObserver.disconnect();
      if (contentObserver) contentObserver.disconnect();
    };
  }, [variant, isMobile, inOS]);

  if (isMobile) {
    return (
      <div style={{ width: "100%", minHeight: "100vh", background: "#FFFFFF", fontFamily: "'Kode Mono', monospace", color: "#000000", overflowX: "hidden" }}>
        {children}
      </div>
    );
  }

  const canvas = {
    width: CANVAS_W,
    background: "#FFFFFF",
    position: "relative",
    fontFamily: "'Kode Mono', monospace",
    color: "#000000",
    flexShrink: 0,
    transformOrigin: "top left",
    transform: `scale(${scale})`,
  };

  if (variant === "fluid") {
    return (
      <div
        ref={boxRef}
        style={{ width: "100%", overflow: "hidden", position: "relative", display: "flex", justifyContent: "center", height: contentHeight * scale }}
      >
        <div ref={innerRef} style={{ ...canvas, minHeight: CANVAS_H, paddingBottom: 120 }}>
          <ScaleContext.Provider value={scale}>{children}</ScaleContext.Provider>
        </div>
      </div>
    );
  }

  // fixed: one screenful, centred and scaled to whatever box it is given
  return (
    <div
      ref={boxRef}
      style={{
        width: inOS ? "100%" : "100vw",
        height: inOS ? "100%" : "100vh",
        position: inOS ? "absolute" : "relative",
        inset: inOS ? 0 : undefined,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background: "#FFFFFF",
      }}
    >
      <div style={{
        ...canvas,
        height: CANVAS_H,
        overflow: "hidden",
        transformOrigin: "center center",
        animation: inOS ? "none" : "fadeInPage .5s ease both",
      }}>
        <ScaleContext.Provider value={scale}>{children}</ScaleContext.Provider>
      </div>
    </div>
  );
}
