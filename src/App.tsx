
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import Onboarding from "./pages/Onboarding";
import Login from "./pages/Login";
import Chat from "./pages/Chat";
import NotFound from "./pages/NotFound";
import ProfileCompletion from "./pages/ProfileCompletion";

const queryClient = new QueryClient();

const App = () => {
  // Check if user has completed profile
  const hasCompletedProfile = () => {
    const userProfile = sessionStorage.getItem('userProfile');
    return !!userProfile;
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/login" element={<Login />} />
            <Route 
              path="/chat" 
              element={
                hasCompletedProfile() ? (
                  <Chat />
                ) : (
                  <Navigate to="/profile-completion" replace />
                )
              } 
            />
            <Route path="/profile-completion" element={<ProfileCompletion />} />
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;

