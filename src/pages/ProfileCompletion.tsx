import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";

const ProfileCompletion = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [visaStatus, setVisaStatus] = useState("");
  const [countryOfOrigin, setCountryOfOrigin] = useState("");
  const [organization, setOrganization] = useState("");

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/login");
    }
  };

  const visaOptions = [
    'H-1B', 'O-1', 'O-2', 'H-4', 'F-1', 'F-2', 'J-1', 'J-2', 'M-1', 'M-2', 'TN', 'Green Card',
    'F1 (Unmarried Sons and Daughters of U.S. Citizens)',
    'F2A (Spouses and Children of Lawful Permanent Residents)',
    'F2B (Unmarried Sons and Daughters 21 years and older)',
    'F3 (Married Sons and Daughters of U.S. Citizens)',
    'F4 (Brothers and Sisters of U.S. Citizens)',
    'K-1 (Fiancé(e) Visa)',
    'K-3 (Spouse of a U.S. Citizen)',
    'V-1 (Spouse of a Lawful Permanent Resident)',
    'V-2 (Unmarried Children Under 21 of a Lawful Permanent Resident)'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("No session");

      const { error } = await supabase
        .from("profiles")
        .update({
          visa_status: visaStatus,
          country_of_origin: countryOfOrigin,
          occupation: organization,
        })
        .eq("id", session.user.id);

      if (error) throw error;

      toast({
        title: "Profile Updated",
        description: "Your profile has been completed successfully!",
      });

      navigate("/chat");
    } catch (error: any) {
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
    <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] text-white">
      <AppHeader showLogout={false} />
      <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-16 pb-20">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white font-caslon">
              Complete Your Profile
            </h1>
            <p className="mt-2 text-lg text-purple-200/80">
              Help us personalize your immigration journey
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 backdrop-blur-xl bg-black/40 p-8 rounded-xl border border-purple-300/20 shadow-[0_8px_32px_0_rgba(155,135,245,0.1)]"
          >
            <div className="space-y-2">
              <Label htmlFor="visa_status" className="text-purple-100">
                Current Visa Status
              </Label>
              <Select
                value={visaStatus}
                onValueChange={setVisaStatus}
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
              <Label htmlFor="country_of_origin" className="text-purple-100">
                Country of Origin
              </Label>
              <Input
                id="country_of_origin"
                required
                value={countryOfOrigin}
                onChange={(e) => setCountryOfOrigin(e.target.value)}
                className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300"
                placeholder="Enter your country of origin"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="organization" className="text-purple-100">
                University/Company Name (Optional)
              </Label>
              <Input
                id="organization"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300"
                placeholder="Enter your university or company name"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-900 to-black hover:from-black hover:to-purple-900 text-white transition-all duration-300 transform hover:scale-105"
              disabled={loading}
            >
              {loading ? "Completing Profile..." : "Complete Profile"}
            </Button>
          </form>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default ProfileCompletion;