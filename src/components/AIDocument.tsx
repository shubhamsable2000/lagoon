
import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { Upload, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ChatInput } from "./ChatInput";

export function AIDocument() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
    } else {
      toast({
        title: "Invalid file type",
        description: "Please select a PDF file",
        variant: "destructive",
      });
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const { data, error } = await supabase.functions.invoke('process-document', {
        body: formData,
      });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(data.filePath);

      setDocumentUrl(publicUrl);
      toast({
        title: "Success",
        description: "Document uploaded successfully",
      });
    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: "Error",
        description: "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    // TODO: Implement chat functionality with the uploaded document
    console.log('Sending message:', message);
  };

  return (
    <div className="flex h-full">
      <div className="flex-1 p-4 border-r border-chat-accent/10">
        <Card className="p-4 bg-black/40 backdrop-blur-xl border border-white/10">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="bg-black/40 text-white"
              />
              <Button
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
                className="bg-chat-primary hover:bg-chat-primary/90"
              >
                {uploading ? "Uploading..." : <Upload className="h-4 w-4" />}
              </Button>
            </div>
            {documentUrl && (
              <iframe
                src={documentUrl}
                className="w-full h-[calc(100vh-200px)] rounded-lg border border-white/10"
                title="PDF Preview"
              />
            )}
          </div>
        </Card>
      </div>
      <div className="w-96 flex flex-col h-full bg-black/40">
        <ScrollArea className="flex-1 p-4">
          {/* Chat messages will go here */}
        </ScrollArea>
        <div className="p-4 border-t border-chat-accent/10">
          <ChatInput onSendMessage={handleSendMessage} />
        </div>
      </div>
    </div>
  );
}
