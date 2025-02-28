
import { MessageSquarePlus, Library, ExternalLink, LogOut, Settings, ChevronDown, FileText, LogIn } from "lucide-react";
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

  useEffect(() => {
    loadSavedChats();
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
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
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-chat-accent/10"
            onClick={() => window.location.href = '/'}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <Sidebar className="w-72 border-r border-chat-accent/10 bg-black text-chat-foreground mt-0">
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
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isLibraryOpen ? 'transform rotate-180' : ''}`} />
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
