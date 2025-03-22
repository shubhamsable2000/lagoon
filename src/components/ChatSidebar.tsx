
import { MessageSquarePlus, Library, LogIn, Bot, X, Plus, Newspaper } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "./ui/sidebar";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar } from "./ui/avatar";
import { WaitlistModal } from "./WaitlistModal";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import { ImmigrationNewsCard } from "./ImmigrationNewsCard";
import { useToast } from "@/hooks/use-toast";

interface SavedChat {
  conversation_title: string;
  conversation_id: string;
}

interface NewsItem {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
}

export function ChatSidebar({ 
  onNewChat, 
  onChatSelect,
  isGuestMode,
  guestId 
}: { 
  onNewChat: () => void;
  onChatSelect: (conversationId: string) => void;
  isGuestMode?: boolean;
  guestId?: string;
}) {
  const [savedChats, setSavedChats] = useState<SavedChat[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isWaitlistModalOpen, setIsWaitlistModalOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(true);
  const [isNewsOpen, setIsNewsOpen] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoadingNews, setIsLoadingNews] = useState(false);
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { toast } = useToast();

  useEffect(() => {
    loadUserProfile();
    loadSavedChats();
  }, [isGuestMode, guestId]);

  const loadUserProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profile) {
        setUserProfile(profile);
        fetchImmigrationNews(profile.visa_status);
      }
    } catch (error) {
      console.error("Error loading user profile:", error);
    }
  };

  const fetchImmigrationNews = async (visaStatus: string) => {
    if (!visaStatus) return;
    
    try {
      setIsLoadingNews(true);
      const { data: newsData, error } = await supabase.functions.invoke('fetch-immigration-news', {
        body: { visa_status: visaStatus }
      });
      
      if (error) {
        console.error('Error fetching news:', error);
        toast({
          title: "Error",
          description: "Failed to load immigration news. Please try again later.",
          variant: "destructive"
        });
        return;
      }
      
      if (newsData?.news) {
        setNews(newsData.news.map((item: any) => ({
          title: item.title,
          description: item.description,
          url: item.url,
          imageUrl: item.image_url
        })));
      }
    } catch (error) {
      console.error('Error in fetchImmigrationNews:', error);
    } finally {
      setIsLoadingNews(false);
    }
  };

  const loadSavedChats = async () => {
    try {
      if (isGuestMode && guestId) {
        return;
      }
    
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: chats, error } = await supabase
        .from('chat_messages')
        .select('conversation_id, message, is_user_message')
        .eq('user_id', session.user.id)
        .eq('is_user_message', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading chats:', error);
        return;
      }

      const uniqueChats = Array.from(
        new Map(
          chats?.map(chat => [chat.conversation_id, {
            conversation_id: chat.conversation_id,
            conversation_title: chat.message?.length > 30 
              ? chat.message.substring(0, 30) + '...'
              : chat.message
          }])
        ).values()
      );

      setSavedChats(uniqueChats?.slice(0, 5) || []);
    } catch (error) {
      console.error('Error loading saved chats:', error);
    }
  };

  const renderGuestFooter = () => (
    <div className="p-4 space-y-3">
      <div className="mb-4 text-sm text-gray-400">
        Sign in to get personalized answers, save your conversations and access your chat history
      </div>
      <Button
        variant="default"
        className="w-full bg-cyan-500 hover:bg-cyan-600 text-black font-semibold rounded-md py-6"
        onClick={() => navigate('/login?signup=true')}
      >
        Sign Up
      </Button>
      <Button
        variant="outline"
        className="w-full border-gray-700 bg-gray-800 text-white hover:bg-gray-700 rounded-md py-6"
        onClick={() => navigate('/login')}
      >
        <LogIn className="mr-2 h-4 w-4" />
        Log in
      </Button>
    </div>
  );

  const renderAuthenticatedFooter = () => (
    <div className="p-4 space-y-4">
      {userProfile && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <div className="bg-chat-primary/20 text-chat-primary w-full h-full flex items-center justify-center text-sm font-medium">
                {userProfile.name?.[0]?.toUpperCase() || 'U'}
              </div>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-chat-foreground">
                {userProfile.name}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderMobileGuestView = () => (
    <div className="flex flex-col h-full p-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white">Guest Mode</h2>
        <Button
          variant="ghost"
          size="icon"
          className="text-white"
          onClick={() => {/* Mobile menu is controlled by the parent component */}}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <Bot className="h-16 w-16 text-chat-primary opacity-70" />
        <h3 className="text-lg font-medium text-white text-center">
          You're in Guest Mode
        </h3>
        <p className="text-center text-white/80 px-4 mb-2">
          Sign in to get personalized answers based on your visa status, save your conversations, and access your chat history.
        </p>
        <div className="flex flex-col w-full gap-3 mt-2">
          <Button
            className="w-full bg-chat-primary hover:bg-chat-primary/90 text-white"
            onClick={() => navigate('/login?signup=true')}
          >
            Sign Up
          </Button>
          <Button
            variant="outline"
            className="w-full border-gray-700 bg-gray-800 text-white hover:bg-gray-700"
            onClick={() => navigate('/login')}
          >
            <LogIn className="mr-2 h-4 w-4" />
            Log In
          </Button>
        </div>
      </div>
    </div>
  );

  console.log("User profile state:", userProfile);

  return (
    <>
      <Sidebar className="w-64 border-r border-chat-accent/10 bg-[#221F26] text-chat-foreground mt-0">
        <div className="sticky top-0 z-10 p-3 bg-[#221F26] border-b border-gray-800">
          <Button
            variant="outline"
            onClick={onNewChat}
            className="w-full justify-start gap-2 rounded-lg py-4 bg-gradient-to-r from-purple-800/50 to-indigo-800/50 hover:from-purple-700/60 hover:to-indigo-700/60 border-2 border-white/30 text-white shadow-md transition-all duration-300"
          >
            <MessageSquarePlus className="h-5 w-5" />
            <span className="text-sm font-medium">New Chat</span>
          </Button>
        </div>

        <SidebarHeader className="p-3">
          <Button
            variant="ghost"
            onClick={onNewChat}
            className="w-full justify-start gap-2 rounded-lg px-3 py-3 text-chat-foreground bg-chat-accent/10 hover:bg-chat-accent/20 hover:text-chat-primary transition-colors border-2 border-white/20"
          >
            <MessageSquarePlus className="h-5 w-5" />
            <span className="text-sm font-medium">New Chat</span>
          </Button>
        </SidebarHeader>
        <SidebarContent className="overflow-y-auto">
          <SidebarMenu>
            {userProfile && (
              <>
                <Collapsible
                  open={isLibraryOpen}
                  onOpenChange={setIsLibraryOpen}
                  className="w-full"
                >
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      className="w-full justify-between px-4 py-2 text-sm font-normal text-chat-foreground hover:bg-chat-accent/10 hover:text-chat-primary transition-colors mb-2"
                    >
                      <div className="flex items-center gap-3">
                        <Library className="h-4 w-4" />
                        <span>Library</span>
                      </div>
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-1 px-4">
                    {savedChats.map((chat) => (
                      <Button
                        key={chat.conversation_id}
                        variant="ghost"
                        onClick={() => onChatSelect(chat.conversation_id)}
                        className="w-full justify-start px-4 py-2 text-sm font-normal text-chat-foreground/80 hover:bg-chat-accent/10 hover:text-chat-primary transition-colors"
                      >
                        {chat.conversation_title || 'New Chat'}
                      </Button>
                    ))}
                  </CollapsibleContent>
                </Collapsible>

                <Collapsible
                  open={isNewsOpen}
                  onOpenChange={setIsNewsOpen}
                  className="w-full mt-4"
                >
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      className="w-full justify-between px-4 py-2 text-sm font-normal text-chat-foreground hover:bg-chat-accent/10 hover:text-chat-primary transition-colors mb-2"
                    >
                      <div className="flex items-center gap-3">
                        <Newspaper className="h-4 w-4" />
                        <span>Immigration Updates</span>
                      </div>
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-3 px-4 py-2">
                    {isLoadingNews ? (
                      <div className="flex justify-center py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-chat-primary"></div>
                      </div>
                    ) : news.length > 0 ? (
                      news.map((item, index) => (
                        <ImmigrationNewsCard 
                          key={`news-${index}`} 
                          news={item} 
                        />
                      ))
                    ) : (
                      <div className="text-sm text-chat-foreground/60 text-center py-2">
                        No updates available
                      </div>
                    )}
                  </CollapsibleContent>
                </Collapsible>
              </>
            )}
          </SidebarMenu>
        </SidebarContent>
        <div className="flex-1" />
        <SidebarFooter>
          {userProfile ? renderAuthenticatedFooter() : renderGuestFooter()}
        </SidebarFooter>
      </Sidebar>
      <WaitlistModal 
        open={isWaitlistModalOpen} 
        onOpenChange={setIsWaitlistModalOpen}
      />
    </>
  );
}
