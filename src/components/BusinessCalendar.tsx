
import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, Users, Check } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 8); // 8 AM to 7 PM

const MOCK_TEAM = [
  { id: 1, name: 'Sarah Wilson', avatar: '/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png', selected: true },
  { id: 2, name: 'Alex Chen', avatar: '/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png', selected: true },
  { id: 3, name: 'James Thompson', avatar: '/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png', selected: false },
];

const MOCK_EVENTS = [
  {
    id: 1,
    title: 'Team Meeting',
    start: new Date(2024, 3, 15, 10, 0),
    end: new Date(2024, 3, 15, 11, 30),
    attendees: [
      { name: 'Sarah Wilson', avatar: '/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png' },
      { name: 'Alex Chen', avatar: '/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png' },
    ],
    color: 'bg-[#9b87f5]'
  },
  {
    id: 2,
    title: 'Product Review',
    start: new Date(2024, 3, 15, 14, 0),
    end: new Date(2024, 3, 15, 15, 0),
    attendees: [
      { name: 'James Thompson', avatar: '/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png' },
    ],
    color: 'bg-[#7E69AB]'
  }
];

export function BusinessCalendar() {
  const [currentDate] = useState(new Date());
  const [team, setTeam] = useState(MOCK_TEAM);
  
  const toggleTeamMember = (id: number) => {
    setTeam(team.map(member => 
      member.id === id ? { ...member, selected: !member.selected } : member
    ));
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gradient-to-b from-[#403E43] to-[#221F26]">
      {/* Team Members Sidebar */}
      <div className="w-64 border-r border-white/10 p-4 flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-5 w-5 text-white" />
          <h2 className="text-white font-medium">Team Members</h2>
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-2">
            {team.map((member) => (
              <button
                key={member.id}
                onClick={() => toggleTeamMember(member.id)}
                className={cn(
                  "w-full flex items-center gap-3 p-2 rounded-lg transition-colors",
                  member.selected ? "bg-white/10" : "hover:bg-white/5"
                )}
              >
                <Avatar className="h-8 w-8">
                  <img src={member.avatar} alt={member.name} />
                </Avatar>
                <span className="text-white text-sm">{member.name}</span>
                {member.selected && (
                  <Check className="h-4 w-4 text-[#9b87f5] ml-auto" />
                )}
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Calendar Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Calendar className="h-6 w-6 text-white" />
            <h1 className="text-2xl font-semibold text-white">Calendar</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="text-white hover:bg-white/10">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-white font-medium">April 2024</span>
            <Button variant="ghost" className="text-white hover:bg-white/10">
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button className="ml-4 bg-[#9b87f5] hover:bg-[#8B5CF6] text-white">
              <Plus className="h-4 w-4 mr-2" />
              New Event
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <div className="h-full bg-white/5 backdrop-blur-lg rounded-lg border border-white/10 mx-4 mb-4">
            {/* Calendar Header */}
            <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-white/10">
              <div className="p-3 text-white/50 text-xs">GMT+09</div>
              {WEEK_DAYS.map((day, i) => (
                <div
                  key={day}
                  className={cn(
                    "p-3 text-center border-l border-white/10",
                    currentDate.getDay() === i ? "text-white" : "text-white/50"
                  )}
                >
                  <div className="text-sm">{day}</div>
                  <div className="text-lg mt-1">{i + 9}</div>
                </div>
              ))}
            </div>

            {/* Time Grid */}
            <ScrollArea className="h-[calc(100%-3rem)]">
              <div className="relative grid grid-cols-[60px_repeat(7,1fr)]">
                {HOURS.map((hour) => (
                  <div key={hour} className="grid grid-cols-[60px_repeat(7,1fr)] col-span-8 border-b border-white/10">
                    <div className="text-xs text-white/50 py-4 px-2">
                      {hour.toString().padStart(2, '0')}:00
                    </div>
                    {Array(7).fill(null).map((_, i) => (
                      <div key={i} className="border-l border-white/10" />
                    ))}
                  </div>
                ))}

                {/* Events */}
                {MOCK_EVENTS.map((event) => (
                  <div
                    key={event.id}
                    className={cn(
                      "absolute rounded-lg p-2",
                      event.color,
                      "opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
                    )}
                    style={{
                      left: `calc(60px + ${event.start.getDay() * 100}% / 7)`,
                      top: `${(event.start.getHours() - 8) * 64 + (event.start.getMinutes() / 60) * 64}px`,
                      width: 'calc(100% / 7 - 4px)',
                      height: `${(event.end.getHours() - event.start.getHours() + (event.end.getMinutes() - event.start.getMinutes()) / 60) * 64}px`,
                    }}
                  >
                    <div className="text-white text-sm font-medium truncate">{event.title}</div>
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3 text-white/80" />
                      <div className="flex -space-x-2">
                        {event.attendees.map((attendee, i) => (
                          <Avatar key={i} className="h-5 w-5 border border-white/20">
                            <img src={attendee.avatar} alt={attendee.name} />
                          </Avatar>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  );
}
