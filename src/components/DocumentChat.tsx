
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./ui/button";

interface DocumentChatProps {
  documentId: string;
}

interface DocumentSummary {
  summary: string;
  key_points: string[];
  suggested_questions: string[];
}

export const DocumentChat = ({ documentId }: DocumentChatProps) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [documentSummary, setDocumentSummary] = useState<DocumentSummary | null>(null);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [processingMessageId, setProcessingMessageId] = useState<string | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const fetchSummaryAndMessages = async () => {
      try {
        console.log("Fetching document summary and chat messages for:", documentId);
        
        const [summaryResponse, messagesResponse] = await Promise.all([
          supabase
            .from("document_summaries")
            .select("*")
            .eq("document_id", documentId)
            .maybeSingle(),
          supabase
            .from("document_chats")
            .select("*")
            .eq("document_id", documentId)
            .order("created_at", { ascending: true })
        ]);

        if (summaryResponse.error) throw summaryResponse.error;
        if (messagesResponse.error) throw messagesResponse.error;
        
        console.log("Fetched summary:", summaryResponse.data);
        console.log("Fetched messages:", messagesResponse.data);
        
        setDocumentSummary(summaryResponse.data);
        setMessages(messagesResponse.data || []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({
          title: "Error",
          description: "Failed to load chat data",
          variant: "destructive",
        });
        setLoading(false);
      }
    };

    fetchSummaryAndMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel(`document_chats:${documentId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "document_chats",
          filter: `document_id=eq.${documentId}`,
        },
        (payload) => {
          console.log("Real-time update received:", payload);
          if (payload.eventType === "INSERT") {
            console.log("New message received:", payload.new);
            // Only add non-user messages if we're not currently processing
            if (!payload.new.is_ai || payload.new.id !== processingMessageId) {
              setMessages((current) => [...current, payload.new]);
            }
          } else if (payload.eventType === "UPDATE") {
            console.log("Message updated:", payload.new);
            setMessages((current) =>
              current.map((msg) =>
                msg.id === payload.new.id ? payload.new : msg
              )
            );
            // Clear processing state if this was our processing message
            if (payload.new.id === processingMessageId) {
              setProcessingMessageId(null);
            }
          }
        }
      )
      .subscribe((status) => {
        console.log("Subscription status:", status);
      });

    return () => {
      console.log("Cleaning up subscription");
      supabase.removeChannel(channel);
    };
  }, [documentId, toast, processingMessageId]);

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

      // Save the user's message
      const { data: savedUserMessage, error: userMessageError } = await supabase
        .from("document_chats")
        .insert({
          document_id: documentId,
          user_id: user.id,
          message,
          is_ai: false,
        })
        .select()
        .single();

      if (userMessageError) throw userMessageError;

      // Create a temporary processing message
      const tempMessageId = `temp-${Date.now()}`;
      const processingMessage = {
        id: tempMessageId,
        document_id: documentId,
        user_id: user.id,
        message: "Thinking...",
        is_ai: true,
        is_typing: true,
      };

      // Save the processing message to the database
      const { data: savedProcessingMessage, error: processingError } = await supabase
        .from("document_chats")
        .insert(processingMessage)
        .select()
        .single();

      if (processingError) throw processingError;

      setProcessingMessageId(savedProcessingMessage.id);
      
      // Get the AI response
      const response = await supabase.functions.invoke('document-chat', {
        body: { message, documentId, userId: user.id }
      });

      if (response.error) throw response.error;

      // Update the processing message with the AI response
      const { error: aiMessageError } = await supabase
        .from("document_chats")
        .update({
          message: response.data.response,
          is_typing: false
        })
        .eq('id', savedProcessingMessage.id);

      if (aiMessageError) throw aiMessageError;
      
    } catch (error) {
      console.error("Error sending message:", error);
      // Remove the processing message if there was an error
      if (processingMessageId) {
        await supabase
          .from("document_chats")
          .delete()
          .eq('id', processingMessageId);
        setProcessingMessageId(null);
      }
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const handleSuggestedQuestionClick = (question: string) => {
    handleSendMessage(question);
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
      {documentSummary ? (
        <div className="p-4 border-b border-gray-700 bg-black/40 backdrop-blur-xl">
          <h3 className="text-lg font-semibold mb-2">Document Summary</h3>
          <p className="text-sm mb-4">{documentSummary.summary}</p>
          
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Suggested Questions:</h4>
            <div className="grid gap-2">
              {documentSummary.suggested_questions.slice(0, 3).map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-start text-left text-sm hover:bg-chat-primary/20"
                  onClick={() => handleSuggestedQuestionClick(question)}
                >
                  {question}
                </Button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 border-b border-gray-700 bg-black/40 backdrop-blur-xl">
          <p className="text-sm text-gray-400">Document summary is being generated...</p>
        </div>
      )}
      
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
              isTyping={message.is_typing}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-gray-700">
        <ChatInput onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};

