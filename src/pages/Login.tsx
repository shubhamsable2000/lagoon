
import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { ToggleLeft, ToggleRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthForm } from '@/components/AuthForm';
import { useAuth } from '@/hooks/useAuth';
import {
  Sidebar,
  SidebarContent,
  SidebarProvider,
} from '@/components/ui/sidebar';

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(true);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const { loading, signIn, signUp, signInWithGoogle, checkSession } = useAuth();

  useEffect(() => {
    const checkInitialSession = async () => {
      const hasSession = await checkSession();
      if (!hasSession) {
        setIsCheckingSession(false);
      }
    };
    checkInitialSession();
  }, []);

  const handleSubmit = async (formData: {
    email: string;
    password: string;
    name?: string;
    visa_status?: string;
    country_of_origin?: string;
    organization?: string;
  }) => {
    if (isSignUp) {
      const { isExistingUser } = await signUp(formData.email, formData.password, {
        name: formData.name,
        visa_status: formData.visa_status,
        country_of_origin: formData.country_of_origin,
        occupation: formData.organization,
      });
      if (isExistingUser) {
        setIsSignUp(false);
      }
    } else {
      await signIn(formData.email, formData.password);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-300"></div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <Sidebar defaultCollapsed={false} enableCollapse={false}>
          <SidebarContent className="flex flex-col h-full">
            <div className="flex-1 overflow-auto px-6 py-8">
              <div className="text-center mb-8">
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

              <Button
                type="button"
                onClick={signInWithGoogle}
                className="w-full bg-white text-gray-900 hover:bg-gray-100 flex items-center justify-center gap-2 mb-6"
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

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-purple-300/20" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-[#1A1F2C] px-2 text-purple-200/80">
                    Or continue with email
                  </span>
                </div>
              </div>

              <AuthForm isSignUp={isSignUp} onSubmit={handleSubmit} loading={loading} />
            </div>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C]">
          <div className="h-full flex items-center justify-center p-8">
            <div className="max-w-lg text-center">
              <h2 className="text-3xl font-caslon text-white mb-4">Welcome to Your Immigration Journey</h2>
              <p className="text-purple-200/80">
                Get personalized guidance and support throughout your immigration process.
              </p>
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default Login;

