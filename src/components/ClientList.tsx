
import { Search, FileUp, Plus, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from './ui/button';
import { Avatar } from './ui/avatar';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { useState } from 'react';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';

type Activity = {
  id: string;
  description: string;
  date: string;
  type: 'document' | 'meeting' | 'update' | 'filing';
};

type Client = {
  id: string;
  name: string;
  phone: string;
  pendingBalance: number;
  openedAt: string;
  lastActivity: string;
  status: string;
  attorneyAssigned: string;
  caseType: string[];
  address?: string;
  aNumber?: string;
  docketNumber?: string;
  nextHearingDate?: string;
  documents?: Array<{
    id: string;
    name: string;
    date: string;
  }>;
  messages?: Array<{
    id: string;
    content: string;
    date: string;
    sender: string;
  }>;
  activities?: Activity[];
};

const clients: Client[] = [
  {
    id: '1',
    name: 'Theresa Webb',
    phone: '(555) 123-4567',
    pendingBalance: 1500.00,
    openedAt: '22/10/2022',
    lastActivity: '15/03/2024',
    status: 'Active',
    attorneyAssigned: 'John Smith',
    caseType: ['Immigration', 'Family', 'Employment'],
    address: '123 Main St, New York, NY 10001',
    aNumber: 'A123456789',
    docketNumber: 'DOC-2024-001',
    nextHearingDate: '2024-04-15',
    documents: [
      { id: '1', name: 'Initial Filing.pdf', date: '2022-10-22' },
      { id: '2', name: 'Evidence Package.pdf', date: '2023-05-15' }
    ],
    messages: [
      { id: '1', content: 'Documents received, thank you.', date: '2024-03-15', sender: 'John Smith' },
      { id: '2', content: 'Hearing date confirmed.', date: '2024-03-10', sender: 'System' }
    ],
    activities: [
      { id: '1', description: 'Filed Motion to Reopen', date: '2024-03-15', type: 'filing' },
      { id: '2', description: 'Client Meeting - Case Strategy Discussion', date: '2024-03-10', type: 'meeting' },
      { id: '3', description: 'Updated Case Documentation', date: '2024-03-05', type: 'update' },
      { id: '4', description: 'Submitted Evidence Package', date: '2024-02-28', type: 'document' },
      { id: '5', description: 'Initial Consultation', date: '2024-02-15', type: 'meeting' }
    ]
  },
  {
    id: '2',
    name: 'Cameron Williamson',
    phone: '(555) 234-5678',
    pendingBalance: 2300.00,
    openedAt: '15/01/2023',
    lastActivity: '14/03/2024',
    status: 'Pending',
    attorneyAssigned: 'Sarah Johnson',
    caseType: ['Immigration', 'Employment'],
  },
  {
    id: '3',
    name: 'Leslie Alexander',
    phone: '(555) 345-6789',
    pendingBalance: 800.00,
    openedAt: '03/03/2023',
    lastActivity: '10/03/2024',
    status: 'Closed',
    attorneyAssigned: 'Michael Brown',
    caseType: ['Family'],
  },
  {
    id: '4',
    name: 'Robert Fox',
    phone: '(555) 456-7890',
    pendingBalance: 3200.00,
    openedAt: '18/06/2023',
    lastActivity: '12/03/2024',
    status: 'Active',
    attorneyAssigned: 'Emily Davis',
    caseType: ['Immigration', 'Employment'],
  },
  {
    id: '5',
    name: 'Jane Cooper',
    phone: '(555) 567-8901',
    pendingBalance: 1750.00,
    openedAt: '30/09/2023',
    lastActivity: '13/03/2024',
    status: 'Pending',
    attorneyAssigned: 'David Wilson',
    caseType: ['Family', 'Employment'],
  }
];

export function ClientList() {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const getActivityBadgeColor = (type: Activity['type']) => {
    switch (type) {
      case 'document':
        return 'bg-blue-500/10 text-blue-500';
      case 'meeting':
        return 'bg-green-500/10 text-green-500';
      case 'update':
        return 'bg-yellow-500/10 text-yellow-500';
      case 'filing':
        return 'bg-purple-500/10 text-purple-500';
      default:
        return 'bg-gray-500/10 text-gray-500';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-[#403E43] to-[#221F26]">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-white mb-1">Clients</h1>
            <p className="text-gray-400">View all of your Client information.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="bg-white/5 text-white hover:bg-white/10">
              <FileUp className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button className="bg-[#9b87f5] hover:bg-[#8b77e5] text-white">
              <Plus className="h-4 w-4 mr-2" />
              Add New
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <Badge variant="outline" className="bg-[#9b87f5]/10 text-[#9b87f5] hover:bg-[#9b87f5]/20 px-4 py-2">
            All Clients <span className="ml-2 opacity-70">80</span>
          </Badge>
          <Badge variant="outline" className="bg-white/5 text-white hover:bg-white/10 px-4 py-2">
            Opened <span className="ml-2 opacity-70">30</span>
          </Badge>
          <Badge variant="outline" className="bg-white/5 text-white hover:bg-white/10 px-4 py-2">
            Pending <span className="ml-2 opacity-70">35</span>
          </Badge>
          <Badge variant="outline" className="bg-white/5 text-white hover:bg-white/10 px-4 py-2">
            Closed <span className="ml-2 opacity-70">15</span>
          </Badge>
        </div>

        <div className="flex flex-wrap justify-between gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search for Clients"
              className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#9b87f5] w-[300px]"
            />
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="bg-white/5 text-white hover:bg-white/10">
              Jan 6, 2022 - Jan 13, 2022
            </Button>
            <Button variant="outline" className="bg-white/5 text-white hover:bg-white/10">
              Filters
            </Button>
          </div>
        </div>

        <div className="bg-white/5 rounded-lg backdrop-blur-lg overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-4 w-12">
                  <Checkbox />
                </th>
                <th className="p-4 text-sm font-medium text-gray-400">Client</th>
                <th className="p-4 text-sm font-medium text-gray-400">Opened at</th>
                <th className="p-4 text-sm font-medium text-gray-400">Last Activity</th>
                <th className="p-4 text-sm font-medium text-gray-400">Status</th>
                <th className="p-4 text-sm font-medium text-gray-400">Attorney Assigned</th>
                <th className="p-4 text-sm font-medium text-gray-400">Type of Case</th>
                <th className="p-4 text-sm font-medium text-gray-400 text-right">Pending Balance</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="border-b border-white/10 hover:bg-white/5">
                  <td className="p-4">
                    <Checkbox />
                  </td>
                  <td className="p-4">
                    <div 
                      className="flex items-center gap-3 cursor-pointer"
                      onClick={() => setSelectedClient(client)}
                    >
                      <Avatar className="h-10 w-10">
                        <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt={client.name} />
                      </Avatar>
                      <div>
                        <div className="font-medium text-white hover:text-[#9b87f5]">{client.name}</div>
                        <div className="text-sm text-gray-400">{client.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-white">{client.openedAt}</td>
                  <td className="p-4 text-white">{client.lastActivity}</td>
                  <td className="p-4 text-white">{client.status}</td>
                  <td className="p-4 text-white">{client.attorneyAssigned}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      {client.caseType.map((type) => (
                        <Badge
                          key={type}
                          variant="outline"
                          className={`
                            ${type === 'Immigration' ? 'bg-purple-500/10 text-purple-500' : ''}
                            ${type === 'Family' ? 'bg-green-500/10 text-green-500' : ''}
                            ${type === 'Employment' ? 'bg-blue-500/10 text-blue-500' : ''}
                          `}
                        >
                          {type}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 text-right text-white">${client.pendingBalance.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between p-4 border-t border-white/10">
            <Button variant="outline" className="bg-white/5 text-white hover:bg-white/10">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-[#9b87f5]/10 text-[#9b87f5]">1</Badge>
              <Button variant="ghost" className="text-white hover:bg-white/10">2</Button>
              <Button variant="ghost" className="text-white hover:bg-white/10">3</Button>
              <span className="text-white">...</span>
              <Button variant="ghost" className="text-white hover:bg-white/10">8</Button>
              <Button variant="ghost" className="text-white hover:bg-white/10">9</Button>
              <Button variant="ghost" className="text-white hover:bg-white/10">10</Button>
            </div>
            <Button variant="outline" className="bg-white/5 text-white hover:bg-white/10">
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>

        <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
          <DialogContent className="sm:max-w-[600px] bg-[#2A2731] border-[#3F3F46] text-white">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">Client Information</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[80vh] pr-4">
              {selectedClient && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium text-[#9b87f5] mb-4">Personal Information</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-400">Name</p>
                        <p className="text-white">{selectedClient.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Phone</p>
                        <p className="text-white">{selectedClient.phone}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Address</p>
                        <p className="text-white">{selectedClient.address}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">A-Number</p>
                        <p className="text-white">{selectedClient.aNumber}</p>
                      </div>
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div>
                    <h3 className="text-lg font-medium text-[#9b87f5] mb-4">Case Information</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-400">Docket Number</p>
                        <p className="text-white">{selectedClient.docketNumber}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Next Hearing Date</p>
                        <p className="text-white">{selectedClient.nextHearingDate}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Status</p>
                        <p className="text-white">{selectedClient.status}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Attorney</p>
                        <p className="text-white">{selectedClient.attorneyAssigned}</p>
                      </div>
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div>
                    <h3 className="text-lg font-medium text-[#9b87f5] mb-4">Activity Timeline</h3>
                    <div className="space-y-4">
                      {selectedClient.activities?.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3">
                          <div className="w-24 flex-shrink-0">
                            <p className="text-sm text-gray-400">{activity.date}</p>
                          </div>
                          <div className="flex-1 bg-white/5 p-3 rounded-lg">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className={getActivityBadgeColor(activity.type)}
                              >
                                {activity.type}
                              </Badge>
                              <p className="text-white">{activity.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div>
                    <h3 className="text-lg font-medium text-[#9b87f5] mb-4">Documents</h3>
                    <div className="space-y-2">
                      {selectedClient.documents?.map((doc) => (
                        <div key={doc.id} className="flex justify-between items-center p-2 bg-white/5 rounded-lg">
                          <span className="text-white">{doc.name}</span>
                          <span className="text-sm text-gray-400">{doc.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div>
                    <h3 className="text-lg font-medium text-[#9b87f5] mb-4">Inbox</h3>
                    <div className="space-y-3">
                      {selectedClient.messages?.map((message) => (
                        <div key={message.id} className="bg-white/5 p-3 rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-sm font-medium text-[#9b87f5]">{message.sender}</span>
                            <span className="text-xs text-gray-400">{message.date}</span>
                          </div>
                          <p className="text-sm text-white">{message.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
