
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

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 max-w-[100vw] mx-auto pt-4 bg-white">
      <div className="text-center mb-10 sm:mb-12 animate-fade-in pt-6 sm:pt-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-black mb-6 sm:mb-8 px-4 font-caslon">
          <span className="inline text-5xl font-bold sm:font-bold">I'M DONNA!</span>
        </h1>
        <p className="text-black/80 sm:text-lg px-4 md:text-xl text-xl max-w-xl mx-auto">
          Ask me anything about immigration, visas, or legal requirements
        </p>
      </div>

      <div className="w-full max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-center space-x-2 text-black/70 mb-8">
          <Scale className="w-5 h-5 animate-pulse text-black" />
          <span className="text-sm md:text-base">
            Talk with top lawyers{" "}
            <span className="inline-flex bg-black/10 text-black px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap">
              Coming Soon
            </span>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mb-10">
          <div className="relative">
            <Input 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border-2 border-black/30 hover:border-black/50 focus:border-black bg-white/90 backdrop-blur-md text-black placeholder:text-black/50 rounded-xl shadow-md h-14 transition-all duration-300 px-4 text-lg"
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
              className="absolute right-3 top-3 bg-black text-white hover:bg-black/80 h-8 w-8"
              disabled={!message.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>

        <div className="relative w-full overflow-hidden h-10 mb-12">
          <div className="absolute whitespace-nowrap animate-marquee">
            {exampleQuestions.map((question, index) => (
              <button
                key={`first-${index}`}
                onClick={() => handleQuestionClick(question)}
                className="inline-block mx-4 text-black/80 hover:text-black font-medium transition-colors cursor-pointer"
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
                className="inline-block mx-4 text-black/80 hover:text-black font-medium transition-colors cursor-pointer"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
