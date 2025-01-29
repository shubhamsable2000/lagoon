import { UserForm } from "@/components/UserForm";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

const Onboarding = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      navigate("/chat");
    }
  };

  const handleSubmit = async (formData: {
    name: string;
    email: string;
    password: string;
    visa_status: string;
    country_of_origin: string;
    occupation?: string;
  }) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            visa_status: formData.visa_status,
            country_of_origin: formData.country_of_origin,
            occupation: formData.occupation,
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (authError) {
        // Check for the specific error message that Supabase returns for existing users
        if (authError.message === "User already registered") {
          toast({
            title: "Account Already Exists",
            description: "An account with this email already exists. Please login or use a different email.",
            variant: "destructive",
            duration: 5000,
          });
          return;
        }
        throw authError;
      }

      if (!authData.user) {
        throw new Error("No user data returned after signup");
      }

      toast({
        title: "Verification Email Sent",
        description: "Please check your email to verify your account. Check your spam folder if you can't find the verification email.",
        duration: 6000,
      });

      navigate("/login");
    } catch (error: any) {
      console.error("Signup error:", error);
      toast({
        title: "Error",
        description: error.message || "An error occurred during signup. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-chat-background text-chat-foreground flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 text-chat-primary">
          Create Account
        </h1>
        <UserForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
};

export default Onboarding;