import React, { useState } from 'react';
import { X, ChevronRight, Network, Cpu, Database, Shield, Zap } from 'lucide-react';

const WelcomeTour = ({ onDismiss }: { onDismiss: () => void }) => {
    const [step, setStep] = useState(0);

    const steps = [
        {
            title: "Welcome to Henovate Insight",
            desc: "Your command center for real-time fintech intelligence and algorithmic risk management.",
            icon: Zap,
            color: "text-blue-500 dark:text-blue-400",
            bg: "bg-blue-50 dark:bg-blue-900/20"
        },
        {
            title: "Live Data Ingestion",
            desc: "Monitor incoming streams from Core Banking, SWIFT, and API nodes as they occur.",
            icon: Database,
            color: "text-emerald-500 dark:text-emerald-400",
            bg: "bg-emerald-50 dark:bg-emerald-900/20"
        },
        {
            title: "Neural Engine Analytics",
            desc: "Our AI establishes behavioral baselines for every entity to detect subtle anomalies.",
            icon: Cpu,
            color: "text-purple-500 dark:text-purple-400",
            bg: "bg-purple-50 dark:bg-purple-900/20"
        },
        {
            title: "Active Risk Mitigation",
            desc: "Instantly investigate flags and escalate threats to keep your ecosystem secure.",
            icon: Shield,
            color: "text-red-500 dark:text-red-400",
            bg: "bg-red-50 dark:bg-red-900/20"
        }
    ];

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-500 border border-slate-200 dark:border-slate-800">
                {/* Header / Image Area */}
                <div className={`h-32 ${steps[step].bg} flex items-center justify-center relative overflow-hidden transition-colors duration-500`}>
                    <div className="absolute inset-0 opacity-10">
                        <Network className="w-full h-full text-current transform scale-150" />
                    </div>
                    <div className={`w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-lg flex items-center justify-center z-10 transition-transform duration-500 transform ${step % 2 === 0 ? 'rotate-3' : '-rotate-3'}`}>
                        {React.createElement(steps[step].icon, { className: `w-8 h-8 ${steps[step].color}` })}
                    </div>
                    <button
                        onClick={onDismiss}
                        className="absolute top-4 right-4 p-1 bg-white/50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500 dark:text-slate-400"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 text-center">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 transition-all duration-300">
                        {steps[step].title}
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 mb-8 min-h-[60px] transition-all duration-300">
                        {steps[step].desc}
                    </p>

                    {/* Indicators */}
                    <div className="flex justify-center gap-2 mb-8">
                        {steps.map((_, i) => (
                            <div
                                key={i}
                                className={`w-2 h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-blue-600 dark:bg-blue-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                            />
                        ))}
                    </div>

                    {/* Buttons */}
                    <div className="flex items-center justify-between gap-4">
                        <button
                            onClick={() => step > 0 && setStep(step - 1)}
                            disabled={step === 0}
                            className={`text-slate-400 dark:text-slate-500 font-medium px-4 py-2 hover:text-slate-600 dark:hover:text-slate-300 transition-colors ${step === 0 ? 'opacity-0 cursor-default' : ''}`}
                        >
                            Back
                        </button>

                        <button
                            onClick={() => {
                                if (step < steps.length - 1) setStep(step + 1);
                                else onDismiss();
                            }}
                            className="bg-slate-900 dark:bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-slate-800 dark:hover:bg-primary-500 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            {step === steps.length - 1 ? 'Get Started' : 'Next'}
                            {step < steps.length - 1 && <ChevronRight className="w-4 h-4" />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WelcomeTour;
