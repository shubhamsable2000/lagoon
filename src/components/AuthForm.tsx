
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AuthFormProps {
  isSignUp: boolean;
  onSubmit: (data: {
    email: string;
    password: string;
    name?: string;
    visa_status?: string;
    country_of_origin?: string;
    organization?: string;
  }) => void;
  loading: boolean;
}

export const AuthForm = ({ isSignUp, onSubmit, loading }: AuthFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [visaStatus, setVisaStatus] = useState('');
  const [countryOfOrigin, setCountryOfOrigin] = useState('');
  const [organization, setOrganization] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = {
      email,
      password,
      ...(isSignUp && {
        name,
        visa_status: visaStatus,
        country_of_origin: countryOfOrigin,
        organization,
      }),
    };
    onSubmit(formData);
  };

  const visaOptions = [
    'H-1B',
    'O-1',
    'O-2',
    'H-4',
    'B-1 (Temporary Business Visitor)',
    'B-2 (Visitor Visa) ',
    'F-1',
    'F-2',
    'J-1',
    'J-2',
    'M-1',
    'M-2',
    'TN',
    'Green Card',
    'F1 (Unmarried Sons and Daughters of U.S. Citizens)',
    'F2A (Spouses and Children of Lawful Permanent Residents)',
    'F2B (Unmarried Sons and Daughters 21 years and older)',
    'F3 (Married Sons and Daughters of U.S. Citizens)',
    'F4 (Brothers and Sisters of U.S. Citizens)',
    'K-1 (Fiancé(e) Visa)',
    'K-3 (Spouse of a U.S. Citizen)',
    'V-1 (Spouse of a Lawful Permanent Resident)',
    'V-2 (Unmarried Children Under 21 of a Lawful Permanent Resident)',
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 backdrop-blur-xl bg-black/40 p-8 rounded-xl border border-purple-300/20 shadow-[0_8px_32px_0_rgba(155,135,245,0.1)]"
    >
      {isSignUp && (
        <div className="space-y-2">
          <Label htmlFor="name" className="text-purple-100">
            Name
          </Label>
          <Input
            id="name"
            required={isSignUp}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
            placeholder="Enter your name"
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="email" className="text-purple-100">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
          placeholder="Enter your email"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-purple-100">
          {isSignUp ? 'Create password' : 'Password'}
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-black/50 border-purple-300/30 text-white pr-10 placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
            placeholder={isSignUp ? 'Create a secure password' : 'Enter your password'}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300 hover:text-white transition-colors"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      </div>

      {isSignUp && (
        <>
          <div className="space-y-2">
            <Label htmlFor="visa_status" className="text-purple-100">
              Current Visa Status
            </Label>
            <Select value={visaStatus} onValueChange={setVisaStatus} required>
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
              required={isSignUp}
              value={countryOfOrigin}
              onChange={(e) => setCountryOfOrigin(e.target.value)}
              className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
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
              className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
              placeholder="Enter your university or company name"
            />
          </div>
        </>
      )}

      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-purple-900 to-black hover:from-black hover:to-purple-900 text-white transition-all duration-300 transform hover:scale-105 hover:shadow-purple-500/20 font-caslon"
        disabled={loading}
      >
        {loading
          ? isSignUp
            ? 'Creating account...'
            : 'Signing in...'
          : isSignUp
          ? 'Create Account'
          : 'Sign In'}
      </Button>
    </form>
  );
};
