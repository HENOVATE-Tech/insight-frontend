import React, { useState, useEffect } from 'react';
import { useToast } from '../../../components/feedback/Toast';
import { auditAPI } from '../../../services/api';
import {
    Activity, Search, Filter, RefreshCw, Calendar, Download,
    FileText, User, ShieldCheck, AlertTriangle, Clock, X, ChevronRight, Eye
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';

export default function AuditTrail() {
    const { addToast } = useToast();
    const [logs, setLogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Filters
    const [actionFilter, setActionFilter] = useState('');
    const [userFilter, setUserFilter] = useState('');
    const [limit, setLimit] = useState(50);

    // Selected Log for Modal
    const [selectedLog, setSelectedLog] = useState<any>(null);

    // Initial Load
    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        setIsLoading(true);
        try {
            const filters: any = { limit };
            if (actionFilter) filters.action = actionFilter;
            if (userFilter) filters.user_id = userFilter;

            const data = await auditAPI.getLogs(filters);
            setLogs(data);
        } catch (error) {
            addToast('error', { title: 'Error', message: 'Failed to load audit logs' } as any);
        }
        setIsLoading(false);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchLogs();
    };

    const exportLogs = () => {
        addToast('info', { title: 'Exporting', message: 'Generating Audit Ledger CSV...' } as any);
        const headers = ['Log ID', 'Timestamp', 'Tenant', 'User Context', 'Module', 'Action Type', 'Status', 'Evidence Summary'];
        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + logs.map(l => {
                const status = getStatus(l.action);
                const module = getModule(l.action);
                return `${l.id},${l.timestamp},${l.tenant_id},${l.user_id},${module},${l.action},${status},"${JSON.stringify(l.details || {}).replace(/"/g, '""')}"`;
            }).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `henovate_audit_ledger_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getModule = (action: string) => {
        if (action.includes('RECON')) return 'RECON';
        if (action.includes('INGEST') || action.includes('UPLOAD')) return 'INGESTION';
        if (action.includes('AUTH') || action.includes('LOGIN')) return 'SECURITY';
        if (action.includes('TRANSFORM')) return 'PROCESSING';
        if (action.includes('INTEL') || action.includes('ANOMALY')) return 'INTELLIGENCE';
        return 'SYSTEM';
    };

    const getStatus = (action: string) => {
        if (action.includes('ERROR') || action.includes('FAIL')) return 'ERROR';
        if (action.includes('WARN')) return 'WARNING';
        return 'SUCCESS';
    };

    return (
        <div className="p-8 max-w-full mx-auto space-y-8 animate-in fade-in duration-500">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-100 rounded-xl text-indigo-600 shadow-sm shadow-indigo-200">
                        <ShieldCheck className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">System Audit Trail</h1>
                        <p className="text-slate-500 font-medium mt-1">Immutable ledger of all platform activities and system changes.</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={fetchLogs} className="p-2.5 text-slate-500 hover:text-indigo-600 transition-colors bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                        <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                    <button onClick={exportLogs} className="flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-bold text-slate-700 dark:text-slate-300 shadow-sm border-b-2 active:translate-y-[1px] active:border-b-0">
                        <Download className="w-4 h-4" /> Export Ledger
                    </button>
                </div>
            </div>

            {/* Config / Filters */}
            <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-6 items-end">
                    <div className="flex-1 space-y-2 w-full">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Action Name</label>
                        <div className="relative group">
                            <Activity className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by action (e.g. RECON_RUN)"
                                value={actionFilter}
                                onChange={(e) => setActionFilter(e.target.value)}
                                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-bold text-slate-700 dark:text-slate-200 transition-all placeholder:font-medium"
                            />
                        </div>
                    </div>
                    <div className="flex-1 space-y-2 w-full">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">User Identifier</label>
                        <div className="relative group">
                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by User ID"
                                value={userFilter}
                                onChange={(e) => setUserFilter(e.target.value)}
                                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 font-bold text-slate-700 dark:text-slate-200 transition-all placeholder:font-medium"
                            />
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <button type="submit" disabled={isLoading} className="px-8 py-3 bg-indigo-600 hover:bg-slate-900 text-white font-black rounded-xl flex items-center gap-3 transition-all shadow-xl shadow-indigo-500/20 active:scale-95 disabled:opacity-70 uppercase text-xs tracking-wider">
                            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                            Apply Filters
                        </button>
                        <button type="button" onClick={() => { setActionFilter(''); setUserFilter(''); fetchLogs(); }} className="px-3 py-3 text-slate-400 hover:text-rose-500 font-bold transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </form>
            </Card>

            {/* Results Table */}
            <Card className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-200/60 ring-1 ring-slate-200 dark:ring-slate-800">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500 font-black text-[10px] uppercase tracking-[0.15em]">
                            <tr>
                                <th className="p-4 border-b border-slate-100 dark:border-slate-800">Log ID</th>
                                <th className="p-4 border-b border-slate-100 dark:border-slate-800">Timestamp</th>
                                <th className="p-4 border-b border-slate-100 dark:border-slate-800">Tenant</th>
                                <th className="p-4 border-b border-slate-100 dark:border-slate-800">User Context</th>
                                <th className="p-4 border-b border-slate-100 dark:border-slate-800">Module</th>
                                <th className="p-4 border-b border-slate-100 dark:border-slate-800">Action Type</th>
                                <th className="p-4 border-b border-slate-100 dark:border-slate-800">Status</th>
                                <th className="p-4 border-b border-slate-100 dark:border-slate-800">Evidence Summary</th>
                                <th className="p-4 border-b border-slate-100 dark:border-slate-800 text-right">Access</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                            {logs.map((log) => {
                                const status = getStatus(log.action);
                                const module = getModule(log.action);
                                return (
                                    <tr
                                        key={log.id}
                                        onClick={() => setSelectedLog(log)}
                                        className="hover:bg-indigo-50/30 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer"
                                    >
                                        <td className="p-4 font-mono text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                                            {log.id?.substring(0, 8)}...
                                        </td>
                                        <td className="p-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700 dark:text-slate-300">{new Date(log.timestamp).toLocaleDateString()}</span>
                                                <span className="text-[10px] opacity-70">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold text-[10px] border border-slate-200 dark:border-slate-700">
                                                {log.tenant_id}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center text-xs font-black text-indigo-600">
                                                    {log.user_id?.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-700 dark:text-slate-300 text-xs truncate max-w-[120px]" title={log.user_id}>{log.user_id}</span>
                                                    <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Access Node</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="font-black text-[10px] text-slate-400 tracking-wider">
                                                {module}
                                            </span>
                                        </td>
                                        <td className="p-4 font-bold text-slate-600 dark:text-slate-400 text-xs">
                                            {log.action}
                                        </td>
                                        <td className="p-4">
                                            <div className={`flex items-center gap-1.5 font-black text-[10px] tracking-wide ${status === 'ERROR' ? 'text-rose-600' :
                                                status === 'WARNING' ? 'text-amber-600' : 'text-emerald-600'
                                                }`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${status === 'ERROR' ? 'bg-rose-600 shadow-sm shadow-rose-300' :
                                                    status === 'WARNING' ? 'bg-amber-600 shadow-sm shadow-amber-300' : 'bg-emerald-600 shadow-sm shadow-emerald-300'
                                                    }`} />
                                                {status}
                                            </div>
                                        </td>
                                        <td className="p-4 text-slate-500 dark:text-slate-500 font-medium text-xs max-w-[200px] truncate italic" title={JSON.stringify(log.details)}>
                                            {JSON.stringify(log.details)}
                                        </td>
                                        <td className="p-4 text-right">
                                            <button onClick={() => setSelectedLog(log)} className="p-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-400 rounded-xl transition-all shadow-sm group-hover:shadow-indigo-200">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {logs.length === 0 && !isLoading && (
                                <tr>
                                    <td colSpan={9} className="p-24 text-center">
                                        <div className="flex flex-col items-center gap-4 max-w-xs mx-auto">
                                            <div className="p-6 bg-slate-50 rounded-full">
                                                <FileText className="w-12 h-12 text-slate-200" />
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-700 uppercase tracking-widest text-xs mb-1">No Ledger Entries</p>
                                                <p className="text-slate-400 text-sm font-medium">Try adjusting your filters to find the required audit records.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Details Modal */}
            {selectedLog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 duration-200">
                        <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                            <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                                <FileText className="w-5 h-5 text-indigo-600" /> Log Details
                            </h3>
                            <button onClick={() => setSelectedLog(null)}><X className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
                        </div>
                        <div className="p-6 overflow-y-auto space-y-6">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Log Identifier</div>
                                    <div className="font-mono text-xs text-slate-700 dark:text-slate-300 select-all">{selectedLog.id}</div>
                                </div>
                                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Precise Timestamp</div>
                                    <div className="font-mono text-xs text-slate-700 dark:text-slate-300">{new Date(selectedLog.timestamp).toISOString()}</div>
                                </div>
                                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Organization (Tenant)</div>
                                    <div className="font-bold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-tight">{selectedLog.tenant_id}</div>
                                </div>
                                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Actor (Principal)</div>
                                    <div className="font-mono text-xs text-indigo-600 dark:text-indigo-400 font-bold">{selectedLog.user_id}</div>
                                </div>
                                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">System Module</div>
                                    <div className="font-black text-xs text-slate-700 dark:text-slate-300">{getModule(selectedLog.action)}</div>
                                </div>
                                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Operation Status</div>
                                    <div className={`font-black text-xs uppercase tracking-widest ${getStatus(selectedLog.action) === 'ERROR' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                        {getStatus(selectedLog.action)}
                                    </div>
                                </div>
                                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 col-span-full">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Full Action String</div>
                                    <div className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-tight">{selectedLog.action}</div>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-bold text-sm text-slate-800 mb-2">Event Payload</h4>
                                <div className="bg-slate-950 text-slate-300 p-4 rounded-lg font-mono text-xs overflow-x-auto border border-slate-800">
                                    <pre>{JSON.stringify(selectedLog.details, null, 2)}</pre>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
