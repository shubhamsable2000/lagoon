import { MessageSquarePlus, Library, FileText, LogIn, Bot } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "./ui/sidebar";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar } from "./ui/avatar";
import { WaitlistModal } from "./WaitlistModal";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";

interface SavedChat {
  conversation_title: string;
  conversation_id: string;
}

export function ChatSidebar({ 
  onNewChat, 
  onChatSelect 
}: { 
  onNewChat: () => void;
  onChatSelect: (conversationId: string) => void;
}) {
  const [savedChats, setSavedChats] = useState<SavedChat[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isWaitlistModalOpen, setIsWaitlistModalOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(true);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  useEffect(() => {
    loadUserProfile();
    loadSavedChats();
  }, []);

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
      }
    } catch (error) {
      console.error("Error loading user profile:", error);
    }
  };

  const loadSavedChats = async () => {
    try {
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
  
  // New component for rendering guest mode sidebar content
  const renderGuestContent = () => (
    <div className="flex flex-col h-full">
      <SidebarHeader className="p-4">
        <Button
          variant="ghost"
          onClick={onNewChat}
          className="glass-morphism w-full justify-start gap-2 rounded-lg px-4 py-4 text-chat-foreground hover:bg-chat-accent/20 hover:text-chat-primary transition-colors"
        >
          <MessageSquarePlus className="h-4 w-4" />
          <span className="text-sm font-medium">New Chat</span>
        </Button>
      </SidebarHeader>
      
      <SidebarContent className="flex-1 flex flex-col items-center justify-center">
        <div className="space-y-4 text-center p-4">
          <Bot className="h-16 w-16 mx-auto text-chat-primary opacity-60" />
          <h3 className="text-xl font-semibold text-white">
            Guest Mode
          </h3>
          <p className="text-white/70 text-sm max-w-[250px] mx-auto">
            Sign in to get personalized responses, save your conversations and access your chat history
          </p>
          {isMobile && (
            <div className="pt-4 space-y-3">
              <Button
                variant="default"
                className="w-full bg-[#5D5293] hover:bg-[#7369a8] text-white font-semibold rounded-md py-6"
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
          )}
        </div>
      </SidebarContent>
      
      <SidebarFooter>
        {renderGuestFooter()}
      </SidebarFooter>
    </div>
  );

  // Add console log to check user authentication state
  console.log("User profile state:", userProfile);

  return (
    <>
      <Sidebar className="w-72 border-r border-chat-accent/10 bg-black text-chat-foreground mt-0">
        {userProfile ? (
          <>
            <SidebarHeader className="p-4">
              <Button
                variant="ghost"
                onClick={onNewChat}
                className="glass-morphism w-full justify-start gap-2 rounded-lg px-4 py-4 text-chat-foreground hover:bg-chat-accent/20 hover:text-chat-primary transition-colors"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span className="text-sm font-medium">New Chat</span>
              </Button>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                <Button
                  variant="ghost"
                  onClick={() => navigate('/ai-document')}
                  className="w-full justify-start gap-2 px-4 py-2 text-sm font-normal text-chat-foreground hover:bg-chat-accent/10 hover:text-chat-primary transition-colors mb-2"
                >
                  <FileText className="h-4 w-4" />
                  <span>AI Document</span>
                </Button>

                {userProfile && (
                  <div>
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
                  </div>
                )}
              </SidebarMenu>
            </SidebarContent>
            <div className="flex-1" />
            <SidebarFooter>
              {renderAuthenticatedFooter()}
            </SidebarFooter>
          </>
        ) : (
          renderGuestContent()
        )}
      </Sidebar>
      <WaitlistModal 
        open={isWaitlistModalOpen} 
        onOpenChange={setIsWaitlistModalOpen}
      />
    </>
  );
}
