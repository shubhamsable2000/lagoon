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
    "H-1B", "O-1", "H-4", "F-1", "F-2", "J-1", "J-2", "M-1", "M-2", "TN", "Green Card"
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-base">Full Name</Label>
        <Input
          id="name"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="h-12 bg-[#1A1D24] border-0 focus-visible:ring-1 focus-visible:ring-chat-primary"
          placeholder="Enter your full name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-base">Email</Label>
        <Input
          id="email"
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="h-12 bg-[#1A1D24] border-0 focus-visible:ring-1 focus-visible:ring-chat-primary"
          placeholder="Enter your email"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-base">Password</Label>
        <Input
          id="password"
          type="password"
          required
          minLength={6}
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          className="h-12 bg-[#1A1D24] border-0 focus-visible:ring-1 focus-visible:ring-chat-primary"
          placeholder="Enter your password"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="visa_status" className="text-base">Current Visa Status</Label>
        <Select
          value={formData.visa_status}
          onValueChange={(value) => setFormData({ ...formData, visa_status: value })}
          required
        >
          <SelectTrigger className="h-12 bg-[#1A1D24] border-0 focus:ring-1 focus:ring-chat-primary">
            <SelectValue placeholder="Select your visa status" />
          </SelectTrigger>
          <SelectContent>
            {visaOptions.map((visa) => (
              <SelectItem key={visa} value={visa}>
                {visa}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="country_of_origin" className="text-base">Country of Origin</Label>
        <Input
          id="country_of_origin"
          required
          value={formData.country_of_origin}
          onChange={(e) => setFormData({ ...formData, country_of_origin: e.target.value })}
          className="h-12 bg-[#1A1D24] border-0 focus-visible:ring-1 focus-visible:ring-chat-primary"
          placeholder="Enter your country of origin"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="occupation" className="text-base">Occupation (Optional)</Label>
        <Input
          id="occupation"
          value={formData.occupation}
          onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
          className="h-12 bg-[#1A1D24] border-0 focus-visible:ring-1 focus-visible:ring-chat-primary"
          placeholder="Enter your occupation"
        />
      </div>

      <Button type="submit" className="w-full h-12 bg-chat-primary hover:bg-chat-primary/90 text-lg font-medium">
        Create Account
      </Button>

      <p className="text-center text-gray-400">
        Already have an account?{" "}
        <a href="/login" className="text-chat-primary hover:underline">
          Sign in
        </a>
      </p>
    </form>
  );
};