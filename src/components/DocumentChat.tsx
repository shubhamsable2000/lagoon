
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
  const [summary, setSummary] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchMessagesAndSummary = async () => {
      try {
        console.log("Fetching data for document:", documentId);
        
        const [messagesResponse, summaryResponse] = await Promise.all([
          supabase
            .from("document_chats")
            .select("*")
            .eq("document_id", documentId)
            .order("created_at", { ascending: true }),
          supabase
            .from("document_summaries")
            .select("*")
            .eq("document_id", documentId)
            .maybeSingle()
        ]);

        console.log("Messages response:", messagesResponse);
        console.log("Summary response:", summaryResponse);

        if (messagesResponse.error) throw messagesResponse.error;
        setMessages(messagesResponse.data || []);
        
        if (summaryResponse.data) {
          console.log("Setting summary:", summaryResponse.data);
          setSummary(summaryResponse.data);
        } else {
          console.log("No summary found for document");
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({
          title: "Error",
          description: "Failed to load chat messages and summary",
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    fetchMessagesAndSummary();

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

      const { error } = await supabase
        .from("document_chats")
        .insert({
          document_id: documentId,
          user_id: user.id,
          message,
          is_ai: false,
        });

      if (error) throw error;
      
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
      {summary && (
        <div className="p-4 border-b border-gray-700">
          <h3 className="text-lg font-semibold mb-2">Document Summary</h3>
          <p className="text-sm mb-4">{summary.summary}</p>
          
          {summary.key_points && summary.key_points.length > 0 && (
            <>
              <h4 className="font-medium mb-2">Key Points:</h4>
              <ul className="list-disc list-inside mb-4 text-sm space-y-1">
                {summary.key_points.map((point: string, index: number) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
            </>
          )}

          {summary.suggested_questions && summary.suggested_questions.length > 0 && (
            <>
              <h4 className="font-medium mb-2">Suggested Questions:</h4>
              <ul className="list-disc list-inside text-sm space-y-1">
                {summary.suggested_questions.map((question: string, index: number) => (
                  <li key={index}>{question}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={message.message}
            isUser={!message.is_ai}
            messageId={message.id}
          />
        ))}
      </div>
      <div className="p-4 border-t border-gray-700">
        <ChatInput onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};
