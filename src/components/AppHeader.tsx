
import { Bot, LogOut, ChevronDown } from 'lucide-react';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const AppHeader = ({ showLogout = true }: { showLogout?: boolean }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Skip auth check for business routes
  const isBusinessRoute = location.pathname.startsWith('/business');
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    if (!isBusinessRoute) {
      checkUser();
      
      // Set up auth state listener
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN') {
          setIsAuthenticated(true);
        } else if (event === 'SIGNED_OUT') {
          setIsAuthenticated(false);
          // If on a protected route, redirect to home after sign out
          if (location.pathname !== '/') {
            navigate('/', { replace: true });
          }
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

      // Verify the session is still valid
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
      
      // Add a small delay to show the animation
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Clear all local storage items related to auth
      for (const key in localStorage) {
        if (key.includes('supabase.auth') || key.includes('sb-')) {
          localStorage.removeItem(key);
        }
      }
      
      // Global sign out to invalidate all sessions
      const { error } = await supabase.auth.signOut({ scope: 'global' });
      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Logged out successfully',
      });
      
      // Force clear authentication state before navigation
      setIsAuthenticated(false);
      setShowLogoutDialog(false);
      setIsLoggingOut(false);
      
      // Navigate with replace to prevent back navigation
      navigate('/', { replace: true });
      
      // Force a page reload after a short delay to ensure clean state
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
    <header className={`fixed top-0 left-0 right-0 z-50 ${isHomePage ? 'bg-black/95' : 'bg-chat-background border-b border-gray-800'}`}>
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div
              className="flex items-center space-x-2 cursor-pointer"
              onClick={() => navigate('/')}
            >
              <span className="text-2xl font-bold text-white">
                Donna
              </span>
            </div>
            
            {isHomePage && (
              <div className="hidden md:flex items-center ml-12 space-x-8">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="text-white hover:text-white/80 focus:bg-transparent">
                      Services <ChevronDown className="h-4 w-4 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-[#121212] border border-gray-800 text-white min-w-[180px]">
                    <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer" onClick={() => navigate('/visa-assistant')}>
                      Visa Assistant
                    </DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer" onClick={() => navigate('/document-review')}>
                      Document Review
                    </DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer" onClick={() => navigate('/lawyer-connect')}>
                      Lawyer Connect
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="text-white hover:text-white/80 focus:bg-transparent">
                      Resources <ChevronDown className="h-4 w-4 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-[#121212] border border-gray-800 text-white min-w-[180px]">
                    <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer" onClick={() => navigate('/blog')}>
                      Blog
                    </DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer" onClick={() => navigate('/guides')}>
                      Immigration Guides
                    </DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-gray-800 cursor-pointer" onClick={() => navigate('/faq')}>
                      FAQ
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                <Button variant="ghost" className="text-white hover:text-white/80" onClick={() => navigate('/pricing')}>
                  Pricing
                </Button>
                
                <Button variant="ghost" className="text-white hover:text-white/80" onClick={() => navigate('/about')}>
                  About
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {isHomePage ? (
              <>
                <Button 
                  variant="ghost" 
                  className="text-white hover:text-white/80"
                  onClick={() => navigate('/login')}
                >
                  Dashboard
                </Button>
                <Button 
                  className="bg-[#f15a22] hover:bg-[#e04d15] text-white px-4 py-2"
                  onClick={() => navigate('/onboarding')}
                >
                  Get started
                </Button>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      </div>

      {/* Logout Confirmation Dialog */}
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
