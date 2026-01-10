import React, { useState, useEffect } from 'react';
import {
    Activity, Shield, Globe, Server,
    AlertTriangle, CheckCircle, Lock,
    ArrowUpRight, ArrowDownRight, Zap,
    RefreshCw, HeartPulse, Database,
    LayoutGrid, List, X
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line
} from 'recharts';
import { sourcesAPI, healthAPI } from '../../../../services/api';
import { IngestionMonitor } from '../components/IngestionMonitor';

const ApiGateway = () => {
    const [trafficData, setTrafficData] = useState([]);
    const [securityEvents, setSecurityEvents] = useState([]);
    const [nodeStatus, setNodeStatus] = useState([]);
    const [metrics, setMetrics] = useState({
        requests: 0,
        latency: 0,
        threats: 0,
        activeNodes: 0,
        totalNodes: 0,
        availability: 0
    });

    // New State for Integration Health
    const [integrationHealth, setIntegrationHealth] = useState<any[]>([]);
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            // Parallel Fetch
            const [gatewayData, healthData] = await Promise.all([
                sourcesAPI.getGatewayMetrics(),
                healthAPI.getIntegrationHealth()
            ]);

            // Gateway Data
            setTrafficData(gatewayData.traffic_data);
            setSecurityEvents(gatewayData.security_events);
            setNodeStatus(gatewayData.node_status);
            setMetrics({
                requests: gatewayData.metrics.total_requests_24h,
                latency: gatewayData.metrics.avg_latency,
                threats: gatewayData.metrics.threats_blocked,
                activeNodes: gatewayData.metrics.active_nodes,
                totalNodes: gatewayData.metrics.total_nodes,
                availability: gatewayData.metrics.availability
            });

            // Integration Health Data
            setIntegrationHealth(healthData);

        } catch (error) {
            console.error("Failed to fetch gateway/health metrics", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    const triggerHealthCheck = async () => {
        setLoading(true);
        try {
            await healthAPI.triggerCheck();
            await fetchData();
        } catch (e) {
            console.error("Health check trigger failed", e);
            setLoading(false);
        }
    };

    // Traffic Drill Down State
    const [selectedTrafficTime, setSelectedTrafficTime] = useState<string | null>(null);

    const handleTrafficClick = (data: any) => {
        if (data && data.activePayload && data.activePayload[0]) {
            const timeStr = data.activePayload[0].payload.time;
            // Assuming timeStr is HH:MM, we need to convert it to a range or specific timestamp used by backend
            // For now, we'll pass it as a start time filter reference
            setSelectedTrafficTime(timeStr);
        }
    };

    const closeTrafficModal = () => setSelectedTrafficTime(null);

    if (loading && metrics.requests === 0) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
            {/* Header / Mission Control Status */}
            <div className="bg-slate-900 text-white pt-10 pb-24 px-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4 border border-emerald-500/30">
                                <Zap size={12} />
                                System Online
                            </div>
                            <h1 className="text-4xl font-bold mb-2">API Gateway & Integration Health</h1>
                            <p className="text-slate-400 max-w-2xl">
                                Monitoring Ingress Traffic, Security Enforcement, and External Connectivity.
                            </p>
                        </div>

                        <div className="flex gap-8 text-right">
                            <div>
                                <div className="text-3xl font-mono font-bold text-emerald-400">{metrics.availability}%</div>
                                <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">System Availability</div>
                            </div>
                            <div>
                                <div className="text-3xl font-mono font-bold text-white">{metrics.requests > 1000 ? (metrics.requests / 1000).toFixed(1) + 'k' : metrics.requests}</div>
                                <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Global Requests (24h)</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-8 -mt-16 space-y-8 relative z-20">

                {/* Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Total Requests */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-600 dark:text-indigo-400">
                                <Globe size={20} />
                            </div>
                            <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded">
                                <Activity size={12} className="mr-1" /> Live
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{metrics.requests.toLocaleString()}</div>
                        <div className="text-sm text-slate-500">Requests (24h)</div>
                    </div>

                    {/* Avg Latency */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-600 dark:text-amber-400">
                                <Activity size={20} />
                            </div>
                            <span className="flex items-center text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                Avg
                            </span>
                        </div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{metrics.latency}ms</div>
                        <div className="text-sm text-slate-500">Avg. Latency</div>
                    </div>

                    {/* Threats Blocked */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg text-rose-600 dark:text-rose-400">
                                <Shield size={20} />
                            </div>
                        </div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{metrics.threats}</div>
                        <div className="text-sm text-slate-500">Threats Blocked</div>
                    </div>

                    {/* Active Connectors */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-emerald-600 dark:text-emerald-400">
                                <Server size={20} />
                            </div>
                        </div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{metrics.activeNodes}/{metrics.totalNodes}</div>
                        <div className="text-sm text-slate-500">Active Nodes</div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left: Traffic Chart */}
                    <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-900 dark:text-white">Traffic Volume</h3>
                            <select className="text-xs bg-slate-50 dark:bg-slate-800 border-none rounded-md px-2 py-1">
                                <option>Last 24 Hours</option>
                            </select>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trafficData} onClick={handleTrafficClick} style={{ cursor: 'pointer' }}>
                                    <defs>
                                        <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                        cursor={{ stroke: '#6366f1', strokeWidth: 2 }}
                                    />
                                    <Area type="monotone" dataKey="requests" stroke="#6366f1" fillOpacity={1} fill="url(#colorRequests)" activeDot={{ r: 6, strokeWidth: 0 }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Right: Security Events Log */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Lock size={16} className="text-rose-500" />
                                Security Events
                            </h3>
                            <span className="text-xs text-slate-500">Live Feed</span>
                        </div>

                        <div className="flex-1 space-y-4 overflow-y-auto max-h-[300px] pr-2">
                            {securityEvents.length === 0 ? (
                                <div className="text-center text-slate-400 py-10 text-sm">No recent security events</div>
                            ) : (
                                securityEvents.map((event: any) => (
                                    <div key={event.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700/50 hover:border-indigo-500/30 transition-colors">
                                        <div className="flex justify-between items-start mb-1">
                                            <div className="flex items-center gap-2">
                                                {event.type.includes('BLOCK') && <AlertTriangle size={14} className="text-rose-500" />}
                                                {event.type.includes('FAIL') && <Lock size={14} className="text-amber-500" />}
                                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{event.type}</span>
                                            </div>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${event.severity === 'HIGH' ? 'bg-rose-100 text-rose-600' :
                                                event.severity === 'MEDIUM' ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-600'
                                                }`}>
                                                {event.severity}
                                            </span>
                                        </div>
                                        <div className="text-xs text-slate-500 mb-1">
                                            Source: <span className="font-mono text-slate-700 dark:text-slate-400">{event.source}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] text-slate-400">
                                            <span>Target: {event.target}</span>
                                            <span>{event.time}</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* NEW SECTION: Integration Health */}
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <HeartPulse className="text-emerald-500 w-6 h-6" />
                                Integration Health
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">Real-time connectivity status for external data sources & partners.</p>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 shadow text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    <LayoutGrid size={16} />
                                </button>
                                <button
                                    onClick={() => setViewMode('table')}
                                    className={`p-1.5 rounded-md transition-all ${viewMode === 'table' ? 'bg-white dark:bg-slate-700 shadow text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    <List size={16} />
                                </button>
                            </div>
                            <button
                                onClick={triggerHealthCheck}
                                className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-xs font-bold uppercase tracking-widest"
                            >
                                <RefreshCw size={14} /> Run Checks
                            </button>
                        </div>
                    </div>

                    {integrationHealth.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-xl">
                            <Database className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p className="font-medium">No external integrations configured</p>
                            <p className="text-xs mt-2">Add data sources to monitor their health here.</p>
                        </div>
                    ) : (
                        viewMode === 'grid' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {integrationHealth.map((source: any) => (
                                    <div key={source.source_id} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex flex-col justify-between group hover:border-emerald-500/30 transition-all">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-3 h-3 rounded-full ${source.status === 'UP' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse' : 'bg-rose-500'}`}></div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{source.source_name}</h4>
                                                    <span className="text-[10px] uppercase font-bold text-slate-400 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-700">{source.transport_mode}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className={`text-xl font-mono font-bold ${source.latency && source.latency < 200 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`}>
                                                    {source.latency ? `${source.latency}ms` : 'N/A'}
                                                </div>
                                                <div className="text-[9px] text-slate-400 uppercase tracking-widest">Latency</div>
                                            </div>
                                        </div>

                                        {/* Mini Sparkline for History */}
                                        <div className="h-12 w-full mb-3">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={source.history ? source.history.map((v: any, i: number) => ({ i, v })) : []}>
                                                    <Line type="monotone" dataKey="v" stroke={source.status === 'UP' ? '#10b981' : '#f43f5e'} strokeWidth={2} dot={false} />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>

                                        <div className="flex justify-between items-center text-xs pt-3 border-t border-slate-100 dark:border-slate-800">
                                            <span className="text-slate-400">Last Check: {source.last_check ? new Date(source.last_check).toLocaleTimeString() : 'Never'}</span>
                                            {source.error && (
                                                <span className="text-rose-500 text-[10px] font-bold max-w-[120px] truncate" title={source.error}>
                                                    {source.error}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-slate-50 dark:bg-slate-900/50">
                                        <tr>
                                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Status</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Integration Name</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Protocol</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Latency</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 w-[150px]">24h Trend</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">Last Check</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {integrationHealth.map((source: any) => (
                                            <tr key={source.source_id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white dark:bg-slate-800 border ${source.status === 'UP' ? 'text-emerald-600 border-emerald-200 dark:border-emerald-900' : 'text-rose-600 border-rose-200 dark:border-rose-900'}`}>
                                                        <div className={`w-1.5 h-1.5 rounded-full ${source.status === 'UP' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                                                        {source.status}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">
                                                    {source.source_name}
                                                    {source.error && <div className="text-[10px] text-rose-500 mt-1 truncate max-w-[200px]">{source.error}</div>}
                                                </td>
                                                <td className="px-6 py-4 text-xs font-mono text-slate-500">{source.transport_mode}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`font-mono font-bold ${source.latency && source.latency < 200 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`}>
                                                        {source.latency || '-'}ms
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 h-[50px]">
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <LineChart data={source.history ? source.history.map((v: any, i: number) => ({ i, v })) : []}>
                                                            <Line type="monotone" dataKey="v" stroke={source.status === 'UP' ? '#10b981' : '#f43f5e'} strokeWidth={2} dot={false} />
                                                        </LineChart>
                                                    </ResponsiveContainer>
                                                </td>
                                                <td className="px-6 py-4 text-xs text-slate-500">
                                                    {source.last_check ? new Date(source.last_check).toLocaleString() : 'Never'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )
                    )}
                </div>

                {/* Ingestion Monitor Section */}
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
                    <IngestionMonitor />
                </div>

                {/* Additional Section: Ingress Nodes Status */}
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-6">Ingress Node Status</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {nodeStatus.length === 0 ? (
                            <div className="col-span-3 text-center text-slate-400 py-4">No active nodes detected</div>
                        ) : (
                            nodeStatus.map((node: any, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${node.status === 'UP' ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`}></div>
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{node.name}</span>
                                    </div>
                                    <span className="text-xs text-slate-500">{node.latency > 0 ? `${node.latency}ms` : 'Idle'}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
            {/* Traffic Drill-down Modal */}
            {selectedTrafficTime && (
                <div className="fixed inset-0 z-[150] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                                    <Activity className="w-5 h-5 text-indigo-500" />
                                    Traffic Snapshot
                                </h3>
                                <p className="text-xs text-slate-500">Transactions around {selectedTrafficTime}</p>
                            </div>
                            <button onClick={closeTrafficModal} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-hidden p-0">
                            <IngestionMonitor
                                embedded={true}
                                initialFilters={{
                                    startTime: selectedTrafficTime
                                    // In a real app, we'd calculate a range like [time - 5min, time + 5min]
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApiGateway;
