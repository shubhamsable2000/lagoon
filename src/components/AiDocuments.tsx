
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
    <div className="min-h-screen bg-gradient-to-br from-[#1A1F2C] to-[#221F26] text-white">
      <div className="max-w-4xl mx-auto pt-12 px-6">
        <h2 className="text-3xl font-bold mb-8 flex items-center gap-3 bg-clip-text text-transparent bg-gradient-to-r from-[#9b87f5] to-[#7E69AB]">
          <FileText className="h-8 w-8 text-primary" />
          AI Document Analysis
        </h2>
        
        <div className="space-y-8">
          <Card className="p-6 bg-black/40 border-gray-800 backdrop-blur-xl shadow-xl hover:shadow-primary/10 transition-all duration-300">
            <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-primary/30 rounded-lg cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all duration-300">
              <div className="flex flex-col items-center space-y-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold text-white">Upload PDF Document</p>
                  <p className="text-sm text-gray-400 mt-1">Drag and drop or click to select</p>
                </div>
              </div>
              <Input
                type="file"
                className="hidden"
                accept=".pdf"
                onChange={handleFileUpload}
                disabled={isUploading}
              />
              {isUploading && (
                <div className="mt-4 flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-sm text-primary">Uploading...</span>
                </div>
              )}
            </label>
          </Card>

          <div className="space-y-4">
            <div className="relative">
              <Input
                type="text"
                placeholder="Ask a question about your document..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="bg-black/40 border-gray-800 text-white placeholder:text-gray-500 h-12 pl-12 pr-4 backdrop-blur-xl"
              />
              <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
            </div>
            <Button 
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-semibold transition-all duration-300"
              disabled={!selectedDoc || !query.trim()}
            >
              <MessageSquare className="h-5 w-5 mr-2" />
              Ask Question
            </Button>
          </div>

          <div className="rounded-lg overflow-hidden border border-gray-800 bg-black/40 backdrop-blur-xl">
            <div className="p-4 border-b border-gray-800">
              <h3 className="text-lg font-semibold text-white">Your Documents</h3>
            </div>
            <ScrollArea className="h-[calc(100vh-32rem)]">
              <div className="p-4 space-y-3">
                {documents.map((doc) => (
                  <Card
                    key={doc.id}
                    className={`group p-4 cursor-pointer transition-all duration-300 ${
                      selectedDoc?.id === doc.id 
                        ? 'bg-primary/20 border-primary shadow-lg shadow-primary/10' 
                        : 'bg-black/40 border-gray-800 hover:bg-gray-800/40'
                    }`}
                    onClick={() => setSelectedDoc(doc)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        selectedDoc?.id === doc.id 
                          ? 'bg-primary/20' 
                          : 'bg-gray-800/50 group-hover:bg-primary/10'
                        } transition-colors duration-300`}>
                        <FileText className={`h-5 w-5 ${
                          selectedDoc?.id === doc.id 
                            ? 'text-primary' 
                            : 'text-gray-400 group-hover:text-primary'
                          }`} />
                      </div>
                      <span className={`text-sm transition-colors duration-300 ${
                        selectedDoc?.id === doc.id 
                          ? 'text-white' 
                          : 'text-gray-400 group-hover:text-white'
                        }`}>
                        {doc.title}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  );
}
