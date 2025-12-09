import React from 'react';

export const OrbLoader: React.FC<{ size?: 'sm' | 'md' | 'lg', text?: string }> = ({ size = 'md', text }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-16 h-16',
    lg: 'w-24 h-24'
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className={`relative ${sizeClasses[size]} flex items-center justify-center`}>
        {/* Core */}
        <div className="absolute w-[60%] h-[60%] bg-neon-cyan rounded-full blur-md animate-pulse"></div>
        {/* Rings */}
        <div className="absolute w-full h-full border-2 border-neon-cyan/30 rounded-full animate-spin-slow"></div>
        <div className="absolute w-[80%] h-[80%] border border-neon-purple/50 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '4s' }}></div>
        <div className="absolute w-[120%] h-[120%] border border-transparent border-t-neon-cyan/20 border-b-neon-cyan/20 rounded-full animate-spin" style={{ animationDuration: '2s' }}></div>
      </div>
      {text && (
        <p className="text-neon-cyan font-mono text-sm animate-pulse tracking-widest">{text}</p>
      )}
    </div>
  );
};