
import React, { useState } from 'react';
import { GlassCard } from './ui/GlassCard';
import { NeonButton } from './ui/NeonButton';
import { Check, X, Zap, Shield, Rocket, CreditCard, Sparkles, AlertCircle, ExternalLink } from 'lucide-react';
import { SubscriptionPlan } from '../types';
import { stripeService } from '../services/stripeService';

interface PricingModalProps {
  userId: string;
  currentPlan: SubscriptionPlan;
  onUpgrade: (plan: SubscriptionPlan) => void;
  onClose: () => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({ userId, currentPlan, onUpgrade, onClose }) => {
  const [loadingPlan, setLoadingPlan] = useState<SubscriptionPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isStripeActivationError, setIsStripeActivationError] = useState(false);

  const plans = [
    {
      id: SubscriptionPlan.STARTER,
      name: 'Starter',
      price: '$0',
      priceId: null,
      description: 'The foundation for your AI-powered proposal journey.',
      icon: <Zap className="text-slate-500 dark:text-slate-400" size={24} />,
      features: [
        '1 Proposal per cycle',
        'Standard AI Processing',
        'Google Workspace Integration',
        'Basic Analytics',
      ],
      color: 'border-slate-300 dark:border-slate-400/30',
      glow: 'shadow-slate-500/10',
      cta: 'Current Plan'
    },
    {
      id: SubscriptionPlan.PRO,
      name: 'Professional',
      price: '$19',
      priceId: 'price_1SfTX5Gz2EDOmnHPAAHbU07G',
      popular: true,
      description: 'Unlock higher throughput and priority compute.',
      icon: <Rocket className="text-cyan-600 dark:text-neon-cyan" size={24} />,
      features: [
        '15 Proposals per month',
        'Priority AI Neural Compute',
        'Advanced Structured Proposals',
        'Full History Access',
        'Priority Support',
      ],
      color: 'border-cyan-500/50 dark:border-neon-cyan/50',
      glow: 'shadow-neon-cyan/20',
      cta: 'Upgrade Now'
    },
    {
      id: SubscriptionPlan.ENTERPRISE,
      name: 'Enterprise',
      price: '$79',
      priceId: 'price_1SfTWyGz2EDOmnHPkKlK8ss4',
      description: 'Maximum bandwidth for high-velocity teams.',
      icon: <Shield className="text-purple-600 dark:text-neon-purple" size={24} />,
      features: [
        'Unlimited AI Generations',
        'Deep Thinking Analysis Mode',
        'Dedicated Compute Resources',
        'Executive Support',
        'Custom Data Retention',
      ],
      color: 'border-purple-500/50 dark:border-neon-purple/50',
      glow: 'shadow-neon-purple/20',
      cta: 'Upgrade Now'
    }
  ];

  const handlePlanSelect = async (plan: typeof plans[0]) => {
    if (plan.id === currentPlan) return;
    if (!plan.priceId) return;

    setError(null);
    setIsStripeActivationError(false);
    setLoadingPlan(plan.id);
    
    try {
      await stripeService.createCheckoutSession(userId, plan.priceId);
    } catch (err: any) {
      console.error(err);
      const msg = err.message || '';
      if (msg.includes('STRIPE_ACCOUNT_NOT_ACTIVE')) {
        setIsStripeActivationError(true);
        setError('Gateway Configuration Alert: Live payments are currently restricted on this Stripe account.');
      } else {
        setError(msg || 'Secure link could not be established.');
      }
      setLoadingPlan(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/60 dark:bg-black/95 backdrop-blur-3xl" onClick={onClose}></div>
      
      {/* Floating neural nodes for background depth */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
        {[...Array(12)].map((_, i) => (
          <div 
            key={i}
            className="absolute rounded-full bg-neon-cyan/20 blur-3xl animate-float"
            style={{
              width: `${Math.random() * 300 + 100}px`,
              height: `${Math.random() * 300 + 100}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${Math.random() * 12 + 8}s`
            }}
          />
        ))}
      </div>
      
      <div className="relative w-full max-w-6xl animate-scale-in max-h-[95vh] overflow-y-auto no-scrollbar scroll-smooth">
        <div className="text-center mb-10 pt-8">
           <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-200/80 dark:bg-white/5 border border-slate-300 dark:border-white/10 mb-6 backdrop-blur-md">
             <Sparkles size={16} className="text-cyan-600 dark:text-neon-cyan" />
             <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">Computational Credits</span>
           </div>
           <h2 className="text-4xl md:text-6xl font-display font-bold text-slate-900 dark:text-white mb-4 tracking-tighter">
             Upgrade Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-purple-600 dark:from-neon-cyan dark:to-neon-purple">Neural Plan</span>
           </h2>
           <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-base mb-4 font-medium px-4">
             Select a tier to scale your proposal synthesis capacity and unlock advanced thinking models.
           </p>

           {error && (
             <div className={`mt-6 inline-flex flex-col items-center gap-3 p-6 rounded-2xl border backdrop-blur-xl animate-fade-in max-w-2xl mx-auto mx-4 ${isStripeActivationError ? 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-400' : 'bg-red-500/10 border-red-500/40 text-red-800 dark:text-neon-danger'}`}>
               <div className="flex items-center gap-2 font-black uppercase tracking-widest text-xs">
                 <AlertCircle size={20} />
                 <span>Gateway Notice</span>
               </div>
               <p className="text-sm font-bold leading-relaxed">{error}</p>
               {isStripeActivationError && (
                 <a 
                   href="https://dashboard.stripe.com" 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="flex items-center gap-2 text-xs font-black underline hover:opacity-80 transition-opacity uppercase tracking-tighter"
                 >
                   <ExternalLink size={14} /> View Merchant Status
                 </a>
               )}
             </div>
           )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4 pb-12">
           {plans.map((plan) => (
             <div key={plan.id} className="relative group">
               {/* Hover Outer Glow */}
               <div className={`absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-2xl ${plan.popular ? 'bg-neon-cyan/30' : 'bg-slate-300/30 dark:bg-white/5'}`}></div>
               
               <GlassCard 
                 noOverflow
                 hoverEffect
                 className={`
                   relative h-full flex flex-col p-8 md:p-10 border-2
                   ${plan.color} 
                   ${plan.popular ? 'bg-gradient-to-b from-white dark:from-neon-cyan/5 dark:to-transparent' : ''} 
                   ${plan.glow}
                 `}
               >
                  {/* Popular Badge */}
                  {plan.popular && (
                    <div className="absolute top-0 right-10 -translate-y-1/2 bg-cyan-600 dark:bg-neon-cyan text-white dark:text-black px-6 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-[0_10px_20px_rgba(0,232,255,0.3)] z-20">
                      Primary Choice
                    </div>
                  )}

                  <div className="mb-8">
                    <div className={`w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 ${plan.popular ? 'border-cyan-500/50 dark:border-neon-cyan/30' : ''}`}>
                       {plan.icon}
                    </div>
                    <h3 className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">{plan.name}</h3>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl md:text-5xl font-display font-bold text-slate-900 dark:text-white">{plan.price}</span>
                      <span className="text-slate-500 dark:text-slate-500 text-xs font-bold uppercase tracking-widest">/ cycle</span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 mb-8 leading-relaxed font-semibold">
                     {plan.description}
                  </p>

                  <div className="flex-1 space-y-4 mb-10 border-t border-slate-300 dark:border-white/10 pt-8">
                     {plan.features.map((feature, i) => (
                       <div key={i} className="flex items-start gap-4 group/feat">
                          <div className={`mt-1 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-all duration-300 ${plan.popular ? 'bg-cyan-100 dark:bg-neon-cyan/10 border-cyan-500/30 dark:border-neon-cyan/30' : 'bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10'}`}>
                            <Check size={12} className={plan.popular ? 'text-cyan-600 dark:text-neon-cyan' : 'text-slate-600 dark:text-slate-400'} />
                          </div>
                          <span className="text-sm text-slate-800 dark:text-slate-200 font-bold group-hover/feat:text-black dark:group-hover/feat:text-white transition-colors">{feature}</span>
                       </div>
                     ))}
                  </div>

                  <NeonButton 
                    onClick={() => handlePlanSelect(plan)}
                    variant={plan.id === currentPlan ? 'secondary' : plan.popular ? 'primary' : 'secondary'}
                    className="w-full py-5 tracking-[0.2em] text-[10px] font-black uppercase"
                    disabled={plan.id === currentPlan || (loadingPlan !== null)}
                    isLoading={loadingPlan === plan.id}
                    icon={plan.priceId ? <CreditCard size={18} /> : undefined}
                  >
                    {plan.id === currentPlan ? 'Active Identity' : plan.cta}
                  </NeonButton>
               </GlassCard>
             </div>
           ))}
        </div>

        <div className="mt-8 text-center pb-16">
          <button 
            onClick={onClose}
            className="group px-10 py-4 rounded-xl border border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white hover:border-slate-500 dark:hover:border-white/30 transition-all flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] bg-white dark:bg-white/5 backdrop-blur-xl mx-auto shadow-sm"
          >
            <X size={16} className="group-hover:rotate-90 transition-transform" /> 
            Close Terminal
          </button>
        </div>
      </div>
    </div>
  );
};
