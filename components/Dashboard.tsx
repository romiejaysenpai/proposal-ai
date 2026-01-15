
import React, { useState } from 'react';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { CyberInput } from './ui/CyberInput';
import { OrbLoader } from './ui/OrbLoader';
import { WebhookPayload, WorkspaceConnection, Proposal, CalendarEvent, User, SubscriptionPlan, View } from '../types';
import { Send, Sparkles, CheckCircle, AlertTriangle, RefreshCw, FileText, Calendar as CalendarIcon, Presentation, HardDrive, ExternalLink, HelpCircle, Activity, Clock, Zap, Sun, Moon, Rocket, Shield, Mail, Inbox, ChevronRight, ShieldAlert, Info, Globe } from 'lucide-react';

interface DashboardProps {
  user: User;
  onGenerate: (data: WebhookPayload) => Promise<void>;
  workspaceConnection: WorkspaceConnection;
  onConnectWorkspace: () => void;
  proposals: Proposal[];
  events: CalendarEvent[];
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  onShowPricing: () => void;
  onViewChange?: (view: View) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  user,
  onGenerate, 
  workspaceConnection, 
  onConnectWorkspace,
  proposals,
  events,
  theme,
  toggleTheme,
  onShowPricing,
  onViewChange
}) => {
  const [formData, setFormData] = useState<WebhookPayload>({
    transcriptId: '',
    email: '', 
    leadEmail: '',
    recipientEmail: user?.email || '', 
    companyName: '', 
    leadName: '' 
  });
  
  const [loading, setLoading] = useState(false);

  const sub = user.subscription || { 
    plan: SubscriptionPlan.STARTER, 
    proposalsUsed: 0, 
    proposalsLimit: 1, 
    renewalDate: new Date().toISOString() 
  };

  const usagePercent = sub.plan === SubscriptionPlan.ENTERPRISE ? 0 : (sub.proposalsUsed / sub.proposalsLimit) * 100;
  const isLimitReached = sub.plan !== SubscriptionPlan.ENTERPRISE && sub.proposalsUsed >= sub.proposalsLimit;

  const isFormComplete = !!(
    formData.transcriptId.trim() && 
    formData.companyName.trim() && 
    formData.leadName.trim() && 
    formData.leadEmail?.trim() &&
    formData.recipientEmail.trim()
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormComplete) return;

    if (isLimitReached) {
      onShowPricing();
      return;
    }

    setLoading(true);
    try {
      const payload: WebhookPayload = {
        ...formData,
        email: formData.recipientEmail 
      };
      await onGenerate(payload);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setFormData({ 
        transcriptId: '', 
        email: '', 
        leadEmail: '',
        recipientEmail: user?.email || '', 
        companyName: '', 
        leadName: '' 
      });
    }
  };

  return (
    <div className="flex flex-col gap-4 md:gap-8 animate-fade-in max-w-6xl mx-auto">
      
      <div className="flex justify-between items-center mb-1">
         <h1 className="text-xl md:text-3xl font-display font-bold text-slate-900 dark:text-white">Dashboard</h1>
         <div className="flex items-center gap-2 md:gap-4">
           <button 
             onClick={onShowPricing}
             className={`flex items-center gap-1.5 md:gap-2 px-2 py-1 md:px-3 md:py-1.5 rounded-full border text-[10px] md:text-xs font-bold transition-all duration-300 hover:scale-105
               ${sub.plan === SubscriptionPlan.ENTERPRISE ? 'border-neon-purple/50 bg-neon-purple/10 text-neon-purple shadow-[0_0_10px_rgba(177,0,255,0.2)]' : 
                 sub.plan === SubscriptionPlan.PRO ? 'border-neon-cyan/50 bg-neon-cyan/10 text-cyan-700 dark:text-neon-cyan shadow-[0_0_10px_rgba(0,232,255,0.2)]' : 
                 'border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-500 bg-black/5 dark:bg-white/5'}
             `}
           >
             {sub.plan === SubscriptionPlan.ENTERPRISE ? <Shield size={12} /> : sub.plan === SubscriptionPlan.PRO ? <Rocket size={12} /> : <Zap size={12} />}
             <span className="hidden sm:inline">{sub.plan} Plan</span>
             <span className="sm:hidden">{sub.plan.charAt(0)}</span>
           </button>
           
           <button 
             onClick={toggleTheme}
             className="p-2 md:p-3 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
           >
             {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
           </button>
         </div>
      </div>

      {/* Hero Header */}
      <div className="relative group p-6 md:p-10 rounded-2xl overflow-hidden border border-slate-200 dark:border-neon-cyan/20 bg-gradient-to-br from-neon-cyan/10 via-white to-neon-purple/10 dark:from-neon-cyan/5 dark:via-transparent dark:to-neon-purple/5 shadow-xl dark:shadow-[0_0_30px_rgba(0,232,255,0.1)]">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
           <Sparkles size={100} className="text-neon-cyan animate-pulse" />
        </div>
        <div className="relative z-10 max-w-4xl">
           <p className="text-xl md:text-4xl lg:text-5xl font-display font-bold leading-[1.2] md:leading-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-cyan-700 to-neon-purple dark:from-neon-cyan dark:via-white dark:to-neon-purple">
              Turn discovery calls into professional, client-ready proposals in minutes.
           </p>
           <div className="mt-4 h-1 w-24 bg-gradient-to-r from-neon-cyan to-transparent rounded-full"></div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-2 gap-4 md:gap-6">
        <GlassCard className="relative overflow-hidden group !p-4 md:!p-6" hoverEffect noPadding={true}>
          <div className="hidden md:block absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Presentation size={48} className="text-cyan-600 dark:text-neon-cyan" />
          </div>
          <div className="relative z-10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-500 mb-1 block">Credits Remaining</span>
            <span className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white leading-tight">
               {sub.plan === SubscriptionPlan.ENTERPRISE ? '∞' : Math.max(0, sub.proposalsLimit - sub.proposalsUsed)}
            </span>
            <div className="w-full h-1 bg-slate-200 dark:bg-white/10 rounded-full mt-4 overflow-hidden">
               <div className="h-full bg-neon-cyan transition-all duration-1000" style={{ width: `${Math.min(100, usagePercent)}%` }}></div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="relative overflow-hidden group !p-4 md:!p-6" hoverEffect noPadding={true}>
          <div className="hidden md:block absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity size={48} className="text-neon-purple" />
          </div>
          <div className="relative z-10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-500 mb-1 block">Total Transmissions</span>
            <span className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white leading-tight">{proposals.length}</span>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-4 flex items-center gap-1 font-medium">
               <div className={`w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse`}></div>
               System Active
             </p>
          </div>
        </GlassCard>
      </div>

      <div className="relative">
        <div className={`transition-all duration-500 ${loading ? 'blur-sm scale-95 opacity-50' : ''}`}>
          <GlassCard className="relative group !p-6 md:!p-10">
            <div className="absolute left-0 top-4 bottom-4 w-[2px] bg-neon-cyan shadow-[0_0_10px_#00E8FF]"></div>
            
            <div className="max-w-3xl mx-auto">
              <div className="mb-10 text-center">
                <h2 className="text-lg md:text-3xl font-display font-bold text-slate-900 dark:text-white flex items-center justify-center gap-3">
                  Generate New Proposal
                  <div className="h-1 w-20 bg-gradient-to-r from-neon-cyan to-transparent rounded-full"></div>
                </h2>
                <p className="text-sm text-slate-500 mt-2 font-medium">Paste your Transcript ID below to synthesize a professional proposal.</p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <CyberInput
                  label="Transcript ID"
                  name="transcriptId"
                  value={formData.transcriptId}
                  onChange={handleChange}
                  placeholder="e.g. 1MdR8_uS9wF8yF8..."
                  required
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <CyberInput label="Company Name" name="companyName" value={formData.companyName} onChange={handleChange} required />
                  <CyberInput label="Lead Name" name="leadName" value={formData.leadName} onChange={handleChange} required />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <CyberInput
                    label="Lead Email"
                    name="leadEmail"
                    type="email"
                    value={formData.leadEmail}
                    onChange={handleChange}
                    required
                  />
                  <CyberInput
                    label="Review Email Address"
                    name="recipientEmail"
                    type="email"
                    value={formData.recipientEmail}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="pt-6">
                  {isLimitReached ? (
                    <div className="p-6 rounded-xl bg-neon-purple/5 border border-neon-purple/20 animate-fade-in text-center">
                      <p className="text-sm font-bold text-neon-purple uppercase tracking-wider mb-2">Resource Limit Reached</p>
                      <p className="text-xs text-slate-500 mb-6 font-medium">Upgrade to maintain operational momentum.</p>
                      <NeonButton type="button" onClick={onShowPricing} variant="primary" className="!bg-neon-purple border-neon-purple shadow-[0_0_20px_rgba(177,0,255,0.4)]" icon={<Sparkles size={16} />}>
                        Upgrade Plan
                      </NeonButton>
                    </div>
                  ) : (
                    <NeonButton type="submit" isLoading={loading} className={`w-full py-4 text-lg ${isFormComplete ? '' : 'grayscale opacity-60 cursor-not-allowed'}`} icon={<Send size={20} />} disabled={!isFormComplete}>
                      {loading ? 'Processing...' : 'Generate Proposal'}
                    </NeonButton>
                  )}
                </div>

                <div className="pt-8 border-t border-slate-200 dark:border-white/5 space-y-6">
                  {/* Quick Access Redirect Shortcuts */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <a 
                      href="https://mail.google.com/mail/u/0/?authuser=0#inbox" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 rounded-xl bg-slate-100 dark:bg-neon-purple/5 border border-slate-200 dark:border-neon-purple/20 hover:bg-slate-200 dark:hover:bg-neon-purple/10 transition-all group hover:scale-[1.02]"
                    >
                      <div className="w-10 h-10 rounded-lg bg-neon-purple/20 flex items-center justify-center text-neon-purple">
                        <Mail size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-tight">Go to Gmail Inbox</p>
                        <p className="text-[10px] text-slate-500 font-medium">Check for Gemini Meeting Notes</p>
                      </div>
                    </a>
                    <a 
                      href="https://docs.google.com/document/u/0/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 rounded-xl bg-slate-100 dark:bg-neon-cyan/5 border border-slate-200 dark:border-neon-cyan/20 hover:bg-slate-200 dark:hover:bg-neon-cyan/10 transition-all group hover:scale-[1.02]"
                    >
                      <div className="w-10 h-10 rounded-lg bg-neon-cyan/20 flex items-center justify-center text-neon-cyan">
                        <FileText size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-tight">Go to Google Docs</p>
                        <p className="text-[10px] text-slate-500 font-medium">Find your stored transcripts</p>
                      </div>
                    </a>
                  </div>

                  {/* How-To Instruction Card */}
                  <div className="p-5 md:p-6 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-full bg-neon-cyan/10 flex items-center justify-center text-neon-cyan">
                        <HelpCircle size={18} />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">How to find Transcript ID</h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed mb-4">
                      Open your Gemini Meeting Notes in Google Docs. Copy the ID from the URL. It is the sequence between <code className="bg-slate-200 dark:bg-black/20 px-1 rounded text-slate-900 dark:text-slate-200">/d/</code> and <code className="bg-slate-200 dark:bg-black/20 px-1 rounded text-slate-900 dark:text-slate-200">/edit</code>.
                    </p>
                    <div className="p-3 bg-slate-200 dark:bg-black/40 rounded border border-slate-300 dark:border-white/5 font-mono text-[10px] text-slate-600 dark:text-slate-500 overflow-hidden truncate">
                      <span className="opacity-50">docs.google.com/document/d/</span>
                      <span className="text-cyan-700 dark:text-neon-cyan font-bold bg-neon-cyan/10 px-1 rounded">1MdR8_uS9wF8yF8...</span>
                      <span className="opacity-50">/edit</span>
                    </div>
                  </div>

                  {/* Guide and External Link Containers */}
                  <div className="space-y-3 pt-2">
                    <a 
                      href="https://call2proposal-generator-guide-page-718835030448.us-west1.run.app" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center justify-between p-4 rounded-xl border border-slate-300 dark:border-neon-cyan/40 bg-white dark:bg-gradient-to-r dark:from-neon-cyan/10 dark:to-transparent hover:bg-slate-50 dark:hover:from-neon-cyan/20 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <Sparkles size={20} className="text-cyan-600 dark:text-neon-cyan" />
                        <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-widest group-hover:text-cyan-700 dark:group-hover:text-neon-cyan transition-colors">View Step-by-Step Guide</span>
                      </div>
                      <ChevronRight size={20} className="text-slate-400 dark:text-neon-cyan group-hover:translate-x-1 transition-transform" />
                    </a>

                    {/* New Workspace Activation Container */}
                    <a 
                      href="https://workspace.google.com/individual/" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center justify-between p-4 rounded-xl border border-slate-300 dark:border-neon-purple/40 bg-white dark:bg-gradient-to-r dark:from-neon-purple/10 dark:to-transparent hover:bg-slate-50 dark:hover:from-neon-purple/20 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <Globe size={20} className="text-neon-purple" />
                        <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-neon-purple transition-colors">
                          Activate Gemini Note Taker via Workspace Individual
                        </span>
                      </div>
                      <ExternalLink size={18} className="text-slate-400 dark:text-neon-purple group-hover:scale-110 transition-transform" />
                    </a>
                  </div>
                </div>
              </form>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
