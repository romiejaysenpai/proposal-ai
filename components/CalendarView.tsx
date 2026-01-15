
import React, { useState } from 'react';
import { CalendarEvent, WorkspaceConnection } from '../types';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { Calendar as CalendarIcon, Clock, Users, Video, RefreshCw, ChevronLeft, ChevronRight, Check, Link } from 'lucide-react';

interface CalendarViewProps {
  events: CalendarEvent[];
  onSync: () => Promise<void>;
  workspaceConnection: WorkspaceConnection;
  onConnectWorkspace: () => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ events, onSync, workspaceConnection, onConnectWorkspace }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [synced, setSynced] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());

  const handleSync = async () => {
    setIsSyncing(true);
    await onSync();
    setIsSyncing(false);
    setSynced(true);
    setTimeout(() => setSynced(false), 3000);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  // Helper to format time
  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getTypeColor = (type: CalendarEvent['type']) => {
    switch(type) {
      case 'call': return 'bg-neon-purple text-white shadow-[0_0_10px_#B100FF]';
      case 'meeting': return 'bg-neon-cyan text-black shadow-[0_0_10px_#00E8FF]';
      case 'deadline': return 'bg-neon-danger text-white shadow-[0_0_10px_#FF3C6A]';
      default: return 'bg-slate-700 text-slate-300';
    }
  };

  // Grid Logic
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay(); // 0 = Sunday

  // Filter events for the current displayed month
  const currentMonthEvents = events.filter(e => {
    const d = new Date(e.start);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-neon-cyan/10 flex items-center justify-center border border-neon-cyan/30">
               <CalendarIcon className="text-neon-cyan" size={20} />
             </div>
             Mission Timeline
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Synchronized with Google Calendar • {year}</p>
        </div>
        
        <NeonButton 
          variant={synced ? 'success' : 'primary'} 
          onClick={workspaceConnection.isConnected ? handleSync : onConnectWorkspace} 
          isLoading={isSyncing}
          icon={synced ? <Check size={18} /> : workspaceConnection.isConnected ? <RefreshCw size={18} /> : <Link size={18} />}
        >
          {synced ? 'Synced Successfully' : workspaceConnection.isConnected ? 'Sync Google Calendar' : 'Connect Google Calendar'}
        </NeonButton>
      </div>

      {/* Calendar Grid Container */}
      <GlassCard className="overflow-hidden" noPadding>
         {/* Grid Header Controls */}
         <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5">
            <button 
              onClick={prevMonth}
              className="p-2 hover:bg-slate-200 dark:hover:bg-white/5 rounded-full text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="font-display font-bold text-lg tracking-widest uppercase text-gray-900 dark:text-white">
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </span>
            <button 
              onClick={nextMonth}
              className="p-2 hover:bg-slate-200 dark:hover:bg-white/5 rounded-full text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <ChevronRight size={20} />
            </button>
         </div>

         {/* Days Header */}
         <div className="grid grid-cols-7 border-b border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-black/20">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="py-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {day}
              </div>
            ))}
         </div>

         {/* Calendar Cells */}
         <div className="grid grid-cols-7 auto-rows-[120px] md:auto-rows-[150px]">
            {/* Empty cells for offset */}
            {[...Array(startDay)].map((_, i) => (
              <div key={`empty-${i}`} className="border-r border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-black/20"></div>
            ))}
            
            {/* Days */}
            {[...Array(daysInMonth)].map((_, i) => {
               const day = i + 1;
               const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;
               
               // Find events for this specific day
               const dayEvents = currentMonthEvents
                 .filter(e => new Date(e.start).getDate() === day)
                 .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
               
               return (
                 <div key={day} className={`relative border-r border-b border-slate-200 dark:border-white/5 p-2 group transition-colors hover:bg-slate-50 dark:hover:bg-white/5 ${isToday ? 'bg-neon-cyan/5' : 'bg-white dark:bg-transparent'}`}>
                    <span className={`text-xs font-mono block mb-1 ${isToday ? 'text-neon-cyan font-bold bg-neon-cyan/10 px-1.5 py-0.5 rounded w-fit' : 'text-slate-500'}`}>
                      {day}
                    </span>
                    
                    {dayEvents.length > 0 && (
                      <div className="flex flex-col gap-1 overflow-y-auto max-h-[90px] pr-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-white/10 scrollbar-track-transparent">
                        {dayEvents.map(evt => (
                           <div 
                             key={evt.id} 
                             className={`
                               text-[9px] px-1.5 py-1 rounded border truncate cursor-pointer transition-all hover:scale-[1.02]
                               ${evt.type === 'call' ? 'bg-neon-purple/10 border-neon-purple/30 text-neon-purple dark:text-white hover:bg-neon-purple/20' : 
                                 evt.type === 'meeting' ? 'bg-neon-cyan/10 border-neon-cyan/30 text-gray-900 dark:text-white hover:bg-neon-cyan/20' : 
                                 'bg-neon-danger/10 border-neon-danger/30 text-neon-danger dark:text-white hover:bg-neon-danger/20'}
                             `}
                             title={`${evt.title} (${formatTime(evt.start)})`}
                             onClick={(e) => {
                               e.stopPropagation();
                               if(evt.link) window.open(evt.link, '_blank');
                             }}
                           >
                             <div className="flex items-center gap-1 opacity-80 mb-0.5 font-mono text-[8px]">
                               <Clock size={8} />
                               {formatTime(evt.start)}
                             </div>
                             <div className="font-medium truncate">{evt.title}</div>
                           </div>
                        ))}
                      </div>
                    )}

                    {/* Hover Glow */}
                    {isToday && <div className="absolute inset-0 border border-neon-cyan/30 pointer-events-none"></div>}
                 </div>
               );
            })}
            
            {/* Fillers for end of grid */}
            {[...Array(Math.max(0, 42 - (startDay + daysInMonth)))].map((_, i) => (
               <div key={`filler-${i}`} className="border-r border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-black/30"></div>
            ))}
         </div>
      </GlassCard>

      {/* Events List */}
      <div>
         <h3 className="text-xl font-display font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
           <Clock className="text-neon-cyan" size={20} />
           Upcoming Engagements ({currentMonthEvents.length})
         </h3>
         
         <div className="space-y-4">
            {currentMonthEvents.length === 0 ? (
               <GlassCard className="text-center py-12">
                 <p className="text-slate-500">No events scheduled for {currentDate.toLocaleString('default', { month: 'long' })}.</p>
               </GlassCard>
            ) : (
               currentMonthEvents.sort((a,b) => new Date(a.start).getTime() - new Date(b.start).getTime()).map((event, index) => (
                 <div key={event.id} className="group animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                    <GlassCard className="flex flex-col md:flex-row gap-4 md:items-center justify-between group-hover:border-neon-cyan/30 transition-all duration-300">
                       <div className="flex items-start gap-4">
                          {/* Date Box */}
                          <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg p-3 text-center min-w-[70px]">
                             <span className="block text-xs text-slate-500 uppercase font-bold">{new Date(event.start).toLocaleString('default', { month: 'short' })}</span>
                             <span className="block text-2xl font-display font-bold text-gray-900 dark:text-white">{new Date(event.start).getDate()}</span>
                          </div>
                          
                          <div>
                             <div className="flex items-center gap-2 mb-1">
                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${getTypeColor(event.type)}`}>
                                  {event.type}
                                </span>
                                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1">
                                   <Clock size={12} />
                                   {formatTime(event.start)} - {formatTime(event.end)}
                                </span>
                             </div>
                             <h4 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-neon-cyan transition-colors">{event.title}</h4>
                             <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 dark:text-slate-400">
                                <div className="flex items-center gap-1">
                                   <Users size={14} />
                                   <span>{event.attendees.length} Attendees</span>
                                </div>
                                {event.link && (
                                   <div className="flex items-center gap-1 text-neon-cyan">
                                      <Video size={14} />
                                      <span>Google Meet</span>
                                   </div>
                                )}
                             </div>
                          </div>
                       </div>

                       <div className="flex items-center gap-3 md:border-l border-slate-200 dark:border-white/10 md:pl-6 pt-4 md:pt-0 border-t md:border-t-0 mt-2 md:mt-0">
                          {event.attendees.slice(0, 3).map((attendee, i) => (
                             <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-900 border border-white/20 flex items-center justify-center text-[10px] text-gray-700 dark:text-white font-bold ring-2 ring-white dark:ring-[#0E131A] -ml-2 first:ml-0" title={attendee}>
                               {attendee.charAt(0)}
                             </div>
                          ))}
                          {event.attendees.length > 3 && (
                             <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-[10px] text-slate-500 dark:text-slate-300 -ml-2 border border-slate-200 dark:border-white/10">
                               +{event.attendees.length - 3}
                             </div>
                          )}
                          <NeonButton 
                            variant="secondary" 
                            className="px-4 py-2 text-xs ml-2"
                            onClick={() => event.link && window.open(event.link, '_blank')}
                            disabled={!event.link}
                          >
                             Join
                          </NeonButton>
                       </div>
                    </GlassCard>
                 </div>
               ))
            )}
         </div>
      </div>
    </div>
  );
};
