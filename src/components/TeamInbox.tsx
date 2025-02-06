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
    <div className="flex h-[calc(100vh-4rem)] w-full overflow-hidden bg-gray-100 rounded-lg relative">
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 left-2 md:hidden z-10 h-8 w-8 hover:bg-[#E5DEFF]"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        <Menu className="h-4 w-4 text-[#7E69AB]" />
      </Button>

      {/* Left side - Messages list */}
      <div className={`${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } absolute md:relative w-full md:w-64 min-w-[256px] border-r border-gray-200 bg-white flex flex-col h-full rounded-l-lg transition-transform duration-200 ease-in-out md:translate-x-0 z-20`}>
        <div className="p-2 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-lg font-semibold text-[#222222]">Messages</h1>
            <div className="flex items-center space-x-1">
              <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#E5DEFF]">
                <Settings className="h-4 w-4 text-[#7E69AB]" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#E5DEFF]">
                <Bell className="h-4 w-4 text-[#7E69AB]" />
              </Button>
              <Avatar className="h-6 w-6 border-2 border-[#9b87f5]">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="User" />
              </Avatar>
              <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#E5DEFF]">
                <ChevronDown className="h-3 w-3 text-[#7E69AB]" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-2">
            <Button className="w-full bg-[#6E59A5] hover:bg-[#8B5CF6] text-white rounded-full text-xs py-1">
              <Plus className="h-3 w-3 mr-1" />
              New Conversation
            </Button>
          </div>

          <Tabs defaultValue="all" className="w-full">
            <TabsList className="w-full justify-start bg-transparent space-x-3 border-b border-gray-200">
              <TabsTrigger 
                value="all" 
                className="text-xs data-[state=active]:text-[#9b87f5] data-[state=active]:border-b-2 data-[state=active]:border-[#9b87f5] rounded-none px-0"
              >
                All Messages (112)
              </TabsTrigger>
              <TabsTrigger 
                value="unread"
                className="text-xs data-[state=active]:text-[#9b87f5] data-[state=active]:border-b-2 data-[state=active]:border-[#9b87f5] rounded-none px-0"
              >
                Unread (23)
              </TabsTrigger>
              <TabsTrigger 
                value="draft"
                className="text-xs data-[state=active]:text-[#9b87f5] data-[state=active]:border-b-2 data-[state=active]:border-[#9b87f5] rounded-none px-0"
              >
                Draft (10)
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex-1 overflow-y-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className="flex items-start p-2 hover:bg-[#E5DEFF] cursor-pointer transition-colors duration-200"
              onClick={() => setIsSidebarOpen(false)}
            >
              <div className="relative">
                <Avatar className="h-7 w-7 mr-2 border-2 border-[#9b87f5]">
                  <img src={message.avatar} alt={message.sender} />
                </Avatar>
                {message.isOnline && (
                  <div className="absolute bottom-0 right-1 h-2 w-2 rounded-full bg-green-500 border-2 border-white" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="text-xs font-semibold text-[#222222]">{message.sender}</h3>
                  <span className="text-[10px] text-[#7E69AB]">{message.time}</span>
                </div>
                <p className="text-xs text-gray-600 truncate">{message.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right side - Chat view */}
      <div className="flex-1 flex flex-col h-full bg-white rounded-r-lg">
        <div className="flex items-center justify-between p-2 border-b border-gray-200 bg-white flex-shrink-0">
          <div className="flex items-center">
            <div className="relative">
              <Avatar className="h-7 w-7 mr-2 border-2 border-[#9b87f5]">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="Sean Shahriar" />
              </Avatar>
              <div className="absolute bottom-0 right-1 h-2 w-2 rounded-full bg-green-500 border-2 border-white" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#222222]">Sean Shahriar</h2>
              <p className="text-xs text-[#8B5CF6]">Active Now</p>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#E5DEFF] hidden sm:inline-flex">
              <Video className="h-4 w-4 text-[#7E69AB]" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#E5DEFF] hidden sm:inline-flex">
              <Phone className="h-4 w-4 text-[#7E69AB]" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#E5DEFF]">
              <MoreHorizontal className="h-4 w-4 text-[#7E69AB]" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 bg-[#F8F8F8]">
          <div className="bg-white p-3 rounded-lg shadow-sm mb-3">
            <div className="flex items-start space-x-2">
              <Avatar className="h-7 w-7 border-2 border-[#9b87f5]">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="Sean" />
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#222222]">Sean Shahriar</h3>
                  <span className="text-xs text-gray-500">Just now</span>
                </div>
                <div className="mt-2 p-2 bg-gray-100 rounded-lg">
                  <a href="#" className="text-[#7E69AB] hover:underline flex items-center gap-2 text-xs">
                    <LinkIcon className="h-3 w-3" />
                    <span className="truncate">https://www.figma.com/file/p33h0tV4FJL93qCfdgfj674456jjd66thedaszsdf6xF</span>
                  </a>
                  <div className="mt-1 border-l-4 border-[#9b87f5] pl-2">
                    <p className="text-xs font-medium">Dezzlab | Design for the 20th century...</p>
                    <p className="text-xs text-gray-600">New website layout and interface...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-2 border-t border-gray-200 bg-white flex-shrink-0">
          <div className="flex items-center bg-[#F1F1F1] rounded-lg p-2">
            <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#E5DEFF]">
              <Plus className="h-4 w-4 text-[#7E69AB]" />
            </Button>
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 bg-transparent border-none focus:outline-none px-2 text-sm text-[#222222] placeholder-gray-500"
            />
            <div className="flex items-center space-x-1">
              <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#E5DEFF] hidden sm:inline-flex">
                <Mic className="h-4 w-4 text-[#7E69AB]" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-[#E5DEFF] hidden sm:inline-flex">
                <Smile className="h-4 w-4 text-[#7E69AB]" />
              </Button>
              <Button className="rounded-full px-3 py-1.5 bg-[#9b87f5] hover:bg-[#8B5CF6] text-white text-xs">
                <Send className="h-3 w-3 mr-1" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
