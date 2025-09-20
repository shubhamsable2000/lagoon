import { useEffect, useState } from 'react';
import { LogIn } from 'lucide-react';
import { AppHeader } from '@/components/AppHeader';
import { AppSidebar } from '@/components/AppSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { PerplexityChat } from '@/components/perplexity/PerplexityChat';
import { useChat } from '@/hooks/useChat';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

const Chat = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const location = useLocation();

  const {
    messages,
    showWelcome,
    startNewChat,
    handleSendMessage,
    isLoadingResponse,
  } = useChat();

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        setIsAuthenticated(true);
        setUserProfile(session.user);
      } else {
        setIsAuthenticated(false);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error("Error checking user session:", error);
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (location.state?.initialPrompt && location.state.initialPrompt.trim()) {
      const timer = setTimeout(() => {
        handleSendMessage(location.state.initialPrompt);
        navigate(location.pathname, { replace: true });
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [location, handleSendMessage, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden">
        <AppSidebar />
        <div className="flex-1 flex flex-col bg-background min-h-0">
          <div className="sticky top-0 z-50 bg-background border-b border-border h-16 flex-shrink-0">
            <div className="flex items-center justify-between px-4 h-full">
              <AppHeader />
              <div className="flex items-center gap-2">
                {!isAuthenticated && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    onClick={() => navigate('/login')}
                  >
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Button>
                )}
              </div>
            </div>
          </div>

          <PerplexityChat
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoadingResponse}
            showWelcome={showWelcome}
            onNewChat={startNewChat}
            isAuthenticated={isAuthenticated}
          />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Chat;
