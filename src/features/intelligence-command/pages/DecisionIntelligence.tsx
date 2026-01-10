import React, { useState, useEffect } from 'react';
import {
    HeartPulse, Zap, ShieldCheck, ArrowRight,
    ChevronRight, CheckCircle2, AlertTriangle,
    Target, Settings, Gauge, Activity, Sparkles,
    MousePointer2, Fingerprint, Lock, ShieldAlert, Globe
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { useToast } from '../../../components/feedback/Toast';
import { dashboardAPI } from '../../../services/api';

export const DecisionIntelligence: React.FC = () => {
    const { addToast } = useToast();
    const [stats, setStats] = useState<any>(null);
    const [activePolicy, setActivePolicy] = useState('Global_Sanctions');
    const [prescriptions, setPrescriptions] = useState<any[]>([]);
    const [loadingPrescriptions, setLoadingPrescriptions] = useState(false);
    const [activeContext, setActiveContext] = useState('fintech');

    const fetchPrescriptions = async (context: string) => {
        setLoadingPrescriptions(true);
        setActiveContext(context);
        try {
            const data = await dashboardAPI.getPrescriptions(context);
            // Ensure robust response handling
            if (data && data.prescriptions) {
                setPrescriptions(data.prescriptions);
            } else {
                setPrescriptions([]);
            }
        } catch (e) {
            console.error("Failed to fetch prescriptions", e);
            setPrescriptions([]);
        } finally {
            setLoadingPrescriptions(false);
        }
    };

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const s = await dashboardAPI.getStats();
                setStats(s);
            } catch (e) { console.warn(e); }
        };
        fetchStats();
        fetchPrescriptions('fintech'); // Load default
    }, []);

    const recommendationAccuracy = [
        { name: 'Mon', acc: 94.2 },
        { name: 'Tue', acc: 95.1 },
        { name: 'Wed', acc: 94.8 },
        { name: 'Thu', acc: 96.2 },
        { name: 'Fri', acc: 95.9 },
        { name: 'Sat', acc: 97.1 },
        { name: 'Sun', acc: 96.8 },
    ];

    const handleApplyRecommendation = (id: string) => {
        addToast(`Prescriptive Calibration Applied: ${id}`, 'success');
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans">
            {/* Elite Header */}
            <div className="px-8 py-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-600 rounded-[20px] shadow-lg shadow-emerald-500/20">
                        <HeartPulse className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none uppercase">Prescriptive Engine</h1>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5 flex items-center gap-2">
                            <Sparkles className="w-3 h-3 text-emerald-500" /> Autonomous Decision Calibration & Reasoning
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-800/50">
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Efficiency: 99.4%</span>
                    </div>
                    <button className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:scale-[0.98] transition-all">
                        Optimize Stack
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar bg-slate-50/40 dark:bg-slate-950/40">

                {/* Impact Metrics Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: "Auto-Decision Rate", value: "87.3%", sub: "+5.4% efficiency", icon: Zap, color: "bg-indigo-50 text-indigo-600" },
                        { label: "Avg Execution Time", value: "42ms", sub: "-18ms vs manual", icon: Gauge, color: "bg-emerald-50 text-emerald-600" },
                        { label: "False Positive Ratio", value: "0.04%", sub: "Calibrated Range", icon: Target, color: "bg-rose-50 text-rose-600" },
                        { label: "Trust Index", value: "9.8/10", sub: "Based on feedback", icon: ShieldCheck, color: "bg-blue-50 text-blue-600" },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                            <div className="flex justify-between items-start z-10 relative">
                                <div className={`p-2.5 rounded-xl ${stat.color} transition-transform group-hover:rotate-12`}>
                                    <stat.icon className="w-4 h-4" />
                                </div>
                                <Activity className="w-4 h-4 text-slate-100 dark:text-slate-800" />
                            </div>
                            <div className="mt-4 z-10 relative">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</h3>
                                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{stat.value}</p>
                                <p className="text-[9px] font-bold text-slate-500 uppercase mt-1 italic">{stat.sub}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    {/* Decision Flow Pipeline */}
                    <div className="xl:col-span-8 space-y-8">
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-20 opacity-[0.02]">
                                <Settings className="w-64 h-64 animate-spin-slow" />
                            </div>

                            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest mb-10 flex items-center gap-3">
                                <Activity className="w-4 h-4 text-emerald-500" /> Active Policy Execution Pipeline
                            </h3>

                            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative">
                                {['Signal Ingestion', 'Cognitive Scoring', 'ERP Proxy Check', 'Decision Hub'].map((step, i) => (
                                    <React.Fragment key={step}>
                                        <div className={`flex flex-col items-center gap-4 w-44 p-6 rounded-[24px] border transition-all ${i === 2 ? 'bg-indigo-600 text-white border-indigo-500 shadow-xl shadow-indigo-600/20'
                                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800'
                                            }`}>
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs ${i === 2 ? 'bg-white text-indigo-600' : 'bg-slate-200 dark:bg-slate-700 text-slate-600'}`}>
                                                0{i + 1}
                                            </div>
                                            <div className="text-center">
                                                <p className="text-[10px] font-black uppercase tracking-tight">{step}</p>
                                                <p className={`text-[8px] font-medium opacity-60 mt-0.5 ${i === 2 ? 'text-indigo-100' : 'text-slate-400'}`}>
                                                    {i === 0 ? 'Vector Synthesis' : i === 1 ? 'SHAP Weighted' : i === 2 ? 'ERP Sync Active' : 'Prescriptive Out'}
                                                </p>
                                            </div>
                                        </div>
                                        {i < 3 && <ArrowRight className="w-6 h-6 text-slate-300 dark:text-slate-700 hidden md:block" />}
                                    </React.Fragment>
                                ))}
                            </div>

                            <div className="mt-12 p-6 bg-slate-50 dark:bg-slate-800/30 rounded-[28px] border border-slate-100 dark:border-slate-800 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Stack: Hybrid_Enterprise_v4.2</span>
                                    </div>
                                    <span className="text-[9px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-md">86 Rules Evaluated</span>
                                </div>
                            </div>
                        </div>

                        {/* Prescriptive Insights Stream */}
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm relative min-h-[400px]">
                            {loadingPrescriptions && (
                                <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-[40px]">
                                    <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
                                    <p className="text-xs font-black uppercase tracking-widest text-emerald-600 animate-pulse">Generating Strategy...</p>
                                </div>
                            )}

                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Autonomous Prescriptive Insights</h3>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => fetchPrescriptions('fintech')}
                                        className={`px-3 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider ${activeContext === 'fintech' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
                                    >Fintech</button>
                                    <button
                                        onClick={() => fetchPrescriptions('healthcare')}
                                        className={`px-3 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider ${activeContext === 'healthcare' ? 'bg-pink-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
                                    >Health</button>
                                    <button
                                        onClick={() => fetchPrescriptions('iot')}
                                        className={`px-3 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider ${activeContext === 'iot' ? 'bg-orange-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
                                    >IoT</button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {prescriptions.length === 0 && !loadingPrescriptions ? (
                                    <div className="col-span-2 text-center py-20 text-slate-400">
                                        No active prescriptions. System nominal.
                                    </div>
                                ) : (
                                    prescriptions.map((item: any, i: number) => {
                                        // Dynamic Icon Mapping
                                        const IconComponent = item.icon === 'Zap' ? Zap
                                            : item.icon === 'Target' ? Target
                                                : item.icon === 'ShieldAlert' ? ShieldAlert
                                                    : item.icon === 'Globe' ? Globe
                                                        : item.icon === 'Ambulance' ? Activity
                                                            : item.icon === 'Wifi' ? Globe // Use Globe for Wifi/IoT as default
                                                                : item.icon === 'Server' ? Gauge
                                                                    : item.icon === 'Database' ? Activity
                                                                        : CheckCircle2; // Default

                                        return (
                                            <div key={i} className="group p-6 bg-slate-50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 rounded-[32px] border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all cursor-pointer">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm">
                                                        <IconComponent className="w-5 h-5 text-emerald-500" />
                                                    </div>
                                                    <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">{item.impact}</span>
                                                </div>
                                                <h4 className="text-sm font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">{item.title}</h4>
                                                <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-6">{item.desc}</p>
                                                <div
                                                    onClick={() => handleApplyRecommendation(item.title)}
                                                    className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest group-hover:translate-x-1 transition-transform"
                                                >
                                                    {item.action} <ChevronRight className="w-3.5 h-3.5" />
                                                </div>
                                            </div>
                                        )
                                    })
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar: Performance & Rules */}
                    <div className="xl:col-span-4 space-y-8">
                        <div className="bg-indigo-600 rounded-[40px] p-8 text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full blur-3xl -mr-12 -mt-12" />
                            <h3 className="text-xs font-black uppercase tracking-widest opacity-80 mb-8">Prediction Accuracy</h3>
                            <div className="h-[200px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={recommendationAccuracy}>
                                        <XAxis dataKey="name" hide />
                                        <YAxis hide domain={[90, 100]} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '16px', border: 'none', background: '#1e293b', color: '#fff', fontSize: '10px' }}
                                        />
                                        <Area type="monotone" dataKey="acc" stroke="#fff" strokeWidth={3} fill="rgba(255,255,255,0.1)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="mt-8 flex justify-between items-end">
                                <div>
                                    <p className="text-4xl font-black font-mono">96.8%</p>
                                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Rolling 7-Day Precision</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-black text-emerald-300">+2.1%</p>
                                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Momentum</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center text-center">
                            <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-full mb-6">
                                <MousePointer2 className="w-8 h-8 text-slate-300" />
                            </div>
                            <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight mb-2">Shadow Decider Active</h4>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-8">Running parallel to production with 0% risk. 94% alignment detected with active policy stack.</p>
                            <button className="w-full py-3.5 bg-slate-50 dark:bg-slate-800 dark:text-white text-slate-900 rounded-[20px] text-[11px] font-black uppercase tracking-widest border border-slate-200 dark:border-slate-700 hover:bg-slate-900 hover:text-white transition-all">
                                Inspect Shadow Traces
                            </button>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-50 dark:border-slate-800 pb-2">Top Blocking Vectors</h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'Repetitive Extraction', value: '42%' },
                                    { label: 'High Velocity (Cross-Border)', value: '28%' },
                                    { label: 'Credential Anomaly', value: '15%' },
                                    { label: 'Sanction Hit (Restricted Entity)', value: '10%' },
                                ].map((rule, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{rule.label}</span>
                                            <span className="text-[10px] font-black text-slate-900 dark:text-white font-mono">{rule.value}</span>
                                        </div>
                                        <div className="h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: rule.value }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DecisionIntelligence;
