
import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, Users, Check, BarChart2, Clock } from 'lucide-react';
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
    <div className="grid grid-cols-[220px_1fr_220px] h-screen max-h-screen bg-[#1A1F2C] overflow-hidden">
      {/* Left Sidebar - Team Members */}
      <div className="border-r border-white/10 p-3 overflow-hidden flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-5 w-5 text-white/80" />
          <h2 className="text-white/80 font-medium">Team Members</h2>
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-2 pr-2">
            {team.map((member) => (
              <button
                key={member.id}
                onClick={() => toggleTeamMember(member.id)}
                className={cn(
                  "w-full flex items-center gap-2 p-2 rounded-lg transition-colors",
                  member.selected ? "bg-[#9b87f5]/10 border border-[#9b87f5]/20" : "hover:bg-white/5"
                )}
              >
                <Avatar className="h-7 w-7">
                  <img src={member.avatar} alt={member.name} className="object-cover" />
                </Avatar>
                <span className="text-white/80 text-sm font-medium truncate">{member.name}</span>
                {member.selected && (
                  <Check className="h-4 w-4 text-[#9b87f5] ml-auto flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Calendar Area */}
      <div className="flex flex-col p-3 overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-white/80" />
            <h1 className="text-xl font-semibold text-white">Calendar</h1>
          </div>
          <div className="flex items-center gap-1.5">
            <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/5">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-white/80 font-medium px-2">April 2024</span>
            <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/5">
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button className="ml-3 bg-[#9b87f5] hover:bg-[#8b77e5]">
              <Plus className="h-4 w-4 mr-1.5" />
              New Event
            </Button>
          </div>
        </div>

        <div className="flex-1 min-h-0">
          <div className="h-full bg-[#242833] backdrop-blur-lg rounded-xl border border-white/10 overflow-hidden">
            {/* Calendar Header */}
            <div className="grid grid-cols-[50px_repeat(7,1fr)] border-b border-white/10">
              <div className="p-2 text-white/40 text-xs font-medium">GMT+09</div>
              {WEEK_DAYS.map((day, i) => (
                <div
                  key={day}
                  className={cn(
                    "p-2 text-center border-l border-white/10",
                    currentDate.getDay() === i ? "text-white" : "text-white/40"
                  )}
                >
                  <div className="text-xs font-medium">{day}</div>
                  <div className="text-base mt-0.5 font-medium">{i + 9}</div>
                </div>
              ))}
            </div>

            {/* Time Grid */}
            <ScrollArea className="h-[calc(100vh-14rem)]">
              <div className="relative grid grid-cols-[50px_repeat(7,1fr)]">
                {HOURS.map((hour) => (
                  <div key={hour} className="grid grid-cols-[50px_repeat(7,1fr)] col-span-8 border-b border-white/10">
                    <div className="text-xs text-white/40 py-5 px-2 font-medium">
                      {hour.toString().padStart(2, '0')}:00
                    </div>
                    {Array(7).fill(null).map((_, i) => (
                      <div key={i} className="border-l border-white/10 py-5" />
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
                      left: `calc(50px + ${event.start.getDay() * 100}% / 7)`,
                      top: `${(event.start.getHours() - 8) * 80 + (event.start.getMinutes() / 60) * 80}px`,
                      width: 'calc(100% / 7 - 4px)',
                      height: `${(event.end.getHours() - event.start.getHours() + (event.end.getMinutes() - event.start.getMinutes()) / 60) * 80}px`,
                    }}
                  >
                    <div className="text-white text-sm font-medium truncate">{event.title}</div>
                    <div className="flex items-center gap-1 mt-1">
                      <Users className="h-3 w-3 text-white/80" />
                      <div className="flex -space-x-2">
                        {event.attendees.map((attendee, i) => (
                          <Avatar key={i} className="h-5 w-5 border border-white/20">
                            <img src={attendee.avatar} alt={attendee.name} className="object-cover" />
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

      {/* Right Sidebar */}
      <div className="border-l border-white/10 p-3 overflow-hidden flex flex-col">
        <ScrollArea className="flex-1">
          <div className="space-y-5 pr-2">
            {/* Statistics Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <BarChart2 className="h-5 w-5 text-white/80" />
                <h2 className="text-white/80 font-medium">Statistics</h2>
              </div>
              <div className="space-y-2">
                <div className="bg-[#242833] rounded-lg p-2.5">
                  <div className="text-white/60 text-sm mb-1">Total Meetings</div>
                  <div className="text-white text-lg font-semibold">24</div>
                </div>
                <div className="bg-[#242833] rounded-lg p-2.5">
                  <div className="text-white/60 text-sm mb-1">Hours Scheduled</div>
                  <div className="text-white text-lg font-semibold">36.5h</div>
                </div>
              </div>
            </div>

            {/* Upcoming Events */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Clock className="h-5 w-5 text-white/80" />
                <h2 className="text-white/80 font-medium">Upcoming</h2>
              </div>
              <div className="space-y-2">
                {MOCK_EVENTS.map((event) => (
                  <div key={event.id} className="bg-[#242833] rounded-lg p-2.5">
                    <div className="text-white font-medium text-sm">{event.title}</div>
                    <div className="text-white/60 text-xs mt-1">
                      {event.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      <div className="flex -space-x-2">
                        {event.attendees.map((attendee, i) => (
                          <Avatar key={i} className="h-5 w-5 border border-white/20">
                            <img src={attendee.avatar} alt={attendee.name} className="object-cover" />
                          </Avatar>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
