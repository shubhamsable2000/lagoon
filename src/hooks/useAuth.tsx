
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

  const checkProfileAndRedirect = async (userId: string) => {
    console.log('Checking profile status for user:', userId);
    try {
      // Check if user has a profile and its completion status
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) {
        console.error("Profile check error:", profileError);
        navigate('/onboarding');
        return;
      }

      console.log('Profile data:', profile);

      // If no profile exists or required fields are missing, redirect to onboarding
      if (!profile || !profile.is_onboarded || !profile.visa_status || !profile.country_of_origin) {
        console.log('Profile incomplete, redirecting to onboarding');
        navigate('/onboarding');
        return;
      }

      // If profile is complete, redirect to chat
      console.log('Profile complete, redirecting to chat');
      navigate('/chat');
    } catch (error) {
      console.error('Profile check error:', error);
      toast({
        title: "Error",
        description: "There was an error checking your profile. Redirecting to onboarding.",
        variant: "destructive",
      });
      navigate('/onboarding');
    }
  };

  const checkSession = async () => {
    console.log('Checking session status');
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

      console.log('Active session found, checking profile');
      await checkProfileAndRedirect(session.user.id);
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
    console.log('Attempting sign in for email:', email);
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

      toast({
        title: 'Success!',
        description: 'Logged in successfully.',
      });

      console.log('Sign in successful, checking profile');
      await checkProfileAndRedirect(data.user.id);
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
    console.log('Attempting sign up for email:', email);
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

      if (!signUpData.user) {
        throw new Error('No user data returned after signup');
      }

      console.log('Sign up successful, redirecting to onboarding');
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
    console.log('Attempting Google sign in');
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

  return {
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    checkSession,
  };
};
