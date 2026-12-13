import { createContext, useContext } from "react";

export const OSContext = createContext(false);
export const useInOS = () => useContext(OSContext);
