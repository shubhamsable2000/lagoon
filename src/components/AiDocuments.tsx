
import { useEffect, useState } from 'react';
import { FileText, Upload, MessageSquare, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from './ui/use-toast';
import { ScrollArea } from './ui/scroll-area';

interface PdfDocument {
  id: string;
  title: string;
  file_path: string;
}

export function AiDocuments() {
  const [documents, setDocuments] = useState<PdfDocument[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<PdfDocument | null>(null);
  const [query, setQuery] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase
        .from('pdf_documents')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
      toast({
        title: "Error",
        description: "Failed to load documents",
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('pdf')) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No session');

      const fileName = `${crypto.randomUUID()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from('pdfs')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from('pdf_documents')
        .insert({
          title: file.name,
          file_path: fileName,
          user_id: session.user.id
        });

      if (insertError) throw insertError;

      toast({
        title: "Success",
        description: "Document uploaded successfully",
      });

      loadDocuments();
    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: "Error",
        description: "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-black/95">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <FileText className="h-6 w-6" />
          AI Documents
        </h2>
        
        <div className="space-y-6">
          <Card className="p-4 bg-gray-900/50 border-gray-800">
            <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-primary transition-colors">
              <Upload className="h-8 w-8 text-gray-400 mb-2" />
              <span className="text-sm text-gray-400">Upload PDF Document</span>
              <Input
                type="file"
                className="hidden"
                accept=".pdf"
                onChange={handleFileUpload}
                disabled={isUploading}
              />
              {isUploading && (
                <Loader2 className="h-4 w-4 animate-spin text-primary mt-2" />
              )}
            </label>
          </Card>

          <div className="space-y-4">
            <Input
              type="text"
              placeholder="Ask a question about your document..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-gray-900/50 border-gray-800 text-white placeholder:text-gray-500"
            />
            <Button 
              className="w-full"
              disabled={!selectedDoc || !query.trim()}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Ask Question
            </Button>
          </div>

          <ScrollArea className="h-[calc(100vh-400px)]">
            <div className="space-y-3">
              {documents.map((doc) => (
                <Card
                  key={doc.id}
                  className={`p-4 cursor-pointer transition-colors ${
                    selectedDoc?.id === doc.id 
                      ? 'bg-primary/20 border-primary' 
                      : 'bg-gray-900/50 border-gray-800 hover:bg-gray-800/50'
                  }`}
                  onClick={() => setSelectedDoc(doc)}
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-primary" />
                    <span className="text-sm text-white">{doc.title}</span>
                  </div>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
