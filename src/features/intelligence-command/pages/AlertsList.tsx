import React, { useState, useEffect } from 'react';
import { useToast } from '../../../components/feedback/Toast';
import { DashboardType } from '../../../app/Dashboard';

interface AlertsListViewProps {
    onNavigate: (view: DashboardType) => void;
    anomalies?: any[];
    onExplain?: (a: any) => void;
    theme?: 'light' | 'dark';
}

export const AlertsList = ({ onNavigate, anomalies = [], onExplain, theme }: AlertsListViewProps) => {
    const { addToast } = useToast();
    const [filterSev, setFilterSev] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [escalationId, setEscalationId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'Live' | 'History'>('Live');

    // Use props or empty array
    const [rawData, setRawData] = useState<any[]>([]);

    useEffect(() => {
        if (anomalies && anomalies.length > 0) {
            const mapped = anomalies.map((a: any) => ({
                time: new Date(a.timestamp).toLocaleTimeString(),
                sev: a.severity || 'MED',
                id: `ALT-${a.id}`,
                rule: a.anomaly_type || 'Unknown Rule',
                ent: a.entity_id || 'Unknown Entity',
                action: 'Monitor', // Backend doesn't provide action yet
                status: a.status || 'Open',
                ...a
            }));
            setRawData(mapped);
        } else {
            setRawData([]);
        }
    }, [anomalies]);

    const historicalData: any[] = [];

    const dataToDisplay = viewMode === 'Live' ? rawData : [...rawData, ...historicalData];

    const filteredData = dataToDisplay.filter(item => {
        // Normalize values for comparison
        const itemSev = item.sev.toUpperCase();
        const itemStatus = item.status.toLowerCase();

        const targetSev = filterSev.toUpperCase();
        const targetStatus = filterStatus.toLowerCase();

        if (filterSev !== 'All' && itemSev !== targetSev) return false;
        if (filterStatus !== 'All' && itemStatus !== targetStatus) return false;
        return true;
    });

    const handleEscalate = (role: string) => {
        addToast(`Alert ${escalationId} has been escalated to ${role}. Notification sent.`, 'success');
        setEscalationId(null);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Anomaly & Alert Log</h2>
                        <p className="text-slate-500 dark:text-slate-400">Detected system irregularities requiring attention.</p>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* View Switcher */}
                        <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg flex gap-1">
                            <button onClick={() => setViewMode('Live')} className={`px-3 py-1 text-xs font-bold rounded transition-all ${viewMode === 'Live' ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>Live</button>
                            <button onClick={() => setViewMode('History')} className={`px-3 py-1 text-xs font-bold rounded transition-all ${viewMode === 'History' ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>History</button>
                        </div>

                        {/* Filters */}
                        <div className="flex gap-2">
                            <select value={filterSev} onChange={(e) => setFilterSev(e.target.value)} className="px-3 py-1.5 text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded hover:bg-slate-200 dark:hover:bg-slate-700 border-none outline-none cursor-pointer transition-colors">
                                <option value="All">Risk: All</option>
                                <option value="CRIT">Critical</option>
                                <option value="HIGH">High</option>
                                <option value="MED">Medium</option>
                                <option value="LOW">Low</option>
                            </select>
                            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-1.5 text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded hover:bg-slate-200 dark:hover:bg-slate-700 border-none outline-none cursor-pointer transition-colors">
                                <option value="All">Status: All</option>
                                <option value="Open">Open</option>
                                <option value="Investigating">Investigating</option>
                                <option value="Resolved">Resolved</option>
                            </select>
                            {(filterSev !== 'All' || filterStatus !== 'All') && (
                                <button onClick={() => { setFilterSev('All'); setFilterStatus('All'); }} className="px-2 py-1 text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors">
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[300px]">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                <th className="p-4">Time</th>
                                <th className="p-4">Severity</th>
                                <th className="p-4">Alert ID</th>
                                <th className="p-4">Trigger Rule</th>
                                <th className="p-4">Entity</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {filteredData.map((alt, i) => (
                                <tr key={i} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                    <td className="p-4 font-mono text-slate-600 dark:text-slate-400">{alt.time}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${alt.sev === 'CRIT' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                                            alt.sev === 'HIGH' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' :
                                                alt.sev === 'MED' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                                                    'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                            }`}>{alt.sev}</span>
                                    </td>
                                    <td className="p-4 font-mono text-blue-600 dark:text-blue-400">{alt.id}</td>
                                    <td className="p-4 font-medium text-slate-800 dark:text-white">{alt.rule}</td>
                                    <td className="p-4 font-mono text-slate-500 dark:text-slate-400">{alt.ent}</td>
                                    <td className="p-4">
                                        <span className={`text-[10px] font-bold uppercase tracking-wider ${alt.status === 'Open' ? 'text-red-500 dark:text-red-400' : alt.status === 'Resolved' ? 'text-slate-400 dark:text-slate-500' : 'text-blue-500 dark:text-blue-400'}`}>{alt.status}</span>
                                    </td>
                                    <td className="p-4 flex gap-2 relative">
                                        <button
                                            onClick={() => onExplain ? onExplain(alt) : onNavigate('explain')}
                                            className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded hover:bg-blue-100 dark:hover:bg-blue-900/50 text-xs font-bold transition-colors"
                                        >
                                            Investigate
                                        </button>
                                        <button
                                            onClick={() => setEscalationId(escalationId === alt.id ? null : alt.id)}
                                            className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition-colors"
                                        >
                                            Escalate
                                        </button>

                                        {/* Escalation Menu */}
                                        {escalationId === alt.id && (
                                            <div className="absolute top-full left-0 mt-1 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 z-50 w-48 overflow-hidden animate-in fade-in zoom-in-95 origin-top-left">
                                                <div className="p-2 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">Escalate To:</div>
                                                <button onClick={() => handleEscalate('Admin')} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Admin</button>
                                                <button onClick={() => handleEscalate('Financial Analyst')} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Financial Analyst</button>
                                                <button onClick={() => handleEscalate('Compliance Officer')} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Compliance</button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredData.length === 0 && <div className="p-8 text-center text-slate-500 dark:text-slate-400 italic">No alerts found with these filters.</div>}
                </div>

                {/* Click outside listener for basic closing */}
                {escalationId && <div className="fixed inset-0 z-40" onClick={() => setEscalationId(null)}></div>}
            </div>
        </div>
    );
};

// export default AlertsListView;
