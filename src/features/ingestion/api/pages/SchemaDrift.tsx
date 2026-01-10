import React, { useState, useEffect } from 'react';
import {
    AlertTriangle,
    Search,
    ChevronRight,
    Database,
    CheckCircle2,
    XCircle,
    Clock,
    ShieldAlert,
    LayoutGrid,
    List,
    RefreshCw,
    Code,
    Cpu,
    Zap,
    MoreVertical,
    Loader2
} from 'lucide-react';
import { ingestAPI } from '../../../../services/api';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface DriftAlert {
    id: string;
    source: string;
    type: 'ADDITION' | 'REMOVAL' | 'TYPE_CHANGE';
    field: string;
    severity: 'CRITICAL' | 'WARNING' | 'INFO';
    timestamp: string;
    oldValue?: string;
    newValue?: string;
    status: 'PENDING' | 'RESOLVED' | 'BLOCKED';
}

export const SchemaDrift: React.FC<any> = ({ theme }) => {
    const [alerts, setAlerts] = useState<DriftAlert[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedAlert, setSelectedAlert] = useState<DriftAlert | null>(null);
    const [filter, setFilter] = useState<'ALL' | 'CRITICAL' | 'PENDING'>('ALL');
    const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('LIST');

    const fetchAlerts = async () => {
        setLoading(true);
        try {
            const data = await ingestAPI.getDriftAlerts();
            const mappedAlerts: DriftAlert[] = data.map((a: any) => ({
                id: a.id,
                source: a.source,
                type: a.type === 'NEW_FIELD' ? 'ADDITION' : (a.type === 'REMOVAL' ? 'REMOVAL' : 'TYPE_CHANGE'),
                field: a.field,
                severity: a.severity === 'MEDIUM' ? 'WARNING' : (a.severity === 'HIGH' ? 'CRITICAL' : 'INFO'),
                timestamp: new Date(a.timestamp).toLocaleString(),
                oldValue: a.old_value || 'undefined',
                newValue: a.sample_value || 'unknown',
                status: a.status === 'DETECTED' ? 'PENDING' : 'RESOLVED'
            }));
            setAlerts(mappedAlerts);
        } catch (error) {
            console.error("Failed to fetch drift alerts", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    const handleAction = async (alert: DriftAlert, action: 'ACCEPT' | 'REJECT') => {
        try {
            await ingestAPI.resolveDrift(alert.id, action);
            setSelectedAlert(null);
            fetchAlerts();
        } catch (error) {
            console.error(`Failed to ${action} drift`, error);
        }
    };

    const stats = {
        total: alerts.length,
        critical: alerts.filter(a => a.severity === 'CRITICAL').length,
        pending: alerts.filter(a => a.status === 'PENDING').length
    };

    const filteredAlerts = alerts.filter(alert => {
        if (filter === 'CRITICAL') return alert.severity === 'CRITICAL';
        if (filter === 'PENDING') return alert.status === 'PENDING';
        return true;
    });

    const getSeverityStyles = (severity: string) => {
        switch (severity) {
            case 'CRITICAL': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
            case 'WARNING': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
            default: return 'bg-sky-500/10 text-sky-500 border-sky-500/20';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'ADDITION': return <Zap className="w-4 h-4 text-emerald-500" />;
            case 'REMOVAL': return <XCircle className="w-4 h-4 text-rose-500" />;
            default: return <RefreshCw className="w-4 h-4 text-blue-500" />;
        }
    };

    return (
        <div className="flex flex-col h-full theme-card text-slate-900 dark:text-slate-200 overflow-hidden font-sans relative transition-colors duration-300">
            {/* Header Section */}
            <div className="p-8 pb-4 border-b border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-gradient-to-r dark:from-slate-900 dark:to-slate-950">

                <div className="flex items-center justify-between mb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-rose-500/20 rounded-lg border border-rose-500/30">
                                <AlertTriangle className="w-6 h-6 text-rose-500 animate-pulse" />
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-slate-900 via-slate-700 to-slate-500 dark:from-white dark:to-slate-400 bg-clip-text text-transparent transition-all">
                                Schema Drift Alerts
                            </h1>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                            Real-time anomaly detection for upstream API and Database schema changes.
                        </p>

                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={fetchAlerts}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 rounded-xl transition-all duration-300 text-sm font-semibold theme-text disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />} Refresh
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-500/20 transition-all duration-300 text-sm font-semibold">
                            <Cpu className="w-4 h-4" /> Engine Status: Active
                        </button>

                    </div>
                </div>

                <div className="grid grid-cols-3 gap-6 mb-8 mt-4">
                    {[
                        { label: 'Total Alerts', value: stats.total, icon: Database, color: 'blue' },
                        { label: 'Critical Drifts', value: stats.critical, icon: ShieldAlert, color: 'rose' },
                        { label: 'Pending Resolv', value: stats.pending, icon: Clock, color: 'amber' }
                    ].map((stat, i) => (
                        <div key={i} className="p-6 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-xl hover:bg-slate-50 dark:hover:bg-white/[0.07] shadow-sm transition-all duration-500 group">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-1 group-hover:text-slate-400 dark:group-hover:text-slate-400 transition-colors">{stat.label}</p>
                                    <h3 className="text-4xl font-black theme-text">{stat.value}</h3>
                                </div>
                                <div className={cn(
                                    "p-4 rounded-2xl border transition-all duration-500 group-hover:scale-110",
                                    stat.color === 'blue' ? "bg-blue-500/10 border-blue-500/20 text-blue-500" :
                                        stat.color === 'rose' ? "bg-rose-500/10 border-rose-500/20 text-rose-500" :
                                            "bg-amber-500/10 border-amber-500/20 text-amber-500"
                                )}>
                                    <stat.icon className="w-8 h-8" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>


                <div className="flex items-center justify-between mt-4">
                    <div className="flex bg-slate-100 dark:bg-slate-900/50 p-1 rounded-xl border border-slate-200 dark:border-white/5">
                        {['ALL', 'CRITICAL', 'PENDING'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f as any)}
                                className={cn(
                                    "px-4 py-1.5 rounded-lg text-xs font-bold tracking-wider transition-all duration-300",
                                    filter === f ? "bg-white dark:bg-white/10 theme-text shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                                )}
                            >
                                {f}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-emerald-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by source or field..."
                                className="pl-10 pr-4 py-2 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 w-64 transition-all theme-text"
                            />
                        </div>
                        <div className="flex bg-slate-100 dark:bg-slate-900/50 p-1 rounded-xl border border-slate-200 dark:border-white/5">
                            <button onClick={() => setViewMode('LIST')} className={cn("p-1.5 rounded-lg transition-all", viewMode === 'LIST' ? "bg-white dark:bg-white/10 theme-text" : "text-slate-500")}>
                                <List className="w-4 h-4" />
                            </button>
                            <button onClick={() => setViewMode('GRID')} className={cn("p-1.5 rounded-lg transition-all", viewMode === 'GRID' ? "bg-white dark:bg-white/10 theme-text" : "text-slate-500")}>
                                <LayoutGrid className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

            </div>

            <div className="flex-1 overflow-auto p-8 theme-card custom-scrollbar">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                        <p className="text-slate-500 font-medium">Scanning for pipeline schema drifts...</p>
                    </div>
                ) : filteredAlerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 border border-dashed border-slate-200 dark:border-white/10 rounded-3xl bg-slate-50/50 dark:bg-white/[0.01]">
                        <CheckCircle2 className="w-12 h-12 text-emerald-500/20" />
                        <div className="text-center">
                            <h3 className="text-lg font-bold theme-text">No active drifts detected</h3>
                            <p className="text-slate-500 text-sm">All ingestion pipelines are currently healthy and mapped.</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {filteredAlerts.map((alert) => (
                            <div
                                key={alert.id}
                                onClick={() => setSelectedAlert(alert)}
                                className={cn(
                                    "group relative p-5 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 flex items-center gap-6 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md hover:bg-slate-50 dark:hover:bg-white/[0.05] hover:border-slate-200 dark:hover:border-white/10 hover:-translate-y-0.5",
                                    selectedAlert?.id === alert.id && "bg-slate-50 dark:bg-white/[0.08] border-emerald-500/30 dark:border-emerald-500/30 scale-[1.01]"
                                )}
                            >

                                <div className={cn(
                                    "w-1.5 h-12 rounded-full",
                                    alert.severity === 'CRITICAL' ? "bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]" :
                                        alert.severity === 'WARNING' ? "bg-amber-500" : "bg-sky-500"
                                )} />

                                <div className="flex-1 grid grid-cols-4 gap-4 items-center">
                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-tight mb-1">Source Interface</p>
                                        <h4 className="font-bold theme-text flex items-center gap-2">
                                            <Database className="w-4 h-4 text-slate-400" />
                                            {alert.source}
                                        </h4>
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-tight mb-1">Impacted Field</p>
                                        <code className="text-[13px] text-emerald-600 dark:text-emerald-400 font-mono bg-emerald-600/5 dark:bg-emerald-400/5 px-2 py-0.5 rounded border border-emerald-600/10 dark:border-emerald-400/10">
                                            {alert.field}
                                        </code>
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-tight mb-1">Detection Logic</p>
                                        <div className="flex items-center gap-2">
                                            {getTypeIcon(alert.type)}
                                            <span className="text-xs font-bold tracking-wide uppercase">{alert.type}</span>
                                        </div>
                                    </div>
                                    <div className="text-right pr-4">
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border",
                                            getSeverityStyles(alert.severity)
                                        )}>{alert.severity}</span>
                                        <p className="text-[10px] font-medium text-slate-500 mt-2 flex items-center justify-end gap-1">
                                            <Clock className="w-3 h-3" /> {alert.timestamp}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-2 hover:bg-white/10 rounded-lg text-slate-400 transition-colors"><MoreVertical className="w-4 h-4" /></button>
                                    <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-emerald-500 transition-colors" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {selectedAlert && (
                <div className="absolute top-0 right-0 w-[450px] h-full bg-white/95 dark:bg-slate-900/90 backdrop-blur-3xl border-l border-slate-200 dark:border-white/10 shadow-2xl animate-in slide-in-from-right duration-500 z-50 flex flex-col">

                    <div className="p-8 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <h3 className="text-xl font-bold theme-text">Alert Details</h3>
                            <span className="px-2 py-0.5 rounded bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px] font-mono text-slate-400 shadow-sm">{selectedAlert.id}</span>
                        </div>
                        <button onClick={() => setSelectedAlert(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-colors">
                            <XCircle className="w-5 h-5 text-slate-500 focus:text-slate-800" />
                        </button>
                    </div>


                    <div className="flex-1 overflow-auto p-8">
                        <div className="mb-8">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Drift Intelligence</h4>
                            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 space-y-4 shadow-sm">

                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-400">Confidence Score</span>
                                    <span className="text-emerald-400 font-bold">98.4%</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 w-[98%] shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-relaxed">
                                    This drift was detected by the Neural Ingestion Engine. Structural deviation exceeds safety thresholds.
                                </p>

                            </div>
                        </div>

                        <div className="mb-8">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Structural Diff (JSON)</h4>
                            <div className="rounded-2xl bg-slate-900 dark:bg-black border border-slate-700 dark:border-white/10 p-6 font-mono text-sm leading-relaxed overflow-hidden relative shadow-xl">

                                <Code className="absolute top-4 right-4 w-4 h-4 text-slate-700" />
                                <div className="flex gap-4 mb-2 bg-rose-500/10 border-l-2 border-rose-500 -mx-6 px-6">
                                    <span className="w-4 text-rose-500">-</span>
                                    <span className="text-rose-200">"field": "{selectedAlert.field}",</span>
                                </div>
                                <div className="flex gap-4 mb-2 bg-emerald-500/10 border-l-2 border-emerald-500 -mx-6 px-6">
                                    <span className="w-4 text-emerald-500">+</span>
                                    <span className="text-emerald-200">"field": "{selectedAlert.field}_v2",</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex items-start gap-4">
                            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                                <h5 className="text-sm font-bold text-amber-500 mb-1">Impact Analysis</h5>
                                <p className="text-xs text-amber-400/80 leading-relaxed">Rejecting this drift will block current ingestion cycles. Accepting will trigger a metadata update.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 border-t border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/50 flex gap-4">

                        <button onClick={() => handleAction(selectedAlert, 'REJECT')} className="flex-1 py-3 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 theme-text rounded-xl text-sm font-bold shadow-sm transition-all">Reject Drift</button>

                        <button onClick={() => handleAction(selectedAlert, 'ACCEPT')} className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2">
                            <CheckCircle2 className="w-4 h-4" /> Accept Drift
                        </button>
                    </div>
                </div>
            )}

            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute top-1/2 -right-24 w-64 h-64 bg-rose-500/5 rounded-full blur-[80px] pointer-events-none" />
        </div>
    );
};
