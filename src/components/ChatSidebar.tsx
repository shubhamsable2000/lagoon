import { MessageSquarePlus, Library } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./ui/sidebar";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface SavedChat {
  conversation_title: string;
  conversation_id: string;
}

export function ChatSidebar({ onNewChat }: { onNewChat: () => void }) {
  const [savedChats, setSavedChats] = useState<SavedChat[]>([]);

  useEffect(() => {
    loadSavedChats();
  }, []);

  const loadSavedChats = async () => {
    try {
      const { data: chats, error } = await supabase
        .from('chat_messages')
        .select('conversation_title, conversation_id')
        .not('conversation_title', 'is', null)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;

      // Handle the distinct filtering in JavaScript
      const uniqueChats = chats?.reduce((acc: SavedChat[], current) => {
        const x = acc.find(item => item.conversation_id === current.conversation_id);
        if (!x && current.conversation_title) {
          return acc.concat([current]);
        } else {
          return acc;
        }
      }, []);

      setSavedChats(uniqueChats || []);
    } catch (error) {
      console.error('Error loading saved chats:', error);
    }
  };

  return (
    <Sidebar className="w-72 border-r border-chat-accent/10 bg-chat-background text-chat-foreground mt-16">
      <SidebarHeader className="p-4">
        <Button
          variant="ghost"
          onClick={() => {
            onNewChat();
            // Reload saved chats after creating a new chat
            setTimeout(loadSavedChats, 500);
          }}
          className="glass-morphism w-full justify-start gap-2 rounded-lg px-4 py-6 text-chat-foreground hover:bg-chat-accent/20 hover:text-chat-primary transition-colors"
        >
          <MessageSquarePlus className="h-5 w-5" />
          <span className="text-lg font-medium">New Chat</span>
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <div>
            <SidebarMenuItem>
              <SidebarMenuButton
                className="w-full justify-start gap-3 px-4 py-2 text-lg font-normal text-chat-foreground hover:bg-chat-accent/10 hover:text-chat-primary transition-colors mb-2"
              >
                <Library className="h-5 w-5" />
                <span>Library</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <div className="space-y-1 px-4 py-2">
              {savedChats.map((chat) => (
                <Button
                  key={chat.conversation_id}
                  variant="ghost"
                  className="w-full justify-start px-4 py-2 text-sm font-normal text-chat-foreground/80 hover:bg-chat-accent/10 hover:text-chat-primary transition-colors"
                >
                  {chat.conversation_title}
                </Button>
              ))}
            </div>
          </div>
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}