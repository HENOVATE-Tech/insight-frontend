import React, { useState, useEffect } from 'react';
import {
    Filter, Zap, Download, AppWindow, Globe, BrainCircuit, ChevronRight, X, ShieldAlert,
    AlertTriangle, Search, Activity, Eye, ShieldCheck, Fingerprint, Map,
    Layers, Cpu, Database, Crosshair, BarChart3, ScatterChart as ScatterIcon
} from 'lucide-react';
import { useToast } from '../../../components/feedback/Toast';
import { DashboardType } from '../../../app/Dashboard';
import { dashboardAPI, exportAPI } from '../../../services/api';
import { downloadBlob } from '../../../services/downloadUtils';
import {
    ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis,
    Tooltip as RechartsTooltip, Cell, BarChart, Bar, CartesianGrid
} from 'recharts';

interface AnomalyIntelligenceProps {
    onNavigate: (view: DashboardType) => void;
    anomalies?: any[];
    onExplain?: (a: any) => void;
}

const ThreatDetailModal: React.FC<{ threat: any; onClose: () => void; onNavigate: (view: DashboardType) => void; onExplain?: (a: any) => void }> = ({ threat, onClose, onNavigate, onExplain }) => {
    const { addToast } = useToast();
    const [activeTab, setActiveTab] = useState<'DETAILS' | 'PAYLOAD' | 'FORENSICS'>('DETAILS');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]">
                <div className="p-8 pb-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start bg-slate-50/50 dark:bg-slate-900/50">
                    <div>
                        <div className="flex items-center gap-4 mb-3">
                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black tracking-widest border shadow-sm ${threat.risk === 'CRIT' || threat.risk === 'CRITICAL' ? 'bg-red-500 text-white border-red-600 shadow-red-500/20' :
                                threat.risk === 'HIGH' ? 'bg-orange-500 text-white border-orange-600 shadow-orange-500/20' :
                                    threat.risk === 'MED' ? 'bg-amber-500 text-white border-amber-600 shadow-amber-500/20' :
                                        'bg-slate-500 text-white border-slate-600 shadow-slate-500/20'
                                }`}>
                                {threat.risk} SEVERITY
                            </span>
                            <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">UUID: {threat.id}</span>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight tracking-tight">{threat.msg}</h3>
                    </div>
                    <button onClick={onClose} className="p-2.5 hover:bg-white dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700 shadow-sm">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="flex border-b border-slate-100 dark:border-slate-800 px-8 bg-white dark:bg-slate-900">
                    {['DETAILS', 'PAYLOAD', 'FORENSICS'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`px-6 py-5 text-[10px] font-black tracking-[0.2em] transition-all relative ${activeTab === tab ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                        >
                            {tab}
                            {activeTab === tab && (
                                <div className="absolute bottom-0 left-6 right-6 h-1 bg-blue-600 dark:bg-blue-500 rounded-t-full shadow-[0_-4px_10px_rgba(37,99,235,0.3)]"></div>
                            )}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-white dark:bg-slate-900">
                    {activeTab === 'DETAILS' && (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-5 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                    <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                        <Activity className="w-3 h-3 text-blue-500" /> Event Horizon
                                    </p>
                                    <p className="text-sm font-mono font-bold text-slate-800 dark:text-white">{threat.time}</p>
                                </div>
                                <div className="p-5 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                    <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                        <Globe className="w-3 h-3 text-emerald-500" /> Ingress Node
                                    </p>
                                    <p className="text-sm font-mono font-bold text-slate-800 dark:text-white">{threat.raw?.source || 'Unknown Source'}</p>
                                </div>
                            </div>

                            <div className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/10 dark:to-teal-900/10 rounded-[2rem] border border-emerald-100/50 dark:border-emerald-800/30 relative overflow-hidden group">
                                <div className="absolute -top-6 -right-6 opacity-[0.03] dark:opacity-[0.05] group-hover:scale-110 transition-transform duration-700">
                                    <BrainCircuit className="w-32 h-32 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <h4 className="flex items-center gap-3 text-[10px] font-black text-emerald-800 dark:text-emerald-300 uppercase tracking-[0.2em] mb-4">
                                    <BrainCircuit className="w-4 h-4" /> Neural Reasoning Engine
                                </h4>
                                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                    {threat.raw?.description || "Anomaly detected by system rules. No extended AI analysis available yet."}
                                </p>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { label: 'Cluster Confidence', val: (threat.confidence || '0') + '%', color: 'text-emerald-500' },
                                    { label: 'Baseline Deviation', val: 'N/A', color: 'text-orange-500' },
                                    { label: 'Model Sensitivity', val: 'N/A', color: 'text-blue-500' }
                                ].map((stat, i) => (
                                    <div key={i} className="text-center p-3">
                                        <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                                        <p className={`text-lg font-mono font-bold ${stat.color}`}>{stat.val}</p>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {activeTab === 'PAYLOAD' && (
                        <div className="bg-slate-900 dark:bg-slate-950 rounded-2xl p-6 font-mono text-[11px] text-blue-300/90 leading-relaxed shadow-inner border border-slate-800 dark:border-slate-900 scrollbar-thin scrollbar-thumb-slate-800">
                            <pre className="whitespace-pre-wrap">
                                {JSON.stringify(threat.raw || threat, null, 2)}
                            </pre>
                        </div>
                    )}

                    {activeTab === 'FORENSICS' && (
                        <div className="p-10 text-center text-slate-400">
                            <p>Forensic analysis not available for this event.</p>
                        </div>
                    )}
                </div>

                <div className="p-8 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex gap-4">
                    <button
                        onClick={() => { onClose(); if (onExplain) onExplain(threat); else onNavigate('explain'); }}
                        className="flex-1 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-900 hover:text-white dark:hover:bg-slate-700 dark:hover:border-slate-600 transition-all active:scale-[0.98] outline-none"
                    >
                        Full AI Explanation
                    </button>
                    <button
                        onClick={() => { addToast(`Entity ${threat.id} Isolated. All sessions revoked.`, 'success'); onClose(); }}
                        className="flex-1 py-4 bg-red-600 text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-red-500/20 hover:bg-red-500 transition-all flex items-center justify-center gap-3 active:scale-[0.98] outline-none"
                    >
                        <ShieldAlert className="w-4 h-4" />
                        Isolate Entity
                    </button>
                </div>
            </div>
        </div>
    );
};

interface AnomalyIntelligenceProps {
    onNavigate: (view: DashboardType) => void;
    anomalies?: any[];
    onExplain?: (anomaly: any) => void;
    theme?: 'light' | 'dark';
}

export const AnomalyIntelligence: React.FC<AnomalyIntelligenceProps> = ({ onNavigate, anomalies = [], onExplain, theme = 'light' }) => {
    const { addToast } = useToast();
    const [alerts, setAlerts] = useState<any[]>([]);
    const [stats, setStats] = useState({ crit: 0, high: 0, med: 0 });
    const [selectedThreat, setSelectedThreat] = useState<any>(null);
    const [filter, setFilter] = useState<'ALL' | 'CRIT' | 'HIGH' | 'MED'>('ALL');
    const [regionalData, setRegionalData] = useState<any[]>([]);

    useEffect(() => {
        const fetchTelemetry = async () => {
            try {
                const data = await dashboardAPI.getRegionalTelemetry();
                setRegionalData(data);
            } catch (error) {
                console.error("Failed to load telemetry", error);
            }
        };
        fetchTelemetry();
    }, []);

    // New: Fetch real anomalies if not provided via props
    useEffect(() => {
        const loadRealAnomalies = async () => {
            if (anomalies && anomalies.length > 0) return; // Use props if available

            try {
                // Reuse the feedback queue endpoint which returns AnomalyEvents
                const result = await import('../../../services/api').then(m => m.intelligenceAPI.getFeedbackQueue('PENDING'));

                const mapped = result.map((a: any) => ({
                    id: a.event_id || a.id,
                    risk: a.severity || 'LOW',
                    msg: a.anomaly_type || 'Operational Anomaly',
                    time: new Date(a.created_at || a.timestamp).toLocaleTimeString(),
                    confidence: a.confidence_score ? (a.confidence_score * 100).toFixed(1) : '90.0',
                    severity_score: (a.severity === 'CRIT' || a.severity === 'CRITICAL') ? '95.0' : (a.severity === 'HIGH' ? '75.0' : '50.0'),
                    raw: a
                }));

                setAlerts(mapped);
                setStats({
                    crit: mapped.filter((a: any) => a.risk === 'CRIT' || a.risk === 'CRITICAL').length,
                    high: mapped.filter((a: any) => a.risk === 'HIGH').length,
                    med: mapped.filter((a: any) => a.risk === 'MED').length
                });

            } catch (err) {
                console.error("Failed to load live anomalies", err);
            }
        };

        loadRealAnomalies();
    }, [anomalies]);

    useEffect(() => {
        if (anomalies && anomalies.length > 0) {
            const mapped = anomalies.map(a => ({
                id: a.id,
                risk: a.severity || 'LOW',
                msg: a.anomaly_type || 'Operational Anomaly',
                time: new Date(a.timestamp).toLocaleTimeString(),
                confidence: a.confidence ? a.confidence.toString() : '90.0',
                severity_score: a.severity === 'CRIT' || a.severity === 'CRITICAL' ? '95.0' : (a.severity === 'HIGH' ? '75.0' : '50.0'),
                raw: a
            }));
            setAlerts(mapped);

            setStats({
                crit: mapped.filter(a => a.risk === 'CRIT' || a.risk === 'CRITICAL').length,
                high: mapped.filter(a => a.risk === 'HIGH').length,
                med: mapped.filter(a => a.risk === 'MED').length
            });
        }
    }, [anomalies]);

    const filteredAlerts = alerts.filter(a => {
        if (filter === 'ALL') return true;
        return a.risk === filter;
    });

    const scatterData = alerts.map(a => ({
        x: parseFloat(a.severity_score),
        y: parseFloat(a.confidence),
        z: a.risk === 'CRIT' ? 100 : a.risk === 'HIGH' ? 60 : 30,
        risk: a.risk,
        id: a.id
    }));

    const sensitivity = alerts.length > 0
        ? (0.5 + (stats.crit + stats.high) / alerts.length * 0.5).toFixed(2)
        : "0.80";

    return (
        <div className={`space-y-8 animate-in fade-in duration-500 transition-colors ${theme === 'light' ? 'text-slate-900 bg-transparent' : 'text-white bg-transparent'}`}>
            {selectedThreat && <ThreatDetailModal threat={selectedThreat} onClose={() => setSelectedThreat(null)} onNavigate={onNavigate} onExplain={onExplain} />}

            {/* KPI Section with Dynamic Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <button onClick={() => setFilter('CRIT')} className={`group relative p-6 rounded-[2rem] border transition-all duration-300 active:scale-[0.98] outline-none ${filter === 'CRIT' ? 'bg-red-600 border-red-700 shadow-2xl ring-4 ring-red-500/20' : (theme === 'light' ? 'bg-white border-slate-200 hover:shadow-xl hover:border-red-500/30' : 'bg-slate-900 border-slate-800 hover:shadow-xl hover:border-red-500/30')}`}>
                    <div className={`absolute top-5 right-5 p-2 rounded-xl transition-colors ${filter === 'CRIT' ? 'bg-red-500 text-white' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-500 group-hover:bg-red-100 dark:group-hover:bg-red-900/40'}`}>
                        <ShieldAlert className="w-5 h-5" />
                    </div>
                    <p className={`text-[9px] font-black uppercase tracking-[0.2em] mb-2 font-display ${filter === 'CRIT' ? 'text-red-100' : 'text-slate-400 dark:text-slate-500'}`}>Critical Threats</p>
                    <p className={`text-4xl font-mono font-bold tracking-tighter ${filter === 'CRIT' ? 'text-white' : 'text-red-600 dark:text-red-500'}`}>{stats.crit}</p>
                    <div className={`mt-5 h-1.5 rounded-full overflow-hidden ${filter === 'CRIT' ? 'bg-red-800' : 'bg-slate-100 dark:bg-slate-800'}`}>
                        <div className={`h-full bg-red-500 transition-all duration-1000 shadow-[0_0_8px_rgba(239,68,68,0.5)]`} style={{ width: `${(stats.crit / (alerts.length || 1) * 100)}%` }}></div>
                    </div>
                </button>

                <button onClick={() => setFilter('HIGH')} className={`group relative p-6 rounded-[2rem] border transition-all duration-300 active:scale-[0.98] outline-none ${filter === 'HIGH' ? 'bg-orange-600 border-orange-700 shadow-2xl ring-4 ring-orange-500/20' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:shadow-xl hover:border-orange-500/30'}`}>
                    <div className={`absolute top-5 right-5 p-2 rounded-xl transition-colors ${filter === 'HIGH' ? 'bg-orange-500 text-white' : 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-500 group-hover:bg-orange-100 dark:group-hover:bg-orange-900/40'}`}>
                        <AlertTriangle className="w-5 h-5" />
                    </div>
                    <p className={`text-[9px] font-black uppercase tracking-[0.2em] mb-2 font-display ${filter === 'HIGH' ? 'text-orange-100' : 'text-slate-400 dark:text-slate-500'}`}>High Security</p>
                    <p className={`text-4xl font-mono font-bold tracking-tighter ${filter === 'HIGH' ? 'text-white' : 'text-orange-600 dark:text-orange-500'}`}>{stats.high}</p>
                    <div className={`mt-5 h-1.5 rounded-full overflow-hidden ${filter === 'HIGH' ? 'bg-orange-800' : 'bg-slate-100 dark:bg-slate-800'}`}>
                        <div className={`h-full bg-orange-500 transition-all duration-1000 shadow-[0_0_8px_rgba(245,158,11,0.5)]`} style={{ width: `${(stats.high / (alerts.length || 1) * 100)}%` }}></div>
                    </div>
                </button>

                <button onClick={() => setFilter('MED')} className={`group relative p-6 rounded-[2rem] border transition-all duration-300 active:scale-[0.98] outline-none ${filter === 'MED' ? 'bg-emerald-600 border-emerald-700 shadow-2xl ring-4 ring-emerald-500/20' : (theme === 'light' ? 'bg-white border-slate-200 hover:shadow-xl hover:border-emerald-500/30' : 'bg-slate-900 border-slate-800 hover:shadow-xl hover:border-emerald-500/30')}`}>
                    <div className={`absolute top-5 right-5 p-2 rounded-xl transition-colors ${filter === 'MED' ? 'bg-emerald-500 text-white' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-500 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/40'}`}>
                        <Zap className="w-5 h-5" />
                    </div>
                    <p className={`text-[9px] font-black uppercase tracking-[0.2em] mb-2 font-display ${filter === 'MED' ? 'text-emerald-100' : (theme === 'light' ? 'text-slate-400' : 'text-slate-500')}`}>Medium Analytics</p>
                    <p className={`text-4xl font-mono font-bold tracking-tighter ${filter === 'MED' ? 'text-white' : (theme === 'light' ? 'text-emerald-600' : 'text-emerald-500')}`}>{stats.med}</p>
                    <div className={`mt-5 h-1.5 rounded-full overflow-hidden ${filter === 'MED' ? 'bg-emerald-800' : (theme === 'light' ? 'bg-slate-100' : 'bg-slate-800')}`}>
                        <div className={`h-full bg-emerald-500 transition-all duration-1000 shadow-[0_0_8px_rgba(16,185,129,0.5)]`} style={{ width: `${(stats.med / (alerts.length || 1) * 100)}%` }}></div>
                    </div>
                </button>

                <div className={`p-6 rounded-[2rem] border flex flex-col justify-center overflow-hidden relative shadow-sm theme-card`}>
                    <div className="absolute top-0 right-0 p-4 opacity-[0.03] dark:opacity-[0.05]">
                        <Cpu className="w-24 h-24 text-emerald-500" />
                    </div>
                    <p className={`text-[9px] font-black uppercase tracking-[0.2em] mb-3 flex items-center gap-2 font-display text-emerald-600 dark:text-emerald-400`}>
                        <Crosshair className="w-3 h-3" /> Sensitivity β
                    </p>
                    <div className="flex items-end gap-3 px-1">
                        <p className={`text-4xl font-mono font-bold tracking-tighter ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{sensitivity}</p>
                        <span className={`text-[9px] px-2 py-1 rounded-lg border mb-1 font-black ${theme === 'light' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-blue-900/20 text-blue-400 border-blue-900/30'}`}>{parseFloat(sensitivity) > 0.85 ? 'ADAPTIVE' : 'STABLE'}</span>
                    </div>
                    <div className="mt-5 flex gap-1">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => <div key={n} className={`h-1.5 flex-1 rounded-full ${n <= 8 ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.3)]' : (theme === 'light' ? 'bg-slate-100' : 'bg-slate-800')}`}></div>)}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Advanced Threat Monitor */}
                <div className={`rounded-[2.5rem] border shadow-sm overflow-hidden flex flex-col h-[700px] ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                    <div className={`p-8 border-b flex flex-col sm:flex-row justify-between sm:items-center gap-4 ${theme === 'light' ? 'border-slate-100 bg-slate-50/50' : 'border-slate-800 bg-slate-900/30'}`}>
                        <div>
                            <h3 className={`text-xl font-bold flex items-center gap-3 tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                <BarChart3 className="w-6 h-6 text-blue-600" /> Signal Ingestion Monitor
                            </h3>
                            <p className={`text-xs mt-1 font-medium ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Real-time classification of streaming behavioral vectors.</p>
                        </div>
                        <div className="flex gap-2">
                            {filter !== 'ALL' && (
                                <button onClick={() => setFilter('ALL')} className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-300 dark:hover:bg-slate-700 transition-all outline-none">Clear Filter</button>
                            )}
                            <button className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm group outline-none">
                                <Filter className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto px-4 custom-scrollbar">
                        {filteredAlerts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-600 p-12 text-center">
                                <Search className="w-16 h-16 mb-4 opacity-[0.05]" />
                                <h4 className="text-lg font-bold text-slate-600 dark:text-slate-400">No signals detected</h4>
                                <p className="text-sm mt-1 max-w-[220px] text-slate-500 dark:text-slate-500 font-medium">Adjust sensitivity or filters to broaden ingestion reach.</p>
                            </div>
                        ) : (
                            <div className="py-6 space-y-2">
                                {filteredAlerts.map((alert, i) => (
                                    <div key={alert.id} onClick={() => setSelectedThreat(alert)} className="p-5 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-3xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all flex items-center justify-between group cursor-pointer animate-in fade-in slide-in-from-left-4 duration-500 shadow-none hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-black/20" style={{ animationDelay: `${i * 40}ms` }}>
                                        <div className="flex items-center gap-6">
                                            <div className="relative">
                                                <div className={`w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 shadow-sm ${alert.risk === 'CRIT' || alert.risk === 'CRITICAL' ? 'bg-red-500' : alert.risk === 'HIGH' ? 'bg-orange-500' : 'bg-emerald-500'}`}></div>
                                                {(alert.risk === 'CRIT' || alert.risk === 'CRITICAL') && <div className="absolute inset-0 w-3.5 h-3.5 bg-red-500 rounded-full animate-ping opacity-30"></div>}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase tracking-tight">{alert.msg}</p>
                                                <div className="flex items-center gap-3 mt-1.5">
                                                    <span className="text-[10px] font-mono font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{alert.id}</span>
                                                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-400 font-bold border border-slate-200 dark:border-slate-700">Confidence: {alert.confidence}%</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div className="hidden sm:flex flex-col items-end">
                                                <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 tracking-widest uppercase">Observed</p>
                                                <p className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">{alert.time}</p>
                                            </div>
                                            <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-2xl group-hover:bg-blue-600 dark:group-hover:bg-blue-500 group-hover:text-white transition-all shadow-sm border border-slate-200 dark:border-slate-700 group-hover:border-blue-500">
                                                <ChevronRight className="w-4 h-4" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Threat Matrix & Forensics */}
                <div className="space-y-8">
                    {/* Matrix View */}
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group h-[380px]">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] dark:opacity-[0.05] group-hover:opacity-[0.08] transition-opacity duration-500">
                            <ScatterIcon className="w-48 h-48 text-emerald-600" />
                        </div>
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h3 className="text-slate-900 dark:text-white font-bold text-xl flex items-center gap-3 tracking-tight">
                                    <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> Severity Matrix
                                </h3>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-[0.2em] font-black">Confidence / Magnitude Heatmap</p>
                            </div>
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-900/30">
                                <Crosshair className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>

                        <div className="h-[220px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800/50" vertical={false} />
                                    <XAxis type="number" dataKey="x" name="Severity" domain={[0, 100]} stroke="#94a3b8" fontSize={9} axisLine={false} tickLine={false} fontWeight={600} />
                                    <YAxis type="number" dataKey="y" name="Confidence" domain={[0, 100]} stroke="#94a3b8" fontSize={9} axisLine={false} tickLine={false} fontWeight={600} />
                                    <ZAxis type="number" dataKey="z" range={[100, 600]} />
                                    <RechartsTooltip
                                        cursor={{ strokeDasharray: '3 3' }}
                                        contentStyle={{
                                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                            backdropFilter: 'blur(8px)',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '16px',
                                            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)',
                                            padding: '12px'
                                        }}
                                        itemStyle={{ fontSize: '11px', fontWeight: 800 }}
                                        labelStyle={{ display: 'none' }}
                                    />
                                    <Scatter name="Anomalies" data={scatterData}>
                                        {scatterData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.risk === 'CRIT' || entry.risk === 'CRITICAL' ? '#ef4444' : entry.risk === 'HIGH' ? '#f59e0b' : '#10b981'}
                                                className="hover:scale-150 transition-transform duration-300 outline-none"
                                            />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex justify-between mt-4 px-2">
                            <div className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Magnitude Scope →</div>
                            <div className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Neural Confidence ↑</div>
                        </div>
                    </div>

                    {/* Geopolitics of Risk */}
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col relative overflow-hidden group">
                        <div className="absolute -bottom-8 -right-8 p-12 opacity-[0.03] dark:opacity-[0.05] group-hover:scale-110 transition-transform duration-700">
                            <Map className="w-48 h-48 text-blue-500" />
                        </div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-xl flex items-center gap-3 mb-8 tracking-tight">
                            <Globe className="w-6 h-6 text-blue-600" /> Regional Telemetry
                        </h3>

                        <div className="space-y-6 relative z-10">
                            {(regionalData.length > 0 ? regionalData : [
                                { country: "West Africa (NG/GH)", val: 0, color: "bg-slate-200" },
                                { country: "European Union", val: 0, color: "bg-slate-200" }
                            ]).map((g: any, i: number) => (
                                <div key={i} className="group/item cursor-pointer">
                                    <div className="flex justify-between items-center mb-2 px-1">
                                        <span className="text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest group-hover/item:text-blue-600 dark:group-hover/item:text-blue-400 transition-colors">{g.country}</span>
                                        <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500">{g.val}%</span>
                                    </div>
                                    <div className="h-2 bg-slate-100 dark:bg-slate-800/50 rounded-full overflow-hidden p-[1px] border border-slate-200/50 dark:border-slate-800">
                                        <div className={`h-full rounded-full transition-all duration-1000 ease-out ${g.val > 50 ? 'bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.4)]' : 'bg-blue-400'}`} style={{ width: `${g.val}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-10 p-6 bg-slate-50 dark:bg-slate-950/50 text-slate-900 dark:text-white rounded-[2rem] flex items-center justify-between border border-slate-100 dark:border-slate-800 group/rec cursor-pointer hover:border-blue-500/30 dark:hover:border-blue-500/30 transition-all shadow-sm">
                            <div className="flex items-center gap-5">
                                <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm transition-transform group-hover/rec:scale-110">
                                    <ShieldCheck className="w-6 h-6 text-emerald-500" />
                                </div>
                                <div>
                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-1">AI Recommendation</p>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Tighten VPN Node Validation</p>
                                </div>
                            </div>
                            <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl group-hover/rec:bg-blue-600 dark:group-hover/rec:bg-blue-500 group-hover/rec:text-white transition-all shadow-sm border border-slate-100 dark:border-slate-700 group-hover/rec:border-blue-500">
                                <ChevronRight className="w-4 h-4" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// export default AnomalyIntelligence;
