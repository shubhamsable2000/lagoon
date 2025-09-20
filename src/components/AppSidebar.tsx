import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  MessageSquare,
  FileText,
  Users,
  Route,
  CreditCard,
  FileCheck,
  Vault,
  ChevronLeft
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
  SidebarHeader,
  useSidebar
} from '@/components/ui/sidebar';

const navigationItems = [
  {
    title: 'Home',
    url: '/',
    icon: Home
  },
  {
    title: 'Chat',
    url: '/chat',
    icon: MessageSquare
  },
  {
    title: 'Immigration News',
    url: '/immigration-news',
    icon: FileText
  },
  {
    title: 'Find Attorneys',
    url: '/find-attorneys',
    icon: Users
  },
  {
    title: 'O-1 Visa Pathway',
    url: '/o1-visa-pathway',
    icon: Route
  },
  {
    title: 'Green Card Pathway',
    url: '/green-card-pathway',
    icon: CreditCard
  },
  {
    title: 'Documents Analyzer',
    url: '/documents-analyzer',
    icon: FileCheck
  },
  {
    title: 'Vault',
    url: '/vault',
    icon: Vault
  }
];

export function AppSidebar() {
  const { state, toggleSidebar } = useSidebar();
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
      {state === 'expanded' && (
        <SidebarHeader className="p-6 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 -ml-2">
              <svg
                className="w-6 h-6"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M28 14C28 19.5228 23.5228 24 18 24C15.9653 24 14.0666 23.4223 12.4453 22.4167C12.9422 21.5144 13.2 20.4943 13.2 19.4167C13.2 16.0068 10.6932 13.2 7.2 13.2C6.42157 13.2 5.6757 13.3478 4.9866 13.6204C5.8544 8.95839 9.7393 5.33334 14.4 5.33334C20.6976 5.33334 25.8 10.4358 25.8 16.7333C25.8 19.5391 24.7424 22.1073 23.0125 24.0979C23.8376 23.5442 24.5736 22.8703 25.1919 22.0979C26.9436 20.1219 28 17.4977 28 14.6C28 8.08174 22.9183 3 16.4 3C10.6026 3 5.92447 6.78178 4.79588 11.9621C3.03605 13.208 1.9 15.2255 1.9 17.5C1.9 21.0899 4.56729 24 7.9 24C8.7 24 9.46593 23.856 10.1683 23.5927C11.9657 26.8794 15.7532 29 20 29C25.5228 29 30 24.5228 30 19C30 16.6132 29.1484 14.4271 27.7413 12.7413"
                  stroke="#222222"
                  strokeWidth="2"
                />
              </svg>
              <span className="text-lg font-bold text-black">Lagoon</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="h-8 w-8 rounded-full bg-gray-200 hover:bg-gray-300 text-black"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </SidebarHeader>
      )}
      
      <SidebarContent className="bg-gray-50">
        <SidebarGroup className="pt-6">
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0">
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
            className="w-full bg-black hover:bg-gray-800 text-white font-medium py-3 rounded-lg"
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