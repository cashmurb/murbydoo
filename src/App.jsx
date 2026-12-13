import { Routes, Route, Navigate } from "react-router-dom";
import Desktop from "./components/os/Desktop.jsx";
import Portal from "./pages/Portal.jsx";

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
