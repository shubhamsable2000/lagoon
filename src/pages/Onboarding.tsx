import { UserForm } from "@/components/UserForm";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";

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
        },
      });

      if (authError) {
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
        title: "Account Created",
        description: "Your account has been created successfully!",
        duration: 3000,
      });

      navigate("/chat");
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
    <div className="min-h-screen bg-chat-background flex flex-col">
      <AppHeader showLogout={false} />
      
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-4 text-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-chat-primary">
            Create Account
          </h1>
          <p className="text-gray-400">
            Sign up to continue your legal journey
          </p>
        </div>

        <div className="w-full max-w-md bg-[#221F26] rounded-2xl p-8 shadow-lg border border-white/5">
          <UserForm onSubmit={handleSubmit} />
        </div>
      </div>

      <AppFooter />
    </div>
  );
};

export default Onboarding;