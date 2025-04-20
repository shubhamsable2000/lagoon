import { Link, useLocation } from 'react-router-dom';
import { Home, MessageSquare, FileText, User, Search, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export const MobileNavBar = () => {
  const location = useLocation();
  
  const navItems = [
    {
      name: 'Home',
      icon: Home,
      path: '/',
    },
    {
      name: 'Chat',
      icon: MessageSquare,
      path: '/chat',
    },
    {
      name: 'News',
      icon: FileText, 
      path: '/immigration-news',
    },
    {
      name: 'Search',
      icon: Search,
      path: '/search',
    },
    {
      name: 'Profile',
      icon: User,
      path: '/profile',
    },
    {
      name: 'How It Works',
      icon: HelpCircle,
      path: '/how-it-works',
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#121212] border-t border-white/5 py-3 px-1 backdrop-blur-lg z-50">
      <nav className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          
          return (
            <Link 
              key={item.name}
              to={item.path}
              className="flex flex-col items-center justify-center"
            >
              <div className={cn(
                "flex flex-col items-center justify-center",
                isActive && "relative"
              )}>
                {isActive && (
                  <div className="absolute -top-3 w-5 h-1 bg-white rounded-full" />
                )}
                <item.icon className={cn(
                  "h-6 w-6 mb-1",
                  isActive ? "text-white" : "text-gray-500"
                )} />
                <span className={cn(
                  "text-xs font-medium",
                  isActive ? "text-white" : "text-gray-500"
                )}>
                  {item.name}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
