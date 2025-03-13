
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { VideoInterface } from "@/components/VideoInterface";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Bot, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

const VideoConsultation = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        setIsLoading(false);
        setIsAuthenticated(false);
        return;
      }

      setIsAuthenticated(true);
      setIsLoading(false);
    } catch (error) {
      console.error('Auth check error:', error);
      setIsLoading(false);
      setIsAuthenticated(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-chat-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary flex flex-col">
      <div className="border-b border-white/10">
        <AppHeader />
      </div>

      {isAuthenticated ? (
        <div className="flex-1 flex flex-col">
          <VideoInterface />
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="max-w-md w-full bg-black/40 backdrop-blur-md p-8 rounded-xl border border-white/10 text-center">
            <Bot className="h-16 w-16 mx-auto text-chat-primary mb-6" />
            <h2 className="text-2xl font-semibold text-white mb-4">Sign in to Talk with Donna</h2>
            <p className="text-white/70 mb-8">
              Sign in to get personalized assistance from Donna through a video consultation.
            </p>
            <div className="space-y-4">
              <Button 
                className="w-full bg-chat-primary hover:bg-chat-primary/90 text-white"
                onClick={() => navigate('/login?signup=true')}
              >
                Sign Up
              </Button>
              <Button
                variant="outline"
                className="w-full border-gray-700 bg-gray-800 text-white hover:bg-gray-700"
                onClick={() => navigate('/login')}
              >
                <LogIn className="mr-2 h-4 w-4" />
                Log In
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoConsultation;
