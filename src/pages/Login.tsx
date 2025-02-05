
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { ToggleLeft, ToggleRight, Eye, EyeOff } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(true);
  const [name, setName] = useState('');
  const [visaStatus, setVisaStatus] = useState('');
  const [countryOfOrigin, setCountryOfOrigin] = useState('');
  const [organization, setOrganization] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      console.log("Session check:", { session, sessionError });
      
      if (sessionError) throw sessionError;
      
      if (!session?.user) {
        setIsCheckingSession(false);
        return;
      }

      // Check if user needs onboarding
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('is_onboarded, visa_status, country_of_origin')
        .eq('id', session.user.id)
        .single();

      console.log("Profile check:", { profile, profileError });

      if (profileError) {
        console.error("Profile check error:", profileError);
        toast({
          title: "Error",
          description: "Could not verify profile status. Please try signing in again.",
          variant: "destructive",
        });
        await supabase.auth.signOut();
        setIsCheckingSession(false);
        return;
      }

      // If profile doesn't exist or is incomplete, redirect to onboarding
      if (!profile || !profile.is_onboarded || !profile.visa_status || !profile.country_of_origin) {
        console.log("Redirecting to onboarding - incomplete profile");
        navigate('/onboarding');
        return;
      }

      // If profile is complete, redirect to chat
      console.log("Redirecting to chat - complete profile");
      navigate('/chat');
    } catch (error) {
      console.error('Session check error:', error);
      toast({
        title: "Error",
        description: "An error occurred while checking your session. Please try signing in again.",
        variant: "destructive",
      });
      await supabase.auth.signOut();
      setIsCheckingSession(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/onboarding`,
        },
      });

      if (error) throw error;
    } catch (error: any) {
      console.error('Google sign in error:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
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
              occupation: organization,
            },
          },
        });

        if (signUpError) {
          if (signUpError.message === 'User already registered') {
            toast({
              title: 'Account Already Exists',
              description: 'Please try logging in instead.',
              variant: 'destructive',
              duration: 6000,
            });
            setIsSignUp(false);
            return;
          }
          throw signUpError;
        }

        // After successful signup, sign in automatically
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;

        // Always redirect new users to onboarding
        navigate('/onboarding');
      } else {
        // Login flow
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        // After login, check profile status
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('is_onboarded, visa_status, country_of_origin')
          .eq('id', data.user.id)
          .single();

        console.log("Login profile check:", { profile, profileError });

        if (profileError) {
          console.error("Profile fetch error:", profileError);
          toast({
            title: 'Error',
            description: 'Could not verify profile status. Please try again.',
            variant: 'destructive',
          });
          return;
        }

        // Check if profile is complete
        if (!profile || !profile.is_onboarded || !profile.visa_status || !profile.country_of_origin) {
          console.log("Profile incomplete, redirecting to onboarding");
          navigate('/onboarding');
          return;
        }

        console.log("Profile complete, redirecting to chat");
        toast({
          title: 'Success!',
          description: 'Logged in successfully. Redirecting to chat...',
        });
        navigate('/chat');
      }
    } catch (error: any) {
      console.error(isSignUp ? 'Signup error:' : 'Login error:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const visaOptions = [
    'H-1B',
    'O-1',
    'O-2',
    'H-4',
    'B-1 (Temporary Business Visitor)',
    'B-2 (Visitor Visa) ',
    'F-1',
    'F-2',
    'J-1',
    'J-2',
    'M-1',
    'M-2',
    'TN',
    'Green Card',
    'F1 (Unmarried Sons and Daughters of U.S. Citizens)',
    'F2A (Spouses and Children of Lawful Permanent Residents)',
    'F2B (Unmarried Sons and Daughters 21 years and older)',
    'F3 (Married Sons and Daughters of U.S. Citizens)',
    'F4 (Brothers and Sisters of U.S. Citizens)',
    'K-1 (Fiancé(e) Visa)',
    'K-3 (Spouse of a U.S. Citizen)',
    'V-1 (Spouse of a Lawful Permanent Resident)',
    'V-2 (Unmarried Children Under 21 of a Lawful Permanent Resident)',
  ];

  // Don't render anything while checking session
  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-300"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] text-white">
      <AppHeader showLogout={false} />
      <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-16 pb-20">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white font-caslon animate-slide-up">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="mt-2 text-lg text-purple-200/80">
              {isSignUp
                ? 'Sign up to start your immigration journey'
                : 'Sign in to continue your immigration journey'}
            </p>

            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="mt-4 flex items-center justify-center space-x-2 mx-auto text-purple-200 hover:text-white transition-colors"
            >
              {isSignUp ? (
                <>
                  <ToggleRight className="w-6 h-6" />
                  <span>Switch to Sign In</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-6 h-6" />
                  <span>Switch to Sign Up</span>
                </>
              )}
            </button>
          </div>

          {/* Add Google Sign In Button */}
          <Button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full bg-white text-gray-900 hover:bg-gray-100 flex items-center justify-center gap-2"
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

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-purple-300/20" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#1A1F2C] px-2 text-purple-200/80">Or continue with email</span>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 backdrop-blur-xl bg-black/40 p-8 rounded-xl border border-purple-300/20 shadow-[0_8px_32px_0_rgba(155,135,245,0.1)]"
          >
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-purple-100">
                  Name
                </Label>
                <Input
                  id="name"
                  required={isSignUp}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
                  placeholder="Enter your name"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-purple-100">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
                placeholder="Enter your email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-purple-100">
                {isSignUp ? 'Create password' : 'Password'}
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-black/50 border-purple-300/30 text-white pr-10 placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
                  placeholder={
                    isSignUp
                      ? 'Create a secure password'
                      : 'Enter your password'
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="visa_status" className="text-purple-100">
                    Current Visa Status
                  </Label>
                  <Select
                    value={visaStatus}
                    onValueChange={setVisaStatus}
                    required
                  >
                    <SelectTrigger className="bg-black/50 border-purple-300/30 text-white">
                      <SelectValue placeholder="Select your visa status" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#221F26] border-purple-300/30">
                      {visaOptions.map((visa) => (
                        <SelectItem
                          key={visa}
                          value={visa}
                          className="text-white hover:bg-purple-500/20"
                        >
                          {visa}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="country_of_origin"
                    className="text-purple-100"
                  >
                    Country of Origin
                  </Label>
                  <Input
                    id="country_of_origin"
                    required={isSignUp}
                    value={countryOfOrigin}
                    onChange={(e) => setCountryOfOrigin(e.target.value)}
                    className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
                    placeholder="Enter your country of origin"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="organization" className="text-purple-100">
                    University/Company Name (Optional)
                  </Label>
                  <Input
                    id="organization"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
                    placeholder="Enter your university or company name"
                  />
                </div>
              </>
            )}

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-900 to-black hover:from-black hover:to-purple-900 text-white transition-all duration-300 transform hover:scale-105 hover:shadow-purple-500/20 font-caslon"
              disabled={loading}
            >
              {loading
                ? isSignUp
                  ? 'Creating account...'
                  : 'Signing in...'
                : isSignUp
                ? 'Create Account'
                : 'Sign In'}
            </Button>
          </form>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default Login;
