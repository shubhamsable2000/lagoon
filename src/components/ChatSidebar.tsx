import { Home, Search, Library, Plus, Command, Keyboard } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./ui/sidebar";
import { cn } from "@/lib/utils";

const menuItems = [
  {
    icon: Home,
    label: "Home",
    href: "#",
  },
  {
    icon: Search,
    label: "Discover",
    href: "#",
  },
  {
    icon: Command,
    label: "Spaces",
    href: "#",
  },
  {
    icon: Library,
    label: "Library",
    href: "#",
    submenu: [
      "What is Perplexity AI?",
      "What is Perplexity AI?",
      "TYPICAL YC BATCH SCHED",
      "my site is working in usa",
      "what is campanelle",
    ],
  },
];

export function ChatSidebar() {
  return (
    <Sidebar className="border-r border-gray-800 bg-[#0C0C0C] text-gray-400">
      <SidebarHeader className="p-4">
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 rounded-full border border-gray-800 bg-[#1C1C1C] px-4 py-6 text-gray-400 hover:bg-gray-800"
        >
          <Plus className="h-5 w-5" />
          <span className="text-lg">New Thread</span>
          <div className="ml-auto flex items-center gap-1">
            <Command className="h-4 w-4" />
            <Keyboard className="h-4 w-4" />
          </div>
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <div key={item.label}>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  className={cn(
                    "w-full justify-start gap-3 px-4 py-2 text-lg font-normal hover:bg-gray-800",
                    item.submenu && "mb-2"
                  )}
                >
                  <a href={item.href}>
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {item.submenu && (
                <div className="space-y-1 px-4 py-2">
                  {item.submenu.map((subItem) => (
                    <Button
                      key={subItem}
                      variant="ghost"
                      className="w-full justify-start px-4 py-2 text-sm font-normal text-gray-400 hover:bg-gray-800"
                    >
                      {subItem}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}