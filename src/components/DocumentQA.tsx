
import { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Upload, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export function DocumentQA() {
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentFilePath, setCurrentFilePath] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PDF file',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No session');

      const filePath = `${session.user.id}/${crypto.randomUUID()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from('pdfs')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase
        .from('pdf_documents')
        .insert({
          title: file.name,
          file_path: filePath,
          user_id: session.user.id
        });

      if (dbError) throw dbError;

      setCurrentFilePath(filePath);
      toast({
        title: 'Success',
        description: 'Document uploaded successfully',
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: 'Failed to upload document',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!currentFilePath || !question.trim()) return;

    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('document-qa', {
        body: { query: question, filePath: currentFilePath }
      });

      if (error) throw error;
      setAnswer(data.answer);
    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: 'Analysis failed',
        description: 'Failed to analyze document',
        variant: 'destructive',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-chat-foreground">Document Q&A</h2>
        <p className="text-chat-foreground/80">
          Upload a PDF document and ask questions about its contents.
        </p>
      </div>

      <div className="space-y-4">
        <Input
          type="file"
          accept="application/pdf"
          onChange={handleFileUpload}
          ref={fileInputRef}
          className="hidden"
        />
        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="w-full"
          variant="outline"
        >
          <Upload className="mr-2 h-4 w-4" />
          {isUploading ? 'Uploading...' : 'Upload PDF Document'}
        </Button>
      </div>

      {currentFilePath && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about the document..."
              disabled={isAnalyzing}
            />
            <Button
              onClick={handleAskQuestion}
              disabled={!question.trim() || isAnalyzing}
            >
              <Send className="mr-2 h-4 w-4" />
              {isAnalyzing ? 'Analyzing...' : 'Ask'}
            </Button>
          </div>

          {answer && (
            <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-lg p-4">
              <Textarea
                value={answer}
                readOnly
                className="min-h-[200px] bg-transparent border-none focus-visible:ring-0"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
