import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  noPadding?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  hoverEffect = false,
  noPadding = false
}) => {
  return (
    <div 
      className={`
        relative overflow-hidden rounded-xl border border-white/5 bg-[#0E131A]/80 backdrop-blur-xl shadow-2xl
        ${hoverEffect ? 'transition-all duration-300 hover:border-neon-cyan/30 hover:shadow-[0_0_30px_rgba(0,232,255,0.1)] hover:-translate-y-1' : ''}
        ${noPadding ? '' : 'p-4 md:p-6'}
        ${className}
      `}
    >
      {/* Top Gradient Highlight */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-50" />
      
      {children}
    </div>
  );
};