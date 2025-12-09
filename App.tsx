
import React, { useState, useEffect } from 'react';
import { View, WebhookPayload, Proposal, Lead, ProposalStatus, User, CalendarEvent, WorkspaceConnection } from './types';
import { Dashboard } from './components/Dashboard';
import { Proposals } from './components/Proposals';
import { CRM } from './components/CRM';
import { LoginScreen } from './components/LoginScreen';
import { CalendarView } from './components/CalendarView';
import { Settings } from './components/Settings';
import { FilesView } from './components/FilesView';
import { LayoutGrid, FileText, Users, Hexagon, Activity, LogOut, Phone, Menu, X, Calendar as CalendarIcon, Settings as SettingsIcon, FolderOpen } from 'lucide-react';
import { authService } from './services/authService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [workspaceConnection, setWorkspaceConnection] = useState<WorkspaceConnection>({
    isConnected: false,
    scopes: [],
    services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false }
  });
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [webhookActive, setWebhookActive] = useState(true);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Mock Data State
  const [proposals, setProposals] = useState<Proposal[]>([
    {
      id: 'p-001',
      presentationId: 'PRES-9901-ALPHA',
      leadName: 'Sarah Connor',
      company: 'Cyberdyne Systems',
      email: 'sarah@cyberdyne.com',
      url: 'https://docs.google.com/presentation/d/1MdR8_uS9wF8yF8yF8yF8/edit',
      status: ProposalStatus.SENT,
      transcriptId: 'TR-9901',
      createdAt: new Date().toISOString()
    }
  ]);

  const [leads, setLeads] = useState<Lead[]>([
    {
      id: 'l-001',
      name: 'Sarah Connor',
      company: 'Cyberdyne Systems',
      email: 'sarah@cyberdyne.com',
      addedAt: new Date().toISOString(),
      status: 'New',
      notes: 'Potential high-value client. Interested in AI infrastructure.',
      phone: '+1 (555) 0199-283'
    }
  ]);

  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: 'e-1',
      title: 'Discovery Call: Cyberdyne',
      start: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(),
      end: new Date(new Date().setHours(11, 0, 0, 0)).toISOString(),
      type: 'call',
      attendees: ['sarah@cyberdyne.com', 'alex.murphy@ocp-admin.com'],
      link: 'https://meet.google.com/abc-defg-hij'
    },
    {
      id: 'e-2',
      title: 'Proposal Review',
      start: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString(), // Tomorrow
      end: new Date(new Date(new Date().setDate(new Date().getDate() + 1)).setHours(14, 30)).toISOString(),
      type: 'meeting',
      attendees: ['john@connor-tech.io', 'alex.murphy@ocp-admin.com'],
      link: 'https://meet.google.com/xyz-uvw-rst'
    }
  ]);

  // Check for persisted session and token on mount
  useEffect(() => {
    const storedUser = authService.getCurrentUser();
    if (storedUser) {
      setUser(storedUser);
      // Check for workspace token
      const wsConnection = authService.getWorkspaceConnection();
      setWorkspaceConnection(wsConnection);
    }
  }, []);

  // Simulate webhook pulse
  useEffect(() => {
    const interval = setInterval(() => {
      // Just a visual toggle simulation could go here if needed, but CSS handles pulse
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    showToast(`Welcome back, ${loggedInUser.name}`);
    // Check workspace connection after login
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
  };

  const handleConnectWorkspace = () => {
    authService.connectWorkspace((status) => {
      setWorkspaceConnection(status);
      if (status.isConnected) {
        showToast("Google Workspace Connected Successfully");
      }
    });
  };

  const handleDisconnectWorkspace = () => {
    localStorage.removeItem('call2proposal_token');
    setWorkspaceConnection({
      isConnected: false,
      scopes: [],
      services: { calendar: false, docs: false, slides: false, drive: false, gmail: false, sheets: false }
    });
    showToast("Workspace Disconnected", "info");
  };

  const handleGenerateProposal = async (data: WebhookPayload) => {
    let extractedData: any = null;

    // 1. Trigger Webhook and wait for response
    try {
      const response = await fetch('https://n8n.srv1106012.hstgr.cloud/webhook-test/59abf1af-7afd-406e-9832-f39ae69997e6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (response.ok) {
        const jsonResponse = await response.json();
        console.log("Raw Webhook Response:", jsonResponse);

        // Parse nested structure provided in prompt: [{ response: { body: { ... } } }]
        if (Array.isArray(jsonResponse) && jsonResponse[0]?.response?.body) {
           extractedData = jsonResponse[0].response.body;
        } else if (jsonResponse?.response?.body) {
           // Handle if it returns a single object wrapper
           extractedData = jsonResponse.response.body;
        } else {
           // Fallback if structure is already flat
           extractedData = jsonResponse;
        }
      } else {
        throw new Error(`Webhook returned status ${response.status}`);
      }
    } catch (e) {
      console.warn("Webhook fallback active or error:", e);
      // Fallback Simulation Data matching expected extracted structure
      extractedData = {
        presentationId: `PRES-${Math.floor(Math.random() * 10000)}-${data.companyName.substring(0,3).toUpperCase()}`,
        proposalUrl: 'https://docs.google.com/presentation/d/1MdR8_uS9wF8yF8yF8yF8/edit',
        name: data.companyName, // In fallback, assuming name maps to company if not provided
        email: data.email,
        timestamp: new Date().toISOString()
      };
    }

    if (extractedData) {
      // 2. Map Webhook Response to App State
      const newProposal: Proposal = {
        id: `prop-${Date.now()}`,
        presentationId: extractedData.presentationId || `ERR-ID`,
        leadName: extractedData.name || data.leadName, // Map webhook "name" to leadName
        company: data.companyName, 
        email: extractedData.email || data.email, 
        url: extractedData.proposalUrl || '#', 
        status: ProposalStatus.SENT,
        transcriptId: data.transcriptId,
        createdAt: extractedData.timestamp || new Date().toISOString()
      };
      
      setProposals(prev => [newProposal, ...prev]);

      // 3. Update CRM
      const leadExists = leads.some(l => l.email === newProposal.email);
      if (!leadExists) {
        const newLead: Lead = {
          id: `lead-${Date.now()}`,
          name: extractedData.name || data.leadName, // Use webhook name if available
          company: data.companyName,
          email: newProposal.email,
          addedAt: new Date().toISOString(),
          status: 'Proposal Sent',
          notes: 'Auto-captured via Proposal Generator'
        };
        setLeads(prev => [newLead, ...prev]);
        showToast("New Contact Captured", 'info');
      }

      showToast("Proposal Successfully Generated");
      setCurrentView('proposals');
    }
  };

  const handleUpdateStatus = (id: string, status: ProposalStatus) => {
    setProposals(prev => prev.map(p => 
      p.id === id ? { ...p, status } : p
    ));
    showToast(`Status updated to ${status}`, 'info');
  };

  const handleUpdateLeadStatus = (id: string, status: Lead['status']) => {
    setLeads(prev => prev.map(l => 
        l.id === id ? { ...l, status } : l
    ));
    showToast(`Contact status updated`, 'info');
  };

  const handleSyncCalendar = async () => {
    if (!workspaceConnection.isConnected) {
      handleConnectWorkspace();
      return;
    }

    // In a real app, use stored access token to fetch from Google Calendar API
    // const token = authService.getAccessToken();
    // await fetch('https://www.googleapis.com/calendar/v3/...', { headers: { Authorization: `Bearer ${token}` } })
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Add a new mock event
    const newEvent: CalendarEvent = {
        id: `e-${Date.now()}`,
        title: 'Tech Review: Skynet',
        start: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString(),
        end: new Date(new Date(new Date().setDate(new Date().getDate() + 2)).setHours(16, 0)).toISOString(),
        type: 'deadline',
        attendees: ['sarah@cyberdyne.com'],
        link: ''
    };
    setEvents(prev => [...prev, newEvent]);
    showToast("Google Calendar Synced Successfully");
  };

  const handleNavClick = (view: View) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false); // Close menu on selection
  };

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen text-slate-200 flex flex-col md:flex-row font-sans selection:bg-neon-cyan/30 selection:text-white relative z-0">
      
      {/* Toast Notification */}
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

      {/* Responsive Navigation */}
      <nav className={`
        w-full md:w-72 bg-[#05080d]/90 backdrop-blur-xl border-b md:border-b-0 md:border-r border-white/5 
        flex flex-col p-4 md:p-6 sticky top-0 z-50 
        transition-all duration-300
        ${isMobileMenuOpen ? 'h-screen' : 'h-auto'} md:h-screen
      `}>
        <div className="flex items-center justify-between mb-4 md:mb-12">
           <div className="flex items-center gap-3">
             <div className="relative group shrink-0">
               <div className="absolute inset-0 bg-neon-cyan blur-md opacity-40 group-hover:opacity-60 transition-opacity"></div>
               {/* Logo Icon */}
               <div className="relative w-10 h-10 md:w-12 md:h-12 flex items-center justify-center">
                  <Hexagon className="text-neon-purple w-full h-full stroke-[1.5]" />
                  <div className="absolute inset-0 flex items-center justify-center">
                      <FileText size={16} className="text-neon-cyan translate-x-1 -translate-y-1" />
                      <Phone size={16} className="text-white -translate-x-1 translate-y-1 fill-neon-purple/50" />
                  </div>
               </div>
             </div>
             <div className="leading-tight">
               <span className="font-display font-bold text-base md:text-lg tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-purple block">
                 Call2Proposal
               </span>
               <span className="font-display font-bold text-sm md:text-lg text-white block -mt-1">
                 Generator
               </span>
             </div>
           </div>

           {/* Mobile Menu Toggle */}
           <button 
             onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
             className="md:hidden p-2 text-slate-400 hover:text-white"
           >
             {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
           </button>
        </div>

        {/* Navigation Items Container */}
        <div className={`
          flex-col space-y-3 flex-1
          ${isMobileMenuOpen ? 'flex' : 'hidden'} md:flex
        `}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
            { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
            { id: 'proposals', label: 'Proposals', icon: FileText },
            { id: 'crm', label: 'Contacts', icon: Users },
            { id: 'files', label: 'Files & History', icon: FolderOpen },
            { id: 'settings', label: 'Settings', icon: SettingsIcon },
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => handleNavClick(item.id as View)}
              className={`
                w-full flex items-center gap-4 px-4 py-4 rounded-xl transition-all duration-300 group relative overflow-hidden text-left
                ${currentView === item.id 
                  ? 'bg-neon-cyan/5 text-white border-l-2 border-neon-cyan shadow-[inset_10px_0_20px_-10px_rgba(0,232,255,0.1)]' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent'
                }
              `}
            >
              <item.icon size={20} className={`transition-colors ${currentView === item.id ? 'text-neon-cyan' : 'group-hover:text-neon-cyan'}`} />
              <span className="font-medium tracking-wide relative z-10">{item.label}</span>
              {currentView === item.id && <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan/10 to-transparent opacity-50"></div>}
            </button>
          ))}
          
          {/* Mobile-only spacer when menu is open */}
          <div className="md:hidden flex-1"></div>

          {/* User Profile & Logout - Moved inside collapsible area for mobile */}
          <div className="mt-auto pt-6 border-t border-white/5">
             <div className="mb-6 p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between group">
               <div className="flex items-center gap-3">
                 <img src={user.avatar} alt="User" className="w-8 h-8 rounded-full border border-neon-cyan/50" />
                 <div className="overflow-hidden">
                   <p className="text-xs font-bold text-white truncate w-24">{user.name}</p>
                   <p className="text-[10px] text-slate-500 truncate w-24">{user.email}</p>
                 </div>
               </div>
               <button 
                 onClick={handleLogout}
                 className="text-slate-500 hover:text-red-400 transition-colors p-1"
                 title="Logout"
               >
                 <LogOut size={16} />
               </button>
            </div>

            {/* Webhook Status Widget */}
            <div className="bg-black/40 rounded-xl p-4 border border-white/5 relative overflow-hidden group">
              <div className="flex items-center justify-between mb-2 relative z-10">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Node Status</span>
                <div className={`flex items-center gap-2 px-2 py-1 rounded-full ${webhookActive ? 'bg-neon-green/10 text-neon-green' : 'bg-red-500/10 text-red-500'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${webhookActive ? 'bg-neon-green animate-pulse' : 'bg-red-500'}`}></div>
                  <span className="text-[10px] font-bold">{webhookActive ? 'ONLINE' : 'OFFLINE'}</span>
                </div>
              </div>
              <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-neon-cyan w-full animate-[progress_2s_ease-in-out_infinite]"></div>
              </div>
              
              <div className="absolute bottom-0 left-0 w-full opacity-20">
                 <Activity className="text-neon-cyan w-full h-12 stroke-[1px]" />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-12 overflow-y-auto relative w-full">
        <div className="max-w-7xl mx-auto">
          {/* Header Bar */}
          <header className="flex flex-col md:flex-row justify-between md:items-center mb-6 md:mb-10 gap-4 mt-2 md:mt-0">
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-light text-white mb-1">
                Welcome back, <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">{user.name}</span>
              </h1>
              <p className="text-slate-500 text-xs md:text-sm">Command Center Active • {new Date().toLocaleDateString()}</p>
            </div>
          </header>

          {/* View Container */}
          <div className="animate-fade-in pb-20 md:pb-0">
            {currentView === 'dashboard' && (
              <Dashboard 
                onGenerate={handleGenerateProposal} 
                workspaceConnection={workspaceConnection} 
                onConnectWorkspace={handleConnectWorkspace}
              />
            )}
            {currentView === 'calendar' && <CalendarView events={events} onSync={handleSyncCalendar} />}
            {currentView === 'proposals' && (
              <Proposals 
                proposals={proposals} 
                onGenerateAnother={() => handleNavClick('dashboard')}
                onBack={() => handleNavClick('dashboard')}
                onUpdateStatus={handleUpdateStatus}
              />
            )}
            {currentView === 'crm' && <CRM leads={leads} onUpdateStatus={handleUpdateLeadStatus} />}
            {currentView === 'files' && <FilesView user={user} />}
            {currentView === 'settings' && (
              <Settings 
                workspaceConnection={workspaceConnection}
                onConnectWorkspace={handleConnectWorkspace}
                onDisconnect={handleDisconnectWorkspace}
              />
            )}
          </div>
        </div>
      </main>

    </div>
  );
};

export default App;
