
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

interface UserFormProps {
  onSubmit: (userInfo: {
    visa_status: string;
    country_of_origin: string;
    occupation?: string;
  }) => void;
}

export const UserForm = ({ onSubmit }: UserFormProps) => {
  const [formData, setFormData] = useState({
    visa_status: "",
    country_of_origin: "",
    occupation: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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

  const employmentVisas = visaOptions.slice(0, 12);
  const familyVisas = visaOptions.slice(12);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="visa_status" className="text-purple-100">Current Visa Status</Label>
        <Select
          value={formData.visa_status}
          onValueChange={(value) => setFormData({ ...formData, visa_status: value })}
          required
        >
          <SelectTrigger id="visa_status" className="bg-black/50 border-purple-300/30 text-white">
            <SelectValue placeholder="Select your visa status" />
          </SelectTrigger>
          <SelectContent 
            className="bg-[#221F26] border-purple-300/30"
            position="popper"
            sideOffset={5}
            align="start"
            style={{ maxHeight: "300px", overflowY: "auto", zIndex: 50 }}
          >
            <div className="p-2 text-sm font-semibold text-purple-200/80">Employment-based Visas</div>
            {employmentVisas.map((visa) => (
              <SelectItem 
                key={visa} 
                value={visa}
                className="text-white hover:bg-purple-500/20"
              >
                {visa}
              </SelectItem>
            ))}
            <div className="p-2 text-sm font-semibold text-purple-200/80 border-t border-purple-300/20">
              Family-based Visas
            </div>
            {familyVisas.map((visa) => (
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
        <Label htmlFor="country_of_origin" className="text-purple-100">Country of Origin</Label>
        <Input
          id="country_of_origin"
          required
          value={formData.country_of_origin}
          onChange={(e) => setFormData({ ...formData, country_of_origin: e.target.value })}
          className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
          placeholder="Enter your country of origin"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="occupation" className="text-purple-100">Occupation (Optional)</Label>
        <Input
          id="occupation"
          value={formData.occupation}
          onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
          className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
          placeholder="Enter your occupation"
        />
      </div>

      <Button 
        type="submit" 
        className="w-full bg-gradient-to-r from-purple-900 to-black hover:from-black hover:to-purple-900 text-white transition-all duration-300 transform hover:scale-105 hover:shadow-purple-500/20 font-caslon"
      >
        Complete Profile
      </Button>
    </form>
  );
};
