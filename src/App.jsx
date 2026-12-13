import { Routes, Route, Navigate } from "react-router-dom";
import Desktop from "./components/os/Desktop.jsx";
import Portal from "./pages/Portal.jsx";

/* The desktop owns every route it knows about, so one Desktop instance stays
   mounted and windows survive navigation. The routes below sit outside the OS
   on purpose: the portal is an admin screen, and topic and notes pages are
   long reads reached from inside the brain graph. */
function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />

      <Route path="/portal" element={<Portal />} />
      <Route path="*" element={<Desktop />} />
    </Routes>
  );
}

export default App;
