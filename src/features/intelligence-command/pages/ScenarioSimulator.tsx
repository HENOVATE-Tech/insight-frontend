import React, { useState, useMemo } from 'react';
import {
    FlaskConical, Play, RotateCcw, Zap,
    ShieldAlert, TrendingUp, BarChart3,
    ChevronRight, Wind, Target, AlertTriangle,
    Layers, Cpu, Activity, Info, History
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Radar, RadarChart,
    PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { useToast } from '../../../components/feedback/Toast';
import { dashboardAPI } from '../../../services/api';
import { toast } from 'sonner';

export const ScenarioSimulator: React.FC = () => {
    const { addToast } = useToast();
    const [noise, setNoise] = useState(15);
    const [load, setLoad] = useState(200);
    const [activeScenario, setActiveScenario] = useState('NORMAL');
    const [isSimulating, setIsSimulating] = useState(false);

    // Default / Initial Data
    const [projectedData, setProjectedData] = useState<any[]>([]);

    const scenarios = [
        { id: 'NORMAL', name: 'Baseline', icon: Activity, desc: 'Current production traffic patterns.' },
        { id: 'STRESS', name: 'Velocity Stress', icon: Zap, desc: '300% surge in transaction frequency.' },
        { id: 'DRIFT', name: 'Schema Drift', icon: Wind, desc: 'Evolving field types and malformed payloads.' },
        { id: 'BLACK_SWAN', name: 'Sat. Attack', icon: ShieldAlert, desc: 'High-volume credential stuffing vector.' },
    ];

    const runSimulation = async () => {
        setIsSimulating(true);
        addToast("Simulation Lab Initialized: Warming compute clusters...", "info");

        try {
            const result = await dashboardAPI.runSimulation({
                scenario: activeScenario,
                load_factor: load / 100, // Normalize to 1.0 base
                noise_factor: noise / 100
            }, 'fintech'); // Context can be dynamic later

            setProjectedData(result.projected_impact);
            toast.success(`Simulation Complete: Max Quarantine Rate ${result.metrics.max_quarantine} tx/s`);
        } catch (e) {
            console.error(e);
            toast.error("Simulation Failed");
        } finally {
            setIsSimulating(false);
        }
    };

    // Transform API data or generate initial memo data if empty
    const projectedImpact = useMemo(() => {
        if (projectedData.length > 0) return projectedData;

        // Fallback / Initial visual
        const base = 20;
        const noiseFactor = noise / 10;
        const loadFactor = load / 100;

        return Array.from({ length: 12 }, (_, i) => ({
            time: `${i * 2}h`,
            quarantine: Math.floor((base * loadFactor) + (Math.random() * noiseFactor * 10)),
            accuracy: Math.max(85, 99 - (noiseFactor * 2) - (loadFactor * 1.5))
        }));
    }, [noise, load, activeScenario, projectedData]);

    const performanceRadar = [
        { subject: 'Precision', A: 98 - (noise / 4), full: 100 },
        { subject: 'Latency', A: 45 + (load / 10), full: 100 },
        { subject: 'Recall', A: 96 - (noise / 5), full: 100 },
        { subject: 'CPU Load', A: 20 + (load / 2.5), full: 100 },
        { subject: 'Throughput', A: Math.min(100, load / 3), full: 100 },
    ];

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans">
            {/* Command Header */}
            <div className="px-8 py-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-rose-600 rounded-2xl shadow-lg shadow-rose-500/20">
                        <FlaskConical className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none uppercase">Impact Simulation Lab</h1>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5 flex items-center gap-2">
                            Virtual Stressor & Edge Case Synthesis
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => { setNoise(15); setLoad(200); setActiveScenario('NORMAL'); }}
                        className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                        <RotateCcw className="w-5 h-5" />
                    </button>
                    <button
                        onClick={runSimulation}
                        disabled={isSimulating}
                        className={`px-8 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all flex items-center gap-3 ${isSimulating ? 'opacity-50' : 'hover:scale-[0.98]'}`}
                    >
                        {isSimulating ? <Activity className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                        Run Simulation
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar bg-slate-50/50 dark:bg-slate-950/20">

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    {/* Control Panel */}
                    <div className="xl:col-span-4 space-y-8">
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                                <Target className="w-4 h-4 text-rose-500" /> Scenario Presets
                            </h3>
                            <div className="space-y-4">
                                {scenarios.map((s) => (
                                    <button
                                        key={s.id}
                                        onClick={() => setActiveScenario(s.id)}
                                        className={`w-full p-4 rounded-[24px] border transition-all text-left flex items-start gap-4 group ${activeScenario === s.id
                                            ? 'bg-rose-50 dark:bg-rose-900/10 border-rose-200 dark:border-rose-900/50 ring-1 ring-rose-500/20'
                                            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                            }`}
                                    >
                                        <div className={`p-3 rounded-2xl ${activeScenario === s.id ? 'bg-rose-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-slate-600'}`}>
                                            <s.icon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className={`text-xs font-black uppercase tracking-tight ${activeScenario === s.id ? 'text-rose-600' : 'text-slate-700 dark:text-slate-300'}`}>{s.name}</p>
                                            <p className="text-[10px] text-slate-500 font-medium mt-1 leading-tight">{s.desc}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <div className="h-px bg-slate-100 dark:bg-slate-800 my-8" />

                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                                <Layers className="w-4 h-4 text-rose-500" /> Parameter Tuning
                            </h3>

                            <div className="space-y-8">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-end">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Injection Noise</label>
                                        <span className="text-sm font-black font-mono text-rose-500">{noise}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0" max="100"
                                        value={noise}
                                        onChange={(e) => setNoise(parseInt(e.target.value))}
                                        className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full appearance-none cursor-pointer accent-rose-500"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-end">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Synthetic Load</label>
                                        <span className="text-sm font-black font-mono text-rose-500">{load}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="100" max="1000"
                                        value={load}
                                        onChange={(e) => setLoad(parseInt(e.target.value))}
                                        className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full appearance-none cursor-pointer accent-rose-500"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900 rounded-[40px] p-8 text-white shadow-xl shadow-slate-900/20">
                            <h3 className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-6 font-display">Neural Resonance radar</h3>
                            <div className="h-[250px] w-full flex items-center justify-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={performanceRadar}>
                                        <PolarGrid stroke="#334155" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }} />
                                        <Radar name="Scen_01" dataKey="A" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.6} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Simulation Engine Visualization */}
                    <div className="xl:col-span-8 space-y-8">
                        <div className="bg-white dark:bg-slate-900 p-10 rounded-[48px] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-20 opacity-[0.03] animate-pulse">
                                <Cpu className="w-64 h-64 text-rose-500" />
                            </div>

                            <div className="flex items-center justify-between mb-12 relative z-10">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Projected Impact Stream</h3>
                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Simulating temporal failure vectors</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Max Quarantine</p>
                                    <p className="text-2xl font-black font-mono text-rose-500">
                                        {Math.max(...projectedImpact.map(d => d.quarantine))}
                                        <span className="text-xs ml-1 opacity-60">TX/S</span>
                                    </p>
                                </div>
                            </div>

                            <div className="h-[350px] relative z-10">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={projectedImpact}>
                                        <XAxis dataKey="time" hide />
                                        <YAxis hide domain={['auto', 'auto']} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '24px', border: 'none', background: '#1e293b', color: '#fff', fontSize: '11px', fontWeight: 900 }}
                                        />
                                        <Area type="monotone" dataKey="quarantine" stroke="#f43f5e" strokeWidth={4} fill="url(#colorRose)" />
                                        <Area type="monotone" dataKey="accuracy" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" fill="none" />
                                        <defs>
                                            <linearGradient id="colorRose" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
                                {[
                                    { label: 'Avg Anomaly Delta', value: `+${(noise * 0.4).toFixed(1)}%`, icon: AlertTriangle, color: 'text-amber-500' },
                                    { label: 'Shadow Divergence', value: `0.0${noise}ms`, icon: Activity, color: 'text-blue-500' },
                                    { label: 'Resource Saturation', value: `${(load / 10).toFixed(1)}%`, icon: Cpu, color: 'text-purple-500' },
                                    { label: 'Forecast Accuracy', value: `${(100 - (noise / 2)).toFixed(1)}%`, icon: TrendingUp, color: 'text-emerald-500' },
                                ].map((item, i) => (
                                    <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                                        <div className="flex items-center gap-2 mb-2">
                                            <item.icon className={`w-3.5 h-3.5 ${item.color}`} />
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</span>
                                        </div>
                                        <p className="text-lg font-black text-slate-900 dark:text-white font-mono">{item.value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm">
                                <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <Info className="w-4 h-4 text-blue-500" /> Executive summary
                                </h3>
                                <div className="space-y-4">
                                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                                        Under the current <span className="font-black text-slate-900 dark:text-white">{activeScenario}</span> projection, the system maintains <span className="text-emerald-600 font-black">stable inference</span> up to a load threshold of <span className="text-rose-600 font-black">{load}%</span>.
                                    </p>
                                    <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-800/50">
                                        <p className="text-[10px] text-blue-700 dark:text-blue-400 font-bold leading-snug">
                                            Simulation suggests a **12% increase** in False Positives if noise exceeds 40%. Recommend dynamic threshold adjustment.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm">
                                <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <History className="w-4 h-4 text-purple-500" /> Simulation Archive
                                </h3>
                                <div className="space-y-3">
                                    {[
                                        { name: 'Sim_BlackSwan_01', date: '2h ago', result: '99% Correct' },
                                        { name: 'Sim_Drift_V2', date: '5h ago', result: '94% Correct' },
                                        { name: 'Sim_Stress_High', date: 'Yesterday', result: '88% Correct' },
                                    ].map((sim, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-800 dark:text-slate-200 font-mono">{sim.name}</p>
                                                <p className="text-[9px] text-slate-400 font-bold uppercase">{sim.date}</p>
                                            </div>
                                            <span className="text-[9px] font-black text-emerald-600 uppercase">{sim.result}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ScenarioSimulator;
