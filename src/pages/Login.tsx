import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { ToggleLeft, ToggleRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [visaStatus, setVisaStatus] = useState("");
  const [countryOfOrigin, setCountryOfOrigin] = useState("");

  const visaOptions = [
    "H-1B",
    "O-1",
    "O-2",
    "H-4",
    "F-1",
    "F-2",
    "J-1",
    "J-2",
    "M-1",
    "M-2",
    "TN",
    "Green Card"
  ];

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/chat`,
        },
      });
      
      if (error) throw error;
    } catch (error: any) {
      console.error("Google sign in error:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (isSignUp) {
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              visa_status: visaStatus,
              country_of_origin: countryOfOrigin,
            },
            emailRedirectTo: `${window.location.origin}/chat`,
          },
        });

        if (signUpError) throw signUpError;

        // After successful signup, immediately sign in
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;

        toast({
          title: "Account created successfully!",
          description: "Redirecting to chat...",
        });
        
        navigate("/chat");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (data.user) {
          toast({
            title: "Success!",
            description: "Logged in successfully. Redirecting to chat...",
          });
          navigate("/chat");
        }
      }
    } catch (error: any) {
      console.error(isSignUp ? "Signup error:" : "Login error:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-chat-background text-chat-foreground">
      <AppHeader showLogout={false} />
      <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-16 pb-20">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-chat-primary animate-slide-up">
              {isSignUp ? "Create Account" : "Welcome Back"}
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              {isSignUp ? "Sign up to start your legal journey" : "Sign in to continue your legal journey"}
            </p>
          </div>

          <div className="flex justify-center items-center space-x-2 my-6">
            <span className={`text-sm ${!isSignUp ? 'text-chat-primary' : 'text-gray-400'}`}>Sign In</span>
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="p-2 hover:bg-chat-secondary rounded-lg transition-colors"
              aria-label="Toggle sign up mode"
            >
              {isSignUp ? (
                <ToggleRight className="w-8 h-8 text-chat-primary" />
              ) : (
                <ToggleLeft className="w-8 h-8 text-chat-primary" />
              )}
            </button>
            <span className={`text-sm ${isSignUp ? 'text-chat-primary' : 'text-gray-400'}`}>Sign Up</span>
          </div>

          <Button
            onClick={handleGoogleSignIn}
            disabled={loading}
            variant="outline"
            className="w-full flex items-center justify-center gap-2 mb-4"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </Button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-600"></span>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-chat-background text-gray-400">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 glass-morphism p-6 rounded-xl">
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  required={isSignUp}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-chat-background text-chat-foreground w-full"
                  placeholder="Enter your name"
                />
              </div>
            )}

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

            {isSignUp && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="visa_status">Current Visa Status</Label>
                  <Select
                    value={visaStatus}
                    onValueChange={setVisaStatus}
                    required
                  >
                    <SelectTrigger className="bg-chat-background text-chat-foreground w-full">
                      <SelectValue placeholder="Select your visa status" />
                    </SelectTrigger>
                    <SelectContent>
                      {visaOptions.map((visa) => (
                        <SelectItem key={visa} value={visa}>
                          {visa}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country_of_origin">Country of Origin</Label>
                  <Input
                    id="country_of_origin"
                    required={isSignUp}
                    value={countryOfOrigin}
                    onChange={(e) => setCountryOfOrigin(e.target.value)}
                    className="bg-chat-background text-chat-foreground w-full"
                    placeholder="Enter your country of origin"
                  />
                </div>
              </>
            )}

            <Button 
              type="submit" 
              className="w-full bg-chat-primary hover:bg-chat-accent transition-colors"
              disabled={loading}
            >
              {loading ? (isSignUp ? "Creating account..." : "Signing in...") : (isSignUp ? "Create Account" : "Sign In")}
            </Button>
          </form>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default Login;