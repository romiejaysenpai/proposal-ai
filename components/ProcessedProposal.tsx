import React, { useState } from 'react';
import { Proposal, ProposalStatus } from '../types';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { CheckCircle, Mail, Copy, Presentation, RefreshCw, ArrowLeft, ExternalLink, Check, Sparkles, Inbox } from 'lucide-react';

interface ProcessedProposalProps {
  proposal: Proposal;
  onGenerateAnother: () => void;
  onBack: () => void;
  onUpdateStatus: (id: string, status: ProposalStatus) => void;
}

export const ProcessedProposal: React.FC<ProcessedProposalProps> = ({ 
  proposal, 
  onGenerateAnother, 
  onBack,
  onUpdateStatus
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(proposal.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenLink = () => {
    window.open(proposal.url, '_blank');
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdateStatus(proposal.id, e.target.value as ProposalStatus);
  };

  const getStatusColor = (status: ProposalStatus) => {
    switch (status) {
      case ProposalStatus.ACCEPTED: return 'text-neon-green shadow-[0_0_10px_#00FF85]';
      case ProposalStatus.REJECTED: return 'text-neon-danger shadow-[0_0_10px_#FF3C6A]';
      case ProposalStatus.SENT: return 'text-neon-cyan shadow-[0_0_10px_#00E8FF]';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-slide-up">
      <GlassCard className="border-t-4 border-t-neon-green relative overflow-hidden bg-white/80 dark:bg-dark-bg/80">
        {/* Success burst background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-neon-green/10 blur-[60px] rounded-full pointer-events-none"></div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-6 mb-8 relative z-10">
          <div className="flex items-center gap-5">
            <div className="relative">
               <div className="absolute inset-0 bg-neon-green rounded-full blur animate-pulse"></div>
               <div className="relative w-12 h-12 bg-black rounded-full flex items-center justify-center border border-neon-green">
                 <CheckCircle size={24} className="text-neon-green" />
               </div>
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-display font-bold text-gray-900 dark:text-white">Proposal Ready</h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm">Your proposal has been successfully generated.</p>
            </div>
          </div>

          <div className="relative group w-full md:w-auto mt-4 md:mt-0">
            <div className={`absolute inset-0 opacity-20 blur-md rounded-lg ${getStatusColor(proposal.status).split(' ')[0].replace('text-', 'bg-')}`}></div>
            <div className="relative flex items-center gap-2 bg-slate-100 dark:bg-dark-bg/80 px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 w-full md:w-auto justify-between md:justify-start">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">STATUS</span>
              <select
                value={proposal.status}
                onChange={handleStatusChange}
                className={`bg-transparent border-none focus:ring-0 text-sm font-bold cursor-pointer outline-none uppercase ${getStatusColor(proposal.status)} text-right md:text-left`}
              >
                {Object.values(ProposalStatus).map((status) => (
                  <option key={status} value={status} className="bg-white dark:bg-dark-card text-gray-900 dark:text-slate-300">
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* --- Inbox Notification Callout --- */}
        <div className="mb-8 p-4 rounded-xl bg-neon-purple/5 border border-neon-purple/20 flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-5 group-hover:opacity-10 transition-opacity">
            <Inbox size={80} className="text-neon-purple" />
          </div>
          <div className="w-10 h-10 rounded-full bg-neon-purple/20 flex items-center justify-center text-neon-purple shrink-0">
            <Mail size={20} className="animate-bounce" />
          </div>
          <div className="relative z-10">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white">Email Sent</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">A copy of this proposal has been sent to your inbox.</p>
          </div>
        </div>

        <div className="space-y-6 relative z-10">
          {/* 1. Proposal URL Panel */}
          <div className="bg-slate-50 dark:bg-dark-bg/50 rounded-xl p-4 md:p-6 border border-slate-200 dark:border-white/5 shadow-inner group transition-all duration-300 hover:border-neon-cyan/30">
            <div className="flex items-center gap-2 mb-3">
              <Presentation size={18} className="text-neon-cyan" />
              <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Proposal Link</span>
            </div>
            <a 
              href={proposal.url} 
              target="_blank" 
              rel="noopener noreferrer"
              title={proposal.url}
              className="block text-neon-cyan hover:text-gray-900 dark:hover:text-white transition-colors hover:underline break-all mb-6 font-mono text-sm leading-relaxed"
            >
              {proposal.url}
            </a>
            <div className="flex flex-col md:flex-row gap-4">
              <NeonButton variant="primary" onClick={handleOpenLink} className="py-2 text-sm flex-1" icon={<ExternalLink size={16} />}>
                Open Proposal
              </NeonButton>
              
              <div className="relative flex-1">
                <NeonButton 
                  variant="secondary" 
                  onClick={handleCopyLink} 
                  className="w-full py-2 text-sm" 
                  icon={copied ? <Check size={16} /> : <Copy size={16} />}
                >
                  {copied ? 'Copied' : 'Copy Link'}
                </NeonButton>
                {copied && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 px-3 py-1.5 bg-neon-cyan text-dark-bg text-xs font-bold rounded shadow-[0_0_15px_rgba(0,232,255,0.6)] whitespace-nowrap animate-scale-in z-20">
                    Copied!
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-neon-cyan"></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-100 dark:bg-white/5 rounded-xl p-4 md:p-5 border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-colors">
              <span className="block text-slate-500 text-[10px] uppercase tracking-wider mb-2">Client Name</span>
              <div className="flex items-center justify-between">
                <span className="block text-gray-900 dark:text-white font-display font-bold text-lg md:text-xl truncate">{proposal.leadName}</span>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-neon-purple/50 to-transparent ml-4"></div>
              </div>
            </div>
            <div className="bg-slate-100 dark:bg-white/5 rounded-xl p-4 md:p-5 border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-colors">
              <span className="block text-slate-500 text-[10px] uppercase tracking-wider mb-2">Client Email</span>
              <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200 group cursor-pointer" title="Copy Email">
                <Mail size={18} className="text-slate-400 dark:text-slate-500 group-hover:text-neon-purple transition-colors shrink-0" />
                <span className="block font-medium truncate">{proposal.email}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between gap-4 text-xs font-mono border-t border-slate-200 dark:border-white/10 pt-6 mt-2 opacity-70">
            <div className="flex items-center gap-2">
              <span className="text-slate-600">ID:</span>
              <span className="text-neon-cyan">{proposal.presentationId}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-600">DATE:</span>
              <span className="text-slate-500 dark:text-slate-400">{new Date(proposal.createdAt).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="mt-8 flex flex-col-reverse md:flex-row justify-between items-center gap-4">
        <button 
          onClick={onBack}
          className="px-6 py-3 text-slate-500 hover:text-gray-900 dark:hover:text-white transition-colors flex items-center gap-2 text-sm font-medium group w-full md:w-auto justify-center md:justify-start"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back
        </button>
        <div className="w-full md:w-auto">
          <NeonButton 
            variant="secondary" 
            onClick={onGenerateAnother} 
            icon={<RefreshCw size={16} />}
            className="w-full md:w-auto"
          >
            Generate Another
          </NeonButton>
        </div>
      </div>
    </div>
  );
};