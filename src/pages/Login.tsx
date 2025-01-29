import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { Eye, EyeOff, Bot } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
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
    } catch (error: any) {
      console.error("Login error:", error);
      toast({
        title: "Error",
        description: error.message || "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // First, try to sign in with the old password
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        toast({
          title: "Error",
          description: "Current password is incorrect.",
          variant: "destructive",
        });
        return;
      }

      // If sign in successful, update the password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;

      toast({
        title: "Success",
        description: "Password updated successfully. Please sign in with your new password.",
        duration: 5000,
      });
      
      setIsResetMode(false);
      setPassword("");
      setNewPassword("");
    } catch (error: any) {
      console.error("Reset password error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to reset password. Please try again.",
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
          <div className="text-center space-y-2">
            <div className="inline-block p-3 rounded-full bg-chat-primary/10 mb-2">
              <Bot className="w-8 h-8 text-chat-primary" />
            </div>
            <h1 className="text-3xl font-bold text-chat-primary">
              {isResetMode ? "Reset Password" : "Welcome Back"}
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              {isResetMode 
                ? "Enter your email and current password to set a new password" 
                : "Sign in to continue your legal journey"}
            </p>
          </div>

          <div className="mt-8">
            <form onSubmit={isResetMode ? handleResetPassword : handleLogin} className="space-y-6 glass-morphism p-6 rounded-xl">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-chat-background/50 border-gray-700 text-white h-11"
                  placeholder="Enter your email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{isResetMode ? "Current Password" : "Password"}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-chat-background/50 border-gray-700 text-white pr-10 h-11"
                    placeholder={isResetMode ? "Enter current password" : "Enter your password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {isResetMode && (
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="bg-chat-background/50 border-gray-700 text-white pr-10 h-11"
                      placeholder="Enter new password"
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                    >
                      {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">Password must be at least 6 characters long</p>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full bg-chat-primary hover:bg-chat-primary/90 text-white h-11"
                disabled={loading}
              >
                {loading 
                  ? (isResetMode ? "Updating Password..." : "Signing in...") 
                  : (isResetMode ? "Update Password" : "Sign In")}
              </Button>

              <div className="text-center space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsResetMode(!isResetMode);
                    setPassword("");
                    setNewPassword("");
                  }}
                  className="text-sm text-chat-primary hover:underline"
                >
                  {isResetMode ? "Back to Login" : "Forgot password?"}
                </button>
                
                {!isResetMode && (
                  <p className="text-sm text-gray-400">
                    Don't have an account?{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/onboarding")}
                      className="text-chat-primary hover:underline"
                    >
                      Sign up
                    </button>
                  </p>
                )}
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