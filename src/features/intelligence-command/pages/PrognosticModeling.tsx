import React, { useState, useEffect, useMemo } from 'react';
import {
    BrainCircuit, Sparkles, Play, RotateCcw,
    TrendingUp, AlertTriangle, ShieldCheck,
    Layers, Zap, BarChart, ChevronRight,
    Settings2, Info, Wind, Target, Activity
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, BarChart as ReBarChart,
    Bar, Cell, Radar, RadarChart, PolarGrid,
    PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { dashboardAPI } from '../../../services/api';
import { toast } from 'sonner';

export const PrognosticModeling: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [scenarios, setScenarios] = useState([
        { id: 'baseline', name: 'Baseline Stability', desc: 'Current production parameters.', icon: ShieldCheck, color: 'text-emerald-500' },
        { id: 'stress', name: 'Volume Stress', desc: 'Simulate 10x signal inflow.', icon: Zap, color: 'text-amber-500' },
        { id: 'drift', name: 'Feature Drift', desc: 'Injected 15% entropy in behavioral dimension.', icon: Wind, color: 'text-indigo-500' },
        { id: 'saturation', name: 'Cluster Saturation', desc: 'Entity mix shift towards high-risk nodes.', icon: Target, color: 'text-rose-500' },
    ]);
    const [activeScenario, setActiveScenario] = useState('baseline');
    const [threshold, setThreshold] = useState(0.85);
    const [noise, setNoise] = useState(0.05);
    const [isRunning, setIsRunning] = useState(false);
    const [results, setResults] = useState<any>(null);
    const [backendData, setBackendData] = useState<any>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const result = await dashboardAPI.getPrognosticData();
                setBackendData(result);
                setResults(result.default_results);
            } catch (e) {
                console.error(e);
                toast.error("Failed to fetch prognostic data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Mock Simulation Data Generator for dynamic adjustment
    const generateSimData = () => {
        if (backendData && activeScenario === 'baseline' && noise === 0.05) {
            return backendData.sim_data;
        }

        const data = [];
        for (let i = 0; i <= 20; i++) {
            const score = i / 20;
            // Normal distribution shifted by noise/scenario
            const shift = activeScenario === 'drift' ? -0.1 : activeScenario === 'saturation' ? 0.2 : 0;
            const variance = 0.1 + noise;
            const liveVal = Math.exp(-Math.pow(score - 0.7, 2) / (2 * 0.02)) * 100;
            const simVal = Math.exp(-Math.pow(score - (0.7 + shift), 2) / (2 * variance)) * 100;

            data.push({
                score: score.toFixed(2),
                live: Math.round(liveVal),
                prognostic: Math.round(simVal)
            });
        }
        return data;
    };

    const radarData = backendData?.radar_data || [
        { subject: 'Atomic', A: 120, B: 110 },
        { subject: 'Temporal', A: 98, B: 130 },
        { subject: 'Behavioral', A: 86, B: 130 },
        { subject: 'Reliability', A: 99, B: 100 },
        { subject: 'Spatial', A: 85, B: 90 },
    ];

    const runSimulation = async () => {
        setIsRunning(true);
        toast.promise(
            new Promise((resolve) => setTimeout(resolve, 2000)),
            {
                loading: 'Synthesizing prognostic vectors...',
                success: (data) => {
                    setIsRunning(false);
                    setResults({
                        accuracyChange: activeScenario === 'drift' ? -4.2 : +0.8,
                        quarantineVolume: activeScenario === 'saturation' ? '+18%' : '-2%',
                        driftIndex: (noise * 100).toFixed(1)
                    });
                    return 'Neural synthesis complete.';
                },
                error: 'Simulation failed. Check node stability.',
            }
        );
    };

    const simData = useMemo(() => generateSimData(), [activeScenario, noise, backendData]);

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Activity className="w-12 h-12 text-indigo-500 animate-spin" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Loading Neural Foresight Engine...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans">
            {/* Command Header */}
            <div className="px-8 py-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-500/20">
                        <BrainCircuit className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none uppercase">Prognostic Modeling</h1>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5 flex items-center gap-2">
                            Neural Foresight & Scenario Synthesis
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => { setActiveScenario('baseline'); setThreshold(0.85); setNoise(0.05); setResults(backendData?.default_results); }}
                        className="flex items-center gap-2 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-700 transition-colors"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Reset
                    </button>
                    <button
                        onClick={runSimulation}
                        disabled={isRunning}
                        className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:scale-[0.98] transition-all disabled:opacity-50"
                    >
                        {isRunning ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                        Execute Simulation
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-hidden flex">
                {/* Left Panel: Parameters */}
                <div className="w-[380px] border-r border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 overflow-y-auto p-8 space-y-8 no-scrollbar">
                    <section className="space-y-4">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Layers className="w-3.5 h-3.5" /> Scenario Preset
                        </h3>
                        <div className="grid grid-cols-1 gap-3">
                            {scenarios.map((s) => (
                                <button
                                    key={s.id}
                                    onClick={() => setActiveScenario(s.id)}
                                    className={`p-4 rounded-[22px] border text-left transition-all group ${activeScenario === s.id
                                        ? 'bg-indigo-600 border-indigo-500 shadow-lg shadow-indigo-600/20'
                                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className={`p-2 rounded-xl ${activeScenario === s.id ? 'bg-white/20' : 'bg-slate-50 dark:bg-slate-900'}`}>
                                            <s.icon className={`w-4 h-4 ${activeScenario === s.id ? 'text-white' : s.color}`} />
                                        </div>
                                        {activeScenario === s.id && <ShieldCheck className="w-4 h-4 text-white/60" />}
                                    </div>
                                    <h4 className={`text-xs font-black uppercase tracking-tight ${activeScenario === s.id ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                        {s.name}
                                    </h4>
                                    <p className={`text-[10px] font-medium leading-relaxed mt-1 ${activeScenario === s.id ? 'text-indigo-100' : 'text-slate-500'}`}>
                                        {s.desc}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-6">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                            <Settings2 className="w-3.5 h-3.5" /> Simulation Toggles
                        </h3>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Inference Threshold</label>
                                    <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">{threshold}</span>
                                </div>
                                <input
                                    type="range" min="0.5" max="0.99" step="0.01" value={threshold}
                                    onChange={(e) => setThreshold(parseFloat(e.target.value))}
                                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Signal Entropy (Noise)</label>
                                    <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">{(noise * 100).toFixed(0)}%</span>
                                </div>
                                <input
                                    type="range" min="0" max="0.4" step="0.05" value={noise}
                                    onChange={(e) => setNoise(parseFloat(e.target.value))}
                                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                />
                            </div>
                        </div>

                        <div className="p-4 bg-amber-50 dark:bg-amber-900/10 rounded-2xl border border-amber-100 dark:border-amber-800/50 flex gap-3">
                            <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                            <p className="text-[10px] font-medium text-amber-700 dark:text-amber-400 leading-relaxed">
                                Modifying these parameters affects **Prognostic Vectors** only. Live inferences remain untouched until "Commit to Production" is triggered.
                            </p>
                        </div>
                    </section>
                </div>

                {/* Main View: Visualization */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar bg-slate-50/30 dark:bg-slate-950/30">

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Primary Chart */}
                        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Inference Probability Density</h3>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Live Distribution vs Prognostic Forecast</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-slate-300" />
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Live Load</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-indigo-500" />
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Prognostic Vector</span>
                                    </div>
                                </div>
                            </div>
                            <div className="h-[350px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={simData}>
                                        <defs>
                                            <linearGradient id="colorProg" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="score" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                        <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '16px', border: 'none', background: '#1e293b', color: '#fff', fontSize: '10px' }}
                                        />
                                        <Area type="monotone" dataKey="live" stroke="#cbd5e1" strokeWidth={2} fill="transparent" strokeDasharray="5 5" />
                                        <Area type="monotone" dataKey="prognostic" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorProg)" animationDuration={1000} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Side Metrics */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-indigo-600 rounded-[32px] p-8 text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full blur-3xl -mr-12 -mt-12" />
                                <h3 className="text-xs font-black uppercase tracking-widest opacity-80 mb-6">Simulation Impact</h3>
                                {results ? (
                                    <div className="space-y-8 relative z-10">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-bold opacity-80">Accuracy Delta</span>
                                            <div className="flex items-center gap-2">
                                                <TrendingUp className={`w-4 h-4 ${results.accuracyChange < 0 ? 'text-rose-300 rotate-180' : 'text-emerald-300'}`} />
                                                <span className={`text-2xl font-black font-mono ${results.accuracyChange < 0 ? 'text-rose-200' : 'text-emerald-200'}`}>
                                                    {results.accuracyChange > 0 ? '+' : ''}{results.accuracyChange}%
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-bold opacity-80">Quarantine Vol.</span>
                                            <span className="text-2xl font-black font-mono text-white">{results.quarantineVolume}</span>
                                        </div>
                                        <div className="pt-4 border-t border-white/10">
                                            <button className="w-full py-3 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:scale-[0.98] transition-all">
                                                Commit Parameters
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-12 text-center space-y-4 opacity-60">
                                        <RotateCcw className="w-8 h-8 animate-pulse" />
                                        <p className="text-[10px] font-bold uppercase tracking-widest">Awaiting Simulation Results</p>
                                    </div>
                                )}
                            </div>

                            <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-50 dark:border-slate-800 pb-2">Dimension Sensitivity</h3>
                                <div className="h-[200px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                            <PolarGrid stroke="#e2e8f0" />
                                            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 8, fontWeight: 900, fill: '#94a3b8' }} />
                                            <Radar name="Live" dataKey="A" stroke="#cbd5e1" fill="#cbd5e1" fillOpacity={0.4} />
                                            <Radar name="Sim" dataKey="B" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottome Section: Vector Emergence */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { title: 'Entropy Leak detected', desc: 'Behavioral clusters showing 4.2% variance from baseline.', severity: 'MEDIUM', icon: Wind },
                            { title: 'Inference Velocity High', desc: 'Average cluster formation time dropped to 14ms.', severity: 'LOW', icon: Zap },
                            { title: 'Calibration Alert', desc: 'Atmomic features in West African node saturating.', severity: 'HIGH', icon: AlertTriangle },
                        ].map((item, i) => (
                            <div key={i} className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm group hover:border-indigo-300 transition-all">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl group-hover:bg-indigo-50 transition-colors">
                                        <item.icon className={`w-5 h-5 ${item.severity === 'HIGH' ? 'text-rose-500' : 'text-indigo-500'}`} />
                                    </div>
                                    <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${item.severity === 'HIGH' ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-500'
                                        }`}>
                                        {item.severity}
                                    </span>
                                </div>
                                <h4 className="text-sm font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">{item.title}</h4>
                                <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                                <div className="mt-6 flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:translate-x-1 transition-transform cursor-pointer">
                                    Detail Analysis <ChevronRight className="w-3.5 h-3.5" />
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default PrognosticModeling;
