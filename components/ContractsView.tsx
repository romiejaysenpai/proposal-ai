import React from 'react';
import { GlassCard } from './ui/GlassCard';
import { OrbLoader } from './ui/OrbLoader';
import { FileSignature, Sparkles, ShieldCheck, Clock, Construction } from 'lucide-react';

export const ContractsView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-12 md:py-20 animate-fade-in">
      <GlassCard className="relative overflow-hidden border-slate-200 dark:border-neon-purple/20 shadow-xl dark:shadow-[0_0_50px_rgba(177,0,255,0.1)]">
        {/* Ambient background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-neon-purple/10 dark:bg-neon-purple/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-neon-cyan/10 dark:bg-neon-cyan/5 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative z-10 flex flex-col items-center text-center p-4 md:p-10">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 border border-slate-200 dark:border-white/10 flex items-center justify-center mb-8 shadow-2xl animate-pulse">
            <FileSignature className="text-neon-purple" size={40} />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 mb-8 backdrop-blur-md">
            <Sparkles size={14} className="text-cyan-600 dark:text-neon-cyan" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Future Module Arrival</span>
          </div>

          <h2 className="text-3xl md:text-5xl lg:text-6xl font-display font-black leading-tight mb-8">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-cyan-800 to-neon-purple dark:from-neon-cyan dark:via-white dark:to-neon-purple drop-shadow-[0_0_15px_rgba(0,232,255,0.2)] dark:drop-shadow-[0_0_15px_rgba(0,232,255,0.4)]">
              AUTOMATE CONTRACTS FROM A SALES CALL AND PROPOSAL
            </span>
          </h2>

          <div className="max-w-xl mx-auto space-y-6">
            <div className="flex flex-col items-center gap-4 py-8">
              <OrbLoader size="md" />
              <div className="flex items-center gap-3 text-neon-purple font-bold tracking-widest uppercase text-xs animate-pulse">
                <Construction size={16} />
                Development In Progress
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-100/80 dark:bg-black/40 border border-slate-200 dark:border-white/5 backdrop-blur-xl">
              <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed font-bold">
                Our legal synthesis engine is currently undergoing neural calibration. 
                This feature will be available in a future update, enabling you to generate 
                legally-binding agreements directly from your SalesCall transcripts and generated proposals.
              </p>
            </div>

            <div className="flex justify-center gap-8 pt-6">
              <div className="flex flex-col items-center gap-2 opacity-50">
                <ShieldCheck size={20} className="text-cyan-700 dark:text-neon-cyan" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Legal Grade AI</span>
              </div>
              <div className="flex flex-col items-center gap-2 opacity-50">
                <Clock size={20} className="text-neon-purple" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Instant Execution</span>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};