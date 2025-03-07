
import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { VoiceChat } from '@/components/VoiceChat';
import { useChat } from '@/hooks/useChat';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const VoiceChatPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const {
    messages,
    isLoadingResponse,
    handleSendMessage,
  } = useChat();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error("Session check error:", error);
        toast({
          title: "Authentication Error",
          description: "Please sign in to continue.",
          variant: "destructive",
        });
        navigate('/login');
        return;
      }

      if (!session?.user) {
        navigate('/login');
        return;
      }

      // Check if user has a complete profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, is_onboarded, visa_status, country_of_origin')
        .eq('id', session.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Profile check error:", profileError);
        toast({
          title: "Error",
          description: "Could not verify profile status.",
          variant: "destructive",
        });
        navigate('/login');
        return;
      }

      // If no profile exists or profile is incomplete, redirect to onboarding
      if (!profile || !profile.is_onboarded || !profile.visa_status || !profile.country_of_origin) {
        toast({
          title: "Profile Incomplete",
          description: "Please complete your profile to continue.",
          duration: 5000,
        });
        navigate('/onboarding');
        return;
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error("Profile check error:", error);
      navigate('/login');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-chat-primary"></div>
      </div>
    );
  }

  const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary">
      <div className="fixed top-0 w-full bg-chat-background/80 backdrop-blur-md z-10 border-b border-white/10">
        <AppHeader />
      </div>
      
      <div className="container mx-auto pt-24 pb-16 px-4">
        <h1 className="text-3xl font-bold text-white mb-8 text-center">
          Voice Consultation with Donna
        </h1>
        
        <div className="bg-black/30 backdrop-blur-sm border border-white/5 rounded-xl p-6 max-w-5xl mx-auto">
          <VoiceChat 
            onSendMessage={handleSendMessage}
            lastMessage={lastMessage}
            isProcessing={isLoadingResponse}
          />
        </div>
      </div>
    </div>
  );
};

export default VoiceChatPage;
