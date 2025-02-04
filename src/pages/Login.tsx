import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { ToggleLeft, ToggleRight, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      console.log('Current session:', session);

      if (session?.user) {
        const profile = await checkUserProfile(session.user.email || '');
        if (profile) {
          console.log('Profile found, redirecting to chat');
          navigate('/chat');
        } else {
          console.log('No profile found, redirecting to profile completion');
          navigate('/profile-completion');
        }
      }
    } catch (error) {
      console.error('Session check error:', error);
    }
  };

  const checkUserProfile = async (email: string) => {
    console.log('Checking profile for email:', email);
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email)
      .single();

    if (error) {
      console.log('Error checking profile:', error);
      return null;
    }

    console.log('Profile found:', profile);
    return profile;
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      console.log('Starting Google sign in process...');

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) {
        console.error('Google sign in error:', error);
        throw error;
      }

      // Get the user's email after successful sign-in
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        const profile = await checkUserProfile(user.email);
        if (profile) {
          console.log('Existing profile found, redirecting to chat');
          toast({
            title: 'Success!',
            description: 'Logged in successfully. Redirecting to chat...',
          });
          navigate('/chat');
        } else {
          console.log('No profile found, redirecting to profile completion');
          toast({
            title: 'Welcome!',
            description: 'Please complete your profile to continue.',
          });
          navigate('/profile-completion');
        }
      }

      console.log('Google sign in response:', data);
    } catch (error: any) {
      console.error('Google sign in error:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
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
        console.log('Attempting signup with email:', email);
        const { data: signUpData, error: signUpError } =
          await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                name,
              },
              emailRedirectTo: `${window.location.origin}/profile-completion`,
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

        toast({
          title: 'Account Created!',
          description: 'Please complete your profile to continue.',
          duration: 3000,
        });

        navigate('/profile-completion');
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
          // Check if user has a profile
          const profile = await checkUserProfile(email);

          if (!profile) {
            toast({
              title: 'Welcome!',
              description: 'Please complete your profile to continue.',
            });
            navigate('/profile-completion');
          } else {
            toast({
              title: 'Success!',
              description: 'Logged in successfully. Redirecting to chat...',
            });
            navigate('/chat');
          }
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

  // ... keep existing code (JSX for the login form)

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

          <Button
            onClick={handleGoogleSignIn}
            className="w-full bg-white hover:bg-gray-100 text-gray-900 border border-gray-300 flex items-center justify-center gap-2 mb-4"
            variant="outline"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            {isSignUp ? 'Sign up with Google' : 'Sign in with Google'}
          </Button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-purple-300/20"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[#1A1F2C] text-purple-200/80">
                Or continue with email
              </span>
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