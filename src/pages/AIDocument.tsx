import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useCallback, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useDropzone } from "react-dropzone";
import { cn } from "@/lib/utils";
import { DonnaAvatar } from "@/components/DonnaAvatar";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

export const AIDocument = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisMessage, setAnalysisMessage] = useState("");

  // Check if user is authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({
          title: "Authentication required",
          description: "Please log in to upload documents",
          variant: "destructive",
        });
        navigate("/login");
      }
    };
    
    checkAuth();
  }, [navigate, toast]);

  const analysisMessages = [
    "📚 Flipping through the pages at lightning speed!",
    "🧐 Reading between the lines... literally!",
    "🤔 Analyzing legal jargon and making it human-friendly",
    "⚖️ Cross-referencing with my legal knowledge base",
    "🔍 Spotting those sneaky fine prints",
    "💭 Processing every clause with care",
    "📋 Making sure no detail escapes my attention",
    "🎯 Zeroing in on the important stuff",
  ];

  const updateAnalysisMessage = () => {
    const randomIndex = Math.floor(Math.random() * analysisMessages.length);
    setAnalysisMessage(analysisMessages[randomIndex]);
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast({
          title: "Invalid file type",
          description: "Please upload a PDF file",
          variant: "destructive",
        });
        return;
      }
      handleFileUpload(file);
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    multiple: false,
  });

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    try {
      // First, get the current user's session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) throw sessionError;
      if (!session) {
        toast({
          title: "Authentication required",
          description: "Please log in to upload documents",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('pdfs')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      setIsAnalyzing(true);
      const messageInterval = setInterval(updateAnalysisMessage, 3000);
      updateAnalysisMessage(); // Show first message immediately

      // Store document metadata in the database with user_id
      const { data: document, error: dbError } = await supabase
        .from('documents')
        .insert({
          file_name: file.name,
          file_path: fileName,
          file_type: file.type,
          document_type: 'legal',
          document_category: 'uploaded',
          status: 'pending',
          user_id: session.user.id
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Process the document
      const { error: processError } = await supabase.functions.invoke('process-document', {
        body: { documentId: document.id }
      });

      if (processError) throw processError;

      clearInterval(messageInterval);
      setIsAnalyzing(false);
      setAnalysisMessage("");
      toast({
        title: "Success!",
        description: "File uploaded and analyzed successfully.",
      });
      navigate(`/document/${document.id}`);

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary p-8">
      <div className="max-w-5xl mx-auto space-y-8 pt-8">
        {/* Main Title */}
        <div className="text-center space-y-6 mt-6">
          <h1 className="text-5xl md:text-6xl font-bold text-white">
            Analyze Any <span className="text-chat-primary">Legal Document</span>
          </h1>
          <p className="text-xl text-white/80">
            Upload contracts, agreements, or legal forms and let our{" "}
            <span className="text-chat-primary">AI analyze, summarize, and answer your questions</span>.
            Save hours of manual review and catch critical details instantly.
          </p>
        </div>

        {/* Upload Section */}
        <div className="max-w-3xl mx-auto">
          {isAnalyzing ? (
            <div className="text-center space-y-6 p-12 glass-morphism rounded-2xl animate-fade-in">
              <DonnaAvatar state="searching" />
              <div className="space-y-4">
                <h3 className="text-2xl font-semibold text-white">
                  Analyzing Your Document
                </h3>
                <p className="text-xl text-chat-primary animate-pulse">
                  {analysisMessage}
                </p>
              </div>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed border-chat-primary/30 rounded-2xl p-12 text-center glass-morphism transition-all duration-200",
                isDragActive && "border-chat-primary/60 bg-chat-primary/5",
                "hover:border-chat-primary/60"
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-chat-primary/20 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-chat-primary" />
                </div>
                <h3 className="text-xl font-semibold text-white">
                  Upload your legal document
                </h3>
                <p className="text-white/80 max-w-md">
                  Drop your PDF here or click to browse. We'll analyze your document,
                  extract key insights, and answer any questions you have about it.
                </p>
                <Button
                  variant="default"
                  className="bg-chat-primary hover:bg-chat-primary/90"
                  disabled={isUploading}
                >
                  {isUploading ? "Uploading..." : "Upload PDF"}
                  <Upload className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
