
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
  const [isDonnaOpen, setIsDonnaOpen] = useState(true);

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-black">
        <div className="hidden md:block">
          <BusinessSidebar />
        </div>
        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between px-4">
            <AppHeader />
          </div>
          <div className="flex flex-1 mt-16 relative">
            <div className={`flex-1 overflow-y-auto transition-all duration-300 ${isDonnaOpen ? 'mr-[350px]' : 'mr-0'}`}>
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
            <Collapsible open={isDonnaOpen} onOpenChange={setIsDonnaOpen} className="fixed right-0 top-16 bottom-0">
              <CollapsibleTrigger className="absolute -left-8 top-1/2 -translate-y-1/2 bg-black/30 backdrop-blur-lg p-2 rounded-l-lg border border-r-0 border-gray-800 hover:bg-black/40 transition-colors">
                {isDonnaOpen ? <ChevronRight className="h-4 w-4 text-white" /> : <ChevronLeft className="h-4 w-4 text-white" />}
              </CollapsibleTrigger>
              <CollapsibleContent forceMount className="w-[350px] border-l border-gray-800 bg-black/30 h-full overflow-hidden">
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
