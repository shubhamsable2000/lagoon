import { UserForm } from "@/components/UserForm";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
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
    visaStatus: string;
    countryOfOrigin: string;
    occupation: string;
  }) => {
    try {
      // First, sign up the user with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userInfo.email,
        password: crypto.randomUUID(), // Generate a random password
        options: {
          data: {
            name: userInfo.name,
            visa_status: userInfo.visaStatus,
            country_of_origin: userInfo.countryOfOrigin,
            occupation: userInfo.occupation
          }
        }
      });

      if (authError) throw authError;

      if (!authData.user) {
        throw new Error("No user data returned after signup");
      }

      // Store user info in localStorage
      const userInfoWithId = {
        ...userInfo,
        id: authData.user.id
      };
      
      localStorage.setItem("userInfo", JSON.stringify(userInfoWithId));
      
      toast({
        title: "Success!",
        description: "Your account has been created. Redirecting to chat...",
      });

      // Add a small delay to ensure localStorage is set before navigation
      setTimeout(() => {
        navigate("/chat");
      }, 500);
      
    } catch (error) {
      console.error("Error creating user:", error);
      toast({
        title: "Error",
        description: "There was a problem creating your account. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-chat-background text-chat-foreground flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 text-chat-primary">
          Tell Us About Yourself
        </h1>
        <UserForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
};

export default Onboarding;