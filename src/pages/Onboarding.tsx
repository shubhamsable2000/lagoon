import { UserForm } from "@/components/UserForm";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { Bot } from "lucide-react";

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
    <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary">
      <AppHeader showLogout={false} />
      
      <div className="container mx-auto px-4 py-8 pt-24 pb-20">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="inline-block p-3 rounded-full bg-chat-primary/10 mb-6">
              <Bot className="w-12 h-12 text-chat-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent">
              Join Lagoon Legal
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Get expert legal assistance powered by AI. Create your account to start exploring immigration solutions tailored just for you.
            </p>
          </div>

          {/* Form Section */}
          <div className="glass-morphism rounded-2xl p-6 md:p-8">
            <div className="max-w-md mx-auto">
              <UserForm onSubmit={handleSubmit} />
            </div>
          </div>

          {/* Features Section */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {[
              {
                title: "24/7 Assistance",
                description: "Get legal help anytime, anywhere with our AI-powered assistant",
                icon: "🌙"
              },
              {
                title: "Expert Guidance",
                description: "Receive accurate immigration advice based on your specific situation",
                icon: "⚖️"
              },
              {
                title: "Secure & Private",
                description: "Your information is protected with enterprise-grade security",
                icon: "🔒"
              }
            ].map((feature, index) => (
              <div 
                key={index}
                className="glass-morphism p-6 rounded-xl text-center hover:scale-105 transition-transform duration-300"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-chat-primary">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AppFooter />
    </div>
  );
};

export default Onboarding;