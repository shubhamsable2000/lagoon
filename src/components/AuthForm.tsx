
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff } from 'lucide-react';

interface AuthFormProps {
  isSignUp: boolean;
  onSubmit: (data: {
    email: string;
    password: string;
    name?: string;
    organization?: string;
  }) => void;
  loading: boolean;
}

export const AuthForm = ({ isSignUp, onSubmit, loading }: AuthFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = {
      email,
      password,
      ...(isSignUp && {
        name,
        organization,
      }),
    };
    onSubmit(formData);
  };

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

