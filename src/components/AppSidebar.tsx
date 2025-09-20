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

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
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
    <Sidebar collapsible="icon" className="border-r">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink to={item.url} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      {state === 'expanded' && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}