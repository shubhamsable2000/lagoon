
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { DocumentChat } from "@/components/DocumentChat";
import { DocumentViewer } from "@/components/DocumentViewer";
import { ChatSidebar } from "@/components/ChatSidebar";
import { AppHeader } from "@/components/AppHeader";

interface DocumentSummary {
  summary: string;
  key_points: string[];
  suggested_questions: string[];
}

export const DocumentAnalysis = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [document, setDocument] = useState<any>(null);
  const [documentSummary, setDocumentSummary] = useState<DocumentSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocumentAndSummary = async () => {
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

      const [documentResponse, summaryResponse] = await Promise.all([
        supabase
          .from("documents")
          .select("*")
          .eq("id", id)
          .maybeSingle(),
        supabase
          .from("document_summaries")
          .select("summary, key_points, suggested_questions")
          .eq("document_id", id)
          .maybeSingle()
      ]);

      if (documentResponse.error) {
        console.error("Error fetching document:", documentResponse.error);
        toast({
          title: "Error",
          description: "Could not load document",
          variant: "destructive",
        });
        navigate("/ai-document");
        return;
      }

      if (documentResponse.data) {
        setDocument(documentResponse.data);
        if (summaryResponse.data) {
          setDocumentSummary(summaryResponse.data);
        }
      }

      setLoading(false);
    };

    fetchDocumentAndSummary();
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
          <div className="w-full md:w-1/2 h-[50vh] md:h-[calc(100vh-4rem)] border-b md:border-b-0 md:border-r border-gray-700">
            <DocumentViewer documentData={document} />
          </div>
          
          <div className="w-full md:w-1/2 h-[50vh] md:h-[calc(100vh-4rem)] flex flex-col">
            {documentSummary && (
              <div className="p-4 border-b border-gray-700 bg-chat-background overflow-y-auto">
                <h3 className="text-lg font-semibold mb-2">Document Summary</h3>
                <p className="text-sm mb-4">{documentSummary.summary}</p>
                
                {documentSummary.key_points.length > 0 && (
                  <>
                    <h4 className="font-medium mb-2">Key Points:</h4>
                    <ul className="list-disc list-inside mb-4 text-sm space-y-1">
                      {documentSummary.key_points.map((point, index) => (
                        <li key={index}>{point}</li>
                      ))}
                    </ul>
                  </>
                )}

                {documentSummary.suggested_questions.length > 0 && (
                  <>
                    <h4 className="font-medium mb-2">Suggested Questions:</h4>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {documentSummary.suggested_questions.map((question, index) => (
                        <li key={index}>{question}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
            <div className="flex-1">
              <DocumentChat documentId={id!} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
