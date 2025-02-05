
import { UserForm } from "@/components/UserForm";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Bot } from "lucide-react";

const Onboarding = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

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
          description: "Please try signing in again.",
          variant: "destructive",
        });
        navigate('/login');
        return;
      }

      if (!session?.user) {
        navigate('/login');
        return;
      }

      // Check if user already has a complete profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('is_onboarded, visa_status, country_of_origin')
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

      // Only redirect to chat if profile is complete with all required fields
      if (profile?.is_onboarded && profile?.visa_status && profile?.country_of_origin) {
        navigate('/chat');
        return;
      }

      setIsLoading(false);
    } catch (error) {
      console.error("Session check error:", error);
      navigate('/login');
    }
  };

  const handleSubmit = async (formData: {
    visa_status: string;
    country_of_origin: string;
    occupation?: string;
  }) => {
    try {
      setIsLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        throw new Error("No authenticated user found");
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          visa_status: formData.visa_status,
          country_of_origin: formData.country_of_origin,
          occupation: formData.occupation,
          is_onboarded: true
        })
        .eq('id', session.user.id);

      if (updateError) throw updateError;

      toast({
        title: "Profile Completed",
        description: "Your profile has been completed successfully.",
        duration: 5000,
      });

      navigate('/chat');
    } catch (error: any) {
      console.error("Profile update error:", error);
      toast({
        title: "Error",
        description: error.message || "An error occurred while updating your profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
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
    <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 relative">
            <Bot className="w-12 h-12 text-chat-primary" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
            Complete Your Profile
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Please provide the following information to continue
          </p>
        </div>

        <div className="glass-morphism rounded-lg p-8">
          <UserForm onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
