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
    <div className="min-h-screen bg-gradient-to-br from-[#221F26] to-[#141821] text-white">
      <AppHeader showLogout={false} />
      <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-16 pb-20">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-[#9b87f5] font-caslon animate-slide-up">
              {isSignUp ? "Create Account" : "Welcome Back"}
            </h1>
            <p className="mt-2 text-sm text-[#9b87f5]/80">
              {isSignUp 
                ? "Sign up to start your immigration journey" 
                : "Sign in to continue your immigration journey"}
            </p>
          </div>

          <div className="flex justify-center items-center space-x-2 my-6">
            <span className={`text-sm ${!isSignUp ? 'text-white' : 'text-[#9b87f5]/80'}`}>
              Sign In
            </span>
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="p-2 hover:bg-[#9b87f5]/10 rounded-lg transition-all duration-300"
              aria-label="Toggle sign up mode"
            >
              {isSignUp ? (
                <ToggleRight className="w-8 h-8 text-[#9b87f5]" />
              ) : (
                <ToggleLeft className="w-8 h-8 text-[#9b87f5]" />
              )}
            </button>
            <span className={`text-sm ${isSignUp ? 'text-white' : 'text-[#9b87f5]/80'}`}>
              Sign Up
            </span>
          </div>

          <form 
            onSubmit={handleSubmit} 
            className="space-y-6 backdrop-blur-xl bg-[#221F26]/30 p-8 rounded-xl border border-[#9b87f5]/20 shadow-[0_8px_32px_0_rgba(155,135,245,0.1)]"
          >
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[#E5DEFF]">Name</Label>
                <Input
                  id="name"
                  required={isSignUp}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-[#221F26]/50 border-[#9b87f5]/30 text-white placeholder:text-[#9b87f5]/50 focus:border-[#9b87f5] transition-all duration-300"
                  placeholder="Enter your name"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#E5DEFF]">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[#221F26]/50 border-[#9b87f5]/30 text-white placeholder:text-[#9b87f5]/50 focus:border-[#9b87f5] transition-all duration-300"
                placeholder="Enter your email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#E5DEFF]">
                {isSignUp ? "Create password" : "Password"}
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[#221F26]/50 border-[#9b87f5]/30 text-white pr-10 placeholder:text-[#9b87f5]/50 focus:border-[#9b87f5] transition-all duration-300"
                  placeholder={isSignUp ? "Create a secure password" : "Enter your password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9b87f5] hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="visa_status" className="text-[#E5DEFF]">
                    Current Visa Status
                  </Label>
                  <Select
                    value={visaStatus}
                    onValueChange={setVisaStatus}
                    required
                  >
                    <SelectTrigger className="bg-[#221F26]/50 border-[#9b87f5]/30 text-white">
                      <SelectValue placeholder="Select your visa status" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#221F26] border-[#9b87f5]/30">
                      {visaOptions.map((visa) => (
                        <SelectItem 
                          key={visa} 
                          value={visa} 
                          className="text-white hover:bg-[#9b87f5]/20"
                        >
                          {visa}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country_of_origin" className="text-[#E5DEFF]">
                    Country of Origin
                  </Label>
                  <Input
                    id="country_of_origin"
                    required={isSignUp}
                    value={countryOfOrigin}
                    onChange={(e) => setCountryOfOrigin(e.target.value)}
                    className="bg-[#221F26]/50 border-[#9b87f5]/30 text-white placeholder:text-[#9b87f5]/50 focus:border-[#9b87f5] transition-all duration-300"
                    placeholder="Enter your country of origin"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="organization" className="text-[#E5DEFF]">
                    University/Company Name (Optional)
                  </Label>
                  <Input
                    id="organization"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="bg-[#221F26]/50 border-[#9b87f5]/30 text-white placeholder:text-[#9b87f5]/50 focus:border-[#9b87f5] transition-all duration-300"
                    placeholder="Enter your university or company name"
                  />
                </div>
              </>
            )}

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-[#9b87f5] to-[#7E69AB] hover:from-[#7E69AB] hover:to-[#9b87f5] text-white transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_20px_rgba(155,135,245,0.3)]"
              disabled={loading}
            >
              {loading 
                ? (isSignUp ? "Creating account..." : "Signing in...") 
                : (isSignUp ? "Create Account" : "Sign In")}
            </Button>
          </form>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default Login;