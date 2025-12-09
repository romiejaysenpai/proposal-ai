import React, { useState } from 'react';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { CyberInput } from './ui/CyberInput';
import { OrbLoader } from './ui/OrbLoader';
import { Video, Play, Download, Sparkles, AlertTriangle } from 'lucide-react';
import { generateVideo } from '../services/geminiService';
import { GeneratedVideo } from '../types';

export const VideoStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [loading, setLoading] = useState(false);
  const [video, setVideo] = useState<GeneratedVideo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setLoading(true);
    setError(null);
    setVideo(null);

    try {
      const url = await generateVideo(prompt, aspectRatio);
      
      const newVideo: GeneratedVideo = {
        id: `vid-${Date.now()}`,
        prompt,
        url,
        aspectRatio,
        createdAt: new Date().toISOString()
      };
      
      setVideo(newVideo);
    } catch (e: any) {
      console.error("Video Generation Error:", e);
      setError(e.message || "Failed to generate video. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-white flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-neon-purple/10 flex items-center justify-center border border-neon-purple/30">
               <Video className="text-neon-purple" size={20} />
             </div>
             Veo Video Studio
          </h2>
          <p className="text-slate-400 text-sm mt-1">Generative Video AI • Veo 3.1 Fast</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Controls Panel */}
        <div className="lg:col-span-1 space-y-6">
          <GlassCard className="h-full flex flex-col">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Sparkles size={16} className="text-neon-cyan" />
              Configuration
            </h3>

            <div className="space-y-6 flex-1">
              <div>
                <label className="text-xs uppercase tracking-wider font-bold text-slate-500 mb-2 block">Prompt</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full bg-dark-bg/50 border border-white/10 rounded-lg p-4 text-white focus:border-neon-purple focus:shadow-[0_0_15px_rgba(177,0,255,0.2)] outline-none transition-all resize-none h-40 text-sm leading-relaxed"
                  placeholder="Describe your video vision... e.g. A neon hologram of a cat driving at top speed"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider font-bold text-slate-500 mb-2 block">Aspect Ratio</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setAspectRatio('16:9')}
                    className={`p-3 rounded-lg border text-sm font-medium transition-all ${aspectRatio === '16:9' ? 'bg-neon-purple/20 border-neon-purple text-white' : 'bg-transparent border-white/10 text-slate-400 hover:border-white/20'}`}
                  >
                    Landscape (16:9)
                  </button>
                  <button
                    onClick={() => setAspectRatio('9:16')}
                    className={`p-3 rounded-lg border text-sm font-medium transition-all ${aspectRatio === '9:16' ? 'bg-neon-purple/20 border-neon-purple text-white' : 'bg-transparent border-white/10 text-slate-400 hover:border-white/20'}`}
                  >
                    Portrait (9:16)
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <NeonButton 
                onClick={handleGenerate} 
                className="w-full"
                disabled={loading || !prompt}
                isLoading={loading}
                icon={<Video size={18} />}
              >
                {loading ? 'Rendering...' : 'Generate Video'}
              </NeonButton>
              {error && (
                <div className="mt-4 p-3 bg-neon-danger/10 border border-neon-danger/20 rounded text-neon-danger text-xs flex items-start gap-2">
                   <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                   {error}
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <GlassCard className="h-full min-h-[500px] flex items-center justify-center relative overflow-hidden bg-black/40">
            {loading ? (
              <div className="text-center">
                <OrbLoader size="lg" text="GENERATING VIDEO" />
                <p className="text-slate-500 text-xs mt-4 animate-pulse">This may take a minute...</p>
              </div>
            ) : video ? (
              <div className="w-full h-full flex flex-col">
                 <div className="flex-1 relative flex items-center justify-center p-4">
                    <video 
                      src={video.url} 
                      controls 
                      autoPlay 
                      loop 
                      className="max-h-full max-w-full rounded-lg shadow-2xl border border-white/10"
                    />
                 </div>
                 <div className="p-4 border-t border-white/10 flex justify-between items-center bg-[#0E131A]">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Generated Result</p>
                      <p className="text-white text-sm truncate max-w-md">{video.prompt}</p>
                    </div>
                    <a 
                      href={video.url} 
                      download={`veo-generation-${video.id}.mp4`}
                      className="flex items-center gap-2 px-4 py-2 rounded bg-white/5 hover:bg-white/10 text-white text-sm transition-colors border border-white/10"
                    >
                      <Download size={16} />
                      Download
                    </a>
                 </div>
              </div>
            ) : (
              <div className="text-center opacity-30">
                <div className="w-24 h-24 rounded-full border-2 border-dashed border-slate-500 flex items-center justify-center mx-auto mb-4">
                  <Play size={40} className="text-slate-500 ml-2" />
                </div>
                <p className="text-slate-400 font-display text-lg">Ready to Generate</p>
                <p className="text-slate-600 text-sm">Enter a prompt to start dreaming</p>
              </div>
            )}
          </GlassCard>
        </div>

      </div>
    </div>
  );
};
