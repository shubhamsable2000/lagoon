
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface DocumentViewerProps {
  document: {
    file_path: string;
    file_name: string;
  };
}

export const DocumentViewer = ({ document }: DocumentViewerProps) => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchPdfUrl = async () => {
      const { data } = await supabase.storage
        .from("pdfs")
        .createSignedUrl(document.file_path, 3600);

      if (data?.signedUrl) {
        setPdfUrl(data.signedUrl);
      }
    };

    fetchPdfUrl();
  }, [document.file_path]);

  return (
    <div className="h-full w-full bg-black/40">
      {pdfUrl ? (
        <iframe
          src={`https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(pdfUrl)}`}
          className="w-full h-full border-0"
          title={document.file_name}
        />
      ) : (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-chat-primary"></div>
        </div>
      )}
    </div>
  );
};
