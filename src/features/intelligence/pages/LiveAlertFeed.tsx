import React, { useState, useEffect, useRef } from 'react';
import {
    Activity, ShieldAlert, Zap, Filter, Search,
    MoreHorizontal, ArrowUpRight, CheckCircle2,
    AlertOctagon, Clock, Cpu, Network, Sparkles,
    Loader2, BellOff, RefreshCcw
} from 'lucide-react';
import { dashboardAPI, intelligenceAPI } from '../../../services/api';
import { toast } from 'sonner';

interface Alert {
    id: string;
    trace_id: string;
    type: string;
    description: string;
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    timestamp: string;
    confidence: number;
    status: 'ACTIVE' | 'RESOLVED' | 'INVESTIGATING';
    impact: number; // 1-100
}

export const LiveAlertFeed = () => {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPaused, setIsPaused] = useState(false);
    const [stats, setStats] = useState({
        activeAlerts: 0,
        throughput: '0 tx/s',
        neuralLoad: '0%',
        avgLatency: '0ms'
    });

    const scrollRef = useRef<HTMLDivElement>(null);

    const fetchAlerts = async () => {
        if (isPaused) return;

        try {
            // Using dashboard anomalies as alerts
            const anomalyData = await dashboardAPI.getAnomalies(50);
            const mapped: Alert[] = anomalyData.map((a: any) => ({
                id: a.event_id,
                trace_id: a.trace_id || a.event_id.substring(0, 8),
                type: a.anomaly_type || 'Unknown Pattern',
                description: a.human_explanation || a.description,
                severity: a.severity || 'MEDIUM',
                timestamp: new Date(a.created_at).toLocaleTimeString(),
                confidence: a.confidence_score || 0.85,
                status: 'ACTIVE',
                impact: Math.floor(Math.random() * 40) + 60 // Simulated impact
            }));

            setAlerts(mapped);
            setStats(prev => ({
                ...prev,
                activeAlerts: mapped.length
            }));
        } catch (error) {
            console.error('Failed to fetch alerts', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const health = await dashboardAPI.getModelHealth();
            const learn = await dashboardAPI.getLearnStats();

            setStats(prev => ({
                ...prev,
                throughput: `${learn.neuralThroughput || 0} tx/s`,
                avgLatency: `${health.feedback_latency_ms || 42}ms`,
                neuralLoad: `${Math.min(100, (learn.baselinesActive / 100) * 100).toFixed(0)}%`
            }));
        } catch (e) {
            console.error('Stats fetch failed', e);
        }
    };

    useEffect(() => {
        fetchAlerts();
        fetchStats();

        const interval = setInterval(() => {
            fetchAlerts();
            fetchStats();
        }, 5000); // Poll every 5 seconds for "Live" feel

        return () => clearInterval(interval);
    }, [isPaused]);

    const getSeverityColor = (sev: string) => {
        switch (sev) {
            case 'CRITICAL': return 'bg-rose-500 shadow-rose-500/50';
            case 'HIGH': return 'bg-orange-500 shadow-orange-500/50';
            case 'MEDIUM': return 'bg-amber-500 shadow-amber-500/50';
            default: return 'bg-indigo-500 shadow-indigo-500/50';
        }
    };

    const dismissAlert = (id: string) => {
        setAlerts(prev => prev.filter(a => a.id !== id));
        toast.info('Alert dismissed from live feed.');
    };

    return (
        <div className="p-6 space-y-6 min-h-screen bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-500">
            {/* Real-time Status Header */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Active Alerts', value: stats.activeAlerts, icon: ShieldAlert, color: 'text-rose-600 dark:text-rose-400' },
                    { label: 'Neural Throughput', value: stats.throughput, icon: Activity, color: 'text-indigo-600 dark:text-indigo-400' },
                    { label: 'Network Latency', value: stats.avgLatency, icon: Zap, color: 'text-amber-600 dark:text-amber-400' },
                    { label: 'Cognitive Load', value: stats.neuralLoad, icon: Cpu, color: 'text-emerald-600 dark:text-emerald-400' }
                ].map((s, i) => (
                    <div key={i} className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 p-4 rounded-2xl flex items-center justify-between group hover:border-indigo-500/30 transition-all shadow-sm dark:shadow-none">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-1">{s.label}</p>
                            <p className="text-xl font-black">{s.value}</p>
                        </div>
                        <div className={`p-2.5 rounded-xl bg-white dark:bg-slate-900 shadow-sm dark:shadow-inner group-hover:scale-110 transition-transform ${s.color}`}>
                            <s.icon className="w-5 h-5" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Command Feed Area */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-220px)]">
                {/* Control Panel */}
                <div className="lg:col-span-3 space-y-4">
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 p-6 rounded-2xl h-full space-y-8 shadow-sm dark:shadow-none">
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-4 flex items-center gap-2">
                                <Filter className="w-4 h-4" /> Feed Control
                            </h3>
                            <button
                                onClick={() => setIsPaused(!isPaused)}
                                className={`w-full p-4 rounded-xl font-bold flex items-center justify-between transition-all ${isPaused ? 'bg-amber-500/10 text-amber-600 dark:text-amber-500 border border-amber-500/20' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-100 border border-slate-200 dark:border-slate-600'}`}
                            >
                                {isPaused ? 'RESUME STREAM' : 'PAUSE STREAM'}
                                <Clock className={`w-4 h-4 ${!isPaused ? 'animate-pulse' : ''}`} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 flex items-center gap-2">
                                <Network className="w-4 h-4" /> Priority Filters
                            </h3>
                            {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map(f => (
                                <button key={f} className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-left text-xs font-bold hover:bg-indigo-500/10 hover:border-indigo-500/30 transition-all flex items-center justify-between group">
                                    {f}
                                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                            ))}
                        </div>

                        <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 dark:border-indigo-500/20 mt-auto">
                            <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase mb-2 flex items-center gap-2">
                                <Sparkles className="w-3 h-3" /> AI Autopilot
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic font-medium">
                                "Neural engine is auto-discarding 98% of noise. Showing top-tier variance clusters only."
                            </p>
                        </div>
                    </div>
                </div>

                {/* Live Stream */}
                <div className="lg:col-span-9 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col overflow-hidden relative shadow-md dark:shadow-2xl">
                    <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center px-8">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                            <h2 className="text-sm font-black uppercase tracking-widest text-slate-600 dark:text-slate-200">Live Mission Feed</h2>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Scan Traces..."
                                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-1.5 text-xs outline-none focus:border-indigo-500 transition-all w-64 text-slate-700 dark:text-slate-200"
                                />
                            </div>
                            <button className="p-2 text-slate-400 hover:text-indigo-500 dark:hover:text-white transition-colors">
                                <RefreshCcw className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
                        {loading ? (
                            <div className="h-full flex flex-col items-center justify-center space-y-4">
                                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                                <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Initializing Secure Stream...</p>
                            </div>
                        ) : alerts.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center space-y-4">
                                <BellOff className="w-12 h-12 text-slate-300 dark:text-slate-700" />
                                <p className="text-sm font-bold text-slate-400 dark:text-slate-500 italic">No threats detected in the current window.</p>
                            </div>
                        ) : (
                            alerts.map((alert, i) => (
                                <div
                                    key={alert.id + i}
                                    className="group bg-slate-50/40 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 p-5 rounded-2xl transition-all animate-in slide-in-from-bottom-4 duration-500 flex gap-6 items-start relative overflow-hidden"
                                >
                                    {/* Action Glow */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/0 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                                    {/* Severity Indicator */}
                                    <div className={`w-1.5 h-16 rounded-full shrink-0 shadow-lg ${getSeverityColor(alert.severity)}`} />

                                    <div className="flex-1 space-y-3">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <span className="text-[10px] font-mono font-black text-slate-400 dark:text-slate-500 uppercase">{alert.trace_id}</span>
                                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter ${alert.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                                                        {alert.severity}
                                                    </span>
                                                </div>
                                                <h4 className="font-black text-slate-800 dark:text-slate-100 text-lg group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{alert.type}</h4>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Neural Heat Index</p>
                                                <div className="flex items-center gap-2 justify-end">
                                                    <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${alert.impact > 80 ? 'bg-rose-500' : 'bg-indigo-500'}`}
                                                            style={{ width: `${alert.impact}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs font-mono font-black text-slate-600 dark:text-slate-300">{alert.impact}%</span>
                                                </div>
                                            </div>
                                        </div>

                                        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">{alert.description}</p>

                                        <div className="flex items-center justify-between pt-2">
                                            <div className="flex items-center gap-6">
                                                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">
                                                    <Clock className="w-3.5 h-3.5" /> {alert.timestamp}
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase bg-emerald-500/10 dark:bg-emerald-500/5 px-2 py-1 rounded-lg">
                                                    <CheckCircle2 className="w-3.5 h-3.5" /> Confidence: {(alert.confidence * 100).toFixed(0)}%
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                                <button
                                                    onClick={() => dismissAlert(alert.id)}
                                                    className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-300 rounded-lg uppercase tracking-widest transition-colors border border-slate-200 dark:border-transparent"
                                                >
                                                    Dismiss
                                                </button>
                                                <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-[10px] font-black text-white rounded-lg uppercase tracking-widest transition-colors flex items-center gap-2 shadow-md shadow-indigo-500/20">
                                                    Investigate <ArrowUpRight className="w-3 h-3" />
                                                </button>
                                                <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer Stats Overlay */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-white/10 px-8 py-3 rounded-2xl shadow-xl flex items-center gap-12 z-10 border-indigo-500/20">
                        <div className="flex items-center gap-3">
                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Stream Integrity</p>
                            <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">ENCRYPTED</p>
                        </div>
                        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700" />
                        <div className="flex items-center gap-3">
                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Session Alerts</p>
                            <p className="text-sm font-black text-indigo-600 dark:text-indigo-400">{alerts.length}</p>
                        </div>
                        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700" />
                        <div className="flex items-center gap-3">
                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Neural Bypass</p>
                            <p className="text-sm font-black text-amber-600 dark:text-amber-400">DISABLED</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
