import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Loader2, CheckCircle, AlertCircle, DollarSign, Calendar, Briefcase, AlertTriangle, FileText } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";

interface AnalysisCompensation {
  salary: string;
  bonuses: string;
  equity: string;
}

interface AnalysisPositionDetails {
  job_title: string;
  company: string;
  location: string;
}

interface AnalysisKeyDates {
  start_date: string;
  offer_expiration: string;
}

interface Analysis {
  summary: string;
  red_flags: string[];
  pros: string[];
  cons: string[];
  recommendation: string;
  compensation: AnalysisCompensation;
  benefits: string[];
  key_dates: AnalysisKeyDates;
  position_details: AnalysisPositionDetails;
}

const AIDocument = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [error, setError] = useState<string | null>(null);
  const [isErrorDialogOpen, setIsErrorDialogOpen] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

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
    setAnalysis(null);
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

      setProgress(60);
      console.log('Analyzing document:', document.id);

      // Call the analyze-document function
      const { data: analysisData, error: analysisError } = await supabase.functions
        .invoke('analyze-document', {
          body: { document_id: document.id }
        });

      if (analysisError) {
        console.error('Analysis error:', analysisError);
        
        // Check if we can get more detailed error information
        let errorMessage = `Analysis failed: ${analysisError.message}`;
        
        // Add a helpful suggestion about API keys
        if (analysisError.message.includes('PERPLEXITY_API_KEY')) {
          errorMessage += '. Please ensure the Perplexity API key is correctly configured in Supabase Edge Function secrets.';
        }
        
        throw new Error(errorMessage);
      }

      if (!analysisData || !analysisData.success) {
        const errorMessage = analysisData?.error || 'Unknown error during analysis';
        console.error('Analysis unsuccessful:', errorMessage);
        throw new Error(errorMessage);
      }

      setProgress(100);
      console.log('Analysis complete:', analysisData);
      
      if (!analysisData.analysis) {
        throw new Error('No analysis data returned from the server');
      }
      
      setAnalysis(analysisData.analysis);
      
      toast({
        title: "Success!",
        description: "Document uploaded and analyzed successfully.",
      });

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

  const checkDocumentStatus = async (documentId: string) => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('id', documentId)
        .single();
        
      if (error) throw error;
      
      return data;
    } catch (error) {
      console.error('Error checking document status:', error);
      return null;
    }
  };

  const handleRetry = () => {
    setIsErrorDialogOpen(false);
    setError(null);
    setRetryCount(prev => prev + 1);
  };
  
  const renderErrorDetails = () => {
    if (!error) return null;
    
    // Extract nested error messages for better formatting
    let detailedError = error;
    
    // See if there are common error patterns we can provide more helpful info for
    if (error.includes('Edge Function')) {
      return (
        <div className="space-y-4">
          <div className="text-red-300">
            {detailedError}
          </div>
          <div className="bg-black/60 p-3 rounded text-gray-300 text-sm">
            <p>This could be caused by:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Missing configuration for Perplexity API</li>
              <li>Problems with the Edge Function deployment</li>
              <li>Issues with the Supabase database schema</li>
            </ul>
          </div>
        </div>
      );
    }
    
    if (error.includes('Failed to extract text')) {
      return (
        <div className="space-y-4">
          <div className="text-red-300">
            {detailedError}
          </div>
          <div className="bg-black/60 p-3 rounded text-gray-300 text-sm">
            <p>Text extraction issues could be caused by:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>PDF is scanned or contains images only</li>
              <li>PDF is password protected</li>
              <li>PDF has unusual formatting or encoding</li>
              <li>The file may be corrupted</li>
            </ul>
          </div>
        </div>
      );
    }
    
    return <div className="text-red-300">{detailedError}</div>;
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
        <h1 className="text-3xl font-bold text-white mb-8">Contract & Offer Analysis</h1>
        
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Upload Your Document</h2>
          <p className="text-gray-300 mb-4">
            Upload your job offer, contract, or any employment document for AI analysis.
            Our system will extract key information and provide you with insights.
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
                    Analyzing document...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" />
                    Analyze Document
                  </>
                )}
              </Button>
            </div>
          )}
          
          {analyzing && (
            <div className="mt-4">
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-gray-400 mt-2">
                {progress < 60 ? 'Uploading and extracting text...' : 'Analyzing document content...'}
                {' '}{progress}%
              </p>
            </div>
          )}
        </div>

        {analysis && (
          <div className="space-y-6">
            <Card className="border-t-4 border-t-blue-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-blue-500" />
                  {analysis.position_details?.job_title || 'Job Offer'} at {analysis.position_details?.company || 'Company'}
                </CardTitle>
                <CardDescription>
                  {analysis.position_details?.location && `Location: ${analysis.position_details.location}`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-lg">{analysis.summary}</p>
              </CardContent>
            </Card>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full grid grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="compensation">Compensation</TabsTrigger>
                <TabsTrigger value="benefits">Benefits</TabsTrigger>
                <TabsTrigger value="dates">Key Dates</TabsTrigger>
                <TabsTrigger value="recommendation">Recommendation</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4 mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border-l-4 border-l-red-500">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                        Red Flags
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc pl-6 space-y-2">
                        {analysis.red_flags && analysis.red_flags.length > 0 ? (
                          analysis.red_flags.map((flag, index) => (
                            <li key={index} className="text-red-500">{flag}</li>
                          ))
                        ) : (
                          <li className="text-gray-400">No significant red flags detected</li>
                        )}
                      </ul>
                    </CardContent>
                  </Card>

                  <div className="space-y-4">
                    <Card className="border-l-4 border-l-green-500">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                          Pros
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-disc pl-6 space-y-2">
                          {analysis.pros && analysis.pros.length > 0 ? (
                            analysis.pros.map((pro, index) => (
                              <li key={index} className="text-green-500">{pro}</li>
                            ))
                          ) : (
                            <li className="text-gray-400">No specific pros mentioned</li>
                          )}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card className="border-l-4 border-l-orange-500">
                      <CardHeader>
                        <CardTitle>Cons</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-disc pl-6 space-y-2">
                          {analysis.cons && analysis.cons.length > 0 ? (
                            analysis.cons.map((con, index) => (
                              <li key={index} className="text-orange-500">{con}</li>
                            ))
                          ) : (
                            <li className="text-gray-400">No specific cons mentioned</li>
                          )}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="compensation" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <DollarSign className="h-5 w-5 text-green-500 mr-2" />
                      Compensation Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {analysis.compensation && (
                      <>
                        <div>
                          <h3 className="text-lg font-medium">Salary</h3>
                          <p>{analysis.compensation.salary || 'Not specified'}</p>
                        </div>
                        <div>
                          <h3 className="text-lg font-medium">Bonuses</h3>
                          <p>{analysis.compensation.bonuses || 'Not specified'}</p>
                        </div>
                        <div>
                          <h3 className="text-lg font-medium">Equity</h3>
                          <p>{analysis.compensation.equity || 'Not specified'}</p>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="benefits" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Benefits Package</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc pl-6 space-y-2">
                      {analysis.benefits && analysis.benefits.length > 0 ? (
                        analysis.benefits.map((benefit, index) => (
                          <li key={index}>{benefit}</li>
                        ))
                      ) : (
                        <li className="text-gray-400">No specific benefits mentioned in the document</li>
                      )}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="dates" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Calendar className="h-5 w-5 text-blue-500 mr-2" />
                      Important Dates
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {analysis.key_dates && (
                      <>
                        <div>
                          <h3 className="text-lg font-medium">Start Date</h3>
                          <p>{analysis.key_dates.start_date || 'Not specified'}</p>
                        </div>
                        <div>
                          <h3 className="text-lg font-medium">Offer Expiration</h3>
                          <p>{analysis.key_dates.offer_expiration || 'Not specified'}</p>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="recommendation" className="space-y-4 mt-4">
                <Card className="border-t-4 border-t-purple-500">
                  <CardHeader>
                    <CardTitle>Expert Recommendation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-lg">{analysis.recommendation || 'No specific recommendation provided'}</p>
                  </CardContent>
                  <CardFooter className="text-sm text-gray-400">
                    Note: This is an AI-generated recommendation based on document analysis. 
                    Consider consulting with a legal or HR professional for personalized advice.
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* Error Dialog */}
        <Dialog open={isErrorDialogOpen} onOpenChange={setIsErrorDialogOpen}>
          <DialogContent className="bg-black/90 border border-red-500/50">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-500">
                <AlertTriangle size={20} />
                Analysis Error
              </DialogTitle>
              <DialogDescription>
                There was a problem analyzing your document:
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
