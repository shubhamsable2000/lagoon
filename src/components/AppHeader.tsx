
import { Bot, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';

export const AppHeader = ({ showLogout = true }: { showLogout?: boolean }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();

  // Skip auth check for business routes
  const isBusinessRoute = location.pathname.startsWith('/business');

  useEffect(() => {
    if (!isBusinessRoute) {
      checkUser();
      
      // Set up auth state listener
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN') {
          setIsAuthenticated(true);
        } else if (event === 'SIGNED_OUT') {
          setIsAuthenticated(false);
          navigate('/login');
        } else if (event === 'TOKEN_REFRESHED') {
          setIsAuthenticated(true);
        } else if (event === 'USER_UPDATED') {
          setIsAuthenticated(true);
        }
      });

      // Cleanup subscription
      return () => {
        subscription.unsubscribe();
      };
    }
  }, [navigate, isBusinessRoute]);

  const checkUser = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session error:', error);
        navigate('/login');
        return;
      }

      if (!session) {
        console.log('No active session found');
        navigate('/login');
        return;
      }

      // Verify the session is still valid
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        console.error('User verification error:', userError);
        navigate('/login');
        return;
      }

      setIsAuthenticated(true);
    } catch (error) {
      console.error('Error checking auth status:', error);
      navigate('/login');
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Logged out successfully',
      });
      
      // Clear any stored auth state
      localStorage.removeItem('supabase.auth.token');
      setIsAuthenticated(false);
      navigate('/login');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'An error occurred during logout',
        variant: 'destructive',
      });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-chat-background border-b border-gray-800 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <span className="text-2xl font-normal text-white font-caslon">
              Donna
            </span>
          </div>
          {showLogout && isAuthenticated && !isBusinessRoute && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-chat-foreground hover:text-chat-primary"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
