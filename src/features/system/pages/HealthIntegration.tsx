import React, { useState, useEffect } from 'react';
import { Activity, Server, Database, Cpu, Zap, RefreshCw, AlertCircle, CheckCircle, AlertTriangle, X, ChevronDown, ChevronRight, Clock, ShieldCheck, Search, LayoutGrid, List } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, YAxis, LineChart, Line, CartesianGrid, XAxis, Tooltip } from 'recharts';
import { healthAPI } from '../../../services/api';
import { useAuth } from '../../auth/useAuth';

interface SystemComponent {
    component: string;
    status: 'UP' | 'DOWN' | 'DEGRADED';
    latency: string;
    uptime: string;
    load: string;
}

interface IntegrationSource {
    source_id: string;
    source_name: string;
    transport_mode: string;
    status: 'UP' | 'DOWN' | 'UNKNOWN';
    latency: number | null;
    last_check: string | null;
    history: number[];
    error?: string;
    uptime?: number;
    config?: any;
}

export const IntegrationHealth: React.FC = () => {
    const { user } = useAuth();
    const [systemHealth, setSystemHealth] = useState<SystemComponent[]>([]);
    const [integrations, setIntegrations] = useState<IntegrationSource[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
    const [isRefreshing, setIsRefreshing] = useState(false);

    // UI State
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSource, setSelectedSource] = useState<IntegrationSource | null>(null);

    // Determine if user is internal staff
    const isInternal = user?.role?.startsWith('INSIGHT_') || user?.role === 'SUPER_ADMIN';

    const fetchData = async () => {
        setIsRefreshing(true);
        try {
            const promises: Promise<any>[] = [healthAPI.getIntegrationHealth()];

            // Only fetch system health for internal users
            if (isInternal) {
                promises.push(healthAPI.getSystemHealth().catch(err => {
                    console.warn("Unauthorized to fetch system health", err);
                    return [];
                }));
            }

            const results = await Promise.all(promises);
            const intRes = results[0];
            const sysRes = isInternal ? results[1] : [];

            setIntegrations(intRes || []);
            setSystemHealth(isInternal && sysRes?.services ? sysRes.services : []);
            setLastUpdated(new Date());
        } catch (error) {
            console.error("Failed to fetch health data", error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, [isInternal]);

    const handleTriggerCheck = async () => {
        if (!isInternal) return;
        setIsRefreshing(true);
        try {
            await healthAPI.triggerCheck();
            await fetchData();
        } catch (error) {
            console.error("Manual trigger failed", error);
        } finally {
            setIsRefreshing(false);
        }
    };

    const closeModal = () => setSelectedSource(null);

    const filteredIntegrations = integrations.filter(source =>
        source.source_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        source.transport_mode.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">System Vitality & Integrations</h1>
                    <p className="text-slate-500 mt-1 flex items-center gap-2">
                        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        {isInternal ? "Real-time monitoring of all ecosystem components" : "Connectivity status for your active data sources"}
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Last Synced</div>
                        <div className="text-sm font-mono text-slate-600">{lastUpdated.toLocaleTimeString()}</div>
                    </div>
                    {isInternal && (
                        <button
                            onClick={handleTriggerCheck}
                            disabled={isRefreshing}
                            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-95 disabled:opacity-50"
                        >
                            <RefreshCw className={`w-4 h-4 text-blue-600 ${isRefreshing ? 'animate-spin' : ''}`} />
                            <span className="text-sm font-bold text-slate-700">Trigger Pulse Check</span>
                        </button>
                    )}
                </div>
            </div>

            {/* System Core Grid - Restricted to Internal */}
            {isInternal && systemHealth.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {systemHealth.map((comp) => (
                        <div key={comp.component} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-xl ${comp.status === 'UP' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                                    }`}>
                                    {comp.component.includes('API') && <Server className="w-5 h-5" />}
                                    {comp.component.includes('Database') && <Database className="w-5 h-5" />}
                                    {comp.component.includes('ML') && <Cpu className="w-5 h-5" />}
                                    {(comp.component.includes('cluster') || comp.component.includes('Redis')) && <Zap className="w-5 h-5" />}
                                </div>
                                <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${comp.status === 'UP' ? 'bg-emerald-100/50 text-emerald-700' : 'bg-red-100/50 text-red-700'
                                    }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${comp.status === 'UP' ? 'bg-emerald-500 pulse-green' : 'bg-red-500'}`}></span>
                                    {comp.status}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">{comp.component}</h3>
                                <div className="flex items-baseline gap-2 mt-1">
                                    <span className="text-2xl font-bold text-slate-900">{comp.latency}</span>
                                    <span className="text-xs text-slate-400">latency</span>
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t border-slate-50 grid grid-cols-2 gap-4">
                                <div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Uptime</div>
                                    <div className="text-xs font-bold text-slate-700">{comp.uptime}</div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Current Load</div>
                                    <div className="text-xs font-bold text-slate-700">{comp.load}</div>
                                </div>
                            </div>
                            {/* Background Decorative Element */}
                            <div className="absolute -right-2 -bottom-2 opacity-[0.03] group-hover:scale-110 transition-transform duration-500">
                                {comp.component.includes('API') && <Server className="w-24 h-24" />}
                                {comp.component.includes('Database') && <Database className="w-24 h-24" />}
                                {comp.component.includes('ML') && <Cpu className="w-24 h-24" />}
                                {(comp.component.includes('Redis') || comp.component.includes('cluster')) && <Zap className="w-24 h-24" />}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Integration Health Section */}
            <div className="space-y-6">
                {/* Header Actions */}
                <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search integrations..."
                                className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-64"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-slate-600 shadow-sm text-indigo-600 dark:text-white' : 'text-slate-400'}`}
                            >
                                <LayoutGrid className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode('table')}
                                className={`p-1.5 rounded-md transition-all ${viewMode === 'table' ? 'bg-white dark:bg-slate-600 shadow-sm text-indigo-600 dark:text-white' : 'text-slate-400'}`}
                            >
                                <List className="w-4 h-4" />
                            </button>
                        </div>
                        <button onClick={fetchData} className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700">
                            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredIntegrations.map((source) => (
                            <div
                                key={source.source_id}
                                onClick={() => setSelectedSource(source)}
                                className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-indigo-500/30 transition-all cursor-pointer group"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${source.status === 'UP' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                            <Activity className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800 dark:text-white group-hover:text-indigo-600 transition-colors">{source.source_name}</h3>
                                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                                <span className="uppercase">{source.transport_mode}</span>
                                                <span>•</span>
                                                <span>{source.config?.host || 'API'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${source.status === 'UP' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                                        }`}>
                                        {source.status}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                                        <div className="text-xs text-slate-500 mb-1">Latency</div>
                                        <div className={`text-lg font-mono font-bold ${source.latency && source.latency < 200 ? 'text-emerald-600' : 'text-amber-500'}`}>
                                            {source.latency ? `${source.latency}ms` : '-'}
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                                        <div className="text-xs text-slate-500 mb-1">Uptime (24h)</div>
                                        <div className="text-lg font-mono font-bold text-slate-700 dark:text-slate-200">
                                            {source.uptime}%
                                        </div>
                                    </div>
                                </div>

                                <div className="h-[60px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={source.history ? source.history.map((v: number, i: number) => ({ i, v })) : []}>
                                            <Area
                                                type="monotone"
                                                dataKey="v"
                                                stroke={source.status === 'UP' ? '#10b981' : '#f43f5e'}
                                                fill={source.status === 'UP' ? '#10b98120' : '#f43f5e20'}
                                                strokeWidth={2}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                    <span className="text-xs text-slate-400">
                                        Last Check: {source.last_check ? new Date(source.last_check).toLocaleTimeString() : 'Never'}
                                    </span>
                                    {source.error && (
                                        <span className="text-xs text-rose-500 font-medium truncate max-w-[150px]" title={source.error}>
                                            {source.error}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Source Name</th>
                                    <th className="px-6 py-4 font-bold">Type</th>
                                    <th className="px-6 py-4 font-bold">Status</th>
                                    <th className="px-6 py-4 font-bold">Latency</th>
                                    <th className="px-6 py-4 font-bold">Uptime</th>
                                    <th className="px-6 py-4 font-bold">Last Check</th>
                                    <th className="px-6 py-4 font-bold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredIntegrations.map((source) => (
                                    <tr
                                        key={source.source_id}
                                        onClick={() => setSelectedSource(source)}
                                        className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 text-indigo-600">
                                                    <Database className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">{source.source_name}</div>
                                                    {source.error && <div className="text-rose-500 text-[10px] truncate max-w-[200px]">{source.error}</div>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded text-xs font-mono">
                                                {source.transport_mode}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold border ${source.status === 'UP' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                                                }`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${source.status === 'UP' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                                                {source.status}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-sm">
                                            {source.latency ? `${source.latency}ms` : '-'}
                                        </td>
                                        <td className="px-6 py-4 font-mono text-sm">
                                            {source.uptime}%
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {source.last_check ? new Date(source.last_check).toLocaleTimeString() : 'Never'}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                                                <ChevronRight className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Source Detail Modal */}
            {selectedSource && (
                <div className="fixed inset-0 z-[150] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={(e) => {
                    // Close if clicking outside
                    if (e.target === e.currentTarget) closeModal();
                }}>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-start">
                            <div className="flex gap-4">
                                <div className={`p-3 rounded-xl ${selectedSource.status === 'UP' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                    <Activity className="w-8 h-8" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{selectedSource.source_name}</h2>
                                    <div className="flex items-center gap-3 text-sm text-slate-500">
                                        <span className="font-mono bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">{selectedSource.transport_mode}</span>
                                        <span>•</span>
                                        <span>ID: {selectedSource.source_id}</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-8 space-y-8">
                            {/* Stats Row */}
                            <div className="grid grid-cols-3 gap-6">
                                <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl text-center">
                                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Status</div>
                                    <div className={`text-xl font-bold ${selectedSource.status === 'UP' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                        {selectedSource.status}
                                    </div>
                                </div>
                                <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl text-center">
                                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Latency</div>
                                    <div className="text-xl font-bold text-slate-900 dark:text-white font-mono">
                                        {selectedSource.latency}ms
                                    </div>
                                </div>
                                <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl text-center">
                                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Uptime</div>
                                    <div className="text-xl font-bold text-slate-900 dark:text-white font-mono">
                                        {selectedSource.uptime}%
                                    </div>
                                </div>
                            </div>

                            {/* History Chart */}
                            <div>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Response Time History (24h)</h4>
                                <div className="h-[200px] w-full bg-slate-50 dark:bg-slate-800/20 rounded-xl p-4 border border-slate-100 dark:border-slate-800">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={selectedSource.history ? selectedSource.history.map((v: number, i: number) => ({ i, v })) : []}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                            <XAxis dataKey="i" hide />
                                            <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                                            <Tooltip />
                                            <Area
                                                type="monotone"
                                                dataKey="v"
                                                stroke={selectedSource.status === 'UP' ? '#10b981' : '#f43f5e'}
                                                fill={selectedSource.status === 'UP' ? '#10b98120' : '#f43f5e20'}
                                                strokeWidth={2}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Error Details */}
                            {selectedSource.error && (
                                <div className="bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 p-4 rounded-xl flex items-start gap-4">
                                    <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="text-sm font-bold text-rose-700 dark:text-rose-400">Error Detected</h4>
                                        <p className="text-sm text-rose-600 dark:text-rose-300 mt-1 font-mono">{selectedSource.error}</p>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end pt-4">
                                <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm transition-colors shadow-lg shadow-indigo-500/20">
                                    Run Connectivity Check
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                        .pulse-green {
                            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
                            animation: pulse-green 2s infinite;
                        }
                        @keyframes pulse-green {
                            0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
                            70% { box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
                            100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
                        }
                        `
            }} />
        </div>
    );
};
