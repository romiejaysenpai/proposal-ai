
import React, { useState, useEffect } from 'react';
import { View, WebhookPayload, Proposal, Lead, ProposalStatus, User, CalendarEvent, WorkspaceConnection, SubscriptionPlan } from './types';
import { Dashboard } from './components/Dashboard';
import { Proposals } from './components/Proposals';
import { CRM } from './components/CRM';
import { LoginScreen } from './components/LoginScreen';
import { Settings } from './components/Settings';
import { FilesView } from './components/FilesView';
import { PricingModal } from './components/PricingModal';
import { ContractsView } from './components/ContractsView';
import { OrbLoader } from './components/ui/OrbLoader';
import { LayoutGrid, FileText, Users, Hexagon, LogOut, Phone, Menu, X, Settings as SettingsIcon, FolderOpen, Sparkles, Lock, FileSignature } from 'lucide-react';
import { authService } from './services/authService';
import { proposalService } from './services/proposalService';
import { contactService } from './services/contactService';
import { stripeService } from './services/stripeService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [workspaceConnection, setWorkspaceConnection] = useState<WorkspaceConnection>({
    isConnected: false,
    scopes: [],
    services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false }
  });
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
  });
  
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    const storedUser = authService.getCurrentUser();
    
    const initializeApp = async (uid: string) => {
      const freshUser = await authService.syncUserFromFirestore(uid);
      if (freshUser) {
        const userWithSub = { 
          ...freshUser, 
          subscription: freshUser.subscription || {
            plan: SubscriptionPlan.STARTER,
            proposalsUsed: 0,
            proposalsLimit: 1,
            renewalDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString()
          } 
        };
        setUser(userWithSub);
        
        if (!freshUser.subscription) {
          authService.updateUserSubscription(uid, userWithSub.subscription);
        }
      }

      const params = new URLSearchParams(window.location.search);
      const paymentStatus = params.get('payment');
      
      if (paymentStatus === 'success') {
        showToast('Payment Successful. Finalizing profile sync...', 'success');
        await stripeService.syncLatestPayment(uid);
        window.history.replaceState({}, document.title, window.location.pathname);
        await authService.syncUserFromFirestore(uid).then(u => u && setUser(u));
      } else if (paymentStatus === 'failure') {
        showToast('Payment Failed', 'info');
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    };

    if (storedUser) {
      setUser(storedUser);
      initializeApp(storedUser.id);
      const wsConnection = authService.getWorkspaceConnection();
      setWorkspaceConnection(wsConnection);
    }
  }, []);

  useEffect(() => {
    if (user) {
      const loadData = async () => {
        try {
          const [fetchedProposals, fetchedLeads] = await Promise.all([
            proposalService.getUserProposals(user.id),
            contactService.getUserContacts(user.id)
          ]);
          setProposals(fetchedProposals);
          setLeads(fetchedLeads);
        } catch (e) {
          console.error("Failed to load user data", e);
        }
      };
      loadData();
    }
  }, [user?.id]);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const handleLogin = (loggedInUser: User) => {
    const userWithSub = {
      ...loggedInUser,
      subscription: loggedInUser.subscription || {
        plan: SubscriptionPlan.STARTER,
        proposalsUsed: 0,
        proposalsLimit: 1,
        renewalDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString()
      }
    };
    setUser(userWithSub);
    showToast(`Welcome back, ${userWithSub.name}`);
    const wsConnection = authService.getWorkspaceConnection();
    setWorkspaceConnection(wsConnection);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setWorkspaceConnection({
      isConnected: false,
      scopes: [],
      services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false }
    });
    setCurrentView('dashboard');
    setProposals([]);
    setLeads([]);
  };

  const handleConnectWorkspace = () => {
    authService.connectWorkspace(setWorkspaceConnection);
  };

  const handleUpgrade = async (plan: SubscriptionPlan) => {
    if (!user) return;
    let limit = plan === SubscriptionPlan.PRO ? 15 : plan === SubscriptionPlan.ENTERPRISE ? 10000 : 1;
    const updatedSub = { ...user.subscription!, plan, proposalsLimit: limit };
    
    try {
      await authService.updateUserSubscription(user.id, updatedSub);
      setUser({ ...user, subscription: updatedSub });
      setIsPricingOpen(false);
      showToast(`Welcome to the ${plan} Plan!`, 'success');
    } catch (e) {
      showToast("Upgrade failed to persist. Please contact support.", "info");
    }
  };

  const handleUpdateLead = async (id: string, updates: Partial<Lead>) => {
    if (!user) return;
    try {
      await contactService.updateContact(user.id, id, updates);
      setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
      showToast("Contact information updated", "success");
    } catch (e) {
      showToast("Failed to update contact", "info");
    }
  };

  const handleGenerateProposal = async (data: WebhookPayload) => {
    if (!user) return;
    
    const sub = user.subscription!;
    if (sub.plan !== SubscriptionPlan.ENTERPRISE && sub.proposalsUsed >= sub.proposalsLimit) {
      setIsPricingOpen(true);
      return;
    }

    const WEBHOOK_URL = 'https://n8n.srv1106012.hstgr.cloud/webhook/cb612c30-e6cd-4d1b-8ac6-501ba3beb889';
    
    try {
      setIsGenerating(true);
      
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ 
          ...data, 
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          requestTimestamp: new Date().toISOString()
        })
      });
      
      if (!response.ok) {
        throw new Error(`Cloud Transmission Error: HTTP ${response.status}. Ensure your n8n workflow is active.`);
      }

      const jsonResponse = await response.json();
      console.log("INCOMING PAYLOAD:", jsonResponse);

      let rawData = Array.isArray(jsonResponse) ? jsonResponse[0] : jsonResponse;
      if (rawData.data && typeof rawData.data === 'object') rawData = rawData.data;
      else if (rawData.body && typeof rawData.body === 'object') rawData = rawData.body;
      else if (rawData.output && typeof rawData.output === 'object') rawData = rawData.output;
      if (Array.isArray(rawData)) rawData = rawData[0];

      const pUrl = rawData.proposalUrl || rawData.url || rawData.proposal_url || rawData['proposal url'] || rawData.link || rawData.webViewLink;
      const pId = rawData.presentationId || rawData.presentation_id || rawData['presentation id'] || rawData.id || rawData.docId || `gen-${Date.now()}`;
      const pName = rawData.name || rawData.leadName || rawData.clientName || rawData['name'] || rawData['leadName'] || data.leadName;
      const pEmail = data.leadEmail || rawData.email || rawData.clientEmail || rawData['email'] || data.email;
      const pTime = rawData.timestamp || rawData.created_at || rawData['time stamp'] || rawData['tmie stamp'] || rawData.date || new Date().toISOString();

      if (!pUrl) {
          console.error("MAPPING FAILED. RAW DATA:", rawData);
          throw new Error("Integrity Failure: Response missing 'proposal url'. Check n8n keys.");
      }

      const newProposal: Proposal = {
        id: `prop-${Date.now()}`,
        presentationId: String(pId),
        leadName: String(pName),
        company: data.companyName, 
        email: String(pEmail), 
        url: String(pUrl), 
        status: ProposalStatus.SENT,
        transcriptId: data.transcriptId,
        createdAt: String(pTime)
      };
      
      try {
        await proposalService.saveProposal(user.id, newProposal);
        setProposals(prev => [newProposal, ...prev]);
        
        const existingLead = leads.find(l => l.email === pEmail);
        if (!existingLead) {
           const newLead: Lead = {
             id: `lead-${Date.now()}`,
             name: String(pName),
             email: String(pEmail),
             company: data.companyName,
             addedAt: new Date().toISOString(),
             status: 'Proposal Sent'
           };
           await contactService.saveContact(user.id, newLead);
           setLeads(prev => [newLead, ...prev]);
        }

        const updatedSub = {
          ...sub,
          proposalsUsed: sub.proposalsUsed + 1
        };
        await authService.updateUserSubscription(user.id, updatedSub);
        setUser(prev => prev ? { ...prev, subscription: updatedSub } : null);

      } catch (dbError: any) {
        console.error("DATABASE ERROR:", dbError);
        throw dbError;
      }

      showToast("Proposal generated! You can find it in the Proposals section.", "success");
      setCurrentView('proposals');

    } catch (e: any) {
      console.error("GENERATION FAULT:", e);
      showToast(e.message, "info");
      throw e; 
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNavClick = (view: View) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
  };

  if (!user) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="min-h-screen text-slate-800 dark:text-slate-200 flex flex-col md:flex-row font-sans selection:bg-neon-cyan/30 selection:text-white relative z-0 bg-gray-50 dark:bg-[#070B12] transition-colors duration-500">
      
      {isGenerating && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-fade-in"></div>
           <div className="relative z-[301] text-center max-w-md animate-scale-in">
              <OrbLoader size="lg" />
              <div className="mt-8 space-y-4">
                 <h2 className="text-2xl md:text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-purple tracking-tight uppercase">
                    Generating Proposal
                 </h2>
                 <p className="text-slate-300 font-medium italic animate-pulse px-4 leading-relaxed">
                    (constructing your presentation in seconds, Please wait)
                 </p>
              </div>
           </div>
        </div>
      )}

      {isPricingOpen && (
        <PricingModal 
          userId={user.id}
          currentPlan={user.subscription!.plan} 
          onUpgrade={handleUpgrade} 
          onClose={() => setIsPricingOpen(false)} 
        />
      )}

      {toast && (
        <div className="fixed bottom-8 right-8 z-[100] animate-slide-up mx-4 md:mx-0">
           <div className={`
             px-6 py-4 rounded-lg border backdrop-blur-xl shadow-[0_0_20px_rgba(0,0,0,0.5)] flex items-center gap-3
             ${toast.type === 'success' ? 'bg-neon-green/10 border-neon-green/50 text-neon-green' : 'bg-neon-cyan/10 border-neon-cyan/50 text-neon-cyan'}
           `}>
             <div className={`w-2 h-2 rounded-full animate-pulse ${toast.type === 'success' ? 'bg-neon-green' : 'bg-neon-cyan'}`}></div>
             <span className="font-display font-medium tracking-wide text-sm md:text-base">{toast.message}</span>
           </div>
        </div>
      )}

      <nav className={`
        md:w-72 bg-white/95 dark:bg-[#05080d]/95 backdrop-blur-xl border-b md:border-b-0 md:border-r border-slate-200 dark:border-white/5 
        flex flex-col p-4 md:p-6 transition-all duration-300
        ${isMobileMenuOpen ? 'fixed inset-0 z-[60] h-screen overflow-y-auto' : 'sticky top-0 z-40 h-auto'} 
        md:h-screen md:sticky md:top-0
      `}>
        <div className="flex items-center justify-between mb-8 md:mb-12">
           <div className="flex items-center gap-3">
             <div className="relative group shrink-0">
               <div className="absolute inset-0 bg-neon-cyan blur-md opacity-40 group-hover:opacity-60 transition-opacity"></div>
               <div className="relative w-10 h-10 md:w-12 md:h-12 flex items-center justify-center">
                  <Hexagon className="text-neon-purple w-full h-full stroke-[1.5]" />
                  <div className="absolute inset-0 flex items-center justify-center">
                      <FileText size={16} className="text-neon-cyan translate-x-1.5 -translate-y-1.5" />
                      <Phone size={16} className="text-white -translate-x-1.5 translate-y-1.5 fill-neon-purple/50" />
                  </div>
               </div>
             </div>
             <div className="leading-tight">
               <span className="font-display font-bold text-base md:text-lg tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-purple block">
                 Call2Proposal
               </span>
               <span className="font-display font-bold text-sm md:text-lg text-slate-700 dark:text-white block -mt-1">
                 Generator
               </span>
             </div>
           </div>
           <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden p-2 text-slate-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-black/5 dark:hover:bg-white/5">
             {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
           </button>
        </div>

        <div className={`flex-col space-y-3 flex-1 ${isMobileMenuOpen ? 'flex' : 'hidden'} md:flex`}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
            { id: 'proposals', label: 'Proposals', icon: FileText },
            { id: 'contracts', label: 'Contracts', icon: FileSignature, isLocked: false },
            { id: 'crm', label: 'Contacts', icon: Users },
            { id: 'files', label: 'Files & History', icon: FolderOpen },
            { id: 'settings', label: 'Settings', icon: SettingsIcon },
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => handleNavClick(item.id as View)}
              className={`
                w-full flex items-center justify-between gap-4 px-4 py-4 rounded-xl transition-all duration-300 group relative overflow-hidden text-left
                ${currentView === item.id 
                  ? 'bg-neon-cyan text-black font-bold shadow-[0_0_20px_rgba(0,232,255,0.4)]' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'}
              `}
            >
              <div className="flex items-center gap-4">
                <item.icon size={20} className={currentView === item.id ? 'text-black' : 'text-slate-500 group-hover:text-neon-cyan transition-colors'} />
                <span className="tracking-wide">{item.label}</span>
              </div>
              {item.id === 'contracts' && (
                <div className="flex items-center gap-1.5">
                   <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded border ${currentView === 'contracts' ? 'bg-black/20 border-black/20 text-black' : 'text-neon-purple/80 bg-neon-purple/5 border-neon-purple/20'}`}>WIP</span>
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="mt-auto border-t border-slate-200 dark:border-white/5 pt-6">
           <div className="flex items-center gap-3 px-2">
              <img src={user.avatar} alt="User" className="w-10 h-10 rounded-full object-cover border border-slate-300 dark:border-white/20 p-0.5" />
              <div className="flex-1 min-w-0">
                 <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{user.name}</p>
                 <p className="text-xs text-slate-500 truncate">{user.subscription?.plan} Account</p>
              </div>
              <button onClick={handleLogout} className="p-2 text-slate-500 hover:text-gray-900 dark:hover:text-white rounded-lg"><LogOut size={18} /></button>
           </div>
        </div>
      </nav>

      <main className="flex-1 h-screen overflow-y-auto relative bg-gray-50 dark:bg-[#070B12]">
         <div className="relative z-10 p-4 md:p-8 lg:p-12 max-w-[1600px] mx-auto">
           {currentView === 'dashboard' && <Dashboard user={user} onGenerate={handleGenerateProposal} workspaceConnection={workspaceConnection} onConnectWorkspace={handleConnectWorkspace} proposals={proposals} events={[]} theme={theme} toggleTheme={toggleTheme} onShowPricing={() => setIsPricingOpen(true)} onViewChange={setCurrentView} />}
           {currentView === 'proposals' && <Proposals proposals={proposals} onGenerateAnother={() => setCurrentView('dashboard')} onBack={() => setCurrentView('dashboard')} onUpdateStatus={async (id, status) => { setProposals(prev => prev.map(p => p.id === id ? { ...p, status } : p)); await proposalService.updateProposalStatus(user.id, id, status); }} />}
           {currentView === 'crm' && <CRM leads={leads} onUpdateLead={handleUpdateLead} onAddContact={async (data) => { const lead: Lead = { ...data, id: `lead-${Date.now()}`, addedAt: new Date().toISOString(), status: 'New' }; await contactService.saveContact(user.id, lead); setLeads(prev => [lead, ...prev]); }} />}
           {currentView === 'files' && <FilesView user={user} />}
           {currentView === 'contracts' && <ContractsView />}
           {currentView === 'settings' && <Settings user={user} onUpdateUser={setUser} workspaceConnection={workspaceConnection} onConnectWorkspace={handleConnectWorkspace} onDisconnect={() => { localStorage.removeItem('call2proposal_token'); setWorkspaceConnection({ isConnected: false, scopes: [], services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false } }); }} theme={theme} toggleTheme={toggleTheme} />}
         </div>
      </main>
    </div>
  );
};

export default App;
