
import {
  Settings,
  Bell,
  ChevronDown,
  Video,
  Phone,
  MoreHorizontal,
  Mic,
  Smile,
  Plus,
  Send,
  Link as LinkIcon,
  Menu
} from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState } from 'react';

export function TeamInbox() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const messages = [
    {
      id: 1,
      sender: "Dennis Callis",
      message: "Amet nunc eget dignissim suscipit aliquam.",
      time: "7:32 PM",
      avatar: "/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png",
      isOnline: true
    },
    {
      id: 2,
      sender: "Sean Shahriar",
      message: "Posuere a in sit sed vel velit vitae, aliquam arcu.",
      time: "7:30 PM",
      avatar: "/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png",
      isOnline: true
    },
    {
      id: 3,
      sender: "Maria Rodriguez",
      message: "Just shared the latest design mockups for review.",
      time: "6:45 PM",
      avatar: "/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png",
      isOnline: false
    },
    {
      id: 4,
      sender: "Alex Chen",
      message: "Here's the updated project timeline for next sprint.",
      time: "5:20 PM",
      avatar: "/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png",
      isOnline: true
    },
    {
      id: 5,
      sender: "Sarah Wilson",
      message: "Can we schedule a quick call to discuss the requirements?",
      time: "4:15 PM",
      avatar: "/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png",
      isOnline: false
    },
    {
      id: 6,
      sender: "James Thompson",
      message: "I've pushed the latest code changes to the repository.",
      time: "3:50 PM",
      avatar: "/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png",
      isOnline: true
    }
  ];

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full overflow-hidden bg-gradient-to-br from-[#403E43] to-[#221F26] rounded-lg relative">
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 left-2 md:hidden z-10 h-8 w-8 text-white/80 hover:bg-white/10"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Left side - Messages list */}
      <div className={`${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } absolute md:relative w-full md:w-80 min-w-[320px] border-r border-white/10 bg-[#2A282E]/80 backdrop-blur-lg flex flex-col h-full rounded-l-lg transition-transform duration-200 ease-in-out md:translate-x-0 z-20`}>
        <div className="p-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-lg font-semibold text-white">Messages</h1>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white/80 hover:bg-white/10">
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white/80 hover:bg-white/10">
                <Bell className="h-4 w-4" />
              </Button>
              <Avatar className="h-8 w-8 border-2 border-[#9b87f5]">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="User" />
              </Avatar>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white/80 hover:bg-white/10">
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <Button className="w-full bg-[#9b87f5] hover:bg-[#8b77e5] text-white rounded-lg text-sm py-2 mb-4">
            <Plus className="h-4 w-4 mr-2" />
            New Conversation
          </Button>

          <Tabs defaultValue="all" className="w-full">
            <TabsList className="w-full justify-start bg-transparent space-x-4 border-b border-white/10">
              <TabsTrigger 
                value="all" 
                className="text-sm text-white/90 data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-[#9b87f5] data-[state=active]:bg-white/5 rounded-none px-2 py-1 transition-colors"
              >
                All Messages (112)
              </TabsTrigger>
              <TabsTrigger 
                value="unread"
                className="text-sm text-white/90 data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-[#9b87f5] data-[state=active]:bg-white/5 rounded-none px-2 py-1 transition-colors"
              >
                Unread (23)
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex-1 overflow-y-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className="flex items-start p-4 hover:bg-white/5 cursor-pointer transition-colors duration-200 border-b border-white/5"
              onClick={() => setIsSidebarOpen(false)}
            >
              <div className="relative">
                <Avatar className="h-10 w-10 mr-3 border-2 border-[#9b87f5]">
                  <img src={message.avatar} alt={message.sender} />
                </Avatar>
                {message.isOnline && (
                  <div className="absolute bottom-0 right-2 h-3 w-3 rounded-full bg-green-500 border-2 border-[#2A282E]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-sm font-semibold text-white">{message.sender}</h3>
                  <span className="text-xs text-white/60">{message.time}</span>
                </div>
                <p className="text-sm text-white/80 truncate">{message.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right side - Chat view */}
      <div className="flex-1 flex flex-col h-full bg-[#2A282E]/50 backdrop-blur-md rounded-r-lg">
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#2A282E]/80 flex-shrink-0">
          <div className="flex items-center">
            <div className="relative">
              <Avatar className="h-10 w-10 mr-3 border-2 border-[#9b87f5]">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="Sean Shahriar" />
              </Avatar>
              <div className="absolute bottom-0 right-2 h-3 w-3 rounded-full bg-green-500 border-2 border-[#2A282E]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Sean Shahriar</h2>
              <p className="text-sm text-[#9b87f5]">Active Now</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" className="h-9 w-9 text-white/80 hover:bg-white/10 hidden sm:inline-flex">
              <Video className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-white/80 hover:bg-white/10 hidden sm:inline-flex">
              <Phone className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-white/80 hover:bg-white/10">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="bg-white/5 p-4 rounded-lg backdrop-blur-sm">
            <div className="flex items-start space-x-3">
              <Avatar className="h-10 w-10 border-2 border-[#9b87f5]">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="Sean" />
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-white">Sean Shahriar</h3>
                  <span className="text-xs text-white/60">Just now</span>
                </div>
                <div className="p-3 bg-white/5 rounded-lg">
                  <a href="#" className="text-[#9b87f5] hover:text-[#8b77e5] flex items-center gap-2 text-sm">
                    <LinkIcon className="h-4 w-4" />
                    <span className="truncate">https://www.figma.com/file/design</span>
                  </a>
                  <div className="mt-2 border-l-4 border-[#9b87f5] pl-3">
                    <p className="text-sm font-medium text-white">Design System Update</p>
                    <p className="text-sm text-white/80">New components and layouts...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 bg-[#2A282E]/80">
          <div className="flex items-center bg-white/5 rounded-lg p-3">
            <Button variant="ghost" size="icon" className="h-9 w-9 text-white/80 hover:bg-white/10">
              <Plus className="h-5 w-5" />
            </Button>
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 bg-transparent border-none focus:outline-none px-3 text-sm text-white placeholder-white/60"
            />
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon" className="h-9 w-9 text-white/80 hover:bg-white/10 hidden sm:inline-flex">
                <Mic className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-white/80 hover:bg-white/10 hidden sm:inline-flex">
                <Smile className="h-5 w-5" />
              </Button>
              <Button className="rounded-lg px-4 py-2 bg-[#9b87f5] hover:bg-[#8b77e5] text-white text-sm">
                <Send className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
