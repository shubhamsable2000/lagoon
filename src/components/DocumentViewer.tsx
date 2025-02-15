
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "./ui/button";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DocumentViewerProps {
  documentData: {
    file_path: string;
    file_name: string;
  };
}

export const DocumentViewer = ({ documentData }: DocumentViewerProps) => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchPdfUrl = async () => {
      try {
        const { data } = await supabase.storage
          .from("pdfs")
          .createSignedUrl(documentData.file_path, 3600);

        if (data?.signedUrl) {
          setPdfUrl(data.signedUrl);
        }
      } catch (error) {
        console.error("Error fetching PDF URL:", error);
        toast({
          title: "Error",
          description: "Failed to load the document",
          variant: "destructive",
        });
      }
    };

    fetchPdfUrl();
  }, [documentData.file_path, toast]);

  const handleDownload = async () => {
    if (pdfUrl) {
      try {
        const response = await fetch(pdfUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = documentData.file_name;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (error) {
        console.error("Error downloading document:", error);
        toast({
          title: "Error",
          description: "Failed to download the document",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="h-full w-full bg-black/40 flex flex-col">
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">{documentData.file_name}</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownload}
            className="text-white hover:text-white/80"
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </div>
      </div>
      {pdfUrl ? (
        <div className="flex-1 relative">
          <object
            data={pdfUrl}
            type="application/pdf"
            className="absolute inset-0 w-full h-full"
          >
            <div className="flex items-center justify-center h-full">
              <p className="text-white">
                PDF cannot be displayed. Please{" "}
                <button
                  onClick={handleDownload}
                  className="text-chat-primary hover:underline"
                >
                  download
                </button>{" "}
                to view it.
              </p>
            </div>
          </object>
        </div>
      ) : (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-chat-primary"></div>
        </div>
      )}
    </div>
  );
};
