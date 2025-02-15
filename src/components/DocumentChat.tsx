
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { useToast } from "@/hooks/use-toast";

interface DocumentChatProps {
  documentId: string;
}

export const DocumentChat = ({ documentId }: DocumentChatProps) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        console.log("Fetching chat messages for document:", documentId);
        
        const { data: messagesData, error: messagesError } = await supabase
          .from("document_chats")
          .select("*")
          .eq("document_id", documentId)
          .order("created_at", { ascending: true });

        if (messagesError) throw messagesError;
        
        console.log("Fetched messages:", messagesData);
        setMessages(messagesData || []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching messages:", error);
        toast({
          title: "Error",
          description: "Failed to load chat messages",
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    fetchMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel("document_chats")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "document_chats",
          filter: `document_id=eq.${documentId}`,
        },
        (payload) => {
          console.log("New message received:", payload);
          setMessages((current) => [...current, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [documentId, toast]);

  const handleSendMessage = async (message: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please log in to send messages",
          variant: "destructive",
        });
        return;
      }

      // First, save the user's message
      const { error: userMessageError } = await supabase
        .from("document_chats")
        .insert({
          document_id: documentId,
          user_id: user.id,
          message,
          is_ai: false,
        });

      if (userMessageError) throw userMessageError;

      // Then get the AI response
      const response = await supabase.functions.invoke('document-chat', {
        body: { message, documentId, userId: user.id }
      });

      if (response.error) throw response.error;

      // Save the AI response
      const { error: aiMessageError } = await supabase
        .from("document_chats")
        .insert({
          document_id: documentId,
          user_id: user.id,
          message: response.data.response,
          is_ai: true,
        });

      if (aiMessageError) throw aiMessageError;
      
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-chat-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-chat-background">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            No messages yet. Start the conversation by asking a question about the document.
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message.message}
              isUser={!message.is_ai}
              messageId={message.id}
            />
          ))
        )}
      </div>
      <div className="p-4 border-t border-gray-700">
        <ChatInput onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};
