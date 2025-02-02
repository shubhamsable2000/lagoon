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

  useEffect(() => {
    const fetchUserProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        
        if (profile) {
          setUserProfile(profile);
          // In a real application, you would fetch news based on profile.visa_status
          // For now, we'll use sample data
          setNews([
            {
              title: "H-1B Visa Cap Reached for 2024",
              description: "USCIS announces that the H-1B visa cap for fiscal year 2024 has been reached. Learn about the next steps and alternatives.",
              url: "#",
              imageUrl: "https://images.unsplash.com/photo-1569025743873-ea3a9ade89f9?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
            },
            {
              title: "New STEM OPT Extension Rules",
              description: "Important updates to STEM OPT extension regulations affecting international students in technical fields.",
              url: "#",
              imageUrl: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
            },
            {
              title: "Immigration Fee Updates 2024",
              description: "USCIS announces new fee schedule for various immigration applications and petitions.",
              url: "#",
              imageUrl: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
            },
          ]);
        }
      }
    };

    fetchUserProfile();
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

        {news.length > 0 && (
          <div className="mt-12">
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
      </div>
    </div>
  );
};