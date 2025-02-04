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

interface UserFormProps {
  onSubmit: (userInfo: {
    name: string;
    email: string;
    password: string;
    visa_status: string;
    country_of_origin: string;
    occupation?: string;
  }) => void;
}

export const UserForm = ({ onSubmit }: UserFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    visa_status: "",
    country_of_origin: "",
    occupation: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate password length
    if (formData.password.length < 6) {
      toast({
        title: "Invalid Password",
        description: "Password must be at least 6 characters long.",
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

  const employmentVisas = visaOptions.slice(0, 12);
  const familyVisas = visaOptions.slice(12);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-md mx-auto p-6 bg-chat-secondary rounded-lg shadow-xl">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="bg-chat-background text-chat-foreground"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="bg-chat-background text-chat-foreground"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          required
          minLength={6}
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          className="bg-chat-background text-chat-foreground"
        />
        <p className="text-xs text-chat-muted-foreground">Password must be at least 6 characters long</p>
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
            style={{ maxHeight: "300px", overflowY: "auto", zIndex: 50 }}
          >
            <div className="p-2 text-sm font-semibold text-chat-muted-foreground">Employment-based Visas</div>
            {employmentVisas.map((visa) => (
              <SelectItem 
                key={visa} 
                value={visa}
                className="text-chat-foreground hover:bg-chat-accent/50"
              >
                {visa}
              </SelectItem>
            ))}
            <div className="p-2 text-sm font-semibold text-chat-muted-foreground border-t border-chat-border">
              Family-based Visas
            </div>
            {familyVisas.map((visa) => (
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
          value={formData.country_of_origin}
          onChange={(e) => setFormData({ ...formData, country_of_origin: e.target.value })}
          className="bg-chat-background text-chat-foreground"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="occupation">Occupation (Optional)</Label>
        <Input
          id="occupation"
          value={formData.occupation}
          onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
          className="bg-chat-background text-chat-foreground"
        />
      </div>

      <Button type="submit" className="w-full bg-chat-primary hover:bg-chat-accent">
        Create Account
      </Button>

      <p className="text-center text-sm">
        Already have an account?{" "}
        <a href="/login" className="text-chat-primary hover:underline">
          Login
        </a>
      </p>
    </form>
  );
};