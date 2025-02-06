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
  Link as LinkIcon
} from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TeamInbox() {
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
    <div className="flex h-screen w-full overflow-hidden bg-gray-100 py-4 px-4">
      {/* Left side - Messages list */}
      <div className="w-80 min-w-[320px] border-r border-gray-200 bg-white flex flex-col h-full rounded-l-lg">
        <div className="p-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-[#222222]">Messages</h1>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon" className="hover:bg-[#E5DEFF]">
                <Settings className="h-5 w-5 text-[#7E69AB]" />
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-[#E5DEFF]">
                <Bell className="h-5 w-5 text-[#7E69AB]" />
              </Button>
              <Avatar className="h-8 w-8 border-2 border-[#9b87f5]">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="User" />
              </Avatar>
              <Button variant="ghost" size="icon" className="hover:bg-[#E5DEFF]">
                <ChevronDown className="h-4 w-4 text-[#7E69AB]" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <Button className="w-full bg-[#6E59A5] hover:bg-[#8B5CF6] text-white rounded-full">
              <Plus className="h-4 w-4 mr-2" />
              New Conversation
            </Button>
          </div>

          <Tabs defaultValue="all" className="w-full">
            <TabsList className="w-full justify-start bg-transparent space-x-4 border-b border-gray-200">
              <TabsTrigger 
                value="all" 
                className="data-[state=active]:text-[#9b87f5] data-[state=active]:border-b-2 data-[state=active]:border-[#9b87f5] rounded-none px-0"
              >
                All Messages (112)
              </TabsTrigger>
              <TabsTrigger 
                value="unread"
                className="data-[state=active]:text-[#9b87f5] data-[state=active]:border-b-2 data-[state=active]:border-[#9b87f5] rounded-none px-0"
              >
                Unread (23)
              </TabsTrigger>
              <TabsTrigger 
                value="draft"
                className="data-[state=active]:text-[#9b87f5] data-[state=active]:border-b-2 data-[state=active]:border-[#9b87f5] rounded-none px-0"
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
              className="flex items-start p-4 hover:bg-[#E5DEFF] cursor-pointer transition-colors duration-200"
            >
              <div className="relative">
                <Avatar className="h-10 w-10 mr-3 border-2 border-[#9b87f5]">
                  <img src={message.avatar} alt={message.sender} />
                </Avatar>
                {message.isOnline && (
                  <div className="absolute bottom-0 right-2 h-3 w-3 rounded-full bg-green-500 border-2 border-white" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-semibold text-[#222222]">{message.sender}</h3>
                  <span className="text-xs text-[#7E69AB]">{message.time}</span>
                </div>
                <p className="text-sm text-gray-600 truncate">{message.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right side - Chat view */}
      <div className="flex-1 flex flex-col h-full bg-white rounded-r-lg">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white flex-shrink-0">
          <div className="flex items-center">
            <div className="relative">
              <Avatar className="h-10 w-10 mr-3 border-2 border-[#9b87f5]">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="Sean Shahriar" />
              </Avatar>
              <div className="absolute bottom-0 right-2 h-3 w-3 rounded-full bg-green-500 border-2 border-white" />
            </div>
            <div>
              <h2 className="font-semibold text-[#222222]">Sean Shahriar</h2>
              <p className="text-sm text-[#8B5CF6]">Active Now</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" className="hover:bg-[#E5DEFF]">
              <Video className="h-5 w-5 text-[#7E69AB]" />
            </Button>
            <Button variant="ghost" size="icon" className="hover:bg-[#E5DEFF]">
              <Phone className="h-5 w-5 text-[#7E69AB]" />
            </Button>
            <Button variant="ghost" size="icon" className="hover:bg-[#E5DEFF]">
              <MoreHorizontal className="h-5 w-5 text-[#7E69AB]" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-[#F8F8F8]">
          <div className="bg-white p-4 rounded-lg shadow-sm mb-4">
            <div className="flex items-start space-x-3">
              <Avatar className="h-10 w-10 border-2 border-[#9b87f5]">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="Sean" />
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[#222222]">Sean Shahriar</h3>
                  <span className="text-sm text-gray-500">Just now</span>
                </div>
                <div className="mt-2 p-3 bg-gray-100 rounded-lg">
                  <a href="#" className="text-[#7E69AB] hover:underline flex items-center gap-2">
                    <LinkIcon className="h-4 w-4" />
                    https://www.figma.com/file/p33h0tV4FJL93qCfdgfj674456jjd66thedaszsdf6xF
                  </a>
                  <div className="mt-2 border-l-4 border-[#9b87f5] pl-3">
                    <p className="font-medium">Dezzlab | Design for the 20th century...</p>
                    <p className="text-sm text-gray-600">New website layout and interface...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0 mb-4">
          <div className="flex items-center bg-[#F1F1F1] rounded-lg p-3">
            <Button variant="ghost" size="icon" className="hover:bg-[#E5DEFF]">
              <Plus className="h-5 w-5 text-[#7E69AB]" />
            </Button>
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 bg-transparent border-none focus:outline-none px-3 text-[#222222] placeholder-gray-500"
            />
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon" className="hover:bg-[#E5DEFF]">
                <Mic className="h-5 w-5 text-[#7E69AB]" />
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-[#E5DEFF]">
                <Smile className="h-5 w-5 text-[#7E69AB]" />
              </Button>
              <Button className="rounded-full px-4 bg-[#9b87f5] hover:bg-[#8B5CF6] text-white">
                <Send className="h-4 w-4 mr-2" />
                Send
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
