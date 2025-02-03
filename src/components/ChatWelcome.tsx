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

export const ChatWelcome = ({ onSendMessage }: ChatWelcomeProps) => {
  const [message, setMessage] = useState("");
  const [news, setNews] = useState<NewsItem[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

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

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 max-w-[100vw] mx-auto relative">
      {/* Add a gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#221F26] to-[#141821] opacity-95" />
      
      <div className="relative z-10 w-full max-w-5xl mx-auto">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-white mb-8 sm:mb-12 animate-fade-in px-4 text-center">
          Hi, I'm Donna! Need immigration help?
        </h1>
        
        <div className="w-full max-w-5xl mx-auto px-4">
          <form onSubmit={handleSubmit} className="relative glass-morphism rounded-xl p-2 mb-12 bg-[#221F26]/40 backdrop-blur-xl border border-white/10">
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

          {userProfile?.visa_status && (
            <div className="animate-fade-in relative z-10">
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