import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

interface UserFormProps {
  onSubmit: (userInfo: {
    name: string;
    email: string;
    visaStatus: string;
    countryOfOrigin: string;
    occupation: string;
  }) => void;
}

export const UserForm = ({ onSubmit }: UserFormProps) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    visaStatus: "",
    countryOfOrigin: "",
    occupation: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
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
        <Label htmlFor="visaStatus">Current Visa Status</Label>
        <Input
          id="visaStatus"
          required
          value={formData.visaStatus}
          onChange={(e) => setFormData({ ...formData, visaStatus: e.target.value })}
          className="bg-chat-background text-chat-foreground"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="countryOfOrigin">Country of Origin</Label>
        <Input
          id="countryOfOrigin"
          required
          value={formData.countryOfOrigin}
          onChange={(e) => setFormData({ ...formData, countryOfOrigin: e.target.value })}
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
        Start Chat
      </Button>
    </form>
  );
};