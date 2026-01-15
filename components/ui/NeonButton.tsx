import React from 'react';

interface NeonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'success';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const NeonButton: React.FC<NeonButtonProps> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  isLoading = false,
  icon,
  ...props 
}) => {
  const baseStyles = "relative inline-flex items-center justify-center px-6 py-3 overflow-hidden font-medium transition-all duration-300 rounded-lg group focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed font-display tracking-wide";
  
  const variants = {
    primary: "text-dark-bg bg-neon-cyan border border-neon-cyan shadow-[0_0_15px_rgba(0,232,255,0.4)] hover:shadow-[0_0_25px_rgba(0,232,255,0.6)] hover:bg-white hover:-translate-y-0.5 font-bold",
    secondary: "text-neon-cyan bg-transparent border border-neon-cyan/50 shadow-[0_0_10px_rgba(0,232,255,0.1)] hover:bg-neon-cyan/10 hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,232,255,0.2)] hover:text-gray-900 dark:hover:text-white",
    danger: "text-red-500 dark:text-white bg-transparent border border-neon-danger/50 hover:bg-neon-danger/10 hover:border-neon-danger hover:shadow-[0_0_20px_rgba(255,60,106,0.2)] hover:text-red-600 dark:hover:text-white",
    success: "text-dark-bg bg-neon-green border border-neon-green shadow-[0_0_15px_rgba(0,255,133,0.4)] hover:shadow-[0_0_25px_rgba(0,255,133,0.6)] hover:bg-white font-bold",
    ghost: "text-slate-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {/* Ripple/Glow Effect Layer */}
      <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1s_infinite]"></span>
      
      <span className="relative z-10 flex items-center gap-2">
        {isLoading ? (
          <svg className="w-5 h-5 animate-spin text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        ) : icon}
        {children}
      </span>
    </button>
  );
};
