import { MessageSquarePlus } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface ChatSidebarProps {
  onNewChat: () => void;
  currentConversationId?: string;
}

interface Conversation {
  id: string;
  title: string;
}

export function ChatSidebar({ onNewChat, currentConversationId }: ChatSidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const { data: messages, error } = await supabase
        .from('chat_messages')
        .select('conversation_id, conversation_title')
        .not('conversation_id', 'is', null)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Remove duplicates and get unique conversations
      const uniqueConversations = messages?.reduce((acc: Conversation[], message) => {
        if (
          message.conversation_id &&
          message.conversation_title &&
          !acc.some(conv => conv.id === message.conversation_id)
        ) {
          acc.push({
            id: message.conversation_id,
            title: message.conversation_title || 'Untitled Chat'
          });
        }
        return acc;
      }, []) || [];

      setConversations(uniqueConversations);
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-chat-accent/20 p-4">
        <div className="flex items-center justify-between">
          <Button
            onClick={onNewChat}
            variant="ghost"
            className="w-full justify-start gap-2 text-chat-foreground hover:bg-chat-accent/20"
          >
            <MessageSquarePlus className="h-5 w-5" />
            New Chat
          </Button>
          <SidebarTrigger />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Recent Chats</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {conversations.map((conversation) => (
                <SidebarMenuItem key={conversation.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={currentConversationId === conversation.id}
                  >
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-chat-foreground hover:bg-chat-accent/20"
                    >
                      {conversation.title}
                    </Button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}