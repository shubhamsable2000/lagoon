import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  MessageSquare,
  BookOpen,
  Users,
  FileText,
  Shield,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar
} from '@/components/ui/sidebar';

const navigationItems = [
  {
    title: 'Home',
    url: '/',
    icon: Home
  },
  {
    title: 'Chat with Donna',
    url: '/chat',
    icon: MessageSquare
  },
  {
    title: 'How It Works',
    url: '/how-it-works',
    icon: BookOpen
  },
  {
    title: 'About Us',
    url: '/about-us',
    icon: Users
  },
  {
    title: 'Immigration News',
    url: '/immigration-news',
    icon: FileText
  },
  {
    title: 'Privacy Policy',
    url: '/privacy-policy',
    icon: Shield
  }
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;

  return (
    <Sidebar 
      collapsible="icon" 
      className="w-[40%] max-w-sm bg-gray-50 border-r border-gray-200"
      style={{ 
        '--sidebar-width': '40vw',
        '--sidebar-width-icon': '3rem'
      } as React.CSSProperties}
    >
      <SidebarContent className="bg-gray-50">
        <SidebarGroup className="pt-8">
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={isActive(item.url)}
                    className="h-12 px-4 text-black hover:bg-gray-100 data-[active=true]:bg-gray-200 data-[active=true]:text-black"
                  >
                    <NavLink to={item.url} className="flex items-center gap-3 text-base font-medium">
                      <item.icon className="h-5 w-5 text-black" />
                      {state === 'expanded' && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      {state === 'expanded' && (
        <SidebarFooter className="p-4 bg-gray-50 space-y-3">
          <Button 
            className="w-full bg-blue-400 hover:bg-blue-500 text-white font-medium py-3 rounded-lg"
            onClick={() => window.location.href = '/login'}
          >
            Sign Up
          </Button>
          <Button 
            variant="outline"
            className="w-full bg-transparent border-gray-300 text-black hover:bg-gray-100 font-medium py-3 rounded-lg"
            onClick={() => window.location.href = '/login'}
          >
            Log in
          </Button>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}