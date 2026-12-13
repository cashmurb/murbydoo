import { createContext, useContext } from "react";

export const OSNavContext = createContext(null);
export const useOSNav = () => useContext(OSNavContext);
