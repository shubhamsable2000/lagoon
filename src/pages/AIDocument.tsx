
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Upload } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export function AIDocument() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();
  const navigate = useNavigate();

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

    try {
      setIsUploading(true);
      setProgress(10);

      const fileName = `${crypto.randomUUID()}-${file.name}`;
      const filePath = `${fileName}`;

      setProgress(30);

      // Upload file to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      setProgress(50);

      // Get the current user
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) throw new Error('User not authenticated');

      // Create document record in the database
      const { data: document, error: dbError } = await supabase
        .from('documents')
        .insert({
          file_name: file.name,
          file_path: filePath,
          file_type: file.type,
          document_category: 'upload', // Default category
          document_type: 'pdf', // Default type since we're only accepting PDFs
          user_id: session.user.id,
          status: 'pending'
        })
        .select()
        .single();

      if (dbError) throw dbError;

      setProgress(70);

      // Call the analyze-document function
      const { error: analysisError } = await supabase.functions
        .invoke('analyze-document', {
          body: { documentId: document.id }
        });

      if (analysisError) throw analysisError;

      setProgress(100);

      toast({
        title: "Success!",
        description: "Document uploaded and analysis started.",
      });

      // Navigate to a results page (you'll create this next)
      navigate(`/document/${document.id}`);
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">AI Document Analysis</h1>
      
      <div className="max-w-xl mx-auto">
        <div className="bg-black/50 p-8 rounded-lg border border-gray-800">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold mb-2">Upload your document</h2>
            <p className="text-gray-400">Upload a PDF file to analyze its content</p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-700 border-dashed rounded-lg cursor-pointer bg-black/30 hover:bg-black/50 transition-colors"
              >
                {isUploading ? (
                  <div className="flex flex-col items-center">
                    <Loader2 className="h-8 w-8 animate-spin mb-2" />
                    <span>Uploading...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <Upload className="h-8 w-8 mb-2" />
                    <span>Click to upload a PDF</span>
                  </div>
                )}
              </label>
            </div>

            {isUploading && (
              <div className="space-y-2">
                <Progress value={progress} className="h-2" />
                <p className="text-sm text-center text-gray-400">
                  {progress}% - Uploading and analyzing your document...
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
