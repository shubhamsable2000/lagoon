
import { Button } from "@/components/ui/button";
import { Send, Scale } from "lucide-react";
import { useState, useEffect } from "react";
import { ImmigrationNewsGrid } from "./ImmigrationNewsGrid";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ChatWelcomeProps {
  onSendMessage: (message: string) => void;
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

export const ChatWelcome = ({ onSendMessage }: ChatWelcomeProps) => {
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
    const fetchUserProfileAndNews = async () => {
      try {
        setIsLoading(true);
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
  }, [toast]);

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
        <h1 className="text-3xl sm:text-3xl md:text-4xl lg:text-5xl font-medium text-white mb-4 sm:mb-6 px-4 font-caslon">
          <span className="block font-bold sm:font-medium">Hi, I'm Donna!</span>
          <span className="block mt-2 font-bold sm:font-medium">How can I help?</span>
        </h1>
        <p className="text-white/70 text-sm sm:text-base px-4">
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
          {userProfile?.visa_status && faqs.length > 0 && (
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

          {userProfile?.visa_status && (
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
        </div>
      </div>
    </div>
  );
};

