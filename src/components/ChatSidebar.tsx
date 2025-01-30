import { useEffect, useState } from "react";
import { MessageSquare, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

interface ChatSidebarProps {
  onNewChat: () => void;
  onSelectChat: (conversationId: string) => void;
  currentConversationId?: string;
}

interface Conversation {
  conversation_id: string;
  conversation_title: string;
  created_at: string;
}

export const ChatSidebar = ({ onNewChat, onSelectChat, currentConversationId }: ChatSidebarProps) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('conversation_id, conversation_title, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group by conversation_id and take the first title for each
      const uniqueConversations = data.reduce((acc: Conversation[], curr) => {
        if (!acc.find(c => c.conversation_id === curr.conversation_id)) {
          acc.push({
            conversation_id: curr.conversation_id,
            conversation_title: curr.conversation_title || 'New Conversation',
            created_at: curr.created_at
          });
        }
        return acc;
      }, []);

      setConversations(uniqueConversations);
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .delete()
        .eq('conversation_id', conversationId);

      if (error) throw error;
      
      setConversations(prev => 
        prev.filter(conv => conv.conversation_id !== conversationId)
      );
      
      if (currentConversationId === conversationId) {
        onNewChat();
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
    }
  };

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <div className="flex items-center justify-between px-2 mb-2">
            <SidebarGroupLabel>Conversations</SidebarGroupLabel>
            <Button
              onClick={onNewChat}
              variant="ghost"
              size="icon"
              className="h-8 w-8"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>
              {conversations.map((conversation) => (
                <SidebarMenuItem key={conversation.conversation_id}>
                  <SidebarMenuButton
                    onClick={() => onSelectChat(conversation.conversation_id)}
                    className={currentConversationId === conversation.conversation_id ? "bg-sidebar-accent" : ""}
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>{conversation.conversation_title}</span>
                  </SidebarMenuButton>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteConversation(conversation.conversation_id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};