
import { Route, Routes } from "react-router-dom";
import Chat from "@/pages/Chat";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";
import Onboarding from "@/pages/Onboarding";
import AIDocument from "@/pages/AIDocument";
import Index from "@/pages/Index";
import VideoConsultation from "@/pages/VideoConsultation";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Chat />} />
      <Route path="/landing" element={<Index />} />
      <Route path="/login" element={<Login />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/ai-document" element={<AIDocument />} />
      <Route path="/video-consultation" element={<VideoConsultation />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
