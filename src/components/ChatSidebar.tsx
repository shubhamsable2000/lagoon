import { MessageSquarePlus, Library, Command, Keyboard } from "lucide-react";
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
    <Sidebar className="w-72 border-r border-chat-accent/10 bg-chat-background text-chat-foreground mt-16">
      <SidebarHeader className="p-4">
        <Button
          variant="ghost"
          className="glass-morphism w-full justify-start gap-2 rounded-lg px-4 py-6 text-chat-foreground hover:bg-chat-accent/20 hover:text-chat-primary transition-colors"
        >
          <MessageSquarePlus className="h-5 w-5" />
          <span className="text-lg font-medium">New Thread</span>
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
                    "w-full justify-start gap-3 px-4 py-2 text-lg font-normal text-chat-foreground hover:bg-chat-accent/10 hover:text-chat-primary transition-colors",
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
                      className="w-full justify-start px-4 py-2 text-sm font-normal text-chat-foreground/80 hover:bg-chat-accent/10 hover:text-chat-primary transition-colors"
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