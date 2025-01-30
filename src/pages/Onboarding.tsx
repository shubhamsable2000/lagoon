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
    <div className="min-h-screen bg-chat-background">
      <AppHeader showLogout={false} />
      
      <div className="container mx-auto px-4 py-8 pt-24 pb-20">
        <div className="max-w-md mx-auto text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 text-chat-primary">
            Create Account
          </h1>
          <p className="text-gray-400 text-lg">
            Sign up to continue your legal journey
          </p>
        </div>

        <div className="glass-morphism rounded-2xl p-8">
          <UserForm onSubmit={handleSubmit} />
        </div>
      </div>

      <AppFooter />
    </div>
  );
};

export default Onboarding;