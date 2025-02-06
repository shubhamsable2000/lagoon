
import { Search, FileUp, Plus, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from './ui/button';
import { Avatar } from './ui/avatar';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';

type Client = {
  id: string;
  name: string;
  phone: string;
  caseRef: string;
  openedAt: string;
  doa: string;
  source: string;
  serviceProvider: string;
  services: string[];
  amount: number;
};

const clients: Client[] = [
  {
    id: '1',
    name: 'Theresa Webb',
    phone: '01796-329869',
    caseRef: 'CC/80564',
    openedAt: '22/10/2022',
    doa: '22/10/2022',
    source: 'Google',
    serviceProvider: 'CC/DGM',
    services: ['Salvage', 'S&R', 'Hire', 'VD'],
    amount: 230.00
  },
  // ... Add more mock clients following the same pattern
];

export function ClientList() {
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
            Leads <span className="ml-2 opacity-70">40</span>
          </Badge>
          <Badge variant="outline" className="bg-white/5 text-white hover:bg-white/10 px-4 py-2">
            Ongoing <span className="ml-2 opacity-70">20</span>
          </Badge>
          <Badge variant="outline" className="bg-white/5 text-white hover:bg-white/10 px-4 py-2">
            Payment Back <span className="ml-2 opacity-70">25</span>
          </Badge>
          <Badge variant="outline" className="bg-white/5 text-white hover:bg-white/10 px-4 py-2">
            Closed <span className="ml-2 opacity-70">05</span>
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
                <th className="p-4 text-sm font-medium text-gray-400">Case Ref</th>
                <th className="p-4 text-sm font-medium text-gray-400">Opened at</th>
                <th className="p-4 text-sm font-medium text-gray-400">DOA</th>
                <th className="p-4 text-sm font-medium text-gray-400">Source</th>
                <th className="p-4 text-sm font-medium text-gray-400">Ser. Provider</th>
                <th className="p-4 text-sm font-medium text-gray-400">Services</th>
                <th className="p-4 text-sm font-medium text-gray-400 text-right">Case Ref</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="border-b border-white/10 hover:bg-white/5">
                  <td className="p-4">
                    <Checkbox />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <img src="/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png" alt={client.name} />
                      </Avatar>
                      <div>
                        <div className="font-medium text-white">{client.name}</div>
                        <div className="text-sm text-gray-400">{client.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-white">{client.caseRef}</td>
                  <td className="p-4 text-white">{client.openedAt}</td>
                  <td className="p-4 text-white">{client.doa}</td>
                  <td className="p-4 text-white">{client.source}</td>
                  <td className="p-4 text-white">{client.serviceProvider}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      {client.services.map((service) => (
                        <Badge
                          key={service}
                          variant="outline"
                          className={`
                            ${service === 'S&R' ? 'bg-purple-500/10 text-purple-500' : ''}
                            ${service === 'Hire' ? 'bg-green-500/10 text-green-500' : ''}
                            ${service === 'VD' ? 'bg-blue-500/10 text-blue-500' : ''}
                            ${service === 'Salvage' ? 'bg-gray-500/10 text-gray-400' : ''}
                          `}
                        >
                          {service}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 text-right text-white">${client.amount.toFixed(2)}</td>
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
      </div>
    </div>
  );
}
