import { UserForm } from "@/components/UserForm";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

const Onboarding = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (userInfo: {
    name: string;
    email: string;
    visaStatus: string;
    countryOfOrigin: string;
    occupation: string;
  }) => {
    // Store user info in localStorage for demo purposes
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
    toast({
      title: "Success!",
      description: "Your information has been saved. Redirecting to chat...",
    });
    navigate("/chat");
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