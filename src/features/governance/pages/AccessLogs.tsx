import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Search,
    Filter,
    Download,
    FileText,
    User,
    Shield,
    AlertTriangle,
    Eye
} from 'lucide-react';
import { complianceAPI } from '../../../services/api';

const AccessLogs = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRisk, setFilterRisk] = useState('ALL');
    const [selectedLog, setSelectedLog] = useState<any>(null);

    const { data: rawLogs, isLoading } = useQuery({
        queryKey: ['governance', 'access-logs'],
        queryFn: async () => complianceAPI.getComplianceAuditLogs(100),
        refetchInterval: 30000
    });

    const logs = (rawLogs || []).map((log: any) => ({
        id: log.log_id,
        timestamp: log.created_at,
        user_id: log.user_id,
        role: log.details?.role || 'User',
        action: log.action,
        resource_id: log.details?.resource || 'N/A',
        status: log.details?.status || (log.action.includes('FAIL') ? 'FAILURE' : 'SUCCESS'),
        source_ip: log.details?.ip || 'Internal',
        riskLevel: log.details?.risk || (log.action.includes('FAIL') ? 'MEDIUM' : 'LOW')
    }));

    const kpis = {
        totalActions: logs.length,
        sensitiveAccess: logs.filter((l: any) => l.riskLevel === 'HIGH' || l.resource_id.includes('Secret')).length,
        policyViolations: logs.filter((l: any) => l.action.includes('VIOLATION') || l.status === 'BLOCKED').length,
        highRisk: logs.filter((l: any) => l.riskLevel === 'HIGH').length
    };

    const filteredLogs = logs.filter((log: any) =>
        (filterRisk === 'ALL' || log.riskLevel === filterRisk) &&
        (log.user_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.action?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const getRiskBadge = (risk: string) => {
        switch (risk) {
            case 'HIGH': return 'bg-red-100 text-red-700 border-red-200';
            case 'MEDIUM': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'LOW': return 'bg-slate-100 text-slate-700 border-slate-200';
            default: return 'bg-slate-50 text-slate-500 border-slate-200';
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/20">
                        <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Access Logs</h1>
                        <p className="text-xs text-slate-500 font-medium">Activity Matrix</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Total Logged Actions</p>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-white">{kpis.totalActions}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500"><FileText className="w-5 h-5" /></div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Sensitive Resource Access</p>
                            <h2 className="text-2xl font-black text-violet-500">{kpis.sensitiveAccess}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-violet-50 flex items-center justify-center text-violet-500"><Eye className="w-5 h-5" /></div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Policy Violations</p>
                            <h2 className="text-2xl font-black text-amber-500">{kpis.policyViolations}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500"><AlertTriangle className="w-5 h-5" /></div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">High Risk Actions</p>
                            <h2 className="text-2xl font-black text-red-500">{kpis.highRisk}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500"><Shield className="w-5 h-5" /></div>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search logs..."
                            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 text-xs font-bold focus:outline-none"
                        value={filterRisk}
                        onChange={e => setFilterRisk(e.target.value)}
                    >
                        <option value="ALL">ALL RISKS</option>
                        <option value="HIGH">HIGH RISK</option>
                        <option value="MEDIUM">MEDIUM RISK</option>
                        <option value="LOW">LOW RISK</option>
                    </select>
                    <div className="flex-1" />
                    <button className="px-3 py-2 bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-2">
                        <Download className="w-3 h-3" /> CSV
                    </button>
                </div>

                {/* Table */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                            <tr>
                                <th className="p-3 font-semibold text-slate-500">Timestamp</th>
                                <th className="p-3 font-semibold text-slate-500">User / Role</th>
                                <th className="p-3 font-semibold text-slate-500">Action Type</th>
                                <th className="p-3 font-semibold text-slate-500">Resource</th>
                                <th className="p-3 font-semibold text-slate-500">Outcome</th>
                                <th className="p-3 font-semibold text-slate-500">Source</th>
                                <th className="p-3 font-semibold text-slate-500 text-right">Risk Level</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {isLoading ? (
                                <tr><td colSpan={7} className="p-8 text-center text-slate-400">Loading logs...</td></tr>
                            ) : (filteredLogs || []).length === 0 ? (
                                <tr><td colSpan={7} className="p-8 text-center text-slate-400">No logs found.</td></tr>
                            ) : (filteredLogs || []).map((log: any) => (
                                <tr
                                    key={log.id}
                                    onClick={() => setSelectedLog(log)}
                                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                                >
                                    <td className="p-3 text-slate-500 whitespace-nowrap">{new Date(log.timestamp || log.created_at).toLocaleString()}</td>
                                    <td className="p-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center"><User className="w-3 h-3 text-slate-500" /></div>
                                            <div>
                                                <div className="font-medium text-slate-700 dark:text-slate-200">{log.user_id}</div>
                                                <div className="text-[10px] text-slate-400">{log.role || 'User'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-3"><span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 text-xs font-medium border border-slate-200 dark:border-slate-700">{log.action}</span></td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400 font-mono text-xs">{log.resource_id || 'N/A'}</td>
                                    <td className="p-3">
                                        <span className={`text-xs font-bold ${log.status === 'SUCCESS' ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {log.status || (log.action.includes('FAIL') ? 'FAILURE' : 'SUCCESS')}
                                        </span>
                                    </td>
                                    <td className="p-3 text-slate-500 text-xs">{log.source_ip || 'Internal'}</td>
                                    <td className="p-3 text-right">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskBadge(log.riskLevel || 'LOW')}`}>
                                            {log.riskLevel || 'LOW'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>


            </div>

            {/* Detail Modal */}
            {selectedLog && (
                <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90%]">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
                            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <FileText className="w-4 h-4 text-violet-500" /> Audit Log Detail
                            </h3>
                            <button onClick={() => setSelectedLog(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 text-lg leading-none">
                                &times;
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Log ID</label>
                                    <div className="text-xs font-mono text-slate-700 dark:text-slate-300">{selectedLog.id}</div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Timestamp</label>
                                    <div className="text-xs font-mono text-slate-700 dark:text-slate-300">{new Date(selectedLog.timestamp).toLocaleString()}</div>
                                </div>
                            </div>

                            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-lg border border-slate-100 dark:border-slate-800 mb-6">
                                <h4 className="text-sm font-bold text-violet-600 mb-2">{selectedLog.action}</h4>
                                <p className="text-xs text-slate-600 dark:text-slate-400">
                                    User <span className="font-bold">{selectedLog.user_id}</span> ({selectedLog.role}) accessed <span className="font-mono">{selectedLog.resource_id}</span>.
                                    Action status was <span className={selectedLog.status === 'SUCCESS' ? 'text-emerald-500 font-bold' : 'text-red-500 font-bold'}>{selectedLog.status}</span>.
                                </p>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block">Metadata Payload</label>
                                <pre className="bg-slate-900 text-slate-300 p-4 rounded-lg text-[10px] font-mono overflow-x-auto">
                                    {JSON.stringify(selectedLog, null, 2)}
                                </pre>
                            </div>
                        </div>
                        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end shrink-0">
                            <button
                                onClick={() => setSelectedLog(null)}
                                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800">
                                CLOSE VIEWER
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccessLogs;
