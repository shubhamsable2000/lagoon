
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

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      console.log('Current session:', session);

      if (session?.user) {
        console.log('User is already logged in, redirecting to chat');
        navigate('/chat');
      }
    } catch (error) {
      console.error('Session check error:', error);
    }
  };

  const handleStartAsGuest = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('guest_profiles')
        .insert([
          {
            visa_status: 'Not Specified',
            country_of_origin: 'Not Specified',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        localStorage.setItem('guest_id', data.id);
        toast({
          title: 'Welcome!',
          description: 'You can now use the chat as a guest.',
        });
        navigate('/chat');
      }
    } catch (error: any) {
      console.error('Guest mode error:', error);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUp) {
        console.log('Attempting signup with email:', email);
        const { data: signUpData, error: signUpError } =
          await supabase.auth.signUp({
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

        console.log('Signup response:', signUpData);

        if (signUpError) {
          console.error('Signup error:', signUpError);
          if (signUpError.message === 'User already registered') {
            toast({
              title: 'Account Already Exists',
              description:
                'This email is already registered. Please try logging in instead.',
              variant: 'destructive',
              duration: 6000,
            });
            setIsSignUp(false);
            return;
          }
          throw signUpError;
        }

        // If signup successful, automatically sign in
        const { data: signInData, error: signInError } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (signInError) {
          throw signInError;
        }

        toast({
          title: 'Account Created!',
          description: 'Welcome to Ask Donna! Redirecting you to chat...',
          duration: 3000,
        });

        navigate('/chat');
      } else {
        console.log('Attempting login with email:', email);
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        console.log('Login response:', data);

        if (error) {
          console.error('Login error:', error);
          throw error;
        }

        if (data.user) {
          toast({
            title: 'Success!',
            description: 'Logged in successfully. Redirecting to chat...',
          });
          navigate('/chat');
        }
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
          </div>

          <div className="flex justify-center items-center space-x-2 my-6">
            <span
              className={`text-sm ${
                !isSignUp ? 'text-white' : 'text-purple-200/80'
              }`}
            >
              Sign In
            </span>
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="p-2 hover:bg-purple-500/10 rounded-lg transition-all duration-300"
              aria-label="Toggle sign up mode"
            >
              {isSignUp ? (
                <ToggleRight className="w-8 h-8 text-purple-300" />
              ) : (
                <ToggleLeft className="w-8 h-8 text-purple-300" />
              )}
            </button>
            <span
              className={`text-sm ${
                isSignUp ? 'text-white' : 'text-purple-200/80'
              }`}
            >
              Sign Up
            </span>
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

          <div className="text-center">
            <p className="text-purple-200/80 mb-4">- OR -</p>
            <Button
              type="button"
              variant="outline"
              className="bg-transparent border-purple-300/30 text-purple-100 hover:bg-purple-500/10 transition-all duration-300"
              onClick={handleStartAsGuest}
              disabled={loading}
            >
              Try as Guest
            </Button>
          </div>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default Login;
