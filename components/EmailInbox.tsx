
import React, { useState } from 'react';
import { Email, WorkspaceConnection } from '../types';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { Mail, RefreshCw, Link, Search, Check, AlertCircle, Paperclip, X, Download, File, ExternalLink, Calendar, Copy, FileText } from 'lucide-react';
import { CyberInput } from './ui/CyberInput';

interface EmailInboxProps {
  emails: Email[];
  onSync: () => Promise<void>;
  workspaceConnection: WorkspaceConnection;
  onConnectWorkspace: () => void;
}

export const EmailInbox: React.FC<EmailInboxProps> = ({ emails, onSync, workspaceConnection, onConnectWorkspace }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [synced, setSynced] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [idCopied, setIdCopied] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    await onSync();
    setIsSyncing(false);
    setSynced(true);
    setTimeout(() => setSynced(false), 3000);
  };

  const filteredEmails = emails.filter(email => 
    email.sender.toLowerCase().includes(searchTerm.toLowerCase()) || 
    email.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setIdCopied(true);
    setTimeout(() => setIdCopied(false), 2000);
  };

  // Extract Google Doc info if available
  const getGoogleDocInfo = (email: Email) => {
    if (!email.body) return null;
    const match = email.body.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9-_]+)/);
    if (match) {
      return {
        url: `https://${match[0]}`,
        id: match[1]
      };
    }
    return null;
  };

  const docInfo = selectedEmail ? getGoogleDocInfo(selectedEmail) : null;

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-neon-purple/10 flex items-center justify-center border border-neon-purple/30">
               <Mail className="text-neon-purple" size={20} />
             </div>
             Gemini Notes Inbox
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
             {workspaceConnection.isConnected ? 'Secure Link Established • gemini-notes@google.com' : 'Offline Node'}
          </p>
        </div>
        
        <div className="flex gap-3">
            <NeonButton 
              variant={synced ? 'success' : 'primary'} 
              onClick={workspaceConnection.isConnected ? handleSync : onConnectWorkspace} 
              isLoading={isSyncing}
              icon={synced ? <Check size={18} /> : workspaceConnection.isConnected ? <RefreshCw size={18} /> : <Link size={18} />}
            >
              {synced ? 'Synced' : workspaceConnection.isConnected ? 'Sync Notes' : 'Connect Gmail'}
            </NeonButton>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
          {/* Email List */}
          <div className="flex-1 space-y-4">
             {/* Search Bar */}
             <div className="relative">
                <CyberInput 
                  label="Filter Transmissions..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
                <Search className="absolute left-4 top-4 text-slate-500" size={18} />
             </div>

             {/* Emails */}
             <div className="space-y-3">
                {emails.length === 0 ? (
                  <GlassCard className="text-center py-16 opacity-70">
                    <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <Mail size={32} className="text-slate-400 dark:text-slate-500" />
                    </div>
                    <p className="text-slate-500 font-display text-lg">No Gemini Notes Found</p>
                    <p className="text-slate-600 dark:text-slate-500 text-xs mt-1">
                      {workspaceConnection.isConnected 
                        ? "Scanning for 'gemini-notes@google.com'..." 
                        : "Connect workspace to retrieve meeting transcripts."}
                    </p>
                  </GlassCard>
                ) : filteredEmails.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">No matches found for filter.</div>
                ) : (
                    filteredEmails.map((email, index) => (
                       <div key={email.id} className="group animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                          <GlassCard 
                            className={`
                              relative cursor-pointer transition-all duration-300 hover:border-neon-purple/50 hover:shadow-[0_0_20px_rgba(177,0,255,0.15)]
                              ${!email.isRead ? 'border-l-4 border-l-neon-cyan bg-white dark:bg-white/5' : 'border-l-4 border-l-transparent'}
                            `}
                            noPadding
                          >
                             <div className="p-4 md:p-5 flex gap-4 items-start" onClick={() => setSelectedEmail(email)}>
                                {/* Avatar */}
                                <div className="shrink-0 relative">
                                   <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white ${!email.isRead ? 'bg-neon-cyan text-black' : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400'}`}>
                                      {email.sender.charAt(0).toUpperCase()}
                                   </div>
                                   {!email.isRead && (
                                     <div className="absolute -top-1 -right-1 w-3 h-3 bg-neon-cyan rounded-full shadow-[0_0_10px_#00E8FF] animate-pulse"></div>
                                   )}
                                </div>

                                <div className="flex-1 min-w-0">
                                   <div className="flex justify-between items-start mb-1">
                                      <h4 className={`text-sm md:text-base truncate pr-4 ${!email.isRead ? 'text-gray-900 dark:text-white font-bold' : 'text-slate-600 dark:text-slate-300 font-medium'}`}>
                                        {email.sender}
                                      </h4>
                                      <span className="text-[10px] text-slate-500 font-mono shrink-0 whitespace-nowrap">
                                        {new Date(email.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                   </div>
                                   <p className={`text-sm mb-1 truncate ${!email.isRead ? 'text-neon-cyan' : 'text-slate-500 dark:text-slate-400'}`}>
                                      {email.subject}
                                   </p>
                                   <div className="flex items-center gap-2">
                                     <p className="text-xs text-slate-500 dark:text-slate-500 line-clamp-1 leading-relaxed flex-1">
                                        {email.snippet.replace(/&#39;/g, "'").replace(/&quot;/g, '"')}
                                     </p>
                                     {email.attachments.length > 0 && (
                                       <span className="flex items-center gap-1 text-[10px] text-neon-purple bg-neon-purple/10 px-1.5 py-0.5 rounded border border-neon-purple/20">
                                         <Paperclip size={10} /> {email.attachments.length}
                                       </span>
                                     )}
                                   </div>
                                </div>
                             </div>
                          </GlassCard>
                       </div>
                    ))
                )}
             </div>
          </div>
          
          {/* Mini Sidebar / Stats */}
          <div className="lg:w-72 space-y-4">
             <GlassCard className="bg-slate-100 dark:bg-[#0E131A]/90 p-5">
                <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500 mb-4">Inbox Analytics</h3>
                <div className="grid grid-cols-2 gap-4">
                   <div className="p-3 rounded bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5">
                      <span className="block text-2xl font-display font-bold text-gray-900 dark:text-white">{emails.filter(e => !e.isRead).length}</span>
                      <span className="text-[10px] text-neon-cyan uppercase font-bold">Unread</span>
                   </div>
                   <div className="p-3 rounded bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5">
                      <span className="block text-2xl font-display font-bold text-slate-500 dark:text-slate-400">{emails.length}</span>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Total</span>
                   </div>
                </div>
             </GlassCard>

             {!workspaceConnection.isConnected && (
                <div className="p-4 rounded-xl border border-neon-danger/30 bg-neon-danger/5 flex items-start gap-3">
                   <AlertCircle className="text-neon-danger shrink-0 mt-0.5" size={16} />
                   <div>
                      <h4 className="text-sm font-bold text-neon-danger mb-1">Connection Offline</h4>
                      <p className="text-xs text-slate-400">Sync is disabled. Please connect your Workspace account to retrieve live transmissions.</p>
                   </div>
                </div>
             )}
          </div>
      </div>

      {/* Email Expansion Modal */}
      {selectedEmail && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
           {/* Backdrop */}
           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedEmail(null)}></div>
           
           <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col animate-scale-in">
             <GlassCard className="flex flex-col h-full overflow-hidden border border-neon-cyan/20 shadow-[0_0_50px_rgba(0,232,255,0.1)] bg-white dark:bg-[#0E131A]" noPadding>
                
                {/* Header */}
                <div className="flex justify-between items-start p-6 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0E131A]">
                   <div className="flex-1 mr-8">
                      <h3 className="text-xl md:text-2xl font-display font-bold text-gray-900 dark:text-white mb-3 leading-tight">{selectedEmail.subject}</h3>
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-neon-cyan text-black flex items-center justify-center font-bold text-sm">
                           {selectedEmail.sender.charAt(0).toUpperCase()}
                         </div>
                         <div>
                            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{selectedEmail.sender}</p>
                            <p className="text-xs text-slate-500 flex items-center gap-2">
                               <span className="text-neon-cyan/80">gemini-notes@google.com</span>
                               <span>•</span>
                               <span>{new Date(selectedEmail.date).toLocaleString()}</span>
                            </p>
                         </div>
                      </div>
                   </div>
                   <button 
                     onClick={() => setSelectedEmail(null)}
                     className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                   >
                     <X size={24} />
                   </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-white dark:bg-dark-bg/50">
                   
                   {/* Gemini Doc Attachment Special Section */}
                   {docInfo && (
                     <div className="mb-8 bg-gradient-to-r from-neon-cyan/5 to-transparent border border-neon-cyan/30 rounded-xl p-4 md:p-6 animate-slide-up relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                           <FileText size={100} className="text-neon-cyan" />
                        </div>
                        
                        <div className="relative z-10">
                           <div className="flex items-center gap-3 mb-4">
                              <div className="w-10 h-10 rounded-lg bg-neon-cyan/20 flex items-center justify-center text-neon-cyan border border-neon-cyan/40 shadow-[0_0_10px_rgba(0,232,255,0.2)]">
                                 <FileText size={20} />
                              </div>
                              <div>
                                 <h4 className="text-gray-900 dark:text-white font-bold text-sm md:text-base">Gemini Transcript Detected</h4>
                                 <p className="text-xs text-slate-500 dark:text-slate-400">Google Doc Link extracted from message</p>
                              </div>
                           </div>

                           {/* Link Section */}
                           <div className="mb-5">
                              <label className="text-[10px] uppercase font-bold text-slate-500 mb-2 block">Document Link</label>
                              <a 
                                href={docInfo.url} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="flex items-center gap-2 text-neon-cyan text-sm hover:underline break-all bg-slate-100 dark:bg-black/30 p-2 rounded border border-slate-200 dark:border-white/5 hover:border-neon-cyan/30 transition-colors"
                              >
                                 <ExternalLink size={14} className="shrink-0" />
                                 <span className="truncate">{docInfo.url}</span>
                              </a>
                           </div>

                           {/* ID Extraction Section */}
                           <div className="bg-slate-50 dark:bg-[#0E131A] rounded-lg p-4 border border-slate-200 dark:border-white/10 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between shadow-inner">
                              <div className="min-w-0 flex-1">
                                 <label className="text-[10px] uppercase font-bold text-slate-500 mb-1.5 block">Transcript ID (For Proposal Gen)</label>
                                 <div className="font-mono text-gray-900 dark:text-white text-sm md:text-lg tracking-wider truncate select-all bg-white dark:bg-black/50 p-2 rounded border border-slate-200 dark:border-white/5">
                                   {docInfo.id}
                                 </div>
                              </div>
                              <NeonButton 
                                 variant="secondary" 
                                 className="shrink-0 w-full md:w-auto mt-2 md:mt-0" 
                                 onClick={() => handleCopyId(docInfo.id)}
                                 icon={idCopied ? <Check size={14}/> : <Copy size={14}/>}
                              >
                                 {idCopied ? 'Copied' : 'Copy ID'}
                              </NeonButton>
                           </div>
                        </div>
                     </div>
                   )}

                   {/* Body */}
                   <div className="prose prose-sm max-w-none mb-8 text-slate-700 dark:text-slate-300 prose-headings:text-gray-900 dark:prose-headings:text-white prose-strong:text-gray-900 dark:prose-strong:text-white">
                      {selectedEmail.body ? (
                        <div dangerouslySetInnerHTML={{ __html: selectedEmail.body }} />
                      ) : (
                        <p className="text-slate-400 italic">No content available for this message.</p>
                      )}
                   </div>

                   {/* Attachments */}
                   {selectedEmail.attachments.length > 0 && (
                      <div className="border-t border-slate-200 dark:border-white/10 pt-6">
                         <h4 className="text-xs uppercase tracking-wider font-bold text-slate-500 mb-4 flex items-center gap-2">
                           <Paperclip size={14} /> Attachments ({selectedEmail.attachments.length})
                         </h4>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {selectedEmail.attachments.map(att => (
                               <div key={att.id} className="group flex items-center gap-4 p-3 rounded-lg bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 hover:border-neon-cyan/50 hover:bg-neon-cyan/5 transition-all cursor-pointer">
                                  <div className="w-10 h-10 rounded bg-white dark:bg-white/5 flex items-center justify-center text-neon-cyan shrink-0">
                                    <File size={20} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                     <p className="text-sm font-medium text-gray-900 dark:text-slate-200 truncate group-hover:text-neon-cyan transition-colors">{att.filename}</p>
                                     <p className="text-[10px] text-slate-500">{formatFileSize(att.size)} • {att.mimeType.split('/')[1]?.toUpperCase() || 'FILE'}</p>
                                  </div>
                                  <button className="p-2 text-slate-500 hover:text-gray-900 dark:hover:text-white transition-colors" title="Download (Mock)">
                                    <Download size={16} />
                                  </button>
                               </div>
                            ))}
                         </div>
                      </div>
                   )}
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0E131A] flex justify-end gap-3">
                   <NeonButton variant="secondary" onClick={() => setSelectedEmail(null)}>
                     Close
                   </NeonButton>
                   <NeonButton icon={<ExternalLink size={16} />} onClick={() => window.open(`https://mail.google.com/mail/u/0/#inbox/${selectedEmail.threadId}`, '_blank')}>
                     Open in Gmail
                   </NeonButton>
                </div>

             </GlassCard>
           </div>
        </div>
      )}
    </div>
  );
};
