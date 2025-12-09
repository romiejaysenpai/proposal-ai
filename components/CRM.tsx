
import React, { useState } from 'react';
import { Lead } from '../types';
import { GlassCard } from './ui/GlassCard';
import { Users, Mail, Building, Calendar, ArrowUpRight, X, Phone, FileText, CheckCircle } from 'lucide-react';
import { NeonButton } from './ui/NeonButton';

interface CRMProps {
  leads: Lead[];
  onUpdateStatus?: (id: string, status: Lead['status']) => void;
}

export const CRM: React.FC<CRMProps> = ({ leads, onUpdateStatus }) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const handleStatusUpdate = (status: Lead['status']) => {
    if (selectedLead && onUpdateStatus) {
      onUpdateStatus(selectedLead.id, status);
      setSelectedLead({ ...selectedLead, status }); // Optimistic update
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative">
       <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl md:text-3xl font-display font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-neon-purple/10 flex items-center justify-center border border-neon-purple/30">
               <Users className="text-neon-purple" size={20} />
            </div>
            Contacts Database
            <span className="text-xs font-mono text-slate-500 font-normal px-2 py-1 bg-white/5 rounded ml-2">Total: {leads.length}</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {leads.length === 0 ? (
          <div className="col-span-full">
            <GlassCard className="text-center py-24 border-dashed border-white/10">
              <Users size={48} className="mx-auto text-slate-700 mb-4" />
              <p className="text-slate-500 font-display text-lg">No contacts captured yet.</p>
              <p className="text-slate-600 text-sm mt-2">System awaiting input from Proposal Generator.</p>
            </GlassCard>
          </div>
        ) : (
          leads.map((lead, index) => (
            <div 
              key={lead.id} 
              className="group relative animate-scale-in cursor-pointer"
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => setSelectedLead(lead)}
            >
              {/* Card Glow Background */}
              <div className="absolute inset-0 bg-neon-purple/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"></div>
              
              <GlassCard 
                className="relative h-full flex flex-col border-l-[3px] !border-l-neon-purple/70 hover:!border-neon-purple transition-all duration-300 group-hover:-translate-y-1"
                noPadding
              >
                <div className="p-4 md:p-6 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      {/* Avatar Placeholder */}
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shrink-0">
                        {lead.name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <h3 className="text-lg font-bold text-white leading-tight group-hover:text-neon-purple transition-colors truncate">{lead.name}</h3>
                        <div className="flex items-center gap-1 text-slate-400 text-xs mt-1 truncate">
                          <Building size={10} className="shrink-0" />
                          {lead.company}
                        </div>
                      </div>
                    </div>
                    <button className="text-slate-600 hover:text-white transition-colors">
                      <ArrowUpRight size={18} />
                    </button>
                  </div>
                  
                  <div className="space-y-3 mt-6">
                    <div className="flex items-center gap-3 bg-black/40 p-2.5 rounded-lg border border-white/5 group-hover:border-white/10 transition-colors">
                      <Mail size={14} className="text-neon-purple shrink-0" />
                      <span className="text-slate-300 text-sm truncate">{lead.email}</span>
                    </div>
                  </div>
                </div>

                <div className="px-4 md:px-6 py-3 bg-black/20 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-500 uppercase tracking-wider font-medium">
                  <div className="flex items-center gap-1">
                    <Calendar size={10} />
                    <span>Captured</span>
                  </div>
                  <span className="font-mono">{new Date(lead.addedAt).toLocaleDateString()}</span>
                </div>
              </GlassCard>
            </div>
          ))
        )}
      </div>

      {/* Expanded Lead Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           {/* Backdrop */}
           <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setSelectedLead(null)}></div>
           
           <div className="relative w-full max-w-2xl animate-scale-in max-h-[85vh] overflow-y-auto rounded-xl">
             <GlassCard className="border border-neon-purple/30 shadow-[0_0_50px_rgba(177,0,255,0.2)]">
                {/* Header */}
                <div className="flex justify-between items-start mb-6 md:mb-8 pb-4 md:pb-6 border-b border-white/10">
                   <div className="flex items-center gap-4 md:gap-6">
                      <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-700 flex items-center justify-center text-2xl md:text-3xl font-bold text-white shadow-xl ring-2 ring-white/10 shrink-0">
                        {selectedLead.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-2xl md:text-3xl font-display font-bold text-white mb-1">{selectedLead.name}</h3>
                        <p className="text-neon-purple flex items-center gap-2 text-sm md:text-base">
                          <Building size={14} />
                          {selectedLead.company}
                        </p>
                      </div>
                   </div>
                   <button 
                     onClick={() => setSelectedLead(null)}
                     className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                   >
                     <X size={24} />
                   </button>
                </div>

                {/* Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-6 md:mb-8">
                  <div className="space-y-6">
                    <div>
                      <label className="text-xs uppercase tracking-wider text-slate-500 font-bold block mb-2">Contact Information</label>
                      <div className="space-y-3">
                         <div className="flex items-center gap-3 p-3 rounded-lg bg-black/30 border border-white/5 overflow-hidden">
                            <Mail size={16} className="text-slate-400 shrink-0" />
                            <span className="text-slate-200 truncate text-sm md:text-base">{selectedLead.email}</span>
                         </div>
                         <div className="flex items-center gap-3 p-3 rounded-lg bg-black/30 border border-white/5">
                            <Phone size={16} className="text-slate-400 shrink-0" />
                            <span className="text-slate-200 text-sm md:text-base">{selectedLead.phone || 'No phone number'}</span>
                         </div>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-xs uppercase tracking-wider text-slate-500 font-bold block mb-2">Lead Status</label>
                      <div className="flex flex-wrap gap-2">
                         {['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Closed'].map((status) => (
                           <button
                             key={status}
                             onClick={() => handleStatusUpdate(status as Lead['status'])}
                             className={`
                               px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-300
                               ${selectedLead.status === status 
                                 ? 'bg-neon-purple text-white border-neon-purple shadow-[0_0_10px_rgba(177,0,255,0.4)]' 
                                 : 'bg-transparent text-slate-400 border-white/10 hover:border-white/30 hover:text-white'
                               }
                             `}
                           >
                             {status}
                           </button>
                         ))}
                      </div>
                    </div>
                  </div>

                  <div>
                     <label className="text-xs uppercase tracking-wider text-slate-500 font-bold block mb-2">Notes & Insights</label>
                     <div className="h-full min-h-[150px] p-4 rounded-lg bg-black/30 border border-white/5 text-slate-300 text-sm leading-relaxed">
                        {selectedLead.notes || "No additional notes captured for this lead."}
                     </div>
                  </div>
                </div>

                {/* Footer actions */}
                <div className="flex justify-end pt-4 border-t border-white/10 sticky bottom-0 bg-[#0E131A]/95 backdrop-blur">
                   <NeonButton variant="secondary" onClick={() => setSelectedLead(null)} className="w-full md:w-auto">
                     Close Details
                   </NeonButton>
                </div>

             </GlassCard>
           </div>
        </div>
      )}
    </div>
  );
};
