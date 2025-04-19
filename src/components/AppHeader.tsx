import { Bot, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from './ui/dialog';
import { LucideProps } from "lucide-react";

const LagoonLogo = (props: LucideProps) => (
  <svg 
    {...props} 
    viewBox="0 0 32 32" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path 
      d="M28 14C28 19.5228 23.5228 24 18 24C15.9653 24 14.0666 23.4223 12.4453 22.4167C12.9422 21.5144 13.2 20.4943 13.2 19.4167C13.2 16.0068 10.6932 13.2 7.2 13.2C6.42157 13.2 5.6757 13.3478 4.9866 13.6204C5.8544 8.95839 9.7393 5.33334 14.4 5.33334C20.6976 5.33334 25.8 10.4358 25.8 16.7333C25.8 19.5391 24.7424 22.1073 23.0125 24.0979C23.8376 23.5442 24.5736 22.8703 25.1919 22.0979C26.9436 20.1219 28 17.4977 28 14.6C28 8.08174 22.9183 3 16.4 3C10.6026 3 5.92447 6.78178 4.79588 11.9621C3.03605 13.208 1.9 15.2255 1.9 17.5C1.9 21.0899 4.56729 24 7.9 24C8.7 24 9.46593 23.856 10.1683 23.5927C11.9657 26.8794 15.7532 29 20 29C25.5228 29 30 24.5228 30 19C30 16.6132 29.1484 14.4271 27.7413 12.7413" 
      stroke="currentColor" 
      strokeWidth="2"
    />
  </svg>
);

export const AppHeader = ({ showLogout = true }: { showLogout?: boolean }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isBusinessRoute = location.pathname.startsWith('/business');

  useEffect(() => {
    if (!isBusinessRoute) {
      checkUser();
      
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN') {
          setIsAuthenticated(true);
        } else if (event === 'SIGNED_OUT') {
          setIsAuthenticated(false);
          if (location.pathname !== '/') {
            navigate('/', { replace: true });
          }
        } else if (event === 'TOKEN_REFRESHED') {
          setIsAuthenticated(true);
        } else if (event === 'USER_UPDATED') {
          setIsAuthenticated(true);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [navigate, isBusinessRoute, location.pathname]);

  const checkUser = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session error:', error);
        setIsAuthenticated(false);
        return;
      }

      if (!session) {
        console.log('No active session found');
        setIsAuthenticated(false);
        return;
      }

      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        console.error('User verification error:', userError);
        setIsAuthenticated(false);
        return;
      }

      setIsAuthenticated(true);
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(false);
    }
  };

  const handleLogoutClick = () => {
    setShowLogoutDialog(true);
  };

  const handleLogoutConfirm = async () => {
    try {
      setIsLoggingOut(true);
      
      await new Promise(resolve => setTimeout(resolve, 800));
      
      for (const key in localStorage) {
        if (key.includes('supabase.auth') || key.includes('sb-')) {
          localStorage.removeItem(key);
        }
      }
      
      const { error } = await supabase.auth.signOut({ scope: 'global' });
      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Logged out successfully',
      });
      
      setIsAuthenticated(false);
      setShowLogoutDialog(false);
      setIsLoggingOut(false);
      
      navigate('/', { replace: true });
      
      setTimeout(() => {
        window.location.reload();
      }, 100);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'An error occurred during logout',
        variant: 'destructive',
      });
      setShowLogoutDialog(false);
      setIsLoggingOut(false);
    }
  };

  const handleLogoutCancel = () => {
    setShowLogoutDialog(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-chat-background border-b border-gray-800 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <LagoonLogo className="w-8 h-8 text-primary" />
            <span className="text-2xl font-normal text-white font-caslon">
              Lagoon
            </span>
          </div>
          {showLogout && isAuthenticated && !isBusinessRoute && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogoutClick}
              className="text-chat-foreground hover:text-chat-primary"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>

      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent className="bg-chat-background border border-chat-primary/20 text-white sm:max-w-[425px]">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-2xl font-caslon">Confirm Logout</DialogTitle>
            <DialogDescription className="text-gray-300">
              Are you sure you want to log out?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex justify-center space-x-4 sm:space-x-4">
            <Button 
              variant="outline" 
              onClick={handleLogoutCancel}
              className="border-2 border-chat-primary/40 bg-transparent hover:bg-chat-primary/10 text-white min-w-[120px]"
            >
              No, Cancel
            </Button>
            <Button 
              onClick={handleLogoutConfirm}
              disabled={isLoggingOut}
              className={`bg-chat-primary hover:bg-chat-primary/90 text-white min-w-[120px] transition-all ${isLoggingOut ? 'animate-pulse' : ''}`}
            >
              {isLoggingOut ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Logging Out...
                </span>
              ) : (
                "Yes, Log Out"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
};
