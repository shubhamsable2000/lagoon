
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { useDropzone } from "react-dropzone";
import { cn } from "@/lib/utils";

const AIDocument = () => {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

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
      // TODO: Implement file upload logic here
      toast({
        title: "Success!",
        description: "File uploaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-morphism p-6 rounded-xl text-center">
            <div className="flex items-center justify-center mb-2">
              <img src="/lovable-uploads/1ff9297d-7160-4d25-8773-9aaf4e8e2208.png" alt="Award" className="w-12 h-12" />
            </div>
            <h3 className="text-white font-bold text-xl">#1 PDF Chat AI</h3>
            <p className="text-white/80">Original</p>
          </div>
          <div className="glass-morphism p-6 rounded-xl text-center">
            <div className="text-chat-primary text-4xl font-bold mb-2">1,000,000+</div>
            <p className="text-white/80">Q's answered every day</p>
          </div>
          <div className="glass-morphism p-6 rounded-xl text-center">
            <div className="text-chat-primary text-2xl font-bold mb-2">Top 50</div>
            <p className="text-white/80">Gen AI apps of 2024</p>
          </div>
        </div>

        {/* Main Title */}
        <div className="text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-bold text-white">
            Chat with any <span className="text-chat-primary">PDF</span>
          </h1>
          <p className="text-xl text-white/80">
            Join millions of <span className="text-chat-primary">students, researchers and professionals</span> to instantly
            answer questions and understand research with AI
          </p>
        </div>

        {/* Upload Section */}
        <div className="max-w-3xl mx-auto">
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
                Click to upload, or drag PDF here
              </h3>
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
        </div>
      </div>
    </div>
  );
};

export default AIDocument;
