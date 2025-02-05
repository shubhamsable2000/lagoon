
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const ProfileCompletion = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    visa_status: "",
    country_of_origin: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Store in sessionStorage for temporary access
    sessionStorage.setItem('userProfile', JSON.stringify(formData));
    
    toast({
      title: "Profile Completed",
      description: "Redirecting you to chat...",
    });

    navigate('/chat');
  };

  const visaOptions = [
    "H-1B", "O-1", "F-1", "J-1", "Green Card",
    "K-1", "B1/B2", "L-1", "E-2", "TN"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#2A1A1F] via-black to-[#1A1F2C] py-12 px-4">
      <div className="max-w-md mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Complete Your Profile</h1>
          <p className="text-gray-400">Tell us a bit about yourself before we start</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 neo-blur rounded-xl p-6 border border-white/10">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-white">Name</Label>
            <Input
              id="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-black/40 border-white/20 text-white"
              placeholder="Enter your name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-white">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-black/40 border-white/20 text-white"
              placeholder="Enter your email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="visa_status" className="text-white">Visa Status</Label>
            <Select
              value={formData.visa_status}
              onValueChange={(value) => setFormData({ ...formData, visa_status: value })}
              required
            >
              <SelectTrigger id="visa_status" className="bg-black/40 border-white/20 text-white">
                <SelectValue placeholder="Select your visa status" />
              </SelectTrigger>
              <SelectContent className="bg-black border border-white/20">
                {visaOptions.map((visa) => (
                  <SelectItem 
                    key={visa} 
                    value={visa}
                    className="text-white hover:bg-white/10"
                  >
                    {visa}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country" className="text-white">Country of Origin</Label>
            <Input
              id="country"
              required
              value={formData.country_of_origin}
              onChange={(e) => setFormData({ ...formData, country_of_origin: e.target.value })}
              className="bg-black/40 border-white/20 text-white"
              placeholder="Enter your country of origin"
            />
          </div>

          <Button type="submit" className="w-full bg-chat-primary hover:bg-chat-primary/90">
            Continue to Chat
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ProfileCompletion;
