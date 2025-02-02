import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { useState, useEffect } from "react";
import { ImmigrationNewsCard } from "./ImmigrationNewsCard";
import { supabase } from "@/integrations/supabase/client";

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

  useEffect(() => {
    const fetchUserProfileAndNews = async () => {
      try {
        setIsLoading(true);
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          // Fetch user profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile) {
            setUserProfile(profile);
            
            // Fetch news based on visa status
            const { data: newsData } = await supabase.functions.invoke('fetch-immigration-news', {
              body: { visa_status: profile.visa_status }
            });

            if (newsData?.news) {
              setNews(newsData.news.map((item: any) => ({
                title: item.title,
                description: item.description,
                url: item.url,
                imageUrl: item.image_url
              })));
            }
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfileAndNews();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 max-w-[100vw] mx-auto">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-white mb-8 sm:mb-12 animate-fade-in px-4 text-center">
        What do you want to know?
      </h1>
      
      <div className="w-full max-w-3xl mx-auto px-4">
        <form onSubmit={handleSubmit} className="relative glass-morphism rounded-xl p-2">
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

        {!isLoading && news.length > 0 && (
          <div className="mt-12 animate-slide-up">
            <h2 className="text-lg sm:text-xl font-medium text-white mb-4 px-2">
              Latest Immigration Updates
              {userProfile?.visa_status && (
                <span className="text-chat-primary text-sm ml-2">
                  for {userProfile.visa_status}
                </span>
              )}
            </h2>
            <div className="space-y-4">
              {news.map((item, index) => (
                <ImmigrationNewsCard key={index} news={item} />
              ))}
            </div>
          </div>
        )}

        {!isLoading && news.length === 0 && (
          <div className="mt-12 text-center space-y-4">
            <p className="text-gray-400">
              {userProfile?.visa_status ? (
                <>
                  No recent updates found for {userProfile.visa_status} visa holders. 
                  <br />
                  Feel free to ask any questions about immigration policies or requirements!
                </>
              ) : (
                "Loading your immigration updates..."
              )}
            </p>
            <Button
              onClick={() => onSendMessage("What are the latest immigration policy changes?")}
              variant="secondary"
              className="mt-4"
            >
              Ask about policy changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};