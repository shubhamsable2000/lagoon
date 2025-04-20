import { Route, Routes } from "react-router-dom";
import Chat from "@/pages/Chat";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";
import Onboarding from "@/pages/Onboarding";
import AIDocument from "@/pages/AIDocument";
import Index from "@/pages/Index";
import VideoConsultation from "@/pages/VideoConsultation";
import ImmigrationNews from "@/pages/ImmigrationNews";
import AboutUs from "@/pages/AboutUs";
import HowItWorks from "@/pages/HowItWorks";
import PrivacyPolicy from "@/pages/PrivacyPolicy";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/login" element={<Login />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/ai-document" element={<AIDocument />} />
      <Route path="/video-consultation" element={<VideoConsultation />} />
      <Route path="/immigration-news" element={<ImmigrationNews />} />
      <Route path="/about-us" element={<AboutUs />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/save-money" element={<HowItWorks />} /> 
      <Route path="/why-we-started" element={<AboutUs />} />
      <Route path="/faq" element={<HowItWorks />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
