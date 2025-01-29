import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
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
  const [showPassword, setShowPassword] = useState(false);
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

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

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
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={6}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="bg-chat-background text-chat-foreground pr-10"
          />
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        <p className="text-xs text-chat-muted-foreground">Password must be at least 6 characters long</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="visa_status">Current Visa Status</Label>
        <Select
          value={formData.visa_status}
          onValueChange={(value) => setFormData({ ...formData, visa_status: value })}
          required
        >
          <SelectTrigger className="bg-chat-background text-chat-foreground">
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