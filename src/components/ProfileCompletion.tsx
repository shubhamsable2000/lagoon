import { useState } from "react";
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

interface ProfileCompletionProps {
  onSubmit: (profileInfo: {
    visa_status: string;
    country_of_origin: string;
    occupation?: string;
  }) => void;
}

export const ProfileCompletion = ({ onSubmit }: ProfileCompletionProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    visa_status: "",
    country_of_origin: "",
    occupation: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.visa_status || !formData.country_of_origin) {
      toast({
        title: "Required Fields Missing",
        description: "Please fill in all required fields.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    onSubmit(formData);
  };

  const visaOptions = [
    // Employment-based visas
    "H-1B",
    "O-1",
    "O-2",
    "H-4",
    "F-1",
    "F-2",
    "J-1",
    "J-2",
    "M-1",
    "M-2",
    "TN",
    "Green Card",
    // Family-based visas
    "F1 (Unmarried Sons and Daughters of U.S. Citizens)",
    "F2A (Spouses and Children of Lawful Permanent Residents)",
    "F2B (Unmarried Sons and Daughters 21 years and older)",
    "F3 (Married Sons and Daughters of U.S. Citizens)",
    "F4 (Brothers and Sisters of U.S. Citizens)",
    "K-1 (Fiancé(e) Visa)",
    "K-3 (Spouse of a U.S. Citizen)",
    "V-1 (Spouse of a Lawful Permanent Resident)",
    "V-2 (Unmarried Children Under 21 of a Lawful Permanent Resident)"
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-md mx-auto p-6 bg-chat-secondary rounded-lg shadow-xl">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Complete Your Profile</h2>
        <p className="text-chat-muted-foreground">Help us personalize your experience</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="visa_status">Current Visa Status</Label>
        <Select
          value={formData.visa_status}
          onValueChange={(value) => setFormData({ ...formData, visa_status: value })}
          required
        >
          <SelectTrigger id="visa_status" className="bg-chat-background text-chat-foreground">
            <SelectValue placeholder="Select your visa status" />
          </SelectTrigger>
          <SelectContent 
            className="bg-chat-background border border-chat-border"
            position="popper"
            sideOffset={5}
            align="start"
          >
            {visaOptions.map((visa) => (
              <SelectItem 
                key={visa} 
                value={visa}
                className="text-chat-foreground hover:bg-chat-accent/50"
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
          placeholder="Enter your country of origin"
          value={formData.country_of_origin}
          onChange={(e) => setFormData({ ...formData, country_of_origin: e.target.value })}
          className="bg-chat-background text-chat-foreground"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="occupation">University/Company Name (Optional)</Label>
        <Input
          id="occupation"
          placeholder="Enter your university or company name"
          value={formData.occupation}
          onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
          className="bg-chat-background text-chat-foreground"
        />
      </div>

      <Button type="submit" className="w-full bg-chat-primary hover:bg-chat-accent">
        Complete Profile
      </Button>
    </form>
  );
};