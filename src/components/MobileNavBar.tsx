
import { Link, useLocation } from 'react-router-dom';
import { Home, MessageSquare, FileText, User, Search } from 'lucide-react';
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
  ];

  return (
    <div className="md:hidden bg-[#1a1a1a] border-t border-white/10 py-2 px-1 backdrop-blur-lg">
      <nav className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          
          return (
            <Link 
              key={item.name}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors",
                isActive 
                  ? "text-white" 
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className={cn(
                "h-5 w-5 mb-1",
                isActive ? "text-white" : "text-gray-400"
              )} />
              <span className="text-xs font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
