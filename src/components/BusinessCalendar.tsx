
import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, Users } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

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
  
  return (
    <div className="flex-1 overflow-y-auto pb-32 md:pb-24 px-4 md:px-8 lg:px-12 space-y-4 w-full bg-gradient-to-b from-[#403E43] to-[#221F26]">
      <div className="flex items-center justify-between py-4">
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

      <div className="bg-white/5 backdrop-blur-lg rounded-lg border border-white/10 overflow-hidden">
        {/* Time column headers */}
        <div className="grid grid-cols-[100px_repeat(7,1fr)] border-b border-white/10">
          <div className="p-4 text-white/50 text-sm">GMT+09:00</div>
          {WEEK_DAYS.map((day, i) => (
            <div
              key={day}
              className={cn(
                "p-4 text-center border-l border-white/10",
                currentDate.getDay() === i ? "text-white font-semibold" : "text-white/50"
              )}
            >
              <div className="text-sm">{day}</div>
              <div className="text-lg mt-1">{i + 9}</div>
            </div>
          ))}
        </div>

        {/* Time grid */}
        <div className="relative grid grid-cols-[100px_repeat(7,1fr)]">
          {HOURS.map((hour) => (
            <div key={hour} className="grid grid-cols-[100px_repeat(7,1fr)] col-span-8 border-b border-white/10">
              <div className="text-xs text-white/50 py-6 px-4">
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
                left: `calc(100px + ${event.start.getDay() * 100}% / 7)`,
                top: `${event.start.getHours() * 96 + (event.start.getMinutes() / 60) * 96}px`,
                width: 'calc(100% / 7 - 4px)',
                height: `${(event.end.getHours() - event.start.getHours() + (event.end.getMinutes() - event.start.getMinutes()) / 60) * 96}px`,
              }}
            >
              <div className="text-white text-sm font-medium mb-1">{event.title}</div>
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
      </div>
    </div>
  );
}
