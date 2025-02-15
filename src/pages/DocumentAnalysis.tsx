
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { DocumentChat } from "@/components/DocumentChat";
import { DocumentViewer } from "@/components/DocumentViewer";
import { ChatSidebar } from "@/components/ChatSidebar";
import { AppHeader } from "@/components/AppHeader";

export const DocumentAnalysis = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [document, setDocument] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocument = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({
          title: "Authentication required",
          description: "Please log in to view documents",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      const { data, error } = await supabase
        .from("documents")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.error("Error fetching document:", error);
        toast({
          title: "Error",
          description: "Could not load document",
          variant: "destructive",
        });
        navigate("/ai-document");
        return;
      }

      setDocument(data);
      setLoading(false);
    };

    fetchDocument();
  }, [id, navigate, toast]);

  const handleNewChat = () => {
    navigate("/chat");
  };

  const handleChatSelect = (conversationId: string) => {
    navigate(`/chat?id=${conversationId}`);
  };

  const handleAIDocumentClick = () => {
    navigate("/ai-document");
  };

  if (loading) {
    return (
      <div className="flex flex-col h-screen w-full">
        <AppHeader />
        <div className="flex flex-1 mt-16">
          <ChatSidebar
            onNewChat={handleNewChat}
            onChatSelect={handleChatSelect}
            onAIDocumentClick={handleAIDocumentClick}
          />
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-chat-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-full">
      <AppHeader />
      <div className="flex flex-1 mt-16">
        <ChatSidebar
          onNewChat={handleNewChat}
          onChatSelect={handleChatSelect}
          onAIDocumentClick={handleAIDocumentClick}
        />
        <div className="flex-1 flex flex-col md:flex-row">
          {/* Document Preview Panel */}
          <div className="w-full md:w-1/2 h-[50vh] md:h-[calc(100vh-4rem)] border-b md:border-b-0 md:border-r border-gray-700">
            <DocumentViewer document={document} />
          </div>
          
          {/* Chat Interface Panel */}
          <div className="w-full md:w-1/2 h-[50vh] md:h-[calc(100vh-4rem)]">
            <DocumentChat documentId={id!} />
          </div>
        </div>
      </div>
    </div>
  );
};
