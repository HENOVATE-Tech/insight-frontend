import React, { useState, useEffect, useMemo } from 'react';
import {
    Activity, Shield, Activity as ActivityIcon,
    Filter, Search,
    Clock, Database, Globe, Layers, Hash,
    ArrowRight, LineChart, Target, Eye,
    Workflow, BrainCircuit, Sparkles, Zap, Play, Terminal, Fingerprint
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { dashboardAPI, intelligenceAPI } from '../../../services/api';
import { toast } from 'sonner';

interface Signal {
    id: string; // Event ID
    trace_id: string;
    origin: string;
    dimension: 'ATOMIC' | 'TEMPORAL' | 'BEHAVIORAL' | 'RELIABILITY';
    weight: number;
    confidence: number;
    timestamp: string;
    status: 'PENDING' | 'INFERRED' | 'FLAG_REVIEW' | 'FINAL';
    impact: 'HIGH' | 'MEDIUM' | 'LOW';
    metadata: {
        entity_id: string;
        entity_type: string;
        feature_count: number;
        model_version: string;
    };
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ee4444', '#8b5cf6'];

export const SignalIntelligence: React.FC = () => {
    const [signals, setSignals] = useState<Signal[]>([]);
    const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);
    const [selectedSignalRisk, setSelectedSignalRisk] = useState<any>(null);
    const [isLive, setIsLive] = useState(true);
    const [viewMode, setViewMode] = useState<'STREAM' | 'ANALYTICS'>('STREAM');
    const [stats, setStats] = useState<any>(null);
    const [timeSeries, setTimeSeries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Map Backend Anomaly Types to Neural Dimensions
    const mapDimension = (type: string): Signal['dimension'] => {
        const t = (type || '').toUpperCase();
        if (t.includes('VELOCITY') || t.includes('TIME')) return 'TEMPORAL';
        if (t.includes('BEHAVIOR') || t.includes('UNUSUAL')) return 'BEHAVIORAL';
        if (t.includes('RECON') || t.includes('SCHEMA')) return 'ATOMIC';
        return 'RELIABILITY';
    };

    const fetchLiveSignals = async () => {
        try {
            const data = await intelligenceAPI.getFeedbackQueue('PENDING');
            const mapped: Signal[] = data.map((item: any) => ({
                id: item.event_id,
                trace_id: item.trace_id,
                origin: item.source || 'Neural Ingest Core',
                dimension: mapDimension(item.anomaly_type),
                weight: item.confidence_score || 0.5,
                confidence: item.confidence_score || 0.85,
                timestamp: item.created_at,
                status: item.status || 'PENDING',
                impact: item.severity === 'CRITICAL' ? 'HIGH' : 'MEDIUM',
                metadata: {
                    entity_id: item.entity_id || 'UNKNOWN',
                    entity_type: 'TRASN_CLUSTER',
                    feature_count: item.features?.length || 12,
                    model_version: item.model_version || 'hybrid_v2.1'
                }
            }));
            setSignals(mapped);
        } catch (e) {
            console.error('Failed to fetch live signals', e);
        }
    };

    const fetchAnalytics = async () => {
        try {
            const [s, ts] = await Promise.all([
                dashboardAPI.getStats(),
                dashboardAPI.getTimeSeries('24h')
            ]);
            setStats(s);
            setTimeSeries(ts);
        } catch (e) {
            console.error('Failed to fetch analytics', e);
        }
    };

    useEffect(() => {
        fetchLiveSignals();
        fetchAnalytics();
        setLoading(false);

        if (!isLive) return;
        const interval = setInterval(() => {
            fetchLiveSignals();
            fetchAnalytics();
        }, 5000);

        return () => clearInterval(interval);
    }, [isLive]);

    // Fetch details when signal selected
    useEffect(() => {
        if (!selectedSignal) {
            setSelectedSignalRisk(null);
            return;
        }

        const fetchDetail = async () => {
            try {
                // If trace_id exists, fetch risk details
                if (selectedSignal.trace_id) {
                    const risk = await intelligenceAPI.getTransactionRisk(selectedSignal.trace_id);
                    setSelectedSignalRisk(risk);
                }
            } catch (e) {
                console.warn('Could not fetch risk detail', e);
                setSelectedSignalRisk(null);
            }
        };
        fetchDetail();
    }, [selectedSignal]);

    const intelligenceLayers = [
        { name: "Economic Event Clustering", status: "Active", health: (stats?.ingestion_success_rate || 99.8) + "%", icon: Workflow },
        { name: "Neural Inference Core", status: "Synched", health: (stats?.confidence_calibration || 98.2) + "%", icon: BrainCircuit },
        { name: "Hot Feature Store", status: "Ready", health: "100%", icon: Database },
        { name: "Automated Feedback Loop", status: "Learning", health: (stats?.predictive_accuracy || 95) + "%", icon: Sparkles },
    ];

    const dimensionMix = useMemo(() => {
        const counts: Record<string, number> = { ATOMIC: 0, TEMPORAL: 0, BEHAVIORAL: 0, RELIABILITY: 0 };
        signals.forEach(s => {
            if (counts[s.dimension] !== undefined) counts[s.dimension]++;
        });

        // If no signals, return default
        if (signals.length === 0) return [
            { name: 'Atomic', value: 25 }, { name: 'Temporal', value: 25 },
            { name: 'Behavioral', value: 25 }, { name: 'Reliability', value: 25 }
        ];

        return Object.entries(counts).map(([name, value]) => ({
            name: name.charAt(0) + name.slice(1).toLowerCase(),
            value
        }));
    }, [signals]);

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans">
            {/* Intelligence Command Bar */}
            <div className="px-8 py-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-500/20">
                            <BrainCircuit className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Signal Intelligence</h1>
                            <div className="flex items-center gap-2 mt-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{isLive ? 'Neural Synthesis Engaged' : 'Calibration Paused'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />

                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                        <button
                            onClick={() => setViewMode('STREAM')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 ${viewMode === 'STREAM' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            <Terminal className="w-3.5 h-3.5" />
                            Stream
                        </button>
                        <button
                            onClick={() => setViewMode('ANALYTICS')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 ${viewMode === 'ANALYTICS' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            <LineChart className="w-3.5 h-3.5" />
                            Analytics
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex flex-col items-right text-right mr-4">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Inference Entropy</span>
                        <span className="text-sm font-black text-slate-900 dark:text-white font-mono">
                            {stats ? (1 - stats.confidence_calibration / 100).toFixed(3) : '0.012'}
                            <span className="text-[10px] text-emerald-500 font-sans ml-1">Stable</span>
                        </span>
                    </div>
                    <button
                        onClick={() => setIsLive(!isLive)}
                        className={`p-2.5 rounded-xl border transition-all ${isLive ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                    >
                        {isLive ? <Zap className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5" />}
                    </button>
                    <button className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
                        <Search className="w-5 h-5 text-slate-400" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-hidden flex">
                <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">

                    {viewMode === 'STREAM' ? (
                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 h-full min-h-0">
                            {/* Neural Inflow Stream */}
                            <div className="xl:col-span-8 flex flex-col gap-6">
                                <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
                                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/20">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="w-4 h-4 text-indigo-500" />
                                            <span className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-widest">Active Feature Inflow</span>
                                        </div>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-slate-50 dark:border-slate-800">
                                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Origin Node</th>
                                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Dimension</th>
                                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Weight</th>
                                                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                                    <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Confidence</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-50/50 dark:divide-slate-800/50">
                                                {signals.length > 0 ? signals.map((sig) => (
                                                    <tr
                                                        key={sig.id}
                                                        onClick={() => setSelectedSignal(sig)}
                                                        className={`hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 cursor-pointer transition-all animate-in slide-in-from-left-4 duration-300 ${selectedSignal?.id === sig.id ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''}`}
                                                    >
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${sig.dimension === 'ATOMIC' ? 'bg-blue-50 text-blue-600' :
                                                                    sig.dimension === 'TEMPORAL' ? 'bg-emerald-50 text-emerald-600' :
                                                                        sig.dimension === 'BEHAVIORAL' ? 'bg-purple-50 text-purple-600' :
                                                                            'bg-amber-50 text-amber-600'
                                                                    }`}>
                                                                    {sig.dimension === 'ATOMIC' && <Layers className="w-4 h-4" />}
                                                                    {sig.dimension === 'TEMPORAL' && <Clock className="w-4 h-4" />}
                                                                    {sig.dimension === 'BEHAVIORAL' && <Fingerprint className="w-4 h-4" />}
                                                                    {sig.dimension === 'RELIABILITY' && <Shield className="w-4 h-4" />}
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-tight">{sig.origin}</span>
                                                                    <span className="text-[9px] font-black text-slate-400 font-mono italic">{sig.id}</span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="text-[10px] font-black text-slate-600 dark:text-slate-400 font-mono px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md border border-slate-200/50 dark:border-slate-700/50">
                                                                {sig.dimension}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                                <div className="h-full bg-indigo-500" style={{ width: `${sig.weight * 100}%` }} />
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full w-fit ${sig.status === 'FINAL' ? 'bg-emerald-50 text-emerald-600' :
                                                                sig.status === 'INFERRED' ? 'bg-blue-50 text-blue-600' :
                                                                    sig.status === 'FLAG_REVIEW' || sig.status === 'PENDING' ? 'bg-rose-50 text-rose-600 animate-pulse border border-rose-100' :
                                                                        'bg-slate-50 text-slate-500'
                                                                }`}>
                                                                <span className={`w-1 h-1 rounded-full ${sig.status === 'FINAL' ? 'bg-emerald-500' : sig.status === 'INFERRED' ? 'bg-blue-500' : 'bg-rose-500'}`} />
                                                                {sig.status}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            <span className="text-[11px] font-black text-slate-900 dark:text-white font-mono">{(sig.confidence * 100).toFixed(1)}%</span>
                                                        </td>
                                                    </tr>
                                                )) : (
                                                    <tr>
                                                        <td colSpan={5} className="px-6 py-20 text-center">
                                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No pending signals found in the neural queue.</p>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            {/* Signal Inspector */}
                            <div className="xl:col-span-4">
                                {selectedSignal ? (
                                    <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden animate-in slide-in-from-right-8 duration-500">
                                        <div className="p-8 bg-indigo-600 text-white relative">
                                            <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full blur-3xl -mr-12 -mt-12" />
                                            <h2 className="text-2xl font-black tracking-tighter mb-1 uppercase">{selectedSignal.id}</h2>
                                            <p className="text-xs text-indigo-100 font-bold tracking-widest uppercase opacity-80">Signal Intelligence Detail</p>
                                        </div>

                                        <div className="p-8 space-y-6">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Entity ID</p>
                                                    <div className="flex items-center gap-2">
                                                        <Target className="w-3.5 h-3.5 text-indigo-500" />
                                                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[100px]">{selectedSignal.metadata.entity_id}</span>
                                                    </div>
                                                </div>
                                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Impact Level</p>
                                                    <span className={`text-xs font-bold uppercase tracking-tight ${selectedSignal.impact === 'HIGH' ? 'text-rose-500' : 'text-indigo-500'}`}>{selectedSignal.impact}</span>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2">Neural Insights</h4>
                                                <div className="grid grid-cols-2 gap-y-4">
                                                    <div>
                                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Model Version</p>
                                                        <p className="text-[10px] font-bold text-slate-900 dark:text-white font-mono">{selectedSignal.metadata.model_version}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Feature Count</p>
                                                        <p className="text-[10px] font-bold text-slate-900 dark:text-white font-mono">{selectedSignal.metadata.feature_count} engineered</p>
                                                    </div>
                                                </div>

                                                {selectedSignalRisk && (
                                                    <div className="p-4 bg-indigo-50/30 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100/50">
                                                        <p className="text-[9px] font-black text-indigo-600 uppercase mb-2">Primary Risk Factor</p>
                                                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                                                            {selectedSignalRisk.summary || `Cluster shows **${selectedSignalRisk.score || 0}%** risk score. Top contributor: **${selectedSignalRisk.reason || 'Anomalous Pattern'}**.`}
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                    <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Trace Timeline</p>
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                                                            Detected at {new Date(selectedSignal.timestamp).toLocaleTimeString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => toast.info(`Tracing decision path for ${selectedSignal.id}...`)}
                                                className="w-full py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-[20px] text-[11px] font-black uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:scale-[0.98] transition-transform"
                                            >
                                                Trace Decision Path
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center p-12 text-center border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[48px]">
                                        <div className="p-6 bg-slate-100 dark:bg-slate-900 rounded-full mb-6">
                                            <Eye className="w-12 h-12 text-slate-300" />
                                        </div>
                                        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Signal Inspector</h3>
                                        <p className="text-xs text-slate-500 leading-relaxed font-medium">Select a neural signal to inspect its origin, feature weighting, and inferred impact.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                            {/* Analytics View */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest mb-8">Intelligence Inflow & Anomaly Trend</h3>
                                    <div className="h-[300px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={timeSeries}>
                                                <defs>
                                                    <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <XAxis dataKey="timestamp" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                                <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '16px', border: 'none', background: '#1e293b', color: '#fff' }}
                                                />
                                                <Area type="monotone" dataKey="inflow" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorAcc)" />
                                                <Area type="monotone" dataKey="anomalies" stroke="#ee4444" strokeWidth={2} strokeDasharray="5 5" fill="none" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest mb-2 text-center">Inference Mix</h3>
                                    <div className="h-[250px] w-full flex flex-col items-center justify-center">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={dimensionMix}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {dimensionMix.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 mt-4">
                                        {dimensionMix.map((entry, index) => (
                                            <div key={entry.name} className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                                                <span className="text-[10px] font-bold text-slate-500 uppercase">{entry.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Intelligence Infrastructure (Business View) */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                {intelligenceLayers.map((layer) => (
                                    <div key={layer.name} className="bg-white dark:bg-slate-900 p-6 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-sm">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                                                <layer.icon className="w-5 h-5 text-indigo-500" />
                                            </div>
                                            <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                {layer.health}
                                            </span>
                                        </div>
                                        <h4 className="text-xs font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight leading-tight">{layer.name}</h4>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{layer.status}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default SignalIntelligence;
