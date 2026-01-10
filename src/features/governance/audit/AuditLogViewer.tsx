import React, { useState } from 'react';
import {
    Search, Filter, Download, Shield, Eye,
    User, Clock, AlertCircle, FileText,
    ChevronDown, ChevronRight, Terminal, Globe
} from 'lucide-react';
import { AuditLogEntry } from '../../../types/domain';

// Extended type for internal use in this component to support more detail
interface DetailedAuditLog extends AuditLogEntry {
    ipAddress: string;
    userAgent: string;
    resourceType: string;
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    metadata?: Record<string, string>;
}
import { auditAPI } from '../../../services/api';

// ... (keep interface)

export const AuditLogViewer: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
    const [logs, setLogs] = useState<DetailedAuditLog[]>([]);

    React.useEffect(() => {
        const fetchLogs = async () => {
            try {
                const data = await auditAPI.getLogs();
                const mapped = data.map((l: any) => ({
                    id: l.id,
                    timestamp: new Date(l.timestamp).toLocaleString(),
                    user: l.user_id || 'System',
                    action: l.action,
                    details: typeof l.details === 'string' ? l.details : JSON.stringify(l.details),
                    resourceType: (l.details && typeof l.details === 'object' && l.details.resource_type) || 'N/A',
                    severity: (l.details && typeof l.details === 'object' && l.details.severity) || 'INFO',
                    ipAddress: (l.details && typeof l.details === 'object' && l.details.ip_address) || '-',
                    userAgent: (l.details && typeof l.details === 'object' && l.details.user_agent) || '-',
                    metadata: l.details
                }));
                setLogs(mapped);
            } catch (e) { console.error(e); }
        };
        fetchLogs();
    }, []);

    const toggleRow = (id: string) => {
        const newSet = new Set(expandedRows);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setExpandedRows(newSet);
    };

    const filteredLogs = logs.filter(log => {
        const matchesSearch =
            log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (log.details || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.id.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesSeverity = filterSeverity === 'ALL' || log.severity === filterSeverity;
        return matchesSearch && matchesSeverity;
    });

    return (
        <div className="h-full p-8 animate-in fade-in duration-500 overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-end mb-8 shrink-0">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                        <Shield className="w-8 h-8 text-indigo-600" />
                        Operation Audit Logs
                    </h1>
                    <p className="text-slate-500 mt-2 text-lg">Immutable, tamper-evident record of all business operations and user activities.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white text-slate-600 font-medium rounded-lg text-sm border border-slate-200 hover:bg-slate-50 shadow-sm flex items-center gap-2">
                        <Download className="w-4 h-4" /> Export Logs
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex gap-4 items-center shrink-0">
                <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search logs by ID, User, Action, or Details..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all focus:bg-white"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                    <Filter className="w-4 h-4 text-slate-400" />
                    <select
                        className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500"
                        value={filterSeverity}
                        onChange={(e) => setFilterSeverity(e.target.value)}
                    >
                        <option value="ALL">All Severities</option>
                        <option value="INFO">Info</option>
                        <option value="WARNING">Warning</option>
                        <option value="CRITICAL">Critical</option>
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 uppercase px-2">Range:</span>
                    <button className="px-3 py-2 bg-slate-50 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all">
                        Last 24 Hours
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex-1 flex flex-col min-h-0">
                <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-xs sticky top-0 z-10">
                            <tr>
                                <th className="px-6 py-4 w-10"></th>
                                <th className="px-6 py-4">Timestamp</th>
                                <th className="px-6 py-4">Severity</th>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4">User / Actor</th>
                                <th className="px-6 py-4">Resource</th>
                                <th className="px-6 py-4 text-right">IP Address</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredLogs.map((log) => (
                                <React.Fragment key={log.id}>
                                    <tr
                                        className={`hover:bg-slate-50 transition-colors cursor-pointer group ${expandedRows.has(log.id) ? 'bg-slate-50' : ''}`}
                                        onClick={() => toggleRow(log.id)}
                                    >
                                        <td className="px-6 py-4 text-slate-400">
                                            {expandedRows.has(log.id) ? <ChevronDown className="w-4 h-4 text-primary-600" /> : <ChevronRight className="w-4 h-4" />}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 font-mono text-xs">{log.timestamp}</td>
                                        <td className="px-6 py-4">
                                            {log.severity === 'CRITICAL' && <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700 border border-rose-200"><AlertCircle className="w-3 h-3" /> CRITICAL</span>}
                                            {log.severity === 'WARNING' && <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200"><AlertCircle className="w-3 h-3" /> WARNING</span>}
                                            {log.severity === 'INFO' && <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200"><Shield className="w-3 h-3" /> INFO</span>}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-slate-800 font-mono tracking-tight">{log.action}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-slate-700">
                                                <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                                    {log.user.charAt(0)}
                                                </div>
                                                {log.user}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">{log.resourceType}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-mono text-slate-500 text-xs">
                                            {log.ipAddress}
                                        </td>
                                    </tr>

                                    {/* Expanded Details Row */}
                                    {expandedRows.has(log.id) && (
                                        <tr className="bg-slate-50/50">
                                            <td colSpan={7} className="px-6 py-0">
                                                <div className="pl-10 pr-6 py-6 border-l-2 border-primary-200 ml-9 my-2 rounded-r-lg bg-white border border-slate-200 shadow-sm animate-in slide-in-from-top-2">
                                                    <div className="grid grid-cols-2 gap-8">
                                                        <div>
                                                            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                                                                <FileText className="w-3 h-3" /> Event Details
                                                            </h4>
                                                            <p className="text-sm text-slate-800 leading-relaxed font-medium">
                                                                {log.details}
                                                            </p>

                                                            <div className="mt-4 flex gap-4 text-xs text-slate-500">
                                                                <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded">
                                                                    <Terminal className="w-3 h-3" /> Log ID: <span className="font-mono text-slate-700">{log.id}</span>
                                                                </div>
                                                                <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded">
                                                                    <Globe className="w-3 h-3" /> User Agent: <span className="font-mono text-slate-700 truncate max-w-[200px]" title={log.userAgent}>{log.userAgent}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {log.metadata && (
                                                            <div>
                                                                <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                                                                    <Eye className="w-3 h-3" /> Metadata / Changes
                                                                </h4>
                                                                <div className="bg-slate-50 rounded border border-slate-200 overflow-hidden">
                                                                    {Object.entries(log.metadata).map(([key, value], i) => (
                                                                        <div key={key} className={`flex text-xs ${i !== 0 ? 'border-t border-slate-200' : ''}`}>
                                                                            <div className="w-1/3 p-2 bg-slate-100 font-medium text-slate-600 border-r border-slate-200 truncate">{key}</div>
                                                                            <div className="w-2/3 p-2 font-mono text-slate-800 break-all">{value}</div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
                {/* Pagination Footer Mock */}
                <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-between items-center text-xs text-slate-500">
                    <div>Showing {filteredLogs.length} events</div>
                    <div className="flex gap-2">
                        <button className="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50">Previous</button>
                        <button className="px-3 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
