
import { Route, Routes, Navigate } from "react-router-dom";
import Chat from "@/pages/Chat";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";
import Onboarding from "@/pages/Onboarding";
import AIDocument from "@/pages/AIDocument";
import Index from "@/pages/Index";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/landing" replace />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/landing" element={<Index />} />
      <Route path="/login" element={<Login />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/ai-document" element={<AIDocument />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
