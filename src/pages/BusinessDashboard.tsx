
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
import { ChevronLeft, ChevronRight } from 'lucide-react';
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
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between px-4">
            <AppHeader />
          </div>
          <div className="flex flex-1 mt-16 relative min-w-0">
            <div className="flex-1 overflow-y-auto min-w-0">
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
            <Collapsible open={isOpen} onOpenChange={setIsOpen} className="relative">
              <CollapsibleTrigger className="absolute left-0 top-1/2 -translate-x-full -translate-y-1/2 bg-gray-800 hover:bg-gray-700 text-white p-1 rounded-l">
                {isOpen ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent forceMount className="w-[280px] border-l border-gray-800 bg-black/30 overflow-hidden data-[state=closed]:animate-slide-to-right data-[state=open]:animate-slide-from-right">
                <ChatWithDonna />
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default BusinessDashboard;
