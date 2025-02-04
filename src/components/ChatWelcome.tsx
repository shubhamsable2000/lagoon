
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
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
    "What are the requirements for extending my current visa status?",
    "Can I work while being on my current visa status?",
    "What are the travel restrictions for my visa status?",
    "How can I change my visa status?",
    "What documents do I need to maintain my visa status?"
  ];

  const visaSpecificQuestions: Record<string, string[]> = {
    'H1B': [
      "What is the H1B cap and lottery process?",
      "How long can I stay in the US on an H1B visa?",
      "Can my spouse work on an H4 visa?",
      "What happens to my H1B if I change jobs?",
      "How can I transition from H1B to green card?"
    ],
    'F1': [
      "What are the OPT requirements and deadlines?",
      "How many hours can I work on F1 visa?",
      "Can I take online classes on F1 visa?",
      "What is the grace period after graduation?",
      "How can I maintain my F1 status?"
    ],
    'B1': [
      "What business activities are allowed on B1 visa?",
      "Can I get paid while on B1 visa?",
      "How long can I stay in the US on B1 visa?",
      "Can I extend my B1 visa stay?",
      "What's the difference between B1 and B2 visa?"
    ],
    'B2': [
      "What activities are allowed on B2 visa?",
      "Can I study while on B2 visa?",
      "How long can I stay in the US on B2 visa?",
      "Can I extend my B2 visa stay?",
      "Can I convert B2 to another visa status?"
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

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 max-w-[100vw] mx-auto">
      <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-medium text-white mb-8 sm:mb-12 animate-fade-in px-4 text-center font-caslon">
        Hi, I'm Donna! How can I help?
      </h1>
      
      <div className="w-full max-w-5xl mx-auto px-4">
        <form onSubmit={handleSubmit} className="relative neo-blur rounded-xl p-2 mb-6">
          <div className="flex items-center gap-2">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 bg-transparent text-white placeholder:text-gray-400 resize-none p-2 focus:outline-none min-h-[40px] text-sm sm:text-base"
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

        {userProfile?.visa_status && faqs.length > 0 && (
          <div className="mb-8 animate-fade-in">
            <h2 className="text-lg text-white/90 mb-4">Frequently Asked Questions for {userProfile.visa_status} Visa Holders:</h2>
            <div className="space-y-2">
              {faqs.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleFAQClick(question)}
                  className="w-full text-left p-3 rounded-lg bg-black/40 hover:bg-chat-primary/20 transition-colors duration-200 text-white/80 hover:text-white text-sm sm:text-base backdrop-blur-sm border border-white/10"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {userProfile?.visa_status && (
          <div className="animate-fade-in">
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
  );
};
