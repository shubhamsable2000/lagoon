
import { UserForm } from '@/components/UserForm';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';

const Onboarding = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();
      console.log('Session check:', { session, error });

      if (error) {
        console.error('Session check error:', error);
        toast({
          title: 'Authentication Error',
          description: 'Please try signing in again.',
          variant: 'destructive',
        });
        navigate('/login');
        return;
      }

      if (!session?.user) {
        navigate('/login');
        return;
      }

      // Check if user already has a complete profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('is_onboarded, visa_status, country_of_origin')
        .eq('id', session.user.id)
        .single();

      console.log('Profile check:', { profile, profileError });

      if (profileError) {
        console.error('Profile check error:', profileError);
        toast({
          title: 'Error',
          description: 'Could not verify profile status.',
          variant: 'destructive',
        });
        navigate('/login');
        return;
      }

      // Only redirect to chat if profile is complete with all required fields
      if (
        profile?.is_onboarded &&
        profile?.visa_status &&
        profile?.country_of_origin
      ) {
        navigate('/chat');
        return;
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Session check error:', error);
      navigate('/login');
    }
  };

  const handleSubmit = async (formData: {
    visa_status: string;
    country_of_origin: string;
    occupation?: string;
  }) => {
    try {
      setIsLoading(true);
      const {
        data: { session },
      } = await supabase.auth.getSession();
      console.log('Submit - Current session:', session);

      if (!session?.user) {
        throw new Error('No authenticated user found');
      }

      console.log('Updating profile with data:', formData);

      const { data, error: updateError } = await supabase
        .from('profiles')
        .update({
          visa_status: formData.visa_status,
          country_of_origin: formData.country_of_origin,
          occupation: formData.occupation || null,
          is_onboarded: true,
        })
        .eq('id', session.user.id)
        .select();

      console.log('Profile update result:', { data, updateError });

      if (updateError) throw updateError;

      toast({
        title: 'Profile Completed',
        description: 'Your profile has been completed successfully.',
      });

      navigate('/chat');
    } catch (error: any) {
      console.error('Profile update error:', error);
      setIsLoading(false);
      toast({
        title: 'Error',
        description:
          error.message ||
          'An error occurred while updating your profile. Please try again.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-300"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030711] text-white">
      <AppHeader showLogout={false} />
      <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-16 pb-20">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white font-caslon animate-slide-up">
              Complete Your Profile
            </h1>
            <p className="mt-2 text-lg text-gray-400">
              Please provide your immigration details
            </p>
          </div>

          <div className="backdrop-blur-xl bg-[#030711] p-8 rounded-xl border border-[#1a1c1e] shadow-2xl">
            <UserForm onSubmit={handleSubmit} />
          </div>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default Onboarding;
