import React, { useState, useEffect } from 'react';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { WorkspaceConnection, User } from '../types';
import { authService } from '../services/authService';
import { 
  Settings as SettingsIcon, 
  Mail, 
  Calendar, 
  FileText, 
  Presentation, 
  HardDrive, 
  Table, 
  CheckCircle, 
  RefreshCw, 
  Link, 
  AlertTriangle,
  LogOut,
  User as UserIcon,
  Trash2,
  Save,
  Moon,
  Sun
} from 'lucide-react';
import { CyberInput } from './ui/CyberInput';

interface SettingsProps {
  workspaceConnection: WorkspaceConnection;
  onConnectWorkspace: () => void;
  onDisconnect: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ 
  workspaceConnection, 
  onConnectWorkspace,
  onDisconnect
}) => {
  const [syncingService, setSyncingService] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhotoURL, setEditPhotoURL] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    if (user) {
      setEditName(user.name);
      setEditPhotoURL(user.avatar);
    }
  }, []);

  const handleSync = (service: string) => {
    if (!workspaceConnection.isConnected) {
      onConnectWorkspace();
      return;
    }
    setSyncingService(service);
    // Simulate sync delay
    setTimeout(() => {
      setSyncingService(null);
    }, 1500);
  };

  const handleUpdateProfile = async () => {
    if (!currentUser) return;
    try {
      const updatedUser = await authService.updateUserProfile(currentUser.id, editName, editPhotoURL);
      setCurrentUser(updatedUser);
      setIsEditing(false);
      alert("Profile updated successfully");
    } catch (e) {
      console.error(e);
      alert("Failed to update profile");
    }
  };

  const handleDeleteAccount = async () => {
    if (confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      try {
        await authService.deleteUserAccount();
        // Force reload/redirect handled by auth state change in App or manual reload
        window.location.reload();
      } catch (e) {
        console.error(e);
        alert("Failed to delete account. You may need to re-login first.");
      }
    }
  };

  const ServiceCard = ({ 
    id, 
    name, 
    icon: Icon, 
    isConnected, 
    description 
  }: { 
    id: string; 
    name: string; 
    icon: any; 
    isConnected: boolean; 
    description: string 
  }) => (
    <GlassCard className="flex flex-col h-full group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-lg ${isConnected ? 'bg-neon-cyan/10 border border-neon-cyan/30' : 'bg-white/5 border border-white/10'}`}>
          <Icon size={24} className={isConnected ? 'text-neon-cyan' : 'text-slate-500'} />
        </div>
        <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${isConnected ? 'border-neon-green text-neon-green bg-neon-green/5' : 'border-slate-700 text-slate-500 bg-black/20'}`}>
          {isConnected ? 'Connected' : 'Disconnected'}
        </div>
      </div>
      
      <div className="flex-1 mb-6">
        <h3 className="text-lg font-bold text-white mb-1 group-hover:text-neon-cyan transition-colors">{name}</h3>
        <p className="text-sm text-slate-400">{description}</p>
      </div>

      <div className="mt-auto">
        {isConnected ? (
          <NeonButton 
            variant="secondary" 
            className="w-full text-xs" 
            onClick={() => handleSync(id)}
            isLoading={syncingService === id}
            icon={syncingService === id ? undefined : <RefreshCw size={14} />}
          >
            {syncingService === id ? 'Syncing...' : 'Sync Data'}
          </NeonButton>
        ) : (
          <NeonButton 
            variant="primary" 
            className="w-full text-xs" 
            onClick={onConnectWorkspace}
            icon={<Link size={14} />}
          >
            Connect
          </NeonButton>
        )}
      </div>
    </GlassCard>
  );

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-white flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-neon-purple/10 flex items-center justify-center border border-neon-purple/30">
               <SettingsIcon className="text-neon-purple" size={20} />
             </div>
             Settings & Profile
          </h2>
          <p className="text-slate-400 text-sm mt-1">Manage account preferences and integrations</p>
        </div>
      </div>

      {/* Profile Section */}
      <GlassCard className="p-6 md:p-8">
         <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
               <UserIcon className="text-neon-cyan" size={24} />
               Profile & Account
            </h3>
            {!isEditing && (
              <NeonButton variant="secondary" className="px-4 py-2 text-xs" onClick={() => setIsEditing(true)}>
                Edit Profile
              </NeonButton>
            )}
         </div>

         {currentUser && (
           <div className="flex flex-col md:flex-row gap-8 items-start">
              {/* Avatar */}
              <div className="flex flex-col items-center gap-4">
                 <div className="w-24 h-24 rounded-full border-2 border-neon-cyan/50 p-1 relative">
                    <img 
                      src={isEditing ? editPhotoURL || currentUser.avatar : currentUser.avatar} 
                      alt="Profile" 
                      className="w-full h-full rounded-full object-cover bg-slate-800"
                    />
                    {isEditing && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full text-xs text-white opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
                        Preview
                      </div>
                    )}
                 </div>
              </div>

              {/* Fields */}
              <div className="flex-1 w-full space-y-4">
                 {isEditing ? (
                   <>
                     <CyberInput 
                       label="Display Name" 
                       value={editName} 
                       onChange={(e) => setEditName(e.target.value)} 
                     />
                     <CyberInput 
                       label="Avatar URL" 
                       value={editPhotoURL} 
                       onChange={(e) => setEditPhotoURL(e.target.value)} 
                     />
                     <div className="flex gap-3 pt-2">
                       <NeonButton onClick={handleUpdateProfile} icon={<Save size={16} />}>
                         Save Changes
                       </NeonButton>
                       <NeonButton variant="secondary" onClick={() => setIsEditing(false)}>
                         Cancel
                       </NeonButton>
                     </div>
                   </>
                 ) : (
                   <div className="space-y-4">
                     <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                       <p className="text-xs uppercase text-slate-500 font-bold mb-1">Display Name</p>
                       <p className="text-white font-display text-lg">{currentUser.name}</p>
                     </div>
                     <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                       <p className="text-xs uppercase text-slate-500 font-bold mb-1">Email Address</p>
                       <p className="text-slate-300 font-mono">{currentUser.email}</p>
                     </div>
                     {currentUser.photoFileName && (
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                          <p className="text-xs uppercase text-slate-500 font-bold mb-1">Uploaded Photo File</p>
                          <p className="text-slate-300 font-mono text-xs">{currentUser.photoFileName}</p>
                        </div>
                     )}
                   </div>
                 )}

                 {!isEditing && (
                   <div className="pt-6 border-t border-white/10 mt-6">
                     <h4 className="text-neon-danger font-bold text-sm mb-2 flex items-center gap-2">
                       <AlertTriangle size={16} /> Danger Zone
                     </h4>
                     <p className="text-slate-500 text-xs mb-4">Deleting your account is permanent and cannot be undone.</p>
                     <NeonButton variant="danger" onClick={handleDeleteAccount} icon={<Trash2 size={16} />}>
                       Delete Account
                     </NeonButton>
                   </div>
                 )}
              </div>
           </div>
         )}
      </GlassCard>

      <h3 className="text-xl font-bold text-white mt-8 mb-4 flex items-center gap-2">
         <Link className="text-neon-cyan" size={24} />
         Integrations
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ServiceCard 
          id="gmail"
          name="Gmail"
          icon={Mail}
          isConnected={workspaceConnection.services.gmail}
          description="Sync emails for lead context and communication history."
        />
        <ServiceCard 
          id="calendar"
          name="Google Calendar"
          icon={Calendar}
          isConnected={workspaceConnection.services.calendar}
          description="Sync meetings, calls, and schedule events."
        />
        <ServiceCard 
          id="drive"
          name="Google Drive"
          icon={HardDrive}
          isConnected={workspaceConnection.services.drive}
          description="Access transcript files and save generated proposals."
        />
        <ServiceCard 
          id="docs"
          name="Google Docs"
          icon={FileText}
          isConnected={workspaceConnection.services.docs}
          description="Read transcripts and content for analysis."
        />
        <ServiceCard 
          id="slides"
          name="Google Slides"
          icon={Presentation}
          isConnected={workspaceConnection.services.slides}
          description="Generate and export presentation decks."
        />
        <ServiceCard 
          id="sheets"
          name="Google Sheets"
          icon={Table}
          isConnected={workspaceConnection.services.sheets}
          description="Export lead data and structured reports."
        />
      </div>
    </div>
  );
};