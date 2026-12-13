import { createContext, useContext } from "react";

/* True for anything rendered inside a window. Lets a page that normally draws
   its own nav header skip it, since the taskbar is the navigation here. */
export const OSContext = createContext(false);
export const useInOS = () => useContext(OSContext);
