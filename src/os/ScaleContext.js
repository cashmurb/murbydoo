import { createContext, useContext } from "react";

/* The scale the page canvas ended up at. Anything that maps pointer positions
   into canvas space divides by this, so it reads the same number ScaleWrap
   settled on rather than measuring the viewport again. */
export const ScaleContext = createContext(1);
export const useCanvasScale = () => useContext(ScaleContext);
