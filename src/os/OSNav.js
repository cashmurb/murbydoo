import { createContext, useContext } from "react";

/* Lets a page inside a window open another window instead of navigating the
   whole site. It is null outside the OS, so a page can fall back to normal
   routing and keep working as a standalone route. */
export const OSNavContext = createContext(null);
export const useOSNav = () => useContext(OSNavContext);
