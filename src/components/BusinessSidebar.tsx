
import { LayoutDashboard, Users, Settings, Inbox, Calendar, FileCheck, FileSearch, FileText, MessageSquare } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Link } from 'react-router-dom';

const adminItems = [
  {
    title: "Inbox",
    url: "/business/dashboard?tab=inbox",
    icon: Inbox,
  },
  {
    title: "Calendar",
    url: "/business/dashboard?tab=calendar",
    icon: Calendar,
  },
  {
    title: "Dashboard",
    url: "/business/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Clients",
    url: "/business/dashboard?tab=clients",
    icon: Users,
  },
  {
    title: "Settings",
    url: "#",
    icon: Settings,
  },
];

const aiItems = [
  {
    title: "Document Generator",
    url: "/business/dashboard?tab=document-generator",
    icon: FileText,
  },
  {
    title: "Contract Generator",
    url: "/business/dashboard?tab=contract-generator",
    icon: FileText,
  },
  {
    title: "Spell Checker",
    url: "/business/dashboard?tab=spell-checker",
    icon: FileCheck,
  },
  {
    title: "Citation Checker",
    url: "/business/dashboard?tab=citation-checker",
    icon: FileSearch,
  },
  {
    title: "Talk to Donna",
    url: "/business/dashboard?tab=chat-with-donna",
    icon: MessageSquare,
  },
];

export function BusinessSidebar() {
  return (
    <Sidebar className="bg-black">
      <SidebarContent className="pt-16 text-white">
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-semibold tracking-wide text-gray-300 px-4 mb-2">
            Business Portal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarGroupLabel className="text-sm font-medium text-gray-400 px-4 mb-2">
                Admin Features
              </SidebarGroupLabel>
              {adminItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url} className="flex items-center gap-3 text-base font-medium text-white hover:text-primary transition-colors duration-200">
                      <item.icon className="h-5 w-5" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>

            <SidebarMenu className="mt-6">
              <SidebarGroupLabel className="text-sm font-medium text-gray-400 px-4 mb-2">
                AI Tools
              </SidebarGroupLabel>
              {aiItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url} className="flex items-center gap-3 text-base font-medium text-white hover:text-primary transition-colors duration-200">
                      <item.icon className="h-5 w-5" />
                      <span>{item.title}</span>
                    </Link>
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
