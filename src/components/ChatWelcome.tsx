
import { Button } from "@/components/ui/button";
import { Send, Scale } from "lucide-react";
import { useState, useEffect } from "react";
import { ImmigrationNewsGrid } from "./ImmigrationNewsGrid";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ChatWelcomeProps {
  onSendMessage: (message: string) => void;
  isGuestMode?: boolean;
}

interface NewsItem {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
}

const getFAQsByVisaStatus = (visaStatus: string): string[] => {
  const commonQuestions = [
    "How to extend my visa?",
    "Can I work on my visa?"
  ];

  const visaSpecificQuestions: Record<string, string[]> = {
    'H1B': [
      "How long can I stay in the US?",
      "Can my spouse work on H4?"
    ],
    'F1': [
      "OPT requirements?",
      "Work hours limit?"
    ],
    'B1': [
      "Allowed business activities?",
      "Payment restrictions?"
    ],
    'B2': [
      "Tourist visa duration?",
      "Can I study on B2?"
    ]
  };

  return visaSpecificQuestions[visaStatus] || commonQuestions;
};

export const ChatWelcome = ({ onSendMessage, isGuestMode = false }: ChatWelcomeProps) => {
  const [message, setMessage] = useState("");
  const [news, setNews] = useState<NewsItem[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [faqs, setFaqs] = useState<string[]>([]);
  const [placeholderMessage, setPlaceholderMessage] = useState("Ask Donna about visa extensions...");
  const [isTyping, setIsTyping] = useState(true);

  const messages = [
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
      
      // Wait for typing animation to complete before starting fade out
      setTimeout(() => {
        setIsTyping(false);
      }, 3000);
    };

    const interval = setInterval(() => {
      startNewTyping();
    }, 4000); // Total cycle time (3s typing + 1s pause)

    startNewTyping(); // Start first typing animation immediately

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Skip profile fetching for guest mode
    if (isGuestMode) {
      console.log('Using guest mode in ChatWelcome');
      setIsLoading(false);
      setFaqs(getFAQsByVisaStatus('unknown'));
      return;
    }
    
    const fetchUserProfileAndNews = async () => {
      try {
        setIsLoading(true);
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          console.error('No session found');
          setIsLoading(false);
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
          setFaqs(getFAQsByVisaStatus(profile.visa_status));
          
          const { data: newsData, error: newsError } = await supabase.functions.invoke('fetch-immigration-news', {
            body: { visa_status: profile.visa_status }
          });

          if (newsError) {
            console.error('Error fetching news:', newsError);
            throw newsError;
          }

          if (newsData?.news) {
            setNews(newsData.news.map((item: any) => ({
              title: item.title,
              description: item.description,
              url: item.url,
              imageUrl: item.image_url
            })));
          }
        }
      } catch (error: any) {
        console.error('Error fetching data:', error);
        toast({
          title: "Error",
          description: "Failed to load immigration news. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfileAndNews();
  }, [toast, isGuestMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  const handleFAQClick = (question: string) => {
    onSendMessage(question);
  };

  const exampleQuestions = [
    "How can I extend my visa?",
    "What are the requirements for a work permit?",
    "Can my spouse work on my visa?",
  ];

  const handleQuestionClick = (question: string) => {
    onSendMessage(question);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 max-w-[100vw] mx-auto">
      <div className="text-center mb-8 sm:mb-12 animate-fade-in pt-8 sm:pt-12">
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-medium text-white mb-4 sm:mb-6 px-4 font-caslon">
          <span className="sm:font-medium inline">Hi, I'm Donna! How can I help?</span>
        </h1>
        <p className="text-white/70 text-xs sm:text-sm md:text-base px-4">
          Ask me anything about immigration, visas, or legal requirements
        </p>
        {isGuestMode && (
          <p className="text-chat-primary/90 text-xs sm:text-sm mt-2 px-4">
            You're in guest mode. Your conversations will be saved to your browser for this session.
          </p>
        )}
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

        <form onSubmit={handleSubmit} className="relative neo-blur rounded-xl p-3 mb-6">
          <div className="flex items-center gap-2">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={placeholderMessage}
              className={`flex-1 bg-transparent text-white placeholder:text-gray-400 resize-none p-2 focus:outline-none min-h-[40px] text-sm sm:text-base ${isTyping ? 'animate-typing' : ''}`}
              rows={1}
              onKeyDown={(e) => {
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
              className="bg-chat-primary hover:bg-chat-primary/90 h-8 w-8 sm:h-9 sm:w-9 self-end mb-1 mr-1"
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
          <div className="absolute whitespace-nowrap animate-marquee2" style={{ left: '100%' }}>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 sm:mt-8">
          {faqs.length > 0 && (
            <div className="animate-fade-in hidden md:block">
              <h2 className="text-lg text-white/90 mb-4">Popular Questions:</h2>
              <div className="space-y-3">
                {faqs.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleFAQClick(question)}
                    className="w-full text-left p-3 rounded-lg bg-black/40 hover:bg-chat-primary/20 transition-colors duration-200 text-white/80 hover:text-white text-sm backdrop-blur-sm border border-white/10"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {userProfile?.visa_status && !isGuestMode && (
            <div className="animate-fade-in px-2 sm:px-0">
              <h2 className="text-lg text-white/90 mb-4">Latest Immigration Updates</h2>
              <ImmigrationNewsGrid
                news={news}
                visaStatus={userProfile.visa_status}
                onAskQuestion={onSendMessage}
                isLoading={isLoading}
              />
            </div>
          )}
          
          {isGuestMode && (
            <div className="animate-fade-in px-2 sm:px-0">
              <h2 className="text-lg text-white/90 mb-4">Guest Mode Features</h2>
              <div className="space-y-3">
                <div className="p-4 rounded-lg bg-black/40 border border-white/10">
                  <h3 className="text-chat-primary font-medium mb-2">Create an Account</h3>
                  <p className="text-white/80 text-sm mb-3">
                    Sign up to save your chat history and get personalized immigration guidance.
                  </p>
                  <Button
                    className="w-full bg-chat-primary hover:bg-chat-primary/90"
                    onClick={() => window.location.href = '/login'}
                  >
                    Sign In / Register
                  </Button>
                </div>
                <div className="p-4 rounded-lg bg-black/40 border border-white/10">
                  <h3 className="text-white/90 font-medium mb-2">Guest Mode Limitations</h3>
                  <ul className="text-white/70 text-sm space-y-1 list-disc list-inside">
                    <li>Limited conversation history</li>
                    <li>No personalized visa recommendations</li>
                    <li>No access to document analysis tools</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
