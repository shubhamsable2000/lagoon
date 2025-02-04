import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";

const Index = () => {
  const navigate = useNavigate();

  const handleAskDonna = () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C]">
      <AppHeader showLogout={false} />
      
      <main className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[calc(100vh-140px)]">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 font-caslon">
            Your Immigration Journey Made Simple
          </h1>
          <p className="text-lg sm:text-xl text-gray-300 mb-8">
            Get instant answers to your immigration questions with our AI-powered assistant
          </p>
          
          <Button
            onClick={handleAskDonna}
            className="bg-chat-primary hover:bg-chat-primary/90 text-white px-8 py-6 rounded-lg text-lg font-semibold transition-all duration-300 transform hover:scale-105"
          >
            Ask Donna
          </Button>
        </div>
      </main>

      <AppFooter />
    </div>
  );
};

export default Index;