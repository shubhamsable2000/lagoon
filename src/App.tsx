
import { Route, Routes } from "react-router-dom";
import { Chat } from "@/pages/Chat";
import { Index } from "@/pages/Index";
import { Login } from "@/pages/Login";
import { NotFound } from "@/pages/NotFound";
import { Onboarding } from "@/pages/Onboarding";
import { AIDocument } from "@/pages/AIDocument";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/login" element={<Login />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/ai-document" element={<AIDocument />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
