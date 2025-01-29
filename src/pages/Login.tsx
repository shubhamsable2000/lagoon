import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message.includes("Email not confirmed")) {
          toast({
            title: "Email Not Verified",
            description: "Please check your email and verify your account before logging in. Check your spam folder if you can't find the verification email.",
            variant: "destructive",
            duration: 6000,
          });
        } else {
          toast({
            title: "Login Failed",
            description: error.message,
            variant: "destructive",
          });
        }
        return;
      }

      if (data.user) {
        toast({
          title: "Success!",
          description: "Logged in successfully. Redirecting to chat...",
        });
        navigate("/chat");
      }
    } catch (error: any) {
      console.error("Login error:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      if (!email) {
        toast({
          title: "Email Required",
          description: "Please enter your email address to resend verification.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });
      
      if (error) throw error;
      
      toast({
        title: "Verification Email Sent",
        description: "Please check your inbox for the verification link.",
        duration: 5000,
      });
    } catch (error: any) {
      console.error("Resend verification error:", error);
      toast({
        title: "Error",
        description: "Failed to resend verification email. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-chat-background text-chat-foreground">
      <AppHeader showLogout={false} />
      <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-16 pb-20">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-chat-primary animate-slide-up">
              Welcome Back
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Sign in to continue your legal journey
            </p>
          </div>

          <div className="mt-8">
            <form onSubmit={handleLogin} className="space-y-6 glass-morphism p-6 rounded-xl">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-chat-background text-chat-foreground w-full"
                  placeholder="Enter your email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-chat-background text-chat-foreground w-full"
                  placeholder="Enter your password"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-chat-primary hover:bg-chat-accent transition-colors"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>

              <div className="text-center space-y-2">
                <p className="text-sm">
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/onboarding")}
                    className="text-chat-primary hover:underline"
                  >
                    Sign up
                  </button>
                </p>
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="text-sm text-chat-primary hover:underline"
                >
                  Resend verification email
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default Login;