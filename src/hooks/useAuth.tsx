
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  const location = useLocation();
  const { toast } = useToast();

  const checkSession = async () => {
    try {
      // Get the current session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Session error:', sessionError);
        return false;
      }
      
      if (!session) {
        console.log('No active session');
        return false;
      }

      // After getting a valid session, setup the auth state change listener
      supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN') {
          console.log('User signed in - setting up session');
        } else if (event === 'SIGNED_OUT') {
          console.log('User signed out - clearing session');
          navigate('/', { replace: true });
        } else if (event === 'TOKEN_REFRESHED') {
          console.log('Token was refreshed successfully');
        }
      });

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
            title: "Error",
            description: "Could not create user profile. Please try again.",
            variant: "destructive",
          });
          return false;
        }
        navigate('/onboarding', { replace: true });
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
            title: "Error",
            description: "Could not create user profile. Please try again.",
            variant: "destructive",
          });
          return false;
        }
        navigate('/onboarding', { replace: true });
        return true;
      }

      if (!profile.is_onboarded) {
        console.log("Profile incomplete, redirecting to onboarding");
        toast({
          title: "Welcome back!",
          description: "Please complete your profile to continue.",
          variant: "default",
        });
        navigate('/onboarding', { replace: true });
        return true;
      }

      console.log("Profile complete, redirecting to chat");
      navigate('/chat', { replace: true });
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

      if (!profile || !profile.is_onboarded) {
        navigate('/onboarding', { replace: true });
        return;
      }

      toast({
        title: 'Success!',
        description: 'Logged in successfully.',
      });
      navigate('/chat', { replace: true });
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
          emailRedirectTo: `${window.location.origin}/onboarding`,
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

      navigate('/onboarding', { replace: true });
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
      const redirectTo = new URL('/onboarding', window.location.origin).toString();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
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

