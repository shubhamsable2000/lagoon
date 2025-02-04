import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ProfileCompletion } from "@/components/ProfileCompletion";
import { useToast } from "@/hooks/use-toast";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";

const ProfileCompletionPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/login");
    }
  };

  const handleProfileCompletion = async (profileData: {
    visa_status: string;
    country_of_origin: string;
    occupation?: string;
  }) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error("No session found");
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          visa_status: profileData.visa_status,
          country_of_origin: profileData.country_of_origin,
          occupation: profileData.occupation || null,
        })
        .eq("id", session.user.id);

      if (error) throw error;

      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully completed.",
        duration: 3000,
      });

      navigate("/chat");
    } catch (error: any) {
      console.error("Profile completion error:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] text-white">
      <AppHeader showLogout={false} />
      <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-16 pb-20">
        <ProfileCompletion onSubmit={handleProfileCompletion} />
      </div>
      <AppFooter />
    </div>
  );
};

export default ProfileCompletionPage;