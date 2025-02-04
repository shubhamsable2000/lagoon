import { useState, useEffect } from "react";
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
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

export const ProfileCompletion = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    visa_status: "",
    country_of_origin: "",
    occupation: "",
  });

  // Check if user is authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
      }
    };
    checkAuth();
  }, [navigate]);

  const visaOptions = [
    'H-1B', 'O-1', 'O-2', 'H-4', 'F-1', 'F-2', 'J-1', 'J-2', 'M-1', 'M-2', 'TN',
    'Green Card', 'F1 (Unmarried Sons and Daughters of U.S. Citizens)',
    'F2A (Spouses and Children of Lawful Permanent Residents)',
    'F2B (Unmarried Sons and Daughters 21 years and older)',
    'F3 (Married Sons and Daughters of U.S. Citizens)',
    'F4 (Brothers and Sisters of U.S. Citizens)',
    'K-1 (Fiancé(e) Visa)', 'K-3 (Spouse of a U.S. Citizen)',
    'V-1 (Spouse of a Lawful Permanent Resident)',
    'V-2 (Unmarried Children Under 21 of a Lawful Permanent Resident)'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("No user found");
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          visa_status: formData.visa_status,
          country_of_origin: formData.country_of_origin,
          occupation: formData.occupation || null
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: "Profile Updated",
        description: "Your profile has been completed successfully!",
        duration: 3000,
      });

      // After successful profile completion, navigate to chat
      navigate('/chat');
    } catch (error: any) {
      console.error('Profile completion error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white font-caslon">
            Complete Your Profile
          </h1>
          <p className="mt-2 text-lg text-purple-200/80">
            Help us personalize your immigration journey
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 backdrop-blur-xl bg-black/40 p-8 rounded-xl border border-purple-300/20 shadow-[0_8px_32px_0_rgba(155,135,245,0.1)]">
          <div className="space-y-2">
            <Label htmlFor="visa_status">Current Visa Status</Label>
            <Select
              value={formData.visa_status}
              onValueChange={(value) => setFormData({ ...formData, visa_status: value })}
              required
            >
              <SelectTrigger className="bg-black/50 border-purple-300/30 text-white">
                <SelectValue placeholder="Select your visa status" />
              </SelectTrigger>
              <SelectContent className="bg-[#221F26] border-purple-300/30">
                {visaOptions.map((visa) => (
                  <SelectItem
                    key={visa}
                    value={visa}
                    className="text-white hover:bg-purple-500/20"
                  >
                    {visa}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country_of_origin">Country of Origin</Label>
            <Input
              id="country_of_origin"
              required
              value={formData.country_of_origin}
              onChange={(e) => setFormData({ ...formData, country_of_origin: e.target.value })}
              className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50"
              placeholder="Enter your country of origin"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="occupation">University/Company Name (Optional)</Label>
            <Input
              id="occupation"
              value={formData.occupation}
              onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
              className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50"
              placeholder="Enter your university or company name"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-900 to-black hover:from-black hover:to-purple-900 text-white transition-all duration-300"
          >
            {loading ? "Saving..." : "Complete Profile"}
          </Button>
        </form>
      </div>
    </div>
  );
};