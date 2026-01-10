import React, { useState, useEffect } from 'react';
import { Shield, ShieldAlert, Activity, AlertTriangle, Lock, Globe, Key } from 'lucide-react';
import { auditAPI, intelligenceAPI, securityAPI, ingestionAPI, dashboardAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';

export interface SecurityAMLProps {
    theme?: 'light' | 'dark';
    type?: string;
}

export const SecurityAML: React.FC<SecurityAMLProps> = ({ theme = 'light', type = 'security' }) => {
    const { addToast } = useToast();
    const [approvals, setApprovals] = useState<{ id: string, action: string, user: string, risk: 'HIGH' | 'MED' }[]>([
        { id: 'REQ-991', action: 'Bulk Export (CSV)', user: 'Analyst_01', risk: 'MED' },
        { id: 'REQ-992', action: 'API Key Gen', user: 'Dev_Opt_In', risk: 'HIGH' }
    ]);
    const [defenseMode, setDefenseMode] = useState(false);
    const [filterType, setFilterType] = useState<'ALL' | 'PUSH' | 'PULL'>('ALL');
    const [logs, setLogs] = useState<any[]>([]);
    const [riskEntities, setRiskEntities] = useState<any[]>([]);
    const [credentials, setCredentials] = useState<any[]>([]);
    const [securityStats, setSecurityStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [notifications] = useState<{ id: string, msg: string, type: 'warn' | 'crit' }[]>([
        { id: 'N1', msg: 'Suspicious payload detected in /api/upload', type: 'crit' },
        { id: 'N2', msg: 'Multiple failed MFA attempts from unknown IP', type: 'warn' },
        { id: 'N3', msg: 'API Key rotation required for Node_7', type: 'warn' }
    ]);

    useEffect(() => {
        const loadDashboardData = async () => {
            setIsLoading(true);
            try {
                // Common logs for fallback / telemetry
                const logsData = await auditAPI.getLogs({ limit: 50 });
                setLogs(logsData.map((log: any) => ({
                    id: log.id,
                    time: new Date(log.created_at).toLocaleTimeString(),
                    type: log.action.includes('LOGIN') ? 'PUSH' : 'PULL',
                    endpoint: log.resource_type,
                    ip: 'Internal',
                    status: 'SUCCESS'
                })));

                // Specialized data fetching based on view
                if (type === 'aml-indicators') {
                    const riskData = await intelligenceAPI.getHighRiskEntities();
                    setRiskEntities(riskData.entities || []);
                }

                if (type === 'key-status') {
                    const creds = await ingestionAPI.getCredentials();
                    setCredentials(creds || []);
                }

                if (type === 'auth-events') {
                    // Fetch recent login history specifically if we had an endpoint, 
                    // for now use audit logs filtered by LOGIN
                    const authLogs = logsData.filter((l: any) => l.action.includes('LOGIN'));
                    // If no auth logs, we'll just use the regular logs mapped
                }

                // General Security Stats
                const stats = await securityAPI.getStats();
                setSecurityStats(stats);

            } catch (error) {
                console.error("Failed to load security data", error);
                addToast("Real-time feed connection failure", "error");
            } finally {
                setIsLoading(false);
            }
        };

        loadDashboardData();
        const interval = setInterval(loadDashboardData, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, [type]);

    const handleApprove = (id: string, decision: boolean) => {
        setApprovals(prev => prev.filter(a => a.id !== id));
        addToast(`${decision ? 'Approved' : 'Rejected'} request ${id}`, decision ? 'success' : 'info');
    };

    const handleLogAction = (log: any) => {
        if (log.status === 'FAIL') {
            setLogs(prev => prev.map(l => l.id === log.id ? { ...l, status: 'RETRYING' } : l));
            setTimeout(() => {
                setLogs(prev => prev.map(l => l.id === log.id ? { ...l, status: 'SUCCESS' } : l));
            }, 2500);
            addToast(`Retrying request ${log.id}...`, 'info');
        } else if (log.status === 'FLAGGED') {
            // "Resolve" action
            setLogs(prev => prev.map(l => l.id === log.id ? { ...l, status: 'CLEARED' } : l));
            addToast(`Threat ID: ${log.id} resolved and cleared.`, 'success');
        }
    };

    const displayedLogs = logs.filter(l => filterType === 'ALL' || l.type === filterType);

    const getTitle = () => {
        switch (type) {
            case 'auth-events': return 'Authentication Command';
            case 'suspicious-activity': return 'Threat Intelligence';
            case 'aml-indicators': return 'AML Forensic Center';
            case 'key-status': return 'Key & Credential Vault';
            default: return 'System Citadel';
        }
    };

    const getStatusText = () => {
        if (defenseMode) return 'DEFCON 1: UNDER ATTACK';
        switch (type) {
            case 'auth-events': return 'All Auth Nodes Active';
            case 'key-status': return 'All Keys Secure';
            default: return 'DEFCON 5: NORMAL';
        }
    };

    const renderAuthEvents = () => (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1 space-y-4">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-4 tracking-tighter">Login Success Rate</h4>
                    <div className="flex items-center justify-center py-6">
                        <div className="relative w-32 h-32 flex items-center justify-center">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100 dark:text-slate-800" />
                                <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={364} strokeDashoffset={364 * 0.05} className="text-emerald-500" />
                            </svg>
                            <span className="absolute text-2xl font-bold">95%</span>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-3">MFA Coverage</h4>
                    <div className="text-3xl font-bold text-emerald-600">99.2%</div>
                    <div className="text-[10px] text-slate-500 mt-1 font-medium">102 Active Users Protected</div>
                </div>
            </div>
            <div className="lg:col-span-3 space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 font-bold flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-500" /> Global Auth Stream
                    </div>
                    <div className="p-0 max-h-[500px] overflow-y-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50/50 dark:bg-slate-950 font-bold text-slate-400 uppercase">
                                <tr>
                                    <th className="p-4">Timestamp</th>
                                    <th className="p-4">User Identity</th>
                                    <th className="p-4">Location</th>
                                    <th className="p-4">Device</th>
                                    <th className="p-4 text-right">Result</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                                {displayedLogs.map(log => (
                                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                        <td className="p-4 text-slate-500">{log.time}</td>
                                        <td className="p-4 font-bold text-slate-700 dark:text-slate-300">usr_00{log.id.slice(-2)}@henovate</td>
                                        <td className="p-4 text-slate-500">Lagos, NG</td>
                                        <td className="p-4 text-slate-400">Chrome/Windows</td>
                                        <td className="p-4 text-right">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${log.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                                                {log.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderAMLIndicators = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-full">
                <h3 className="font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-amber-500" /> High-Risk Transaction Patterns
                </h3>
                <div className="space-y-4">
                    {riskEntities.length > 0 ? riskEntities.map((item, i) => (
                        <div key={i} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center group hover:border-amber-200 transition-all">
                            <div>
                                <div className="text-sm font-bold text-slate-800 dark:text-slate-200">{item.entity_id}</div>
                                <div className="text-[10px] text-slate-500 mt-1">Anomalies: {item.anomaly_count} | Vol: ${item.total_volume.toLocaleString()}</div>
                            </div>
                            <span className={`px-2 py-1 rounded text-[9px] font-bold ${item.risk_level === 'CRITICAL' ? 'bg-red-500 text-white' : item.risk_level === 'HIGH' ? 'bg-amber-500 text-white' : 'bg-blue-500 text-white'}`}>{item.risk_level}</span>
                        </div>
                    )) : (
                        <div className="text-center py-10 opacity-50 italic text-sm">No high risk entities detected.</div>
                    )}
                </div>
            </div>
            <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-10">
                    <Globe className="w-64 h-64 text-blue-500" />
                </div>
                <h3 className="font-bold text-lg mb-8 relative z-10 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-blue-400" /> Risk Correlation Data
                </h3>
                <div className="grid grid-cols-2 gap-4 relative z-10">
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                        <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Entity Risk Index</div>
                        <div className="text-2xl font-mono text-blue-400">42.8</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                        <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Alert Density</div>
                        <div className="text-2xl font-mono text-amber-400">0.05%</div>
                    </div>
                </div>
                <div className="mt-8 relative z-10">
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-3/4"></div>
                    </div>
                    <div className="flex justify-between mt-2 text-[10px] text-slate-500 font-bold uppercase">
                        <span>Compliance Score</span>
                        <span>75% Optimal</span>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderKeyStatus = () => (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {[
                    { label: 'Total API Keys', val: '24', icon: Lock, color: 'text-blue-500' },
                    { label: 'Rotation Health', val: 'Good', icon: Activity, color: 'text-emerald-500' },
                    { label: 'Secrets in Vault', val: '156', icon: Shield, color: 'text-purple-500' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
                        <div className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-800 ${stat.color}`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{stat.label}</div>
                            <div className="text-2xl font-bold text-slate-800 dark:text-white">{stat.val}</div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <h3 className="font-bold flex items-center gap-2 italic"><Key className="w-4 h-4 text-purple-600" /> Credential Inventory</h3>
                    <button className="text-xs font-bold text-purple-600 hover:underline">+ Generate New Key</button>
                </div>
                <div className="p-0">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50/50 text-slate-400 font-bold uppercase">
                            <tr>
                                <th className="p-4">Key ID</th>
                                <th className="p-4">Owner</th>
                                <th className="p-4">Scope</th>
                                <th className="p-4">Last Rotated</th>
                                <th className="p-4 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {credentials.length > 0 ? credentials.map((cred, i) => (
                                <tr key={i} className="group hover:bg-purple-50/30 transition-colors">
                                    <td className="p-4 font-mono text-purple-600">hk_live_...{cred.key_value.slice(-4)}</td>
                                    <td className="p-4 font-bold text-slate-700 dark:text-slate-300">Source: {cred.source_id.slice(0, 8)}</td>
                                    <td className="p-4"><span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold">Write_Access</span></td>
                                    <td className="p-4 text-slate-500">Recently</td>
                                    <td className="p-4 text-right">
                                        <span className={`w-3 h-3 rounded-full ${cred.is_active ? 'bg-emerald-500' : 'bg-slate-400'} inline-block shadow-[0_0_10px_rgba(16,185,129,0.5)]`}></span>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan={5} className="p-10 text-center opacity-50 italic">No API credentials configured.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const renderDefault = () => (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Realtime API Monitor */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col min-h-[400px]">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                        {type === 'auth-events' ? 'Authentication Stream' :
                            type === 'key-status' ? 'Credential Rotation Log' :
                                type === 'aml-indicators' ? 'Risk Pattern Telemetry' :
                                    'Realtime API Telemetry'}
                    </h3>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFilterType(prev => prev === 'PUSH' ? 'ALL' : 'PUSH')}
                            className={`text-xs font-bold px-2 py-1 rounded transition-all ${filterType === 'PUSH' ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-200 dark:ring-blue-900' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50'}`}>
                            {type === 'auth-events' ? 'Logins' : 'Push'}
                        </button>
                        <button
                            onClick={() => setFilterType(prev => prev === 'PULL' ? 'ALL' : 'PULL')}
                            className={`text-xs font-bold px-2 py-1 rounded transition-all ${filterType === 'PULL' ? 'bg-purple-600 text-white shadow-md ring-2 ring-purple-200 dark:ring-purple-900' : 'bg-purple-100 dark:bg-blue-900/30 text-purple-700 dark:text-purple-400 hover:bg-purple-200 dark:hover:bg-blue-900/50'}`}>
                            {type === 'auth-events' ? 'MFA' : 'Pull'}
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-0 max-h-[500px]">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-bold uppercase sticky top-0">
                            <tr>
                                <th className="p-3">Time</th>
                                <th className="p-3">{type === 'auth-events' ? 'Event' : 'Type'}</th>
                                <th className="p-3">{type === 'auth-events' ? 'Identity' : 'Endpoint'}</th>
                                <th className="p-3">Source</th>
                                <th className="p-3 text-right">Status</th>
                                <th className="p-3 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                            {displayedLogs.map(log => (
                                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="p-3 text-slate-500 dark:text-slate-400">{log.time}</td>
                                    <td className="p-3">
                                        <span className={`px-1.5 py-0.5 rounded font-bold ${log.type === 'PUSH' ? 'text-blue-600 dark:text-blue-400' : 'text-purple-600 dark:text-purple-400'}`}>
                                            {type === 'auth-events' ? (log.type === 'PUSH' ? 'LOGIN' : 'MFA') : log.type}
                                        </span>
                                    </td>
                                    <td className="p-3 text-slate-700 dark:text-slate-300">
                                        {type === 'auth-events' ? `u_${log.id.slice(0, 4)}@node` : log.endpoint}
                                    </td>
                                    <td className="p-3 text-slate-500 dark:text-slate-400">{log.ip}</td>
                                    <td className="p-3 text-right">
                                        <span className={`px-2 py-1 rounded font-bold ${log.status === 'SUCCESS' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                                            log.status === 'FAIL' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                                                log.status === 'RETRYING' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 animate-pulse' :
                                                    log.status === 'CLEARED' ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-500 line-through' :
                                                        'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 animate-pulse'
                                            }`}>{log.status}</span>
                                    </td>
                                    <td className="p-3 text-center">
                                        {log.status === 'FAIL' && (
                                            <button onClick={() => handleLogAction(log)} className="px-2 py-0.5 bg-amber-500 rounded text-[10px] text-white font-bold hover:bg-amber-600">Retry</button>
                                        )}
                                        {log.status === 'FLAGGED' && (
                                            <button onClick={() => handleLogAction(log)} className="px-2 py-0.5 bg-red-500 rounded text-[10px] text-white font-bold hover:bg-red-600">Resolve</button>
                                        )}
                                        {log.status === 'RETRYING' && <span className="text-[10px] text-blue-500">Syncing...</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Notifications & Approvals */}
            <div className="space-y-6 min-h-[400px] flex flex-col">
                {/* Threat Notifications */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex-1 overflow-hidden flex flex-col shadow-sm">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                        {type === 'aml-indicators' ? 'AML Risk Signals' : 'Threat Intelligence'}
                    </h3>
                    <div className="space-y-2 overflow-y-auto flex-1 pr-1">
                        {notifications.filter(n => {
                            if (type === 'auth-events') return n.msg.includes('MFA') || n.type === 'crit';
                            if (type === 'key-status') return n.msg.includes('Key') || n.type === 'crit';
                            return true;
                        }).map(notif => (
                            <div key={notif.id} className={`p-3 rounded border text-xs leading-relaxed transition-colors ${notif.type === 'crit' ? 'bg-red-50 dark:bg-red-950/30 border-red-100 dark:border-red-900/50 text-red-700 dark:text-red-400' : 'bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/50 text-amber-700 dark:text-amber-400'}`}>
                                <p className="font-bold mb-1 flex items-center gap-1">
                                    {notif.type === 'crit' && <ShieldAlert className="w-3 h-3" />} {notif.type === 'crit' ? 'CRITICAL THREAT' : 'WARNING'}
                                </p>
                                {notif.msg}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Approval Queue */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex-1 overflow-hidden flex flex-col">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                        <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        {type === 'key-status' ? 'Vault Approvals' : 'Approval Queue'}
                    </h3>
                    <div className="space-y-2 overflow-y-auto flex-1 text-slate-700 dark:text-slate-300">
                        {approvals.length === 0 ? <p className="text-xs text-slate-400 dark:text-slate-500 italic text-center py-4">No pending approvals.</p> : approvals.map(app => (
                            <div key={app.id} className="p-2 border border-slate-100 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <p className="text-xs font-bold text-slate-800 dark:text-white">{app.action}</p>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-400">User: {app.user}</p>
                                    </div>
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${app.risk === 'HIGH' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'}`}>{app.risk}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleApprove(app.id, true)} className="flex-1 py-1 bg-emerald-500 dark:bg-emerald-600 text-white text-xs font-bold rounded hover:bg-emerald-600 dark:hover:bg-emerald-700 transition-colors">Approve</button>
                                    <button onClick={() => handleApprove(app.id, false)} className="flex-1 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Reject</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderContent = () => {
        switch (type) {
            case 'auth-events': return renderAuthEvents();
            case 'aml-indicators': return renderAMLIndicators();
            case 'key-status': return renderKeyStatus();
            default: return renderDefault();
        }
    };

    return (
        <div className="space-y-6">
            {/* Security Command Header */}
            <div className={`p-6 rounded-xl border transition-all duration-500 flex justify-between items-center ${defenseMode ? 'bg-red-50 dark:bg-red-950/20 border-red-500 shadow-[0_0_50px_rgba(220,38,38,0.1)]' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'}`}>
                <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center border shadow-lg ${defenseMode ? 'bg-red-500/20 border-red-500 animate-pulse' : 'bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/20 shadow-inner'}`}>
                        {defenseMode ? <ShieldAlert className="w-8 h-8 text-red-600 dark:text-red-400" /> : <Shield className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />}
                    </div>
                    <div>
                        <h2 className={`text-2xl font-bold font-display ${defenseMode ? 'text-red-700 dark:text-red-400' : 'text-slate-900 dark:text-white'}`}>
                            {defenseMode ? 'ACTIVE DEFENSE ENGAGED' : getTitle()}
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`w-2 h-2 rounded-full animate-pulse ${defenseMode ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
                            <span className={`text-sm font-mono font-bold ${defenseMode ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                {getStatusText()}
                            </span>
                            {!defenseMode && <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-bold uppercase tracking-widest ml-2">ID: {type}</span>}
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => setDefenseMode(!defenseMode)}
                    className={`px-6 py-3 rounded-lg font-bold shadow-lg transition-all ${defenseMode ? 'bg-red-600 dark:bg-red-700 text-white hover:bg-red-700 dark:hover:bg-red-800' : 'bg-slate-900 dark:bg-emerald-600 text-white hover:bg-slate-800 dark:hover:bg-emerald-700 shadow-slate-900/10'}`}
                >
                    {defenseMode ? 'Deactivate Defense' : 'Engage Systems'}
                </button>
            </div>

            {renderContent()}
        </div>
    );
};

// export default SecurityAML;
