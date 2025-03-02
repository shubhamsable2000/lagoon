
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface UserMetadata {
  name?: string;
  visa_status?: string;
  country_of_origin?: string;
  occupation?: string;
}

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const checkSession = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session error:', sessionError);
        return false;
      }
      
      if (!session?.user) {
        console.log('No active session');
        return false;
      }

      // Use maybeSingle() instead of single() to handle missing profiles gracefully
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Profile check error:", profileError);
        // Don't sign out immediately, try to create the profile first
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: session.user.id,
            email: session.user.email,
            name: session.user.user_metadata.name || 'User',
            visa_status: session.user.user_metadata.visa_status || '',
            country_of_origin: session.user.user_metadata.country_of_origin || '',
            occupation: session.user.user_metadata.occupation || null,
            is_onboarded: false
          });

        if (insertError) {
          console.error("Profile creation error:", insertError);
          await supabase.auth.signOut();
          toast({
            title: "Welcome!",
            description: "Please complete your profile to continue.",
            variant: "default",
          });
          return false;
        }
        navigate('/onboarding');
        return true;
      }

      // If no profile exists but no error occurred, create one
      if (!profile) {
        console.log("No profile found, creating one");
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: session.user.id,
            email: session.user.email,
            name: session.user.user_metadata.name || 'User',
            visa_status: session.user.user_metadata.visa_status || '',
            country_of_origin: session.user.user_metadata.country_of_origin || '',
            occupation: session.user.user_metadata.occupation || null,
            is_onboarded: false
          });

        if (insertError) {
          console.error("Profile creation error:", insertError);
          await supabase.auth.signOut();
          toast({
            title: "Welcome!",
            description: "Please complete your profile to continue.",
            variant: "default",
          });
          return false;
        }
        navigate('/onboarding');
        return true;
      }

      if (!profile.is_onboarded) {
        console.log("Profile incomplete, redirecting to onboarding");
        toast({
          title: "Welcome back!",
          description: "Please complete your profile to continue.",
          variant: "default",
        });
        navigate('/onboarding');
        return true;
      }

      console.log("Profile complete, redirecting to chat at root path");
      navigate('/');
      return true;
    } catch (error) {
      console.error('Session check error:', error);
      toast({
        title: "Error",
        description: "An error occurred while checking your session.",
        variant: "destructive",
      });
      return false;
    }
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;

      if (!data.user) {
        throw new Error('No user data returned after login');
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Profile fetch error:", profileError);
        throw new Error('Could not verify profile status');
      }

      toast({
        title: 'Success!',
        description: 'Logged in successfully.',
      });

      if (!profile || !profile.is_onboarded) {
        console.log("Redirecting to onboarding after login");
        navigate('/onboarding');
        return;
      }

      console.log("Profile complete, redirecting to chat at root path");
      navigate('/');
    } catch (error: any) {
      console.error('Login error:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, metadata: UserMetadata) => {
    setLoading(true);
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata,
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
          return { isExistingUser: true };
        }
        throw signUpError;
      }

      navigate('/onboarding');
      return { isExistingUser: false };
    } catch (error: any) {
      console.error('Signup error:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return { isExistingUser: false };
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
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

  const signOut = async () => {
    try {
      setLoading(true);
      
      // Add a small delay for UI feedback
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Clear all local storage items related to auth
      for (const key in localStorage) {
        if (key.includes('supabase.auth') || key.includes('sb-')) {
          localStorage.removeItem(key);
        }
      }
      
      // Then sign out via Supabase with global scope to invalidate all sessions
      const { error } = await supabase.auth.signOut({ scope: 'global' });
      if (error) throw error;
      
      toast({
        title: 'Success',
        description: 'Logged out successfully',
      });
      
      // Navigate after logout, using replace to prevent back navigation
      navigate('/', { replace: true });
      
      // Force a page reload after a short delay to ensure clean state
      setTimeout(() => {
        window.location.reload();
      }, 100);
      
      return true;
    } catch (error: any) {
      console.error('Logout error:', error);
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    checkSession,
  };
};
