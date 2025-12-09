import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from './ui/GlassCard';
import { Hexagon, Phone, FileText, AlertCircle, XCircle, ArrowRight, User as UserIcon, Lock, Mail, Upload, ArrowLeft, CheckCircle } from 'lucide-react';
import { User } from '../types';
import { authService } from '../services/authService';
import { CyberInput } from './ui/CyberInput';
import { NeonButton } from './ui/NeonButton';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'verify' | 'forgot-password' | 'reset-sent'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const resetForm = () => {
    setError(null);
    if (mode === 'forgot-password' || mode === 'reset-sent') {
      setEmail('');
    }
    setPassword('');
    setConfirmPassword('');
    setName('');
    setPhotoFile(null);
  };

  const handleSwitchMode = (newMode: 'login' | 'register' | 'forgot-password' | 'reset-sent') => {
    setMode(newMode);
    if (newMode === 'login' || newMode === 'register') {
      resetForm();
    }
    setError(null);
  };

  const handleDemoLogin = () => {
    const user = authService.loginMock();
    onLogin(user);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhotoFile(e.target.files[0]);
    }
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const user = await authService.loginWithGoogle();
      onLogin(user);
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      // Fallback UI logic if needed, but error handling is mostly here
      setError("Google Sign In failed. Please try again or use Demo Mode.");
    } finally {
      setIsLoading(false);
    }
  };

  const mapFirebaseError = (errCode: string, isRegister: boolean): string => {
    const code = errCode.toLowerCase();
    
    if (isRegister) {
      if (code.includes('email-already-in-use')) return "User already exists. Sign in?";
      if (code.includes('weak-password')) return "Password should be at least 6 characters.";
      if (code.includes('invalid-email')) return "Invalid email address.";
    } else {
      if (code.includes('invalid-credential') || code.includes('user-not-found') || code.includes('wrong-password')) {
        return "Invalid email or password. If you are new, please Sign Up.";
      }
      if (code.includes('invalid-email')) return "Invalid email address.";
      if (code.includes('email-not-verified')) return "Email not verified. Please check your inbox.";
      if (code.includes('too-many-requests')) return "Too many attempts. Try again later.";
      if (code.includes('network-request-failed')) return "Network error. Check your connection.";
    }
    return "Authentication failed. Please check your credentials.";
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const user = await authService.loginEmail(email, password);
        onLogin(user);
      } else if (mode === 'register') {
        if (password !== confirmPassword) {
          throw { code: 'custom/passwords-dont-match' };
        }
        if (!name) {
          throw { code: 'custom/missing-name' };
        }
        // Pass photoFile to register
        await authService.registerEmail(name, email, password, photoFile || undefined);
        setMode('verify');
      } else if (mode === 'forgot-password') {
        if (!email) {
          throw { code: 'custom/missing-email' };
        }
        await authService.resetPassword(email);
        setMode('reset-sent');
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      if (err.code === 'auth/email-not-verified') {
        setMode('verify');
      } else if (err.code === 'auth/email-already-in-use') {
         setError("User already exists. Sign in?");
      } else if (err.code === 'custom/passwords-dont-match') {
        setError("Passwords do not match.");
      } else if (err.code === 'custom/missing-name') {
        setError("Please enter your name.");
      } else if (err.code === 'custom/missing-email') {
        setError("Please enter your email address.");
      } else {
        setError(mapFirebaseError(err.code || err.message || '', mode === 'register'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-dark-bg">
      {/* Background Ambience */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] md:w-[800px] h-[600px] md:h-[800px] bg-neon-purple/20 rounded-full blur-[120px] animate-pulse-slow pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] md:w-[600px] h-[400px] md:h-[600px] bg-neon-cyan/10 rounded-full blur-[100px] animate-pulse pointer-events-none"></div>

      <GlassCard className="w-full max-w-md p-6 md:p-12 relative z-10 border-t border-t-white/20 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="text-center mb-8">
          <div className="relative inline-block mb-6 group">
             <div className="absolute inset-0 bg-neon-cyan blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-500"></div>
             {/* Logo Icon */}
             <div className="relative w-16 h-16 md:w-20 md:h-20 flex items-center justify-center mx-auto">
                <Hexagon className="text-neon-purple w-full h-full stroke-[1.5]" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <FileText size={24} className="text-neon-cyan translate-x-1.5 -translate-y-1.5 md:translate-x-2 md:-translate-y-2 md:w-7 md:h-7" />
                    <Phone size={24} className="text-white -translate-x-1.5 translate-y-1.5 md:-translate-x-2 md:translate-y-2 fill-neon-purple/50 md:w-7 md:h-7" />
                </div>
             </div>
          </div>
          
          <h1 className="text-2xl md:text-3xl font-display font-bold mb-2 tracking-wide">
             <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-purple">Call2Proposal</span>
             <span className="text-white block">Generator</span>
          </h1>
          <p className="text-slate-400 text-xs md:text-sm font-light">
            {mode === 'login' && 'Secure Node Access'}
            {mode === 'register' && 'Create New Identity'}
            {mode === 'verify' && 'Identity Verification'}
            {mode === 'forgot-password' && 'Reset Access Protocol'}
            {mode === 'reset-sent' && 'Check Communication Relay'}
          </p>
        </div>

        {mode === 'verify' ? (
           <div className="text-center space-y-6 animate-scale-in">
             <div className="w-16 h-16 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center mx-auto text-neon-cyan">
               <Mail size={32} />
             </div>
             <div className="space-y-2">
               <p className="text-white font-medium">Verification Required</p>
               <p className="text-slate-400 text-sm">We have sent you a verification email to <br/> <span className="text-neon-cyan font-bold">{email}</span></p>
               <p className="text-xs text-slate-500">Please verify it and then log in.</p>
             </div>
             <NeonButton onClick={() => handleSwitchMode('login')} className="w-full">
               Back to Login
             </NeonButton>
           </div>
        ) : mode === 'reset-sent' ? (
           <div className="text-center space-y-6 animate-scale-in">
             <div className="w-16 h-16 rounded-full bg-neon-green/10 border border-neon-green/30 flex items-center justify-center mx-auto text-neon-green">
               <CheckCircle size={32} />
             </div>
             <div className="space-y-2">
               <p className="text-white font-medium">Reset Link Dispatched</p>
               <p className="text-slate-400 text-sm">We sent you a password change link to <br/> <span className="text-neon-cyan">{email}</span></p>
             </div>
             <NeonButton onClick={() => handleSwitchMode('login')} className="w-full">
               Sign In
             </NeonButton>
           </div>
        ) : (
          <form onSubmit={handleEmailAuth} className="space-y-4">
            
            {mode === 'register' && (
              <div className="animate-slide-up">
                <div className="relative group mb-4">
                   <input
                     type="text"
                     placeholder="Full Name"
                     value={name}
                     onChange={(e) => setName(e.target.value)}
                     className="w-full bg-dark-bg/50 border border-white/10 rounded-lg px-4 py-3 pl-10 text-white outline-none focus:border-neon-cyan transition-all"
                     required
                   />
                   <UserIcon size={18} className="absolute left-3 top-3.5 text-slate-500 group-focus-within:text-neon-cyan transition-colors" />
                </div>

                {/* Profile Photo Upload UI */}
                <div className="relative group mb-4">
                  <label className="flex items-center gap-3 w-full bg-dark-bg/50 border border-white/10 border-dashed rounded-lg px-4 py-3 cursor-pointer hover:border-neon-cyan/50 transition-colors">
                    <Upload size={18} className="text-slate-500" />
                    <span className="text-sm text-slate-400 truncate">
                      {photoFile ? photoFile.name : "Upload Profile Photo (Optional)"}
                    </span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>
                </div>
              </div>
            )}

            <div className="relative group">
               <input
                 type="email"
                 placeholder="Email Address"
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 className="w-full bg-dark-bg/50 border border-white/10 rounded-lg px-4 py-3 pl-10 text-white outline-none focus:border-neon-cyan transition-all"
                 required
               />
               <Mail size={18} className="absolute left-3 top-3.5 text-slate-500 group-focus-within:text-neon-cyan transition-colors" />
            </div>

            {mode !== 'forgot-password' && (
              <div className="relative group animate-fade-in">
                 <input
                   type="password"
                   placeholder="Password"
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   className="w-full bg-dark-bg/50 border border-white/10 rounded-lg px-4 py-3 pl-10 text-white outline-none focus:border-neon-cyan transition-all"
                   required
                 />
                 <Lock size={18} className="absolute left-3 top-3.5 text-slate-500 group-focus-within:text-neon-cyan transition-colors" />
              </div>
            )}

            {mode === 'register' && (
              <div className="relative group animate-slide-up">
                 <input
                   type="password"
                   placeholder="Repeat Password"
                   value={confirmPassword}
                   onChange={(e) => setConfirmPassword(e.target.value)}
                   className="w-full bg-dark-bg/50 border border-white/10 rounded-lg px-4 py-3 pl-10 text-white outline-none focus:border-neon-cyan transition-all"
                   required
                 />
                 <Lock size={18} className="absolute left-3 top-3.5 text-slate-500 group-focus-within:text-neon-cyan transition-colors" />
              </div>
            )}

            {mode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleSwitchMode('forgot-password')}
                  className="text-xs text-slate-400 hover:text-neon-cyan transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 text-neon-danger text-xs bg-neon-danger/10 p-3 rounded border border-neon-danger/20 animate-fade-in">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <NeonButton 
              type="submit" 
              isLoading={isLoading} 
              className="w-full mt-2"
            >
              {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Sign Up' : 'Get Reset Link'}
            </NeonButton>
            
            {mode === 'forgot-password' && (
              <button 
                type="button"
                onClick={() => handleSwitchMode('login')}
                className="w-full mt-2 py-2 text-slate-400 hover:text-white text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft size={14} /> Back to Sign In
              </button>
            )}
            
            {error && error.includes('already exists') && mode === 'register' && (
              <button 
                 type="button"
                 onClick={() => handleSwitchMode('login')}
                 className="w-full mt-2 py-2 text-neon-cyan hover:underline text-sm"
              >
                 Switch to Sign In
              </button>
            )}
          </form>
        )}
        
        {/* Google Sign In Button */}
        {mode !== 'forgot-password' && mode !== 'reset-sent' && mode !== 'verify' && (
          <div className="mt-4 animate-fade-in">
             <button 
               type="button"
               onClick={handleGoogleAuth}
               disabled={isLoading}
               className="w-full bg-white hover:bg-slate-100 text-slate-800 font-medium py-3 rounded-lg flex items-center justify-center gap-3 transition-colors shadow-lg hover:shadow-xl"
             >
               <img 
                 src="https://storage.googleapis.com/ai-studio-bucket-73607636454-us-west1/b786795a5bfba85a9d0422b015d2a460.jpg" 
                 alt="Google" 
                 className="w-5 h-5 object-contain"
               />
               <span>{mode === 'login' ? 'Sign in with Google' : 'Sign up with Google'}</span>
             </button>
          </div>
        )}

        {mode !== 'forgot-password' && mode !== 'reset-sent' && mode !== 'verify' && (
          <div className="mt-6 text-center space-y-4">
            <p className="text-xs text-slate-400">
              {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
              <button 
                onClick={() => handleSwitchMode(mode === 'login' ? 'register' : 'login')}
                className="text-neon-cyan hover:underline font-bold"
              >
                {mode === 'login' ? 'Sign Up' : 'Sign In'}
              </button>
            </p>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-slate-600 text-[10px] uppercase tracking-wider">Debug Access</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>
            
            <button 
              onClick={handleDemoLogin}
              className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white rounded-lg px-4 py-2 text-xs transition-colors flex items-center justify-center gap-2"
            >
              Skip Auth (Demo Mode) <ArrowRight size={12} />
            </button>
          </div>
        )}
      </GlassCard>

      <div className="absolute bottom-4 md:bottom-8 text-center w-full text-slate-600 text-[10px] md:text-xs font-mono">
        SECURE NODE CONNECTION • V 2.5.3
      </div>
    </div>
  );
};