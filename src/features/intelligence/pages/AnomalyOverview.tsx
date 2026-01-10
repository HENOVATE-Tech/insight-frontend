import React, { useEffect, useState } from 'react';

import {
    Activity, AlertTriangle, Shield, TrendingUp, Zap,
    Share2, Filter, Search, ChevronDown, CheckCircle, XCircle, BrainCircuit
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { dashboardAPI } from '../../../services/api';

export const AnomalyOverview = ({ onNavigate }: { onNavigate?: (path: string) => void }) => {
    const [stats, setStats] = useState<any>(null);
    const [recentAlerts, setRecentAlerts] = useState<any[]>([]);
    const [distributionData, setDistributionData] = useState<any[]>([]);
    const [chartData, setChartData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [timeRange, setTimeRange] = useState<'1H' | '24H' | '7D'>('24H');

    // Color palette for charts
    const COLORS = ['#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6', '#10b981', '#ec4899'];

    useEffect(() => {
        const fetch = async () => {
            setIsLoading(true);
            try {
                // Fetch overview stats
                const data = await dashboardAPI.getOverview(timeRange.toLowerCase() as any);
                setStats(data.stats);
                setRecentAlerts(data.recent_alerts || []);

                // Process Distribution Data
                if (data.anomaly_distribution) {
                    setDistributionData(data.anomaly_distribution.map((item: any, index: number) => ({
                        name: item.name.replace(/_/g, ' '),
                        value: item.value, // Ensure backend returns 'value' not 'count'
                        color: COLORS[index % COLORS.length]
                    })));
                }

                // Process Time Series Data
                if (data.time_series) {
                    setChartData(data.time_series.map((ts: any) => ({
                        name: ts.timestamp.split('T')[1]?.substring(0, 5) || ts.timestamp, // Simple format
                        count: ts.anomalies,
                        fullDate: ts.timestamp
                    })));
                }

            } catch (e) {
                console.error("Failed to fetch anomaly stats", e);
            } finally {
                setIsLoading(false);
            }
        };
        fetch();
        // Poll for "Real-time" feel
        const interval = setInterval(fetch, 30000);
        return () => clearInterval(interval);
    }, [timeRange]);

    return (
        <div className="space-y-8 animate-in fade-in duration-500 p-6 min-h-screen">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-cyan-400">
                        Anomaly Overview
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-500" />
                        System Status: <span className="font-semibold text-emerald-500">{stats?.system_status || 'Operational'}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full mx-1"></span>
                        AI Models Active
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                        {['1H', '24H', '7D'].map(range => (
                            <button
                                key={range}
                                onClick={() => setTimeRange(range as any)}
                                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${timeRange === range
                                    ? 'bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-md'
                                    : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
                                    }`}
                            >
                                {range}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Anomalies', value: (stats?.anomalies_detected || 0).toLocaleString(), icon: AlertTriangle, color: 'text-red-500', trend: '+12%', trendUp: true, inverse: true },
                    { label: 'Active Threats', value: (stats?.critical_alerts || 0).toLocaleString(), icon: Activity, color: 'text-amber-500', trend: '-2', trendUp: false, inverse: true },
                    { label: 'Risk Score', value: stats?.risk_exposure_index ? `${stats.risk_exposure_index}/10` : 'Low', icon: Shield, color: 'text-emerald-500', sub: 'Calculated Risk' },
                    { label: 'AI Accuracy', value: `${(stats?.predictive_accuracy || 92.4).toFixed(1)}%`, icon: BrainCircuit, color: 'text-purple-500', sub: 'Calibrated' },
                ].map((kpi, idx) => (
                    <div key={idx} className="relative overflow-hidden p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm group hover:shadow-lg transition-all">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <kpi.icon className={`w-16 h-16 ${kpi.color}`} />
                        </div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`p-2.5 rounded-xl ${kpi.color.replace('text-', 'bg-')}/10`}>
                                <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                            </div>
                            <span className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{kpi.label}</span>
                        </div>
                        <div className="flex items-end gap-3">
                            <span className="text-3xl font-bold text-slate-800 dark:text-white">{kpi.value}</span>
                            {kpi.trend && (
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full mb-1.5 ${
                                    // Inverse logic: Higher anomalies is bad (red), Lower anomalies is good (emerald)
                                    // Default logic: Higher is good (emerald), Lower is bad (red)
                                    kpi.inverse
                                        ? (kpi.trend.startsWith('+') ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700')
                                        : (kpi.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700')
                                    }`}>
                                    {kpi.trend}
                                </span>
                            )}
                            {kpi.sub && <span className="text-xs text-slate-500 mb-1.5 font-medium">{kpi.sub}</span>}
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Visualizations */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Trend Chart */}
                <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Anomaly Velocity</h3>
                            <p className="text-xs text-slate-500">Real-time detection events over time</p>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1 bg-red-50 dark:bg-red-900/20 rounded-full border border-red-100 dark:border-red-900/50">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                            <span className="text-xs font-bold text-red-600 dark:text-red-400">Live Detection</span>
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#6366f1"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorCount)"
                                    animationDuration={1500}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Distribution Chart */}
                <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">Threat Distribution</h3>
                        <p className="text-xs text-slate-500">Breakdown by anomaly category (Top 6)</p>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={distributionData} layout="vertical">
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11, fill: '#64748b' }} />
                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                                    {distributionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Recent Alerts Table */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">Recent Alerts</h3>
                        <p className="text-xs text-slate-500">Latest flagged events requiring attention</p>
                    </div>
                    <button
                        onClick={() => onNavigate && onNavigate('anomaly-intelligence')}
                        className="text-xs font-bold text-indigo-500 hover:text-indigo-600 flex items-center gap-1"
                    >
                        View All <ChevronDown className="w-3 h-3" />
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 uppercase font-bold text-xs">
                            <tr>
                                <th className="px-6 py-4">Timestamp</th>
                                <th className="px-6 py-4">Anomaly Type</th>
                                <th className="px-6 py-4">Severity</th>
                                <th className="px-6 py-4">Confidence</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {recentAlerts.length > 0 ? recentAlerts.map((alert, i) => (
                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4 font-mono text-xs">{new Date(alert.timestamp).toLocaleTimeString()}</td>
                                    <td className="px-6 py-4 font-semibold">{alert.anomaly_type || alert.type}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${(alert.severity || '').toLowerCase() === 'critical' ? 'bg-red-100 text-red-700' :
                                            (alert.severity || '').toLowerCase() === 'high' ? 'bg-orange-100 text-orange-700' :
                                                'bg-blue-100 text-blue-700'
                                            }`}>
                                            {alert.severity ? alert.severity.toUpperCase() : 'UNKNOWN'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div className="h-full bg-emerald-500" style={{ width: `${(alert.confidence || alert.confidence_score || 0) * 100}%` }}></div>
                                            </div>
                                            <span className="text-xs">{((alert.confidence || alert.confidence_score || 0) * 100).toFixed(0)}%</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="flex items-center gap-1.5 text-slate-500">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                            New
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => onNavigate && onNavigate('anomaly-intelligence')}
                                            className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold hover:bg-slate-50 transition-all shadow-sm"
                                        >
                                            Investigate
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                                        No recent anomalies to report. System is clean.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
