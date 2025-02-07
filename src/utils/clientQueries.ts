
import { supabase } from "@/integrations/supabase/client";

export type Client = {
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
};

export const findClientByName = (name: string, clients: Client[]) => {
  const normalizedName = name.toLowerCase();
  return clients.find(client => 
    client.name.toLowerCase().includes(normalizedName)
  );
};

export const formatClientResponse = (client: Client | undefined) => {
  if (!client) {
    return "I couldn't find a client with that name. Could you please verify the name and try again?";
  }

  return `I found the case information for ${client.name}. Their case status is ${client.status}. 
They are assigned to attorney ${client.attorneyAssigned} and their case was opened on ${client.openedAt}. 
${client.nextHearingDate ? `Their next hearing is scheduled for ${client.nextHearingDate}.` : ''}
${client.docketNumber ? `The docket number is ${client.docketNumber}.` : ''}
Would you like to know more specific details about their case?`;
};

