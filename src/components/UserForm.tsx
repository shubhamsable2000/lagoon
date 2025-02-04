import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface UserFormProps {
  onSubmit: (userInfo: {
    name: string;
    email: string;
    password: string;
  }) => void;
}

export const UserForm = ({ onSubmit }: UserFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-md mx-auto p-6 bg-chat-secondary rounded-lg shadow-xl">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          required
          placeholder="Enter your name"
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
          placeholder="Enter your email"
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
          placeholder="Create a secure password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          className="bg-chat-background text-chat-foreground"
        />
        <p className="text-xs text-chat-muted-foreground">Password must be at least 6 characters long</p>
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