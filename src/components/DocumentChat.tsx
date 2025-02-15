import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./ui/button";
import { PostgrestError } from "@supabase/supabase-js";

interface DocumentChatProps {
  documentId: string;
}

interface DocumentSummary {
  summary: string;
  key_points: string[];
  suggested_questions: string[];
}

interface ChatMessageType {
  id: string;
  document_id: string;
  user_id: string;
  message: string;
  is_ai: boolean;
  is_typing?: boolean;
  created_at?: string;
}

export const DocumentChat = ({ documentId }: DocumentChatProps) => {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [loading, setLoading] = useState(true);
  const [documentSummary, setDocumentSummary] = useState<DocumentSummary | null>(null);
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [processingMessageId, setProcessingMessageId] = useState<string | null>(null);
  const [isReprocessing, setIsReprocessing] = useState(false);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleRetryProcessing = async () => {
    try {
      setIsReprocessing(true);
      setProcessingError(null);

      const { error } = await supabase
        .rpc('reprocess_document', { doc_id: documentId });

      if (error) {
        setProcessingError(error.message);
        throw error;
      }

      // Call process-document function
      const response = await supabase.functions.invoke('process-document', {
        body: { documentId }
      });

      if (response.error) {
        setProcessingError(response.error.message);
        throw response.error;
      }

      toast({
        title: "Success",
        description: "Document processing started. Please wait a moment and try your question again.",
      });

      // Refresh the page after a short delay
      setTimeout(() => {
        window.location.reload();
      }, 3000);

    } catch (error) {
      console.error("Error reprocessing document:", error);
      setProcessingError(typeof error === 'string' ? error : "Failed to reprocess document. Please try again.");
      toast({
        title: "Error",
        description: "Failed to reprocess document",
        variant: "destructive",
      });
    } finally {
      setIsReprocessing(false);
    }
  };

  useEffect(() => {
    const fetchSummaryAndMessages = async () => {
      try {
        console.log("Fetching document summary and chat messages for:", documentId);
        
        const [summaryResponse, messagesResponse, documentResponse] = await Promise.all([
          supabase
            .from("document_summaries")
            .select("*")
            .eq("document_id", documentId)
            .maybeSingle(),
          supabase
            .from("document_chats")
            .select("*")
            .eq("document_id", documentId)
            .order("created_at", { ascending: true }),
          supabase
            .from("documents")
            .select("text_content, status")
            .eq("id", documentId)
            .single()
        ]);

        if (summaryResponse.error) {
          throw new Error(summaryResponse.error.message);
        }
        if (messagesResponse.error) {
          throw new Error(messagesResponse.error.message);
        }
        if (documentResponse.error) {
          throw new Error(documentResponse.error.message);
        }
        
        console.log("Fetched summary:", summaryResponse.data);
        console.log("Fetched messages:", messagesResponse.data);
        console.log("Document status:", documentResponse.data?.status);
        
        setDocumentSummary(summaryResponse.data);
        setMessages(messagesResponse.data || []);

        // Check document processing status
        if (documentResponse.data?.status === 'pending' || !documentResponse.data?.text_content) {
          setProcessingError("Document is still being processed. Please wait a moment and try again.");
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        const errorMessage = error instanceof Error ? error.message : "Failed to load chat data";
        setProcessingError(errorMessage);
        toast({
          title: "Error",
          description: errorMessage,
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
            const newMessage = payload.new as ChatMessageType;
            if (!newMessage.is_ai || newMessage.id !== processingMessageId) {
              setMessages((current) => [...current, newMessage]);
            }
          } else if (payload.eventType === "UPDATE") {
            console.log("Message updated:", payload.new);
            const updatedMessage = payload.new as ChatMessageType;
            setMessages((current) =>
              current.map((msg) =>
                msg.id === updatedMessage.id ? updatedMessage : msg
              )
            );
            if (updatedMessage.id === processingMessageId) {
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
    if (processingError) {
      toast({
        title: "Error",
        description: processingError,
        variant: "destructive",
      });
      return;
    }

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

      // First insert the user's message
      const { data: savedUserMessage, error: messageError } = await supabase
        .from("document_chats")
        .insert({
          document_id: documentId,
          user_id: user.id,
          message,
          is_ai: false,
        })
        .select()
        .single();

      if (messageError) {
        throw new Error(messageError.message);
      }

      // Then create a temporary "thinking" message
      const { data: savedProcessingMessage, error: tempMessageError } = await supabase
        .from("document_chats")
        .insert({
          document_id: documentId,
          user_id: user.id,
          message: "Thinking...",
          is_ai: true,
          is_typing: true,
        })
        .select()
        .single();

      if (tempMessageError) {
        throw new Error(tempMessageError.message);
      }

      setProcessingMessageId(savedProcessingMessage.id);
      
      // Call the document-chat function
      const response = await supabase.functions.invoke('document-chat', {
        body: { message, documentId, userId: user.id }
      });

      if (response.error) throw response.error;

      // Update the temporary message with the AI's response
      const { error: aiMessageError } = await supabase
        .from("document_chats")
        .update({
          message: response.data.response,
          is_typing: false
        })
        .eq('id', savedProcessingMessage.id);

      if (aiMessageError) {
        throw new Error(aiMessageError.message);
      }
      
    } catch (error) {
      console.error("Error sending message:", error);
      if (processingMessageId) {
        await supabase
          .from("document_chats")
          .delete()
          .eq('id', processingMessageId);
        setProcessingMessageId(null);
      }
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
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

  if (processingError) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-4 text-center">
        <p className="text-red-400 mb-4">{processingError}</p>
        <Button
          onClick={handleRetryProcessing}
          disabled={isReprocessing}
          className="bg-chat-primary hover:bg-chat-primary/90"
        >
          {isReprocessing ? "Processing..." : "Retry Processing"}
        </Button>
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
