
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { DocumentChat } from "@/components/DocumentChat";
import { DocumentViewer } from "@/components/DocumentViewer";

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-chat-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-chat-background">
      {/* Document Preview Panel */}
      <div className="w-1/2 border-r border-gray-700 overflow-hidden">
        <DocumentViewer document={document} />
      </div>
      
      {/* Chat Interface Panel */}
      <div className="w-1/2 flex flex-col">
        <DocumentChat documentId={id!} />
      </div>
    </div>
  );
};
