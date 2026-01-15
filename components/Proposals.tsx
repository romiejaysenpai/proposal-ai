import React, { useState } from 'react';
import { Proposal, ProposalStatus } from '../types';
import { ProcessedProposal } from './ProcessedProposal';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { FileText, ArrowLeft, Plus, Calendar, Building, ExternalLink, ChevronRight, Search, Clock, Mail, Hash } from 'lucide-react';
import { CyberInput } from './ui/CyberInput';

interface ProposalsProps {
  proposals: Proposal[];
  onGenerateAnother: () => void;
  onBack: () => void;
  onUpdateStatus: (id: string, status: ProposalStatus) => void;
}

export const Proposals: React.FC<ProposalsProps> = ({ 
  proposals, 
  onGenerateAnother, 
  onBack,
  onUpdateStatus 
}) => {
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const selectedProposal = proposals.find(p => p.id === selectedProposalId);

  const filteredProposals = proposals.filter(p => 
    p.leadName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.presentationId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusStyles = (status: ProposalStatus) => {
    switch (status) {
      case ProposalStatus.ACCEPTED: return 'border-neon-green text-neon-green bg-neon-green/10';
      case ProposalStatus.REJECTED: return 'border-neon-danger text-neon-danger bg-neon-danger/10';
      case ProposalStatus.SENT: return 'border-cyan-600 dark:text-neon-cyan bg-neon-cyan/10';
      default: return 'border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-500';
    }
  };

  if (selectedProposal) {
    return (
      <ProcessedProposal 
        proposal={selectedProposal} 
        onGenerateAnother={onGenerateAnother}
        onBack={() => setSelectedProposalId(null)}
        onUpdateStatus={onUpdateStatus}
      />
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-neon-cyan/10 flex items-center justify-center border border-neon-cyan/30">
                 <FileText className="text-cyan-600 dark:text-neon-cyan" size={20} />
              </div>
              My Proposals
              <span className="text-xs font-mono text-slate-600 dark:text-slate-500 font-normal px-2 py-1 bg-white dark:bg-white/5 rounded ml-2 border border-slate-200 dark:border-white/5">
                {proposals.length} Records
              </span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Registry of all generated proposals</p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <NeonButton variant="ghost" onClick={onBack} icon={<ArrowLeft size={18} />}>
            Back
          </NeonButton>
          <NeonButton variant="primary" onClick={onGenerateAnother} icon={<Plus size={18} />}>
            New Proposal
          </NeonButton>
        </div>
      </div>

      <div className="relative max-w-md">
        <CyberInput 
          label="Search by name, email or ID..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
        <Search size={18} className="absolute left-3 top-3.5 text-slate-400" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {proposals.length === 0 ? (
          <div className="col-span-full">
            <GlassCard className="text-center py-20 border-dashed border-slate-300 dark:border-white/10">
              <FileText size={48} className="mx-auto text-slate-300 mb-4 opacity-50" />
              <p className="text-slate-600 dark:text-slate-500">No proposals found. Start by generating one from the dashboard.</p>
              <NeonButton onClick={onGenerateAnother} variant="primary" className="mt-6" icon={<Plus size={18} />}>
                Create Proposal
              </NeonButton>
            </GlassCard>
          </div>
        ) : filteredProposals.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-600 dark:text-slate-500">
            No results found for "{searchTerm}"
          </div>
        ) : (
          filteredProposals.map((proposal, index) => (
            <div 
              key={proposal.id} 
              className="group cursor-pointer animate-scale-in"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => setSelectedProposalId(proposal.id)}
            >
              <GlassCard 
                className="h-full border-l-4 border-l-transparent group-hover:border-l-neon-cyan transition-all duration-500" 
                hoverEffect
                noPadding
              >
                <div className="p-5 flex flex-col h-full relative overflow-hidden">
                  {/* Decorative Background ID */}
                  <div className="absolute -right-4 -top-2 text-[60px] font-black text-slate-200 dark:text-white/[0.02] pointer-events-none select-none">
                    #{index + 1}
                  </div>

                  <div className="flex justify-between items-start mb-5 relative z-10">
                     <div className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-widest ${getStatusStyles(proposal.status)}`}>
                        {proposal.status}
                     </div>
                     <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-600 dark:text-neon-cyan bg-neon-cyan/5 border border-neon-cyan/20 px-2 py-0.5 rounded">
                        <Hash size={10} />
                        {proposal.presentationId}
                     </div>
                  </div>

                  <div className="relative z-10">
                    <h3 className="text-xl font-display font-bold text-gray-900 dark:text-white mb-1 group-hover:text-cyan-600 dark:group-hover:text-neon-cyan transition-colors truncate">
                      {proposal.leadName}
                    </h3>
                    
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-xs mb-1 truncate">
                      <Mail size={12} className="shrink-0 text-neon-purple/50" />
                      {proposal.email}
                    </div>
                    
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-500 text-[10px] uppercase font-bold tracking-wider truncate mb-6">
                      <Building size={12} className="shrink-0" />
                      {proposal.company}
                    </div>
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-200 dark:border-white/5 flex flex-col gap-3 relative z-10">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-600 dark:text-slate-500">
                       <div className="flex items-center gap-1.5">
                          <Calendar size={12} className="text-neon-purple/70" />
                          {new Date(proposal.createdAt).toLocaleDateString()}
                       </div>
                       <div className="flex items-center gap-1.5">
                          <Clock size={12} className="text-neon-purple/70" />
                          {new Date(proposal.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </div>
                    </div>
                    
                    <div className="flex items-center justify-between group/link">
                       <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-600 dark:text-neon-cyan/70 overflow-hidden">
                          <ExternalLink size={12} className="shrink-0" />
                          <span className="truncate max-w-[150px]">{proposal.url}</span>
                       </div>
                       <ChevronRight size={16} className="text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-neon-cyan group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          ))
        )}
      </div>
    </div>
  );
};