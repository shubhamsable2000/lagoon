
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Analysis {
  summary: string;
  red_flags: string[];
  pros: string[];
  cons: string[];
  recommendation: string;
}

const AIDocument = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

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
    setAnalysis(null);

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

      if (uploadError) throw uploadError;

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
          document_category: 'upload',
          document_type: 'pdf',
          user_id: session.user.id,
          status: 'pending'
        })
        .select()
        .single();

      if (dbError) throw dbError;

      setProgress(75);
      console.log('Analyzing document:', document.id);

      // Call the analyze-document function
      const { data: analysisData, error: analysisError } = await supabase.functions
        .invoke('analyze-document', {
          body: { document_id: document.id }
        });

      if (analysisError) throw analysisError;

      setProgress(100);
      console.log('Analysis complete:', analysisData);
      setAnalysis(analysisData.analysis);
      
      toast({
        title: "Success!",
        description: "Document uploaded and analyzed successfully.",
      });

    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "Failed to upload and analyze document.",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
      setProgress(0);
      setFile(null);
    }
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
        <h1 className="text-3xl font-bold text-white mb-8">AI Document Analysis</h1>
        
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-lg p-6 mb-8">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-chat-primary file:text-white hover:file:bg-chat-primary/90"
          />
          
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
                    Analyzing...
                  </>
                ) : (
                  'Upload & Analyze'
                )}
              </Button>
            </div>
          )}
          
          {analyzing && (
            <div className="mt-4">
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-gray-400 mt-2">Progress: {progress}%</p>
            </div>
          )}
        </div>

        {analysis && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{analysis.summary}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Red Flags</CardTitle>
                <CardDescription>Potential issues identified in the document</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-6 space-y-2">
                  {analysis.red_flags.map((flag, index) => (
                    <li key={index} className="text-destructive">{flag}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pros</CardTitle>
                  <CardDescription>Positive aspects</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc pl-6 space-y-2">
                    {analysis.pros.map((pro, index) => (
                      <li key={index} className="text-green-500">{pro}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Cons</CardTitle>
                  <CardDescription>Negative aspects</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc pl-6 space-y-2">
                    {analysis.cons.map((con, index) => (
                      <li key={index} className="text-destructive">{con}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recommendation</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{analysis.recommendation}</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIDocument;
