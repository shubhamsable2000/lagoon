
import { Button } from "@/components/ui/button";
import { Send, Scale } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

interface ChatWelcomeProps {
  onSendMessage: (message: string) => void;
}

export const ChatWelcome = ({
  onSendMessage
}: ChatWelcomeProps) => {
  const [message, setMessage] = useState("");
  const [userProfile, setUserProfile] = useState<any>(null);
  const { toast } = useToast();
  
  const placeholderSuggestions = [
    "Ask Donna about visa extensions...",
    "Ask Donna about work permits...",
    "Ask Donna about immigration updates..."
  ];

  useEffect(() => {
    let currentIndex = 0;
    const startNewTyping = () => {
      setIsTyping(true);
      setPlaceholderMessage(messages[currentIndex]);
      currentIndex = (currentIndex + 1) % messages.length;

      setTimeout(() => {
        setIsTyping(false);
      }, 3000);
    };
    const interval = setInterval(() => {
      startNewTyping();
    }, 4000);

    startNewTyping();

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          console.error('No session found');
          return;
        }
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
          
        if (profileError) {
          console.error('Error fetching profile:', profileError);
          throw profileError;
        }
        if (profile) {
          console.log('Retrieved profile:', profile);
          setUserProfile(profile);
        }
      } catch (error: any) {
        console.error('Error fetching profile data:', error);
      }
    };
    fetchUserProfile();
  }, [toast]);

  const [placeholderMessage, setPlaceholderMessage] = useState("Ask Donna about visa extensions...");
  const [isTyping, setIsTyping] = useState(true);
  const messages = ["Ask Donna about visa extensions...", "Ask Donna about work permits...", "Ask Donna about immigration updates..."];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  const handleQuestionClick = (question: string) => {
    onSendMessage(question);
  };

  const exampleQuestions = [
    "Am I eligible for a green card?",
    "What are the requirements for an O-1 visa?",
    "How can I transition from H1B to green card?",
    "What visa do I need to start a business in the US?"
  ];

  return <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 max-w-[100vw] mx-auto pt-4">
      <div className="text-center mb-6 sm:mb-8 animate-fade-in pt-4 sm:pt-6">
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-medium text-black mb-4 sm:mb-6 px-4 font-caslon">
          <span className="inline text-4xl font-semibold sm:font-semibold">I'M DONNA!</span>
        </h1>
        <p className="text-black/70 sm:text-sm px-4 md:text-lg text-lg">
          Ask me anything about immigration, visas, or legal requirements
        </p>
      </div>

      <div className="w-full max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-center space-x-2 text-white/80 mb-6">
          <Scale className="w-4 h-4 animate-pulse text-chat-primary" />
          <span className="text-sm">
            Talk with top lawyers{" "}
            <span className="inline-flex bg-chat-primary/20 text-chat-primary px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap">
              Coming Soon
            </span>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mb-6">
          <div className="relative">
            <Input 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border-2 border-white/60 hover:border-white/80 focus:border-white bg-black/50 backdrop-blur-md text-white placeholder:text-white/50 rounded-xl shadow-lg h-12 transition-all duration-300"
              placeholder={placeholderMessage}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (message.trim()) {
                    onSendMessage(message.trim());
                    setMessage('');
                  }
                }
              }}
            />
            <Button
              type="submit"
              size="icon"
              className="absolute right-2 top-2 bg-white text-black hover:bg-white/90 h-8 w-8"
              disabled={!message.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>

        <div className="relative w-full overflow-hidden h-8 mb-8">
          <div className="absolute whitespace-nowrap animate-marquee">
            {exampleQuestions.map((question, index) => (
              <button
                key={`first-${index}`}
                onClick={() => handleQuestionClick(question)}
                className="inline-block mx-4 text-white hover:text-chat-primary transition-colors cursor-pointer"
              >
                {question}
              </button>
            ))}
          </div>
          <div className="absolute whitespace-nowrap animate-marquee2" style={{
            left: '100%'
          }}>
            {exampleQuestions.map((question, index) => (
              <button
                key={`second-${index}`}
                onClick={() => handleQuestionClick(question)}
                className="inline-block mx-4 text-white hover:text-chat-primary transition-colors cursor-pointer"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>;
};
