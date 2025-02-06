
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppHeader } from '@/components/AppHeader';
import { BusinessSidebar } from '@/components/BusinessSidebar';
import { TeamInbox } from '@/components/TeamInbox';
import { BusinessCalendar } from '@/components/BusinessCalendar';
import { ClientList } from '@/components/ClientList';
import { ContractGenerator } from '@/components/ContractGenerator';
import { ChatWithDonna } from '@/components/ChatWithDonna';
import { useSearchParams } from 'react-router-dom';

const BusinessDashboard = () => {
  const [searchParams] = useSearchParams();
  const currentTab = searchParams.get('tab');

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
            <div className="flex-1 overflow-y-auto">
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
            <div className="w-[350px] border-l border-gray-800 bg-black/30 overflow-hidden">
              <ChatWithDonna />
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default BusinessDashboard;
