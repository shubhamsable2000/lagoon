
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

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Profile check error:", profileError);
        await supabase.auth.signOut();
        toast({
          title: "Error",
          description: "Could not verify profile status. Please try signing in again.",
          variant: "destructive",
        });
        return false;
      }

      if (!profile || !profile.is_onboarded) {
        console.log("Profile incomplete, redirecting to onboarding");
        navigate('/onboarding');
        return true;
      }

      console.log("Profile complete, redirecting to chat");
      navigate('/chat');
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
        navigate('/onboarding');
        return;
      }

      toast({
        title: 'Success!',
        description: 'Logged in successfully.',
      });
      navigate('/chat');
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

  return {
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    checkSession,
  };
};
