
import React, { useState, useEffect } from 'react';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { CyberInput } from './ui/CyberInput';
import { FileRecord, User } from '../types';
import { fileService } from '../services/fileService';
import { getQuickInsight } from '../services/geminiService';
import { Upload, FileText, Trash2, Download, Sparkles, FolderOpen, Save, X } from 'lucide-react';
import { OrbLoader } from './ui/OrbLoader';

interface FilesViewProps {
  user: User;
}

export const FilesView: React.FC<FilesViewProps> = ({ user }) => {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [aiProcessing, setAiProcessing] = useState<string | null>(null);

  useEffect(() => {
    loadFiles();
  }, [user.id]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const fetchedFiles = await fileService.getUserFiles(user.id);
      setFiles(fetchedFiles);
    } catch (e) {
      console.error("Failed to load files", e);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setUploading(true);
    try {
      const file = fileList[0];
      const newFile = await fileService.uploadFile(file, user.id);
      setFiles(prev => [newFile, ...prev]);
    } catch (e) {
      alert("Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (file: FileRecord) => {
    if (!confirm(`Are you sure you want to delete ${file.name}?`)) return;
    
    try {
      await fileService.deleteFile(file.id, file.path, user.id);
      setFiles(prev => prev.filter(f => f.id !== file.id));
    } catch (e) {
      alert("Failed to delete file");
    }
  };

  const handleGenerateSummary = async (file: FileRecord) => {
    setAiProcessing(file.id);
    try {
      // For now, we simulate reading the file content or use filename as context
      // In a real app, we would fetch the text content from the URL
      const prompt = `Generate a concise summary and 3 key insights for a file named "${file.name}". Assume it is a business document related to ${file.type}.`;
      
      const summary = await getQuickInsight(prompt);
      
      await fileService.updateFileMetadata(user.id, file.id, { aiSummary: summary });
      setFiles(prev => prev.map(f => f.id === file.id ? { ...f, aiSummary: summary } : f));
    } catch (e) {
      console.error(e);
      alert("Failed to generate AI summary");
    } finally {
      setAiProcessing(null);
    }
  };

  const startEditing = (file: FileRecord) => {
    setEditingFile(file.id);
    setEditNotes(file.notes || '');
  };

  const saveNotes = async (fileId: string) => {
    try {
      await fileService.updateFileMetadata(user.id, fileId, { notes: editNotes });
      setFiles(prev => prev.map(f => f.id === fileId ? { ...f, notes: editNotes } : f));
      setEditingFile(null);
    } catch (e) {
      alert("Failed to save notes");
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-neon-purple/10 flex items-center justify-center border border-neon-purple/30">
               <FolderOpen className="text-neon-purple" size={20} />
             </div>
             Files & History
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage uploads, transcripts, and generated assets</p>
        </div>
      </div>

      {/* Upload Area */}
      <div 
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300
          ${dragActive ? 'border-neon-cyan bg-neon-cyan/5' : 'border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 hover:border-slate-400 dark:hover:border-white/20'}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          id="file-upload" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          onChange={(e) => handleFileUpload(e.target.files)}
          disabled={uploading}
        />
        {uploading ? (
           <OrbLoader size="sm" text="UPLOADING..." />
        ) : (
           <div className="pointer-events-none">
             <div className="w-12 h-12 rounded-full bg-neon-cyan/10 flex items-center justify-center mx-auto mb-4 text-neon-cyan">
               <Upload size={24} />
             </div>
             <p className="text-gray-900 dark:text-white font-medium">Click to upload or drag and drop</p>
             <p className="text-slate-500 text-sm mt-1">PDF, DOCX, TXT (Max 10MB)</p>
           </div>
        )}
      </div>

      {/* Files List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12">
            <OrbLoader size="sm" />
          </div>
        ) : files.length === 0 ? (
          <GlassCard className="text-center py-12 opacity-70">
            <p className="text-slate-500">No files uploaded yet.</p>
          </GlassCard>
        ) : (
          files.map((file) => (
            <GlassCard key={file.id} className="group relative overflow-hidden transition-all duration-300 hover:border-neon-cyan/30">
               <div className="flex flex-col md:flex-row gap-6">
                  {/* Icon & Basic Info */}
                  <div className="flex items-start gap-4 md:w-1/3">
                     <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0">
                       <FileText className="text-neon-purple" size={24} />
                     </div>
                     <div className="overflow-hidden">
                       <h3 className="text-gray-900 dark:text-white font-bold truncate" title={file.name}>{file.name}</h3>
                       <p className="text-slate-500 text-xs mt-1">
                         {(file.size / 1024 / 1024).toFixed(2)} MB • {new Date(file.createdAt).toLocaleDateString()}
                       </p>
                       <div className="flex gap-2 mt-3">
                          <a 
                            href={file.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-neon-cyan text-xs hover:underline flex items-center gap-1"
                          >
                            <Download size={12} /> Download
                          </a>
                          <button 
                             onClick={() => handleDelete(file)}
                             className="text-neon-danger text-xs hover:underline flex items-center gap-1"
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                       </div>
                     </div>
                  </div>

                  {/* AI Summary Section */}
                  <div className="flex-1 bg-slate-100 dark:bg-black/20 rounded-lg p-4 border border-slate-200 dark:border-white/5 relative">
                     <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                          <Sparkles size={10} className="text-neon-cyan" /> AI Summary
                        </span>
                        {!file.aiSummary && !aiProcessing && (
                          <button 
                            onClick={() => handleGenerateSummary(file)}
                            className="text-[10px] text-neon-cyan hover:text-white border border-neon-cyan/30 px-2 py-0.5 rounded hover:bg-neon-cyan/10 transition-colors"
                          >
                            Generate
                          </button>
                        )}
                     </div>
                     
                     {aiProcessing === file.id ? (
                        <div className="flex items-center gap-2 text-xs text-neon-cyan animate-pulse">
                           <Sparkles size={12} /> Analyzing content...
                        </div>
                     ) : file.aiSummary ? (
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{file.aiSummary}</p>
                     ) : (
                        <p className="text-xs text-slate-500 dark:text-slate-600 italic">No summary generated.</p>
                     )}
                  </div>

                  {/* Notes Section */}
                  <div className="flex-1 bg-slate-100 dark:bg-black/20 rounded-lg p-4 border border-slate-200 dark:border-white/5">
                     <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase font-bold text-slate-500">Notes</span>
                        {editingFile === file.id ? (
                          <div className="flex gap-2">
                            <button onClick={() => saveNotes(file.id)} className="text-neon-green hover:text-white"><Save size={12}/></button>
                            <button onClick={() => setEditingFile(null)} className="text-slate-500 hover:text-white"><X size={12}/></button>
                          </div>
                        ) : (
                          <button onClick={() => startEditing(file)} className="text-[10px] text-slate-500 hover:text-gray-900 dark:hover:text-white">Edit</button>
                        )}
                     </div>
                     
                     {editingFile === file.id ? (
                       <textarea 
                         value={editNotes}
                         onChange={(e) => setEditNotes(e.target.value)}
                         className="w-full bg-transparent text-xs text-gray-900 dark:text-slate-300 outline-none border-b border-slate-300 dark:border-white/10 focus:border-neon-cyan h-16 resize-none"
                         autoFocus
                       />
                     ) : (
                       <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed min-h-[40px]">
                         {file.notes || <span className="text-slate-500 dark:text-slate-600 italic">Add notes...</span>}
                       </p>
                     )}
                  </div>
               </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
};
