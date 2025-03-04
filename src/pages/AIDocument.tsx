
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Loader2, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";

const AIDocument = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [documentText, setDocumentText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isErrorDialogOpen, setIsErrorDialogOpen] = useState(false);
  const [documentId, setDocumentId] = useState<string | null>(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error("Session check error:", error);
        toast({
          title: "Authentication Error",
          description: "Please sign in to continue.",
          variant: "destructive",
        });
        navigate('/login');
        return;
      }

      if (!session?.user) {
        navigate('/login');
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, is_onboarded, visa_status, country_of_origin')
        .eq('id', session.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Profile check error:", profileError);
        toast({
          title: "Error",
          description: "Could not verify profile status.",
          variant: "destructive",
        });
        navigate('/login');
        return;
      }

      if (!profile || !profile.is_onboarded || !profile.visa_status || !profile.country_of_origin) {
        toast({
          title: "Profile Incomplete",
          description: "Please complete your profile to continue.",
          duration: 5000,
        });
        navigate('/onboarding');
        return;
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error("Profile check error:", error);
      navigate('/login');
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        toast({
          title: "Invalid file type",
          description: "Please upload a PDF file",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
      setError(null); // Clear any previous errors
    }
  };

  const sanitizeFileName = (fileName: string): string => {
    // Remove non-ASCII characters and replace spaces with underscores
    return fileName
      .replace(/[^\x00-\x7F]/g, '')
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9._-]/g, '');
  };

  const handleUpload = async () => {
    if (!file) return;

    setAnalyzing(true);
    setProgress(10);
    setDocumentText("");
    setError(null);

    try {
      // Sanitize the file name
      const sanitizedFileName = sanitizeFileName(file.name);
      const timestamp = Date.now();
      const filePath = `documents/${timestamp}-${sanitizedFileName}`;

      setProgress(25);
      console.log('Uploading file:', filePath);

      // Upload file to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw new Error(`Failed to upload file: ${uploadError.message}`);
      }

      setProgress(50);

      // Get the current user
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) throw new Error('User not authenticated');

      // Create document record in the database
      const { data: document, error: dbError } = await supabase
        .from('documents')
        .insert({
          file_name: sanitizedFileName,
          file_path: filePath,
          file_type: file.type,
          document_category: 'job_offer',
          document_type: 'pdf',
          user_id: session.user.id,
          status: 'pending'
        })
        .select()
        .single();

      if (dbError) {
        console.error('Database error:', dbError);
        throw new Error(`Failed to create document record: ${dbError.message}`);
      }

      setDocumentId(document.id);
      setProgress(60);
      console.log('Analyzing document:', document.id);

      // Call the analyze-document function
      const { data: analysisData, error: analysisError } = await supabase.functions
        .invoke('analyze-document', {
          body: { document_id: document.id }
        });

      if (analysisError) {
        console.error('Analysis error:', analysisError);
        throw new Error(`Analysis failed: ${analysisError.message}`);
      }

      if (!analysisData || !analysisData.success) {
        const errorMessage = analysisData?.error || 'Unknown error during analysis';
        console.error('Analysis unsuccessful:', errorMessage);
        throw new Error(errorMessage);
      }

      setProgress(90);
      
      // Fetch the document with the extracted text
      const { data: updatedDocument, error: fetchError } = await supabase
        .from('documents')
        .select('text_content, status')
        .eq('id', document.id)
        .single();
        
      if (fetchError) {
        console.error('Error fetching document text:', fetchError);
        throw new Error(`Failed to retrieve document text: ${fetchError.message}`);
      }
      
      setProgress(100);
      
      // Display the extracted text
      if (updatedDocument.text_content) {
        setDocumentText(updatedDocument.text_content);
        
        toast({
          title: "Success!",
          description: "Document uploaded and text extracted successfully.",
        });
      } else {
        throw new Error('No text content was extracted from the document');
      }

    } catch (error) {
      console.error('Error during document processing:', error);
      setError(error.message || 'An unexpected error occurred');
      setIsErrorDialogOpen(true);
      toast({
        title: "Error",
        description: "Failed to process document. See details for more information.",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
      setProgress(0);
      setFile(null);
    }
  };

  const checkDocumentStatus = async () => {
    if (!documentId) return;
    
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('status, text_content')
        .eq('id', documentId)
        .single();
        
      if (error) throw error;
      
      if (data.status === 'completed' && data.text_content) {
        setDocumentText(data.text_content);
      } else if (data.status === 'error') {
        throw new Error('Document processing failed');
      }
      
      return data;
    } catch (error) {
      console.error('Error checking document status:', error);
      setError(error.message);
      return null;
    }
  };

  const handleRetry = () => {
    setIsErrorDialogOpen(false);
    setError(null);
    
    // Check document status if we have a document ID
    if (documentId) {
      checkDocumentStatus();
    }
  };
  
  const renderErrorDetails = () => {
    if (!error) return null;
    
    return <div className="text-red-300">{error}</div>;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-chat-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Document Text Extraction</h1>
        
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Upload Your Document</h2>
          <p className="text-gray-300 mb-4">
            Upload your PDF document to extract the text content.
          </p>
          
          <div className="flex items-center justify-center w-full">
            <label htmlFor="dropzone-file" 
              className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer border-gray-600 hover:border-gray-500 bg-gray-800/30">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg className="w-10 h-10 mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                </svg>
                <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                <p className="text-xs text-gray-400">PDF files only (MAX. 10MB)</p>
              </div>
              <Input 
                id="dropzone-file" 
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden" 
              />
            </label>
          </div>
          
          {file && (
            <div className="mt-4">
              <p className="text-white mb-4">Selected file: {file.name}</p>
              <Button
                onClick={handleUpload}
                disabled={analyzing}
                className="w-full"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing document...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" />
                    Extract Text
                  </>
                )}
              </Button>
            </div>
          )}
          
          {analyzing && (
            <div className="mt-4">
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-gray-400 mt-2">
                {progress < 60 ? 'Uploading and extracting text...' : 'Processing document content...'}
                {' '}{progress}%
              </p>
            </div>
          )}
        </div>

        {documentText && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-500" />
                Extracted Document Text
              </CardTitle>
              <CardDescription>
                Below is the text content extracted from your PDF
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-black/20 p-4 rounded-md max-h-96 overflow-y-auto whitespace-pre-wrap">
                {documentText}
              </div>
            </CardContent>
            <CardFooter className="text-sm text-gray-400">
              This is the raw text extracted from your document.
            </CardFooter>
          </Card>
        )}

        {/* Error Dialog */}
        <Dialog open={isErrorDialogOpen} onOpenChange={setIsErrorDialogOpen}>
          <DialogContent className="bg-black/90 border border-red-500/50">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-500">
                <AlertCircle size={20} />
                Processing Error
              </DialogTitle>
              <DialogDescription>
                There was a problem processing your document:
              </DialogDescription>
            </DialogHeader>
            <div className="bg-black/50 p-4 rounded border border-gray-800 whitespace-pre-wrap">
              {renderErrorDetails()}
            </div>
            <DialogFooter className="flex gap-3 flex-row">
              <Button onClick={handleRetry} className="flex-1">Try Again</Button>
              <Button 
                variant="outline" 
                onClick={() => setIsErrorDialogOpen(false)} 
                className="flex-1 border-gray-700"
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AIDocument;
