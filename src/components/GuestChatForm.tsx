
import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { toast } from './ui/use-toast';

interface GuestChatFormProps {
  onSubmit: (data: { visa_status: string; country_of_origin: string; occupation?: string }) => void;
}

export const GuestChatForm = ({ onSubmit }: GuestChatFormProps) => {
  const [visa_status, setVisaStatus] = useState('');
  const [country_of_origin, setCountryOfOrigin] = useState('');
  const [occupation, setOccupation] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!visa_status || !country_of_origin) {
      toast({
        title: "Required Fields Missing",
        description: "Please fill in your visa status and country of origin.",
        variant: "destructive",
      });
      return;
    }

    onSubmit({
      visa_status,
      country_of_origin,
      occupation: occupation || undefined
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto p-6 neo-blur rounded-xl">
      <div className="space-y-2">
        <label htmlFor="visa_status" className="text-sm font-medium text-white">
          Current Visa Status *
        </label>
        <Select value={visa_status} onValueChange={setVisaStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Select your visa status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="F1">F1 Student Visa</SelectItem>
            <SelectItem value="H1B">H1B Work Visa</SelectItem>
            <SelectItem value="B1/B2">B1/B2 Visitor Visa</SelectItem>
            <SelectItem value="L1">L1 Visa</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label htmlFor="country_of_origin" className="text-sm font-medium text-white">
          Country of Origin *
        </label>
        <Input
          id="country_of_origin"
          value={country_of_origin}
          onChange={(e) => setCountryOfOrigin(e.target.value)}
          placeholder="Enter your country of origin"
          className="bg-black/40 text-white border-gray-700"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="occupation" className="text-sm font-medium text-white">
          Occupation (Optional)
        </label>
        <Input
          id="occupation"
          value={occupation}
          onChange={(e) => setOccupation(e.target.value)}
          placeholder="Enter your occupation"
          className="bg-black/40 text-white border-gray-700"
        />
      </div>

      <Button type="submit" className="w-full">
        Start Guest Chat
      </Button>

      <p className="text-sm text-gray-400 text-center mt-4">
        * Required fields
      </p>
    </form>
  );
};
