import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Bot } from "lucide-react";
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

  const handleSubmit = async (e: React.FormEvent) => {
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

    try {
      await onSubmit(formData);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred during signup.",
        variant: "destructive",
        duration: 5000,
      });
    }
  };

  const visaOptions = [
    "H-1B", "O-1", "H-4", "F-1", "F-2", "J-1", "J-2", "M-1", "M-2", "TN", "Green Card"
  ];

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto space-y-6">
      <div className="text-center space-y-2 mb-8">
        <div className="inline-block p-3 rounded-full bg-chat-primary/10 mb-2">
          <Bot className="w-8 h-8 text-chat-primary" />
        </div>
        <h1 className="text-3xl font-bold text-chat-primary">Create Account</h1>
        <p className="text-sm text-gray-400">Sign up to start your legal journey</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-left block text-gray-300">Name</Label>
          <Input
            id="name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="bg-chat-background/50 border-gray-700 text-white h-11"
            placeholder="Enter your name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-left block text-gray-300">Email</Label>
          <Input
            id="email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="bg-chat-background/50 border-gray-700 text-white h-11"
            placeholder="Enter your email"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-left block text-gray-300">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="bg-chat-background/50 border-gray-700 text-white pr-10 h-11"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <p className="text-xs text-gray-500">Password must be at least 6 characters long</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="visa_status" className="text-left block text-gray-300">Current Visa Status</Label>
          <Select
            value={formData.visa_status}
            onValueChange={(value) => setFormData({ ...formData, visa_status: value })}
            required
          >
            <SelectTrigger className="bg-chat-background/50 border-gray-700 text-white h-11">
              <SelectValue placeholder="Select your visa status" />
            </SelectTrigger>
            <SelectContent className="bg-chat-background border-gray-700">
              {visaOptions.map((visa) => (
                <SelectItem key={visa} value={visa} className="text-white hover:bg-gray-700">
                  {visa}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="country_of_origin" className="text-left block text-gray-300">Country of Origin</Label>
          <Input
            id="country_of_origin"
            required
            value={formData.country_of_origin}
            onChange={(e) => setFormData({ ...formData, country_of_origin: e.target.value })}
            className="bg-chat-background/50 border-gray-700 text-white h-11"
            placeholder="Enter your country of origin"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="occupation" className="text-left block text-gray-300">University Name / Company Name (Optional)</Label>
          <Input
            id="occupation"
            value={formData.occupation}
            onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
            className="bg-chat-background/50 border-gray-700 text-white h-11"
            placeholder="Enter your university or company name"
          />
        </div>
      </div>

      <Button 
        type="submit" 
        className="w-full bg-chat-primary hover:bg-chat-primary/90 text-white h-11 mt-6"
      >
        Create Account
      </Button>

      <p className="text-center text-sm text-gray-400 mt-4">
        Already have an account?{" "}
        <a href="/login" className="text-chat-primary hover:underline">
          Sign in
        </a>
      </p>
    </form>
  );
};