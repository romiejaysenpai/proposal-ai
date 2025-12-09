import React from 'react';

interface CyberInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const CyberInput: React.FC<CyberInputProps> = ({ label, className = '', ...props }) => {
  return (
    <div className="relative group">
      <input
        {...props}
        className={`
          peer w-full bg-dark-bg/50 border border-white/10 rounded-lg px-4 py-3 pt-5 pb-2 text-white 
          outline-none transition-all duration-300
          focus:border-neon-cyan focus:shadow-[0_0_15px_rgba(0,232,255,0.15)] 
          placeholder-transparent
          ${className}
        `}
        placeholder={label}
      />
      <label 
        className="
          absolute left-4 top-1 text-[10px] uppercase tracking-wider font-bold text-slate-500 
          transition-all duration-300 pointer-events-none
          peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-400 peer-placeholder-shown:font-normal
          peer-focus:top-1 peer-focus:text-[10px] peer-focus:text-neon-cyan peer-focus:font-bold
        "
      >
        {label}
      </label>
      {/* Corner Accents */}
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/20 group-hover:border-neon-cyan/50 transition-colors"></div>
    </div>
  );
};