
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const BusinessLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin') {
      navigate('/business/dashboard');
    } else {
      toast({
        title: "Authentication Failed",
        description: "Invalid username or password.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] text-white">
      <AppHeader showLogout={false} />
      <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-16 pb-20">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white font-caslon">
              Business Portal
            </h1>
            <p className="mt-2 text-lg text-purple-200/80">
              Sign in to access the business dashboard
            </p>
          </div>

          <form 
            onSubmit={handleSubmit}
            className="space-y-6 backdrop-blur-xl bg-black/40 p-8 rounded-xl border border-purple-300/20 shadow-[0_8px_32px_0_rgba(155,135,245,0.1)]"
          >
            <div className="space-y-2">
              <Label htmlFor="username" className="text-purple-100">
                Username
              </Label>
              <Input
                id="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
                placeholder="Enter your username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-purple-100">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-black/50 border-purple-300/30 text-white placeholder:text-purple-200/50 focus:border-purple-300 transition-all duration-300"
                placeholder="Enter your password"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-900 to-black hover:from-black hover:to-purple-900 text-white transition-all duration-300 transform hover:scale-105 hover:shadow-purple-500/20 font-caslon"
            >
              Sign In
            </Button>
          </form>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default BusinessLogin;
