import React from 'react';
import { Proposal, ProposalStatus } from '../types';
import { ProcessedProposal } from './ProcessedProposal';
import { GlassCard } from './ui/GlassCard';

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
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-white flex items-center gap-2">
            <span className="w-2 h-8 bg-neon-cyan rounded-full shadow-[0_0_10px_#00f3ff]"></span>
            Processed Proposals
        </h2>
      </div>
      
      <div className="space-y-8">
        {proposals.length === 0 ? (
          <GlassCard className="text-center py-20">
            <p className="text-slate-500">No proposals generated yet. Initiate sequence in Dashboard.</p>
            <button 
              onClick={onGenerateAnother}
              className="mt-4 text-neon-cyan hover:underline"
            >
              Go to Dashboard
            </button>
          </GlassCard>
        ) : (
          proposals.map((proposal) => (
            <ProcessedProposal 
              key={proposal.id} 
              proposal={proposal} 
              onGenerateAnother={onGenerateAnother}
              onBack={onBack}
              onUpdateStatus={onUpdateStatus}
            />
          ))
        )}
      </div>
    </div>
  );
};