
import React, { useState } from 'react';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { CyberInput } from './ui/CyberInput';
import { OrbLoader } from './ui/OrbLoader';
import { WebhookPayload, WorkspaceConnection } from '../types';
import { Send, Sparkles, Video, CheckCircle, AlertTriangle, RefreshCw, FileText, Calendar as CalendarIcon, Presentation, HardDrive, ExternalLink, HelpCircle } from 'lucide-react';

interface DashboardProps {
  onGenerate: (data: WebhookPayload) => Promise<void>;
  workspaceConnection: WorkspaceConnection;
  onConnectWorkspace: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onGenerate, workspaceConnection, onConnectWorkspace }) => {
  const [formData, setFormData] = useState<WebhookPayload>({
    transcriptId: '',
    email: '',
    companyName: '',
    leadName: ''
  });
  
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceConnection.isConnected) {
      alert("Please connect your Google Workspace to generate proposals.");
      return;
    }
    setLoading(true);
    // Simulate initial delay for "Synthesizing" effect
    await new Promise(resolve => setTimeout(resolve, 800)); 
    await onGenerate(formData);
    setLoading(false);
    setFormData({ transcriptId: '', email: '', companyName: '', leadName: '' });
  };

  return (
    <div className="relative flex flex-col xl:flex-row gap-6 md:gap-8 animate-fade-in">
      
      {/* Left Col: Input Form */}
      <div className={`flex-1 transition-all duration-500 ${loading ? 'blur-sm scale-95 opacity-50' : ''}`}>
        <GlassCard className="h-full relative group">
          <div className="absolute -left-[1px] top-6 bottom-6 w-[2px] bg-neon-cyan shadow-[0_0_10px_#00E8FF]"></div>
          
          <div className="flex justify-between items-start mb-6 md:mb-8 pl-4 pr-2">
            <div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-white flex items-center gap-3">
                New Proposal
                <div className="h-1 w-12 md:w-20 bg-gradient-to-r from-neon-cyan to-transparent rounded-full"></div>
              </h2>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6 pl-2 md:pl-4">
            
            <CyberInput
              label="Transcript ID"
              name="transcriptId"
              value={formData.transcriptId}
              onChange={handleChange}
              placeholder="e.g. 1MdR8_uS9wF8yF8..."
              required
            />
            <CyberInput
              label="Company Name"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              required
            />
            <CyberInput
              label="Lead Name"
              name="leadName"
              value={formData.leadName}
              onChange={handleChange}
              required
            />
            <CyberInput
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <div className="pt-6">
              <NeonButton 
                type="submit" 
                isLoading={loading} 
                className="w-full transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_35px_rgba(0,232,255,0.6)]"
                icon={<Send size={18} />}
                disabled={!workspaceConnection.isConnected}
              >
                {loading ? 'Initiating...' : 'Generate Proposal'}
              </NeonButton>
              {!workspaceConnection.isConnected && (
                <p className="text-neon-danger text-xs text-center mt-2 flex items-center justify-center gap-1">
                  <AlertTriangle size={12} />
                  Workspace Connection Required
                </p>
              )}
            </div>

            {/* Help & Instruction Link */}
            <div className="pt-2 border-t border-white/5">
              <a 
                href="https://app.creao.ai/share?app=7DNw8bf3&utm_source=share&utm_medium=link" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group flex items-center justify-between p-3 rounded-lg bg-neon-purple/5 border border-neon-purple/20 hover:bg-neon-purple/10 hover:border-neon-purple/50 transition-all duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-neon-purple/20 flex items-center justify-center text-neon-purple">
                    <HelpCircle size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white group-hover:text-neon-cyan transition-colors">Need Help Using the App?</p>
                    <p className="text-[10px] text-slate-400">Click to view the interactive guide & instructions</p>
                  </div>
                </div>
                <ExternalLink size={14} className="text-slate-500 group-hover:text-neon-cyan transition-colors" />
              </a>
            </div>

          </form>
        </GlassCard>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center">
          <GlassCard className="p-8 md:p-12 flex flex-col items-center bg-black/80 backdrop-blur-xl border-neon-cyan/50 mx-4 text-center">
            <OrbLoader size="lg" text="SYNTHESIZING PROPOSAL" />
            <p className="text-slate-400 mt-4 text-sm font-mono">Connecting to Automation Node...</p>
          </GlassCard>
        </div>
      )}

      {/* Right Col: Info & Status */}
      <div className="w-full xl:w-96 flex flex-col gap-6">

        {/* Workspace Connection Panel */}
        <GlassCard className="bg-[#0E131A]/90 relative overflow-hidden group">
          <div className={`absolute top-0 left-0 w-1 h-full ${workspaceConnection.isConnected ? 'bg-neon-green shadow-[0_0_10px_#00FF85]' : 'bg-neon-danger shadow-[0_0_10px_#FF3C6A]'}`}></div>
          
          <div className="flex justify-between items-start mb-4">
             <h3 className="text-lg font-display font-bold text-white">Google Workspace</h3>
             <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${workspaceConnection.isConnected ? 'border-neon-green text-neon-green bg-neon-green/10' : 'border-neon-danger text-neon-danger bg-neon-danger/10'}`}>
               {workspaceConnection.isConnected ? 'Connected' : 'Disconnected'}
             </div>
          </div>

          <div className="space-y-3 mb-6">
             <div className="flex items-center justify-between p-2 rounded bg-white/5 border border-white/5">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                   <CalendarIcon size={14} className={workspaceConnection.services.calendar ? 'text-neon-cyan' : 'text-slate-600'} />
                   Calendar
                </div>
                {workspaceConnection.services.calendar ? <CheckCircle size={14} className="text-neon-green" /> : <div className="w-3 h-3 rounded-full bg-slate-700"></div>}
             </div>
             <div className="flex items-center justify-between p-2 rounded bg-white/5 border border-white/5">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                   <FileText size={14} className={workspaceConnection.services.docs ? 'text-neon-cyan' : 'text-slate-600'} />
                   Docs
                </div>
                {workspaceConnection.services.docs ? <CheckCircle size={14} className="text-neon-green" /> : <div className="w-3 h-3 rounded-full bg-slate-700"></div>}
             </div>
             <div className="flex items-center justify-between p-2 rounded bg-white/5 border border-white/5">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                   <Presentation size={14} className={workspaceConnection.services.slides ? 'text-neon-cyan' : 'text-slate-600'} />
                   Slides
                </div>
                {workspaceConnection.services.slides ? <CheckCircle size={14} className="text-neon-green" /> : <div className="w-3 h-3 rounded-full bg-slate-700"></div>}
             </div>
             <div className="flex items-center justify-between p-2 rounded bg-white/5 border border-white/5">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                   <HardDrive size={14} className={workspaceConnection.services.drive ? 'text-neon-cyan' : 'text-slate-600'} />
                   Drive
                </div>
                {workspaceConnection.services.drive ? <CheckCircle size={14} className="text-neon-green" /> : <div className="w-3 h-3 rounded-full bg-slate-700"></div>}
             </div>
          </div>

          <NeonButton 
            onClick={onConnectWorkspace} 
            variant={workspaceConnection.isConnected ? "secondary" : "primary"}
            className="w-full text-sm py-2"
            icon={<RefreshCw size={14} />}
          >
            {workspaceConnection.isConnected ? 'Reconnect Google' : 'Connect Workspace'}
          </NeonButton>

        </GlassCard>
        
        {/* Optimization Guide */}
        <GlassCard className="border-neon-purple/30 bg-gradient-to-br from-neon-purple/5 to-transparent relative overflow-hidden group">
           {/* Animated Background */}
           <div className="absolute inset-0 opacity-20 pointer-events-none">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,_rgba(177,0,255,0.2),transparent_70%)]"></div>
           </div>

          <div className="relative z-10">
            <h3 className="text-xl font-display font-bold text-neon-purple mb-6 flex items-center gap-2">
              <Sparkles className="text-neon-purple animate-pulse" size={20} />
              Optimization Guide
            </h3>
            
            <div className="space-y-6 text-sm">
              <div className="relative pl-4 border-l-2 border-neon-cyan/30">
                <strong className="text-slate-200 block mb-2 text-xs uppercase tracking-wider">Transcript ID</strong>
                <p className="text-slate-400 text-xs leading-relaxed mb-2">
                  Open the Google Doc transcript. Copy the code between <code className="text-neon-cyan bg-white/5 px-1 rounded">/d/</code> and <code className="text-neon-cyan bg-white/5 px-1 rounded">/edit</code>.
                </p>
                <div className="text-[10px] font-mono opacity-60 bg-black/40 p-2 rounded border border-white/5 break-all">
                  docs.google.com/document/d/<span className="text-neon-cyan font-bold">1MdR...yF8</span>/edit
                </div>
              </div>

              <div className="relative pl-4 border-l-2 border-neon-cyan/30">
                <strong className="text-slate-200 block mb-2 text-xs uppercase tracking-wider">Data Accuracy</strong>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Ensure <span className="text-white">Lead Name</span> and <span className="text-white">Company</span> match the transcript exactly for the best AI context analysis.
                </p>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Enable Transcript Guide */}
        <GlassCard className="relative overflow-hidden border-t-2 border-t-neon-cyan/20 bg-[#0E131A]/90">
          <div className="absolute inset-0 bg-neon-cyan/5 animate-pulse-slow pointer-events-none"></div>
          
          <div className="relative z-10 p-2">
            <h3 className="text-sm font-display font-bold text-neon-cyan mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Video className="text-neon-cyan" size={16} />
              Enable Meet AI
            </h3>
            
            <div className="space-y-4">
               <div className="flex gap-3 items-start group">
                  <div className="w-5 h-5 rounded bg-white/5 flex items-center justify-center shrink-0 border border-white/10 group-hover:border-neon-cyan/50 transition-colors text-[10px] font-mono text-neon-cyan">1</div>
                  <div>
                    <p className="text-xs text-slate-300 font-bold mb-0.5">Open Activities</p>
                    <p className="text-[10px] text-slate-500 leading-tight">In Google Meet, click the Activities icon (Triangle-Square-Circle) in bottom right.</p>
                  </div>
               </div>

               <div className="flex gap-3 items-start group">
                  <div className="w-5 h-5 rounded bg-white/5 flex items-center justify-center shrink-0 border border-white/10 group-hover:border-neon-cyan/50 transition-colors text-[10px] font-mono text-neon-cyan">2</div>
                  <div>
                    <p className="text-xs text-slate-300 font-bold mb-0.5">Start Transcription</p>
                    <p className="text-[10px] text-slate-500 leading-tight">Select <span className="text-white">Transcripts</span> &rarr; <span className="text-white">Start Transcription</span>.</p>
                  </div>
               </div>

               <div className="flex gap-3 items-start group">
                  <div className="w-5 h-5 rounded bg-white/5 flex items-center justify-center shrink-0 border border-white/10 group-hover:border-neon-cyan/50 transition-colors text-[10px] font-mono text-neon-cyan">3</div>
                  <div>
                    <p className="text-xs text-slate-300 font-bold mb-0.5">Locate File</p>
                    <p className="text-[10px] text-slate-500 leading-tight">After call, file saves to Drive "Meet Recordings". Use that ID above.</p>
                  </div>
               </div>
            </div>
          </div>
        </GlassCard>
      </div>

    </div>
  );
};
