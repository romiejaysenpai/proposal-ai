import React, { useState, useEffect } from 'react';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { WorkspaceConnection, User, SubscriptionPlan, PaymentRecord } from '../types';
import { authService } from '../services/authService';
import { stripeService } from '../services/stripeService';
import { 
  Settings as SettingsIcon, 
  Mail, 
  Calendar, 
  CheckCircle, 
  RefreshCw, 
  Link, 
  User as UserIcon,
  Save,
  Moon,
  Sun,
  Upload,
  CreditCard,
  Rocket,
  Shield,
  ArrowRight,
  Receipt,
  Clock,
  ExternalLink,
  History,
  HardDrive,
  AlertTriangle,
  Info,
  ShieldAlert,
  Terminal
} from 'lucide-react';
import { CyberInput } from './ui/CyberInput';
import { PricingModal } from './PricingModal';
import { OrbLoader } from './ui/OrbLoader';

interface SettingsProps {
  user: User;
  onUpdateUser: (user: User) => void;
  workspaceConnection: WorkspaceConnection;
  onConnectWorkspace: () => void;
  onDisconnect: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ 
  user,
  onUpdateUser,
  workspaceConnection, 
  onConnectWorkspace,
  onDisconnect,
  theme,
  toggleTheme
}) => {
  const [syncingService, setSyncingService] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editPhotoURL, setEditPhotoURL] = useState(user.avatar);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const [paymentRecord, setPaymentRecord] = useState<PaymentRecord | null>(null);
  const [isLoadingPayment, setIsLoadingPayment] = useState(false);

  useEffect(() => {
    setEditName(user.name);
    setEditPhotoURL(user.avatar);
  }, [user]);

  useEffect(() => {
    if (user.paymentId) {
      loadPaymentDetails();
    }
  }, [user.paymentId]);

  const loadPaymentDetails = async () => {
    if (!user.paymentId) return;
    setIsLoadingPayment(true);
    try {
      const record = await stripeService.getPaymentRecord(user.id, user.paymentId);
      setPaymentRecord(record);
    } catch (e) {
      console.error("Failed to load payment details", e);
    } finally {
      setIsLoadingPayment(false);
    }
  };

  const handleUpgrade = (plan: SubscriptionPlan) => {
    let limit = 1;
    if (plan === SubscriptionPlan.PRO) limit = 15;
    if (plan === SubscriptionPlan.ENTERPRISE) limit = 10000;

    const updatedUser = {
      ...user,
      subscription: {
        ...user.subscription!,
        plan: plan,
        proposalsLimit: limit
      }
    };
    onUpdateUser(updatedUser);
    setIsPricingOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile(file);
      setEditPhotoURL(URL.createObjectURL(file));
    }
  };

  const handleUpdateProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      let finalPhotoURL = editPhotoURL;
      if (photoFile) {
         finalPhotoURL = await authService.uploadProfilePhoto(user.id, photoFile);
      }
      const updatedUser = await authService.updateUserProfile(user.id, editName, finalPhotoURL, photoFile ? photoFile.name : user.photoFileName);
      onUpdateUser({ ...updatedUser, subscription: user.subscription });
      setIsEditing(false);
      setPhotoFile(null);
    } catch (e: any) {
      alert(e.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto pb-20">
      
      {isPricingOpen && (
        <PricingModal 
          userId={user.id}
          currentPlan={user.subscription!.plan} 
          onUpgrade={handleUpgrade} 
          onClose={() => setIsPricingOpen(false)} 
        />
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-neon-purple/10 flex items-center justify-center border border-neon-purple/30">
               <SettingsIcon className="text-neon-purple" size={20} />
             </div>
             Settings
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1 font-medium">Manage your account and billing</p>
        </div>

        <div className="flex items-center gap-3 bg-white dark:bg-black/30 p-1.5 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm backdrop-blur-md">
          <button 
            onClick={theme === 'dark' ? toggleTheme : undefined} 
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${theme === 'light' ? 'bg-slate-200 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Sun size={16} /> Light
          </button>
          <button 
            onClick={theme === 'light' ? toggleTheme : undefined} 
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${theme === 'dark' ? 'bg-gray-800 text-white shadow-lg ring-1 ring-white/10' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Moon size={16} /> Dark
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="p-6 md:p-8">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserIcon className="text-cyan-600 dark:text-neon-cyan" size={24} />
                Profile Details
              </h3>
              {!isEditing && (
                <NeonButton variant="secondary" className="px-4 py-2 text-xs" onClick={() => setIsEditing(true)}>
                  Edit Profile
                </NeonButton>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="flex flex-col items-center gap-4">
                 <div className="w-24 h-24 rounded-full border-2 border-slate-200 dark:border-neon-cyan/50 p-1 relative group">
                    <img 
                      src={editPhotoURL || user.avatar} 
                      alt="Profile" 
                      className="w-full h-full rounded-full object-cover bg-slate-100 dark:bg-slate-800"
                    />
                    {isEditing && (
                      <label className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <Upload size={20} className="text-white mb-1" />
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                      </label>
                    )}
                 </div>
              </div>

              <div className="flex-1 w-full space-y-4">
                 {isEditing ? (
                   <>
                     <CyberInput label="Full Name" value={editName} onChange={(e) => setEditName(e.target.value)} />
                     <div className="flex gap-3 pt-2">
                       <NeonButton onClick={handleUpdateProfile} icon={<Save size={16} />} isLoading={isSaving}>Save Changes</NeonButton>
                       <NeonButton variant="secondary" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancel</NeonButton>
                     </div>
                   </>
                 ) : (
                   <div className="space-y-4">
                     <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg p-4">
                       <p className="text-xs uppercase text-slate-500 font-bold mb-1">Name</p>
                       <p className="text-slate-900 dark:text-white font-display text-lg">{user.name}</p>
                     </div>
                     <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg p-4">
                       <p className="text-xs uppercase text-slate-500 font-bold mb-1">Email Address</p>
                       <p className="text-slate-700 dark:text-slate-300 font-mono">{user.email}</p>
                     </div>
                   </div>
                 )}
              </div>
           </div>
          </GlassCard>

          <GlassCard className="p-6 md:p-8 border-slate-200 dark:border-neon-cyan/30">
             <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <History className="text-cyan-600 dark:text-neon-cyan" size={24} />
                  Billing History
                </h3>
                {isLoadingPayment && <OrbLoader size="sm" />}
             </div>

             {paymentRecord ? (
               <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="p-4 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5">
                        <span className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Transaction ID</span>
                        <p className="font-mono text-xs text-slate-700 dark:text-slate-300 truncate">{paymentRecord.id}</p>
                     </div>
                     <div className="p-4 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5">
                        <span className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Date</span>
                        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                           {paymentRecord.created ? new Date(paymentRecord.created.seconds * 1000).toLocaleString() : 'Recent Payment'}
                        </p>
                     </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                       <thead>
                          <tr className="border-b border-slate-200 dark:border-white/5">
                             <th className="py-3 px-2 text-slate-500 uppercase text-[10px] font-bold">Details</th>
                             <th className="py-3 px-2 text-slate-500 uppercase text-[10px] font-bold">Amount</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-200 dark:divide-white/5 font-medium">
                          <tr>
                             <td className="py-4 px-2 text-slate-600 dark:text-slate-400">Current Plan</td>
                             <td className="py-4 px-2 font-bold text-slate-900 dark:text-white">{user.subscription?.plan}</td>
                          </tr>
                          <tr>
                             <td className="py-4 px-2 text-slate-600 dark:text-slate-400">Total Paid</td>
                             <td className="py-4 px-2">
                                <span className="text-cyan-600 dark:text-neon-cyan font-display font-bold text-lg">
                                  {paymentRecord.amount.toFixed(2)}
                                </span>
                                <span className="text-slate-500 ml-1 uppercase text-xs">{paymentRecord.currency}</span>
                             </td>
                          </tr>
                          <tr>
                             <td className="py-4 px-2 text-slate-600 dark:text-slate-400">Status</td>
                             <td className="py-4 px-2">
                                <div className="flex items-center gap-2">
                                   <div className={`w-2 h-2 rounded-full animate-pulse ${paymentRecord.status === 'succeeded' ? 'bg-neon-green' : 'bg-neon-danger'}`}></div>
                                   <span className="capitalize font-bold text-slate-900 dark:text-white">{paymentRecord.status}</span>
                                </div>
                             </td>
                          </tr>
                       </tbody>
                    </table>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4 pt-4">
                     {paymentRecord.receipt_url && (
                        <NeonButton 
                          variant="secondary" 
                          className="flex-1 text-xs" 
                          onClick={() => window.open(paymentRecord.receipt_url, '_blank')}
                          icon={<Receipt size={16} />}
                        >
                           View Invoice
                        </NeonButton>
                     )}
                  </div>
               </div>
             ) : (
               <div className="py-12 text-center bg-slate-50 dark:bg-black/20 rounded-xl border border-dashed border-slate-300 dark:border-white/10">
                  <Clock size={32} className="mx-auto text-slate-400 mb-3 opacity-30" />
                  <p className="text-slate-500 text-sm font-medium">No payment history found.</p>
               </div>
             )}
          </GlassCard>
        </div>

        <div className="lg:col-span-1">
          <GlassCard className="h-full border-slate-200 dark:border-neon-purple/30 bg-gradient-to-br from-slate-100 to-white dark:from-neon-purple/10 dark:to-transparent relative overflow-hidden flex flex-col">
             <div className="absolute top-0 right-0 p-4 opacity-5">
               <CreditCard size={120} className="text-neon-purple rotate-12" />
             </div>
             
             <div className="relative z-10 flex-1">
                <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                  <CreditCard className="text-neon-purple" size={20} />
                  Subscription
                </h3>

                <div className="bg-slate-200/50 dark:bg-black/40 rounded-2xl p-6 border border-slate-300 dark:border-white/5 mb-6">
                   <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Plan</span>
                      <div className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${user.subscription?.plan === SubscriptionPlan.STARTER ? 'bg-slate-500 text-white' : 'bg-neon-purple text-white shadow-[0_0_10px_rgba(177,0,255,0.4)]'}`}>
                         {user.subscription?.plan}
                      </div>
                   </div>
                   <p className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4">
                     {user.subscription?.plan === SubscriptionPlan.STARTER ? 'Free' : user.subscription?.plan === SubscriptionPlan.PRO ? '$19/mo' : '$79/mo'}
                   </p>
                   
                   <div className="space-y-4">
                      <div>
                         <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">
                            <span>Credits</span>
                            <span>{user.subscription?.plan === SubscriptionPlan.ENTERPRISE ? 'Unlimited' : `${user.subscription?.proposalsUsed} / ${user.subscription?.proposalsLimit}`}</span>
                         </div>
                         <div className="w-full h-1.5 bg-slate-300 dark:bg-white/5 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-neon-purple shadow-[0_0_10px_rgba(177,0,255,0.6)]" 
                              style={{ width: `${user.subscription?.plan === SubscriptionPlan.ENTERPRISE ? 0 : (user.subscription!.proposalsUsed / user.subscription!.proposalsLimit) * 100}%` }}
                            ></div>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="space-y-3">
                   {user.subscription?.plan !== SubscriptionPlan.ENTERPRISE && (
                     <NeonButton 
                       onClick={() => setIsPricingOpen(true)}
                       variant="primary" 
                       className="w-full !bg-neon-purple border-neon-purple shadow-[0_0_20px_rgba(177,0,255,0.4)]"
                       icon={<Rocket size={16} />}
                     >
                       Upgrade Plan
                     </NeonButton>
                   )}
                   <button onClick={onDisconnect} className="w-full py-2 text-xs text-red-600 dark:text-neon-danger hover:underline font-bold transition-colors flex items-center justify-center gap-2 mt-4">
                      Sign Out All Devices
                   </button>
                </div>
             </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};