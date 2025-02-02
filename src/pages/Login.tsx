import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { ToggleLeft, ToggleRight, Eye, EyeOff } from "lucide-react";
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
  const [organization, setOrganization] = useState("");
  const [showPassword, setShowPassword] = useState(false);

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
              occupation: organization,
            },
          },
        });

        if (signUpError) throw signUpError;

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
              <Label htmlFor="password">{isSignUp ? "Enter your new password" : "Password"}</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-chat-background text-chat-foreground w-full pr-10"
                  placeholder={isSignUp ? "Enter your new password" : "Enter your password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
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

                <div className="space-y-2">
                  <Label htmlFor="organization">University/Company Name (Optional)</Label>
                  <Input
                    id="organization"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="bg-chat-background text-chat-foreground w-full"
                    placeholder="Enter your university or company name"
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