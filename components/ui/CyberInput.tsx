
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
          peer w-full 
          bg-white/80 dark:bg-dark-bg/50 
          border border-slate-300 dark:border-white/10 
          rounded-xl px-5 py-4 pt-6 pb-2 
          text-slate-900 dark:text-white 
          outline-none transition-all duration-300
          focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20
          placeholder-transparent
          ${className}
        `}
        placeholder={label}
      />
      <label 
        className="
          absolute left-5 top-1.5 text-[10px] uppercase tracking-widest font-black text-slate-600 dark:text-slate-400
          transition-all duration-300 pointer-events-none
          peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-500 peer-placeholder-shown:font-medium
          peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-neon-cyan peer-focus:font-black
        "
      >
        {label}
      </label>
      {/* Corner Accents */}
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-slate-400 dark:border-white/20 group-hover:border-neon-cyan/50 transition-colors rounded-br-xl"></div>
    </div>
  );
};
