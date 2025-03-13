
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChatInput } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';
import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useOpenAIChat } from '@/hooks/useOpenAIChat';

// Define the webkitAudioContext for TypeScript
interface Window {
  webkitAudioContext: typeof AudioContext;
}

const VideoConsultation = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  
  const [isMicActive, setIsMicActive] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  
  // Use our new OpenAI chat hook
  const { messages, isProcessing, sendMessage } = useOpenAIChat();

  // Load user profile
  useEffect(() => {
    const checkUser = async () => {
      try {
        setIsLoading(true);
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          toast({
            title: 'Authentication required',
            description: 'Please log in to access video consultation',
            variant: 'destructive',
          });
          navigate('/login');
          return;
        }
        
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
          
        if (error) {
          throw error;
        }
        
        setUserProfile(profile);
        
        // Send initial welcome message
        const welcomeMessage = `Welcome to your video consultation! I'm Donna, your immigration assistant. How can I help you today?`;
        setMessages([{ text: welcomeMessage, isUser: false }]);
      } catch (error) {
        console.error('Error checking user:', error);
        toast({
          title: 'Error',
          description: 'Failed to load your profile',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    checkUser();
  }, [navigate, toast]);

  // Scroll to bottom of messages when new message arrives
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Initialize audio context
  useEffect(() => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioContext && AudioContextClass) {
        const context = new AudioContextClass();
        setAudioContext(context);
        console.log('Audio context initialized:', context);
      }
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
      toast({
        title: 'Audio initialization failed',
        description: 'Your browser might not support required audio features',
        variant: 'destructive',
      });
    }
    
    return () => {
      if (audioContext) {
        audioContext.close().catch(console.error);
      }
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleMicrophone = async () => {
    try {
      if (isMicActive && stream) {
        // Stop microphone
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
        setIsMicActive(false);
        return;
      }
      
      // Start microphone
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      setStream(micStream);
      setIsMicActive(true);
      
      if (audioContext?.state === 'suspended') {
        await audioContext.resume();
      }
      
      toast({
        title: 'Microphone activated',
        description: 'You can now speak to the assistant',
      });
    } catch (error) {
      console.error('Error toggling microphone:', error);
      toast({
        title: 'Microphone error',
        description: 'Could not access your microphone. Please check permissions.',
        variant: 'destructive',
      });
    }
  };

  const toggleCall = () => {
    if (isCallActive) {
      // End call
      setIsCallActive(false);
      toast({
        title: 'Call ended',
        description: 'Your consultation has ended',
      });
    } else {
      // Start call
      setIsCallActive(true);
      toast({
        title: 'Call started',
        description: 'Your consultation is now active',
      });
    }
  };

  const handleSendMessage = async (message: string) => {
    await sendMessage(message, userProfile);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-chat-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-chat-background to-chat-secondary">
      <div className="border-b border-white/10 p-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-white">Video Consultation with Donna</h1>
        <div className="flex items-center space-x-2">
          <Button
            variant={isMicActive ? "default" : "secondary"}
            size="icon"
            className={isMicActive ? "bg-chat-primary hover:bg-chat-primary/90" : ""}
            onClick={toggleMicrophone}
          >
            {isMicActive ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
          </Button>
          <Button
            variant={isCallActive ? "destructive" : "secondary"}
            size="icon"
            onClick={toggleCall}
          >
            {isCallActive ? <PhoneOff className="h-5 w-5" /> : <Phone className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div
          ref={messagesContainerRef}
          className="h-full overflow-y-auto px-4 py-6 space-y-4"
        >
          {messages.map((message, index) => (
            <ChatMessage
              key={index}
              message={message.text}
              isUser={message.isUser}
              onGetDetailedAnswer={() => {}}
              onRewrite={() => {}}
            />
          ))}
          {isProcessing && (
            <div className="flex items-start space-x-3 text-chat-primary animate-fade-in px-2 sm:px-4">
              <div className="bg-chat-secondary/80 backdrop-blur-sm rounded-lg p-4 max-w-[80%] shadow-lg border border-gray-800/50">
                <div className="flex space-x-1">
                  <div
                    className="w-2 h-2 bg-chat-primary rounded-full animate-bounce"
                    style={{ animationDelay: '0ms' }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-chat-primary rounded-full animate-bounce"
                    style={{ animationDelay: '150ms' }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-chat-primary rounded-full animate-bounce"
                    style={{ animationDelay: '300ms' }}
                  ></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-white/10">
        <ChatInput onSendMessage={handleSendMessage} disabled={isProcessing} />
      </div>
    </div>
  );
};

export default VideoConsultation;
