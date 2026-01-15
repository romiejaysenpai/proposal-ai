
import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  noPadding?: boolean;
  noOverflow?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  hoverEffect = false,
  noPadding = false,
  noOverflow = false
}) => {
  return (
    <div 
      className={`
        relative rounded-xl border 
        bg-white/90 dark:bg-[#0E131A]/80 
        border-slate-300 dark:border-white/10 
        backdrop-blur-2xl shadow-xl dark:shadow-2xl
        transition-all duration-500 ease-out
        ${noOverflow ? 'overflow-hidden' : ''}
        ${hoverEffect ? 'hover:border-neon-cyan/50 dark:hover:border-neon-cyan/30 hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_0_30px_rgba(0,232,255,0.15)] hover:-translate-y-2' : ''}
        ${noPadding ? '' : 'p-4 md:p-8'}
        ${className}
      `}
    >
      {/* Holographic Glare Overlay - only visible on hover if hoverEffect is on */}
      {hoverEffect && (
        <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-white/30 via-transparent to-white/5 dark:from-white/10 dark:via-transparent dark:to-transparent z-0" />
      )}
      
      {/* Top Gradient Highlight */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-400/30 dark:via-white/20 to-transparent opacity-100" />
      
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};
