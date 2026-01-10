import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Shield,
    Lock,
    Globe,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Fingerprint,
    Activity,
    Search,
    MapPin,
    Monitor,
    User,
    Settings2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { dashboardAPI, auditAPI, securityAPI, complianceAPI } from '../../../services/api';

const SecurityMonitoring = () => {
    const [isLive, setIsLive] = useState(true);

    // Queries
    const { data: stats } = useQuery({
        queryKey: ['security', 'stats'],
        queryFn: () => securityAPI.getStats(), // Use dedicated security stats
        refetchInterval: isLive ? 10000 : false
    });

    const { data: dashboardStats } = useQuery({
        queryKey: ['dashboard', 'stats'],
        queryFn: () => dashboardAPI.getStats(),
        refetchInterval: isLive ? 30000 : false
    });

    const { data: timeseries } = useQuery({
        queryKey: ['security', 'timeseries'],
        queryFn: () => dashboardAPI.getTimeSeries('24h'),
        refetchInterval: isLive ? 60000 : false
    });

    const { data: anomalies } = useQuery({
        queryKey: ['security', 'anomalies'],
        queryFn: () => dashboardAPI.getAnomalies(10), // Fetch top 10
        refetchInterval: isLive ? 10000 : false
    });

    const { data: auditLogs } = useQuery({
        queryKey: ['security', 'audit'],
        queryFn: () => securityAPI.getAuthEvents(20), // Use refined auth events
        refetchInterval: isLive ? 5000 : false
    });


    const { data: policies, isLoading: isLoadingPolicies } = useQuery({
        queryKey: ['security', 'policies'],
        queryFn: () => complianceAPI.getPolicies({ category: 'SECURITY' }),
        refetchInterval: isLive ? 30000 : false
    });

    const { data: regionalTelemetry } = useQuery({
        queryKey: ['security', 'regional'],
        queryFn: () => dashboardAPI.getRegionalTelemetry(),
        refetchInterval: isLive ? 30000 : false
    });


    // Transformations
    const chartData = (key: 'inflow' | 'anomalies' | 'total') => {
        if (!timeseries) return Array(10).fill(0).map((_, i) => ({ i, v: 0 }));
        return timeseries.map((pt: any, i: number) => ({
            i,
            v: key === 'total' ? pt.inflow + pt.outflow : pt[key]
        })).slice(-10); // Last 10 points for sparklines
    };

    // Map regional telemetry to globe points (Approximation)
    const getRegionCoords = (region: string) => {
        const coords: Record<string, { lat: number, lng: number }> = {
            "North America": { lat: 40.7128, lng: -74.0060 },
            "European Union": { lat: 51.5074, lng: -0.1278 },
            "West Africa (NG/GH)": { lat: 6.5244, lng: 3.3792 },
            "Asia Pacific": { lat: 35.6762, lng: 139.6503 },
            "South America": { lat: -23.5505, lng: -46.6333 },
            "Unknown": { lat: 0, lng: 0 }
        };
        return coords[region] || coords["Unknown"];
    };

    const globePoints = (regionalTelemetry || []).map((reg: any, idx: number) => {
        const { lat, lng } = getRegionCoords(reg.country);
        return {
            id: idx,
            lat,
            lng,
            city: reg.country, // Using region name as "city" for now
            status: reg.val > 30 ? 'alert' : reg.val > 10 ? 'warning' : 'ok'
        };
    });

    const threats = (anomalies || []).filter((a: any) => a.severity === 'CRITICAL' || a.severity === 'HIGH').slice(0, 5);
    const recentEvents = auditLogs || [];

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Command Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Security Operations Center</h1>
                        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                            <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" /> Enforced: NIST-800-53</span>
                            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                            {stats?.active_threats > 0 ? (
                                <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 animate-pulse">
                                    <AlertTriangle className="w-3 h-3" /> {stats.active_threats} Active Threats
                                </span>
                            ) : (
                                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                    <Activity className="w-3 h-3" /> Systems Normal
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                        <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">{isLive ? 'LIVE STREAM' : 'PAUSED'}</span>
                    </div>
                    <button onClick={() => setIsLive(!isLive)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                        <Activity className={`w-4 h-4 ${isLive ? 'text-indigo-500' : 'text-slate-400'}`} />
                    </button>
                    <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 mx-1" />
                    <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-indigo-600/20">
                        GENERATE REPORT
                    </button>
                </div>
            </div>

            {/* Main Workspace */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">

                {/* Top Metrics Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <MetricCard
                        title="Global Security Score"
                        value={stats?.security_score ? `${stats.security_score}/100` : "100"}
                        trend={stats?.security_score < 70 ? "At Risk" : "Optimized"}
                        icon={Shield}
                        color={stats?.security_score < 70 ? "amber" : "emerald"}
                        chartData={chartData('anomalies').map((d: any) => d.v)}
                    />
                    <MetricCard
                        title="Auth Attempts (24h)"
                        value={stats?.auth_attempts_24h?.toLocaleString() || "0"}
                        trend="Monitored"
                        icon={User}
                        color="blue"
                        chartData={chartData('inflow').map((d: any) => d.v)}
                    />
                    <MetricCard
                        title="Failed Logins"
                        value={stats?.failed_logins_24h || "0"}
                        trend={stats?.failed_logins_24h > 5 ? "Suspicious" : "Normal"}
                        icon={XCircle}
                        color="amber"
                        chartData={chartData('anomalies').map((d: any) => d.v)}
                    />
                    <MetricCard
                        title="API Anomalies"
                        value={dashboardStats?.anomalies_detected || "0"}
                        trend={dashboardStats?.anomalies_detected > 0 ? "Detected" : "Clean"}
                        icon={AlertTriangle}
                        color="indigo"
                        chartData={chartData('anomalies').map((d: any) => d.v)}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">

                    {/* Left Column: Map & Threats (2/3 width) */}
                    <div className="lg:col-span-2 flex flex-col gap-6 h-full">

                        {/* 1. Global Activity Map */}
                        <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-1 relative overflow-hidden group">
                            <div className="absolute top-4 left-4 z-10">
                                <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                    <Globe className="w-4 h-4 text-indigo-500" />
                                    Global Access Origins
                                </h3>
                                <p className="text-[11px] text-slate-500">Real-time geo-authentication stream</p>
                            </div>

                            {/* Abstract Map Visualization */}
                            <div className="w-full h-full bg-slate-50 dark:bg-slate-950 rounded-xl relative overflow-hidden">
                                {/* Grid Lines */}
                                <div className="absolute inset-0" style={{
                                    backgroundImage: 'radial-gradient(circle, #6366f1 1px, transparent 1px)',
                                    backgroundSize: '40px 40px',
                                    opacity: 0.1
                                }}></div>

                                {/* Real Remote Points */}
                                {globePoints.map((point: any) => (
                                    <div key={point.id} className="absolute group/point" style={{
                                        top: `${(90 - point.lat) / 1.8}%`,
                                        left: `${(point.lng + 180) / 3.6}%`
                                    }}>
                                        <div className={`w-3 h-3 rounded-full border-2 ${point.status === 'alert' ? 'bg-red-500 border-red-200 animate-ping' :
                                            point.status === 'warning' ? 'bg-amber-500 border-amber-200' : 'bg-emerald-500 border-emerald-200'
                                            }`} />
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/point:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none">
                                            {point.city}
                                        </div>
                                    </div>
                                ))}

                                {/* Connecting Lines Animation (CSS) */}
                                <div className="absolute inset-0 pointer-events-none opacity-20">
                                    <svg className="w-full h-full">
                                        <path d="M 200 300 Q 400 100 600 300" fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="5,5" className="animate-pulse" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* 2. Active Threats Panel */}
                        <div className="h-48 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-red-500" />
                                    Active Threats Detected
                                </h3>
                                <span className="text-[10px] font-bold bg-red-100 dark:bg-red-900/30 text-red-600 px-2 py-0.5 rounded-full">
                                    {threats.length} HIGH PRIORITY
                                </span>
                            </div>
                            <div className="flex-1 overflow-y-auto pr-2 space-y-2">
                                {threats.length === 0 ? (
                                    <div className="flex items-center justify-center h-full text-slate-400 text-xs py-4">
                                        No active critical threats detected.
                                    </div>
                                ) : (
                                    threats.map((threat: any) => (
                                        <div key={threat.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-red-500/30 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-red-500`}>
                                                    <Fingerprint className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <div className="text-xs font-bold text-slate-700 dark:text-slate-200">{threat.anomaly_type}</div>
                                                    <div className="text-[10px] text-slate-400">ID: {threat.event_id}</div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-xs font-bold text-slate-900 dark:text-white">{threat.severity}</div>
                                                <div className="text-[10px] text-slate-500">{new Date(threat.timestamp).toLocaleTimeString()}</div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Live Event Stream (1/3 width) */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden shadow-xl">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-between items-center">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Event Stream</h3>
                            <div className="flex gap-2">
                                <button className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-400"><Search className="w-3 h-3" /></button>
                                <button className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-400"><Settings2 className="w-3 h-3" /></button>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-0">
                            {/* Sticky Date Header */}
                            <div className="px-4 py-1 bg-slate-100 dark:bg-slate-950 text-[10px] font-bold text-slate-500 sticky top-0 z-10 w-full text-center">
                                RECENT
                            </div>
                            {/* Stream Items */}
                            {recentEvents.map((evt: any, idx: number) => (
                                <div key={evt.id} className="group flex gap-3 p-4 border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer relative">
                                    <div className="flex flex-col items-center gap-1 shrink-0 w-10">
                                        <div className="text-[10px] font-mono text-slate-400">{new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        <div className={`w-0.5 h-full ${idx === recentEvents.length - 1 ? 'bg-gradient-to-b from-slate-200 to-transparent' : 'bg-slate-200 dark:bg-slate-800'}`}></div>
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded border ${evt.action.includes('FAILURE') ? 'bg-red-50 text-red-600 border-red-100' :
                                                evt.action.includes('SUCCESS') || evt.action.includes('LOGIN') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                    'bg-slate-100 text-slate-600 border-slate-200'
                                                }`}>
                                                {evt.action}
                                            </span>
                                            {/* <span className="text-[10px] font-mono text-slate-400">{evt.id.substring(0, 8)}</span> */}
                                        </div>
                                        <div className="text-xs text-slate-800 dark:text-slate-200 font-medium mb-0.5 truncate">
                                            {evt.user_id || 'System'}
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] text-slate-500">
                                            {evt.details?.ip && <span className="flex items-center gap-1"><Monitor className="w-3 h-3" /> {evt.details.ip}</span>}
                                            {evt.details?.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {evt.details.location}</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Section: Detailed Logs or Policy Status */}
                <div className="mt-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white">Active Defense Policies</h3>
                        <button className="text-xs text-indigo-600 font-bold hover:underline">Manage Rules →</button>
                    </div>
                    {isLoadingPolicies ? (
                        <div className="flex items-center justify-center h-24">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {(policies || []).map((policy: any, i: number) => (
                                <div key={i} className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
                                    <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/20 flex items-center justify-center shrink-0">
                                        <CheckCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs font-bold text-slate-900 dark:text-white">{policy.name}</span>
                                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${policy.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                                }`}>{policy.status}</span>
                                        </div>
                                        <p className="text-[10px] text-slate-500 leading-relaxed mb-2">{policy.desc}</p>
                                        <div className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div className="h-full bg-indigo-500" style={{ width: policy.coverage }}></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

// Helper for Small Charts
const MetricCard = ({ title, value, trend, icon: Icon, color, chartData }: any) => {
    const data = chartData && chartData.length ? chartData.map((v: number, i: number) => ({ i, v })) : [];

    const colorMap: Record<string, string> = {
        emerald: '#10b981',
        blue: '#3b82f6',
        amber: '#f59e0b',
        indigo: '#6366f1',
    };

    const bgClasses: Record<string, string> = {
        emerald: 'bg-emerald-50 dark:bg-emerald-950/30',
        blue: 'bg-blue-50 dark:bg-blue-950/30',
        amber: 'bg-amber-50 dark:bg-amber-950/30',
        indigo: 'bg-indigo-50 dark:bg-indigo-950/30',
    };

    const textClasses: Record<string, string> = {
        emerald: 'text-emerald-500',
        blue: 'text-blue-500',
        amber: 'text-amber-500',
        indigo: 'text-indigo-500',
    };

    const c = colorMap[color] || '#64748b';
    const bgClass = bgClasses[color] || 'bg-slate-50 dark:bg-slate-800';
    const textClass = textClasses[color] || 'text-slate-500';

    return (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-indigo-500/30 transition-all">
            <div className="flex items-start justify-between mb-4 relative z-10">
                <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{title}</div>
                    <div className="text-2xl font-black text-slate-900 dark:text-white">{value}</div>
                </div>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${bgClass}`}>
                    <Icon className={`w-4 h-4 ${textClass}`} />
                </div>
            </div>

            <div className="flex items-end justify-between relative z-10">
                <div className={`text-[10px] font-bold ${trend?.includes('Detected') || trend?.includes('Elevated') ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {trend}
                </div>
                <div className="h-8 w-24">
                    {data.length > 0 && (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <Area type="monotone" dataKey="v" stroke={c} fill={c} fillOpacity={0.1} strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SecurityMonitoring;
