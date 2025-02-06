
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppHeader } from '@/components/AppHeader';
import { BusinessSidebar } from '@/components/BusinessSidebar';
import { TeamInbox } from '@/components/TeamInbox';
import { BusinessCalendar } from '@/components/BusinessCalendar';
import { ClientList } from '@/components/ClientList';
import { ContractGenerator } from '@/components/ContractGenerator';
import { ChatWithDonna } from '@/components/ChatWithDonna';
import { useSearchParams } from 'react-router-dom';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

const BusinessDashboard = () => {
  const [searchParams] = useSearchParams();
  const currentTab = searchParams.get('tab');
  const [isOpen, setIsOpen] = useState(true);

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-black">
        <div className="hidden md:block">
          <BusinessSidebar />
        </div>
        <div className="flex-1 flex flex-col min-w-0 relative">
          <div className="flex items-center justify-between px-4">
            <AppHeader />
          </div>
          <div className="flex-1 mt-16 relative min-w-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto min-w-0 pb-[50vh]">
              {currentTab === 'inbox' ? (
                <TeamInbox />
              ) : currentTab === 'calendar' ? (
                <BusinessCalendar />
              ) : currentTab === 'clients' ? (
                <ClientList />
              ) : currentTab === 'document-generator' ? (
                <ContractGenerator />
              ) : (
                <div className="flex-1 overflow-y-auto pb-32 md:pb-24 px-4 md:px-8 lg:px-12 space-y-4 w-full bg-gradient-to-b from-[#403E43] to-[#221F26]">
                  <h1 className="text-4xl font-bold text-white">Welcome to Business Dashboard</h1>
                  <p className="text-gray-300">This is your business administration panel.</p>
                </div>
              )}
            </div>
            <Collapsible 
              open={isOpen} 
              onOpenChange={setIsOpen} 
              className="absolute bottom-0 right-8 w-[30%] min-w-[400px]"
            >
              <CollapsibleTrigger asChild>
                <button 
                  className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full bg-gray-800 hover:bg-gray-700 text-white px-4 py-1 rounded-t-lg flex items-center gap-2"
                >
                  {isOpen ? (
                    <>
                      <ChevronDown className="h-4 w-4" />
                      <span>Close Chat</span>
                    </>
                  ) : (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      <span>Open Chat</span>
                    </>
                  )}
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="h-[50vh] overflow-hidden">
                <div 
                  className={`h-full bg-black/30 backdrop-blur-xl border border-gray-800 rounded-t-lg transition-transform duration-300 ${
                    isOpen ? 'translate-y-0' : 'translate-y-full'
                  }`}
                >
                  <ChatWithDonna />
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default BusinessDashboard;
