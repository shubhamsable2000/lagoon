import { UserForm } from "@/components/UserForm";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

const Onboarding = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const storedUserInfo = localStorage.getItem("userInfo");
      if (storedUserInfo) {
        navigate("/chat");
      }
    }
  };

  const handleSubmit = async (userInfo: {
    name: string;
    email: string;
    password: string;
    visaStatus: string;
    countryOfOrigin: string;
    occupation: string;
  }) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userInfo.email,
        password: userInfo.password,
        options: {
          data: {
            name: userInfo.name,
            visa_status: userInfo.visaStatus,
            country_of_origin: userInfo.countryOfOrigin,
            occupation: userInfo.occupation
          }
        }
      });

      if (authError) {
        if (authError.message.includes("already registered")) {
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

      const userInfoWithId = {
        ...userInfo,
        id: authData.user.id
      };
      
      localStorage.setItem("userInfo", JSON.stringify(userInfoWithId));
      
      toast({
        title: "Account Created Successfully! 🎉",
        description: "A confirmation email has been sent to your email address. Please check your inbox and follow the instructions to verify your account.",
        duration: 5000,
      });

      setTimeout(() => {
        navigate("/login");
      }, 2000);
      
    } catch (error: any) {
      console.error("Error creating user:", error);
      toast({
        title: "Error",
        description: error.message || "There was a problem creating your account. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-chat-background text-chat-foreground flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 text-chat-primary">
          Create Your Account
        </h1>
        <UserForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
};

export default Onboarding;