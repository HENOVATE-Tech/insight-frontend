import React, { useState, useEffect } from 'react';
import {
    Cpu, Database, Activity, HardDrive,
    Zap, Server, ShieldCheck, RefreshCcw,
    BarChart3, Clock, Layers, Network
} from 'lucide-react';
import { dashboardAPI } from '../../../services/api';

interface SystemComponent {
    component: string;
    status: string;
    latency: string;
    uptime: string;
    threads?: number;
    memory?: string;
    load?: string;
    buffer_health?: string;
}

export const SystemOperations: React.FC = () => {
    const [components, setComponents] = useState<SystemComponent[]>([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

    const fetchHealth = async () => {
        try {
            const data = await dashboardAPI.getSystemHealth();
            setComponents(data);
            setLastUpdated(new Date());
        } catch (error) {
            console.error('Failed to fetch system health', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHealth();
        const interval = setInterval(fetchHealth, 10000);
        return () => clearInterval(interval);
    }, []);

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'operational': return 'bg-emerald-500';
            case 'degraded': return 'bg-amber-500';
            case 'critical': return 'bg-rose-500';
            default: return 'bg-slate-400';
        }
    };

    return (
        <div className="p-8 space-y-8 bg-slate-50 dark:bg-slate-950 min-h-full font-sans">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">System Operations</h1>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">Technical Infrastructure & Node Diagnostics</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Calibration</p>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{lastUpdated.toLocaleTimeString()}</p>
                    </div>
                    <button
                        onClick={() => { setLoading(true); fetchHealth(); }}
                        className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        <RefreshCcw className={`w-5 h-5 text-slate-400 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {components.map((comp) => (
                    <div key={comp.component} className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 p-8 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-8">
                            <div className="flex items-center gap-4">
                                <div className="p-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-indigo-600">
                                    {comp.component.includes('API') && <Network className="w-6 h-6" />}
                                    {comp.component.includes('Database') && <Database className="w-6 h-6" />}
                                    {comp.component.includes('ML') && <Cpu className="w-6 h-6" />}
                                    {comp.component.includes('Stream') && <Zap className="w-6 h-6" />}
                                    {comp.component.includes('Redis') && <Layers className="w-6 h-6" />}
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">{comp.component}</h3>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${getStatusColor(comp.status)}`} />
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{comp.status}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Latency</p>
                                <p className="text-sm font-black text-indigo-600 font-mono">{comp.latency}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Uptime</p>
                                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{comp.uptime}</p>
                            </div>
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Threads</p>
                                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{comp.threads || 'N/A'}</p>
                            </div>
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Memory</p>
                                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{comp.memory || 'Shared'}</p>
                            </div>
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                    {comp.buffer_health ? 'Buffer' : 'Load'}
                                </p>
                                <p className={`text-xs font-bold ${comp.load?.includes('%') && parseInt(comp.load) > 80 ? 'text-rose-500' : 'text-slate-700 dark:text-slate-300'}`}>
                                    {comp.buffer_health || comp.load || 'N/A'}
                                </p>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">View Logs</button>
                            <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600">Restart Node</button>
                        </div>
                    </div>
                ))}
            </div>

            {/* System Resource Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center gap-3 mb-8">
                        <BarChart3 className="w-5 h-5 text-indigo-500" />
                        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Resource Allocation</h3>
                    </div>
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                <span>Global CPU Load</span>
                                <span>{(components.reduce((acc, curr) => acc + (curr.load ? parseFloat(curr.load) : 0), 0) / (components.length || 1)).toFixed(1)}%</span>
                            </div>
                            <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500 rounded-full" style={{ width: '42%' }} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                <span>Memory Commitment</span>
                                <span>2.4 GB / 8 GB</span>
                            </div>
                            <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-purple-500 rounded-full" style={{ width: '30%' }} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                <span>Disk I/O Intensity</span>
                                <span>Low</span>
                            </div>
                            <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '15%' }} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-[32px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-center items-center text-center">
                    <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-full mb-6 relative">
                        <ShieldCheck className="w-16 h-16 text-indigo-600" />
                        <div className="absolute top-0 right-0 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white dark:border-slate-900" />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Systems Protected</h3>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-xs">
                        All nodes are currently synchronized with the neural backbone. Encrypted buffers are healthy and no ingestion leaks detected.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SystemOperations;
