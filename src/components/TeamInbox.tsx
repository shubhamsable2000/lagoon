
import { useState } from 'react';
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
  Send
} from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TeamInbox() {
  const [selectedTab, setSelectedTab] = useState('all');

  const messages = [
    {
      id: 1,
      sender: 'Dennis Callis',
      message: 'Amet nunc eget dignissim suscipit aliquam.',
      time: '7:32 PM',
      avatar: '/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png'
    },
    {
      id: 2,
      sender: 'Sean Shahriar',
      message: 'Posuere a in sit sed vel velit vitae, aliquam arcu. Vulputate accumsan tristique mauris et in.',
      time: '7:30 PM',
      avatar: '/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png'
    },
    // ... more messages
  ];

  return (
    <div className="flex h-full bg-white">
      {/* Left side - Messages list */}
      <div className="w-1/3 border-r border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold">Messages</h1>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon">
                <Settings className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
              </Button>
              <Avatar className="h-8 w-8">
                <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="User" />
              </Avatar>
              <Button variant="ghost" size="icon">
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <Tabs defaultValue="all" className="w-full">
            <TabsList className="w-full justify-start mb-4 bg-transparent border-b border-gray-200">
              <TabsTrigger 
                value="all" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              >
                All Messages (112)
              </TabsTrigger>
              <TabsTrigger 
                value="unread"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              >
                Unread (23)
              </TabsTrigger>
              <TabsTrigger 
                value="draft"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              >
                Draft (10)
              </TabsTrigger>
              <TabsTrigger 
                value="archived"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              >
                Archived (03)
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="overflow-y-auto h-[calc(100vh-200px)]">
          {messages.map((message) => (
            <div
              key={message.id}
              className="flex items-start p-4 hover:bg-gray-50 cursor-pointer"
            >
              <Avatar className="h-10 w-10 mr-3">
                <img src={message.avatar} alt={message.sender} />
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-semibold">{message.sender}</h3>
                  <span className="text-xs text-gray-500">{message.time}</span>
                </div>
                <p className="text-sm text-gray-600 truncate">{message.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right side - Chat view */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center">
            <Avatar className="h-10 w-10 mr-3">
              <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt="Sean Shahriar" />
            </Avatar>
            <div>
              <h2 className="font-semibold">Sean Shahriar</h2>
              <p className="text-sm text-green-500">Active Now</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon">
              <Video className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Phone className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {/* Chat messages will go here */}
        </div>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center bg-gray-50 rounded-lg p-2">
            <Button variant="ghost" size="icon">
              <Plus className="h-5 w-5" />
            </Button>
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 bg-transparent border-none focus:outline-none px-2"
            />
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon">
                <Mic className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <Smile className="h-5 w-5" />
              </Button>
              <Button size="sm" className="rounded-full px-4">
                Send
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
