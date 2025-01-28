import { UserForm } from "@/components/UserForm";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

const Onboarding = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (userInfo: {
    name: string;
    email: string;
    visaStatus: string;
    countryOfOrigin: string;
    occupation: string;
  }) => {
    try {
      // Generate a UUID for the new user
      const newUserId = crypto.randomUUID();

      // Insert into profiles table with the generated ID
      const { data, error } = await supabase
        .from('profiles')
        .insert({
          id: newUserId,
          name: userInfo.name,
          email: userInfo.email,
          visa_status: userInfo.visaStatus,
          country_of_origin: userInfo.countryOfOrigin,
          occupation: userInfo.occupation || null
        })
        .select()
        .single();

      if (error) throw error;

      // Store user info with the ID from Supabase
      const userInfoWithId = {
        ...userInfo,
        id: newUserId
      };
      
      localStorage.setItem("userInfo", JSON.stringify(userInfoWithId));
      
      toast({
        title: "Success!",
        description: "Your information has been saved. Redirecting to chat...",
      });
      
      navigate("/chat");
    } catch (error) {
      console.error("Error saving user info:", error);
      toast({
        title: "Error",
        description: "There was a problem saving your information. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-chat-background text-chat-foreground flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 text-chat-primary">
          Tell Us About Yourself
        </h1>
        <UserForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
};

export default Onboarding;