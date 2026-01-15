import React, { useState, useEffect } from 'react';
import { Lead } from '../types';
import { GlassCard } from './ui/GlassCard';
import { Users, Mail, Building, Calendar, ArrowUpRight, X, Phone, FileText, CheckCircle, Plus, Save } from 'lucide-react';
import { NeonButton } from './ui/NeonButton';
import { CyberInput } from './ui/CyberInput';

interface CRMProps {
  leads: Lead[];
  onUpdateLead?: (id: string, updates: Partial<Lead>) => Promise<void>;
  onAddContact?: (leadData: Omit<Lead, 'id' | 'addedAt' | 'status'>) => Promise<void>;
}

export const CRM: React.FC<CRMProps> = ({ leads, onUpdateLead, onAddContact }) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Edit State for Modal
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState<Lead['status']>('New');

  // New Contact Form State
  const [newContactName, setNewContactName] = useState('');
  const [newContactCompany, setNewContactCompany] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactNotes, setNewContactNotes] = useState('');

  useEffect(() => {
    if (selectedLead) {
      setEditEmail(selectedLead.email);
      setEditPhone(selectedLead.phone || '');
      setEditNotes(selectedLead.notes || '');
      setEditStatus(selectedLead.status);
    }
  }, [selectedLead]);

  const handleStatusUpdate = (status: Lead['status']) => {
    setEditStatus(status);
  };

  const handleSaveLead = async () => {
    if (selectedLead && onUpdateLead) {
      setIsSaving(true);
      try {
        await onUpdateLead(selectedLead.id, {
          email: editEmail,
          phone: editPhone,
          notes: editNotes,
          status: editStatus
        });
        setSelectedLead(null);
      } catch (error) {
        console.error("Save Error:", error);
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleSubmitNewContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddContact) {
      setIsSubmitting(true);
      try {
        await onAddContact({
          name: newContactName,
          company: newContactCompany,
          email: newContactEmail,
          phone: newContactPhone,
          notes: newContactNotes
        });
        setNewContactName('');
        setNewContactCompany('');
        setNewContactEmail('');
        setNewContactPhone('');
        setNewContactNotes('');
        setIsAddModalOpen(false);
      } catch (error) {
        console.error("Error in CRM submit:", error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-neon-purple/10 flex items-center justify-center border border-neon-purple/30">
                 <Users className="text-neon-purple" size={20} />
              </div>
              My Contacts
              <span className="text-xs font-mono text-slate-500 font-normal px-2 py-1 bg-white dark:bg-white/5 rounded ml-2 border border-slate-200 dark:border-white/5">Total: {leads.length}</span>
          </h2>
        </div>
        <NeonButton 
          variant="primary" 
          icon={<Plus size={18} />} 
          onClick={() => setIsAddModalOpen(true)}
          className="w-full md:w-auto"
        >
          New Contact
        </NeonButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {leads.length === 0 ? (
          <div className="col-span-full">
            <GlassCard className="text-center py-24 border-dashed border-slate-300 dark:border-white/10">
              <Users size={48} className="mx-auto text-slate-400 dark:text-slate-700 mb-4" />
              <p className="text-slate-500 font-display text-lg">No contacts yet.</p>
              <p className="text-slate-500 text-sm mt-2">Generate proposals or manually add contacts to build your network.</p>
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
              <div className="absolute inset-0 bg-neon-purple/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"></div>
              
              <GlassCard 
                className="relative h-full flex flex-col border-l-[3px] !border-l-neon-purple/70 hover:!border-neon-purple transition-all duration-300 group-hover:-translate-y-1"
                noPadding
              >
                <div className="p-4 md:p-6 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shrink-0">
                        {lead.name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight group-hover:text-neon-purple transition-colors truncate">{lead.name}</h3>
                        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs mt-1 truncate">
                          <Building size={10} className="shrink-0" />
                          {lead.company}
                        </div>
                      </div>
                    </div>
                    <button className="text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                      <ArrowUpRight size={18} />
                    </button>
                  </div>
                  
                  <div className="space-y-3 mt-6">
                    <div className="flex items-center gap-3 bg-slate-100 dark:bg-black/40 p-2.5 rounded-lg border border-slate-200 dark:border-white/5 group-hover:border-neon-purple/20 dark:group-hover:border-white/10 transition-colors">
                      <Mail size={14} className="text-neon-purple shrink-0" />
                      <span className="text-slate-600 dark:text-slate-300 text-sm truncate">{lead.email}</span>
                    </div>
                  </div>
                </div>

                <div className="px-4 md:px-6 py-3 bg-slate-50 dark:bg-black/20 border-t border-slate-200 dark:border-white/5 flex justify-between items-center text-[10px] uppercase tracking-wider font-medium">
                  <div className="flex items-center gap-1 text-slate-500">
                    <Calendar size={10} />
                    <span>Added: {new Date(lead.addedAt).toLocaleDateString()}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded border ${lead.status === 'Proposal Sent' ? 'border-neon-cyan/50 text-neon-cyan bg-neon-cyan/10' : lead.status === 'Closed' ? 'border-neon-green/50 text-neon-green bg-neon-green/10' : 'border-slate-300 dark:border-white/10 text-slate-400'}`}>
                    {lead.status}
                  </span>
                </div>
              </GlassCard>
            </div>
          ))
        )}
      </div>

      {/* Add Contact Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => !isSubmitting && setIsAddModalOpen(false)}></div>
          <div className="relative w-full max-w-md animate-scale-in">
             <GlassCard className="border border-neon-purple/30 shadow-[0_0_30px_rgba(177,0,255,0.15)] bg-white dark:bg-[#0E131A]">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-xl font-bold text-gray-900 dark:text-white">New Contact</h3>
                   <button 
                     onClick={() => !isSubmitting && setIsAddModalOpen(false)} 
                     className="text-slate-400 hover:text-gray-900 dark:hover:text-white disabled:opacity-50"
                     disabled={isSubmitting}
                   >
                     <X size={20}/>
                   </button>
                </div>
                
                <form onSubmit={handleSubmitNewContact} className="space-y-4">
                   <CyberInput 
                     label="Full Name" 
                     value={newContactName} 
                     onChange={e => setNewContactName(e.target.value)} 
                     required
                     disabled={isSubmitting}
                   />
                   <CyberInput 
                     label="Company" 
                     value={newContactCompany} 
                     onChange={e => setNewContactCompany(e.target.value)} 
                     required
                     disabled={isSubmitting}
                   />
                   <CyberInput 
                     label="Email" 
                     type="email"
                     value={newContactEmail} 
                     onChange={e => setNewContactEmail(e.target.value)} 
                     required
                     disabled={isSubmitting}
                   />
                   <CyberInput 
                     label="Phone (Optional)" 
                     value={newContactPhone} 
                     onChange={e => setNewContactPhone(e.target.value)} 
                     disabled={isSubmitting}
                   />
                   <div>
                     <label className="text-[10px] uppercase font-bold text-slate-500 mb-2 block">Notes</label>
                     <textarea 
                       className="w-full bg-slate-50 dark:bg-dark-bg/50 border border-slate-200 dark:border-white/10 rounded-lg px-4 py-3 text-gray-900 dark:text-white outline-none focus:border-neon-purple transition-all resize-none h-24 text-sm disabled:opacity-50"
                       value={newContactNotes}
                       onChange={e => setNewContactNotes(e.target.value)}
                       placeholder="Enter details..."
                       disabled={isSubmitting}
                     />
                   </div>
                   
                   <div className="pt-4">
                     <NeonButton type="submit" className="w-full" isLoading={isSubmitting}>
                       {isSubmitting ? 'Saving...' : 'Add Contact'}
                     </NeonButton>
                   </div>
                </form>
             </GlassCard>
          </div>
        </div>
      )}

      {/* Expanded Lead Detail Modal (EDITABLE) */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => !isSaving && setSelectedLead(null)}></div>
           
           <div className="relative w-full max-w-2xl animate-scale-in max-h-[85vh] overflow-y-auto rounded-xl no-scrollbar">
             <GlassCard className="border border-neon-purple/30 shadow-[0_0_50px_rgba(177,0,255,0.2)] bg-white dark:bg-[#0E131A]">
                <div className="flex justify-between items-start mb-6 md:mb-8 pb-4 md:pb-6 border-b border-slate-200 dark:border-white/10">
                   <div className="flex items-center gap-4 md:gap-6">
                      <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-700 flex items-center justify-center text-2xl md:text-3xl font-bold text-white shadow-xl ring-2 ring-white/10 shrink-0">
                        {selectedLead.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-2xl md:text-3xl font-display font-bold text-gray-900 dark:text-white mb-1">{selectedLead.name}</h3>
                        <p className="text-neon-purple flex items-center gap-2 text-sm md:text-base">
                          <Building size={14} />
                          {selectedLead.company}
                        </p>
                      </div>
                   </div>
                   <button 
                     onClick={() => !isSaving && setSelectedLead(null)}
                     className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                     disabled={isSaving}
                   >
                     <X size={24} />
                   </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-6 md:mb-8">
                  <div className="space-y-6">
                    <div>
                      <label className="text-xs uppercase tracking-wider text-slate-500 font-bold block mb-2">Edit Contact Info</label>
                      <div className="space-y-4">
                         <div className="relative group">
                            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                            <input 
                              type="email"
                              value={editEmail}
                              onChange={e => setEditEmail(e.target.value)}
                              placeholder="Email Address"
                              className="w-full bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-lg pl-10 pr-4 py-3 text-slate-700 dark:text-slate-200 text-sm focus:border-neon-purple outline-none transition-all"
                              disabled={isSaving}
                            />
                         </div>
                         <div className="relative group">
                            <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                            <input 
                              type="text"
                              value={editPhone}
                              onChange={e => setEditPhone(e.target.value)}
                              placeholder="Phone Number"
                              className="w-full bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-lg pl-10 pr-4 py-3 text-slate-700 dark:text-slate-200 text-sm focus:border-neon-purple outline-none transition-all"
                              disabled={isSaving}
                            />
                         </div>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-xs uppercase tracking-wider text-slate-500 font-bold block mb-2">Lead Status</label>
                      <div className="flex flex-wrap gap-2">
                         {['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Closed'].map((status) => (
                           <button
                             key={status}
                             type="button"
                             onClick={() => handleStatusUpdate(status as Lead['status'])}
                             disabled={isSaving}
                             className={`
                               px-3 py-1.5 rounded-full text-[10px] uppercase font-bold border transition-all duration-300
                               ${editStatus === status 
                                 ? 'bg-neon-purple text-white border-neon-purple shadow-[0_0_10px_rgba(177,0,255,0.4)]' 
                                 : 'bg-transparent text-slate-400 border-slate-300 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/30 hover:text-gray-900 dark:hover:text-white'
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
                     <label className="text-xs uppercase tracking-wider text-slate-500 font-bold block mb-2">Internal Notes</label>
                     <textarea 
                       value={editNotes}
                       onChange={e => setEditNotes(e.target.value)}
                       disabled={isSaving}
                       placeholder="Enter interaction notes..."
                       className="w-full h-full min-h-[180px] p-4 rounded-lg bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 text-sm leading-relaxed outline-none focus:border-neon-purple transition-all resize-none"
                     />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-slate-200 dark:border-white/10">
                   <NeonButton variant="ghost" onClick={() => setSelectedLead(null)} disabled={isSaving} className="w-full sm:w-auto">
                     Discard
                   </NeonButton>
                   <NeonButton onClick={handleSaveLead} isLoading={isSaving} icon={<Save size={16} />} className="w-full sm:w-auto">
                     Save Updates
                   </NeonButton>
                </div>

             </GlassCard>
           </div>
        </div>
      )}
    </div>
  );
};