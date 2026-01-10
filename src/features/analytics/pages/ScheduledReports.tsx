import React, { useState, useEffect } from 'react';
import {
    Calendar, Clock, Mail, Plus, Play, Trash2,
    CheckCircle2, AlertCircle, Search, Filter,
    MoreVertical, Download, ExternalLink, ChevronRight,
    Settings, History, BarChart3, ChevronDown, Bell,
    Zap, Globe, Database
} from 'lucide-react';
import { reportingAPI } from '../../../services/api';
import { toast } from 'sonner';

interface ScheduledReport {
    id: string;
    name: string;
    description?: string;
    query: string;
    schedule_type: string;
    delivery_method: string;
    recipients: string[];
    is_active: boolean;
    last_run_at?: string;
    next_run_at?: string;
}

interface ReportExecution {
    id: string;
    status: string;
    executed_at: string;
    execution_time_ms?: number;
    result_summary?: { row_count: number };
}

const ScheduledReports: React.FC = () => {
    const [reports, setReports] = useState<ScheduledReport[]>([]);
    const [executions, setExecutions] = useState<ReportExecution[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'schedules' | 'history'>('schedules');
    const [showNewModal, setShowNewModal] = useState(false);

    const fetchReports = async () => {
        try {
            const data = await reportingAPI.listSchedules();
            setReports(data);
        } catch (err) {
            console.error("Failed to fetch reports", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchExecutions = async () => {
        try {
            const data = await reportingAPI.listAllExecutions();
            setExecutions(data);
        } catch (err) {
            console.error("Failed to fetch executions", err);
        }
    };

    useEffect(() => {
        if (activeTab === 'history') {
            fetchExecutions();
        }
    }, [activeTab]);

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this schedule?")) return;
        try {
            await reportingAPI.deleteSchedule(id);
            setReports(reports.filter(r => r.id !== id));
            toast.success("Schedule deleted successfully.");
        } catch (err) {
            toast.error("Failed to delete schedule.");
        }
    };

    const handleRunNow = async (id: string) => {
        try {
            await reportingAPI.triggerReport(id);
            toast.success("Report pipeline enqueued. Check history in a few moments.", {
                description: "The execution has started in the background."
            });
            // Optionally refresh executions after some delay
            setTimeout(() => {
                if (activeTab === 'history') fetchExecutions();
                fetchReports();
            }, 2000);
        } catch (err) {
            toast.error("Failed to trigger report pipeline.");
        }
    };

    // Calculate HUD Stats
    const activeSchedules = reports.filter(r => r.is_active).length;
    const totalRuns = executions.length;

    // Calculate Success Rate
    const successCount = executions.filter(e => e.status === 'SUCCESS').length;
    const successRate = totalRuns > 0 ? `${Math.round((successCount / totalRuns) * 100)}%` : '0%';

    const runs24h = executions.filter(e => {
        const d = new Date(e.executed_at);
        const now = new Date();
        return (now.getTime() - d.getTime()) < 24 * 60 * 60 * 1000;
    }).length;

    const handleDownload = async (executionId: string) => {
        try {
            const blob = await reportingAPI.downloadReport(executionId);
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `report-${executionId.slice(0, 8)}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success("Download started.");
        } catch (err) {
            toast.error("Failed to download report.");
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans">
            {/* Header Layer */}
            <div className="px-8 py-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <div className="p-1 px-2 bg-indigo-100 dark:bg-indigo-900/30 rounded text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
                                Automated Intelligence
                            </div>
                        </div>
                        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Scheduled Reports</h1>
                        <p className="text-xs text-slate-500 font-medium">Configure automated SQL extractions and neural alert delivery.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowNewModal(true)}
                            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Create Schedule</span>
                        </button>
                    </div>
                </div>

                {/* Performance HUD */}
                <div className="grid grid-cols-4 gap-4">
                    {[
                        { label: 'Active Pipelines', val: activeSchedules, icon: Calendar, color: 'indigo' },
                        { label: 'Runs (Last 24h)', val: runs24h, icon: Play, color: 'emerald' },
                        { label: 'Pipeline Success', val: successRate, icon: CheckCircle2, color: 'blue' },
                        { label: 'Volume (Total)', val: totalRuns, icon: Database, color: 'amber' }
                    ].map((item, i) => (
                        <div key={i} className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex items-center gap-4 group hover:border-indigo-500/30 transition-all">
                            <div className={`p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform`}>
                                <item.icon className="w-5 h-5" />
                            </div>
                            <div>
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{item.label}</div>
                                <div className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{item.val}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Content Layer */}
            <div className="flex-1 overflow-auto p-8">
                <div className="max-w-6xl mx-auto space-y-6">
                    {/* Tabs */}
                    <div className="flex items-center gap-1 bg-slate-200/50 dark:bg-slate-900/50 p-1 rounded-xl w-fit">
                        <button
                            onClick={() => setActiveTab('schedules')}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'schedules' ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <Calendar className="w-3.5 h-3.5" />
                            Active Pipelines
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'history' ? 'bg-white dark:bg-slate-800 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <History className="w-3.5 h-3.5" />
                            Execution Logs
                        </button>
                    </div>

                    {/* Schedules Grid */}
                    {activeTab === 'schedules' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {reports.map((report) => (
                                <div key={report.id} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all group relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleDelete(report.id)}
                                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-rose-600"
                                            title="Delete Schedule"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="flex items-start gap-4 mb-6">
                                        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 rounded-2xl text-indigo-600">
                                            <Globe className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">{report.name}</h3>
                                            <div className="flex items-center gap-3 mt-1 text-[10px] uppercase font-bold tracking-widest">
                                                <span className={`text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded flex items-center gap-1`}>
                                                    <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                                                    {report.is_active ? 'Active' : 'Paused'}
                                                </span>
                                                <span className="text-slate-400 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {report.schedule_type}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-slate-50 dark:bg-slate-950/50 rounded-2xl p-4 mb-6 space-y-3">
                                        <div className="flex items-center justify-between text-[11px]">
                                            <span className="text-slate-500 font-medium">Last Execution</span>
                                            <span className="text-slate-700 dark:text-slate-300 font-bold">{report.last_run_at ? new Date(report.last_run_at).toLocaleString() : 'Never'}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-[11px]">
                                            <span className="text-slate-500 font-medium">Next Queue</span>
                                            <span className="text-indigo-600 dark:text-indigo-400 font-black">{report.next_run_at ? new Date(report.next_run_at).toLocaleString() : 'Pending'}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-[11px]">
                                            <span className="text-slate-500 font-medium">Delivery</span>
                                            <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-bold">
                                                <Mail className="w-3 h-3" />
                                                {report.delivery_method}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <button className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all">
                                            Edit Pipeline
                                        </button>
                                        <button
                                            onClick={() => handleRunNow(report.id)}
                                            className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-lg shadow-indigo-600/10 active:scale-90"
                                            title="Run Now"
                                        >
                                            <Play className="w-4 h-4 fill-current" />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {/* Add Shortcut */}
                            <button
                                onClick={() => setShowNewModal(true)}
                                className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-indigo-400 hover:text-indigo-500 transition-all hover:bg-indigo-50/10 min-h-[300px]"
                            >
                                <Plus className="w-8 h-8 mb-2" />
                                <span className="text-xs font-black uppercase tracking-widest">New Automated Pipeline</span>
                            </button>
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Report ID</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Executed At</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Execution Time</th>
                                        <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {executions.length === 0 ? (
                                        <tr><td colSpan={5} className="text-center py-8 text-slate-400 text-xs">No execution history found.</td></tr>
                                    ) : executions.map((exc) => (
                                        <tr key={exc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">{exc.id.slice(0, 8)}...</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${exc.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                                                    }`}>
                                                    {exc.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                                {new Date(exc.executed_at).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-[11px] font-bold text-slate-900 dark:text-white">
                                                {exc.execution_time_ms ? `${exc.execution_time_ms}ms` : '-'}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleDownload(exc.id)}
                                                    className="p-2 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400 transition-colors"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal - New Schedule */}
            {showNewModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">New Automated Pipeline</h3>
                            <button onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-slate-500">×</button>
                        </div>
                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const payload = {
                                name: formData.get('name') as string,
                                schedule_type: formData.get('schedule_type') as string,
                                delivery_method: formData.get('delivery_method') as string,
                                recipients: (formData.get('recipients') as string).split(',').map(s => s.trim()),
                                query: formData.get('query') as string,
                                is_active: true
                            };
                            try {
                                await reportingAPI.createSchedule(payload);
                                await fetchReports();
                                setShowNewModal(false);
                                toast.success("Automated pipeline initialized.");
                            } catch (err) {
                                toast.error("Failed to initialize pipeline.");
                            }
                        }}>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Report Identity</label>
                                    <input name="name" required className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="e.g. Daily Risk Summary" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Frequency</label>
                                        <select name="schedule_type" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-medium focus:outline-none">
                                            <option value="HOURLY">HOURLY</option>
                                            <option value="DAILY">DAILY</option>
                                            <option value="WEEKLY">WEEKLY</option>
                                            <option value="MONTHLY">MONTHLY</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Delivery Method</label>
                                        <select name="delivery_method" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-medium focus:outline-none">
                                            <option value="EMAIL">EMAIL (XLSX)</option>
                                            <option value="WEBHOOK">WEBHOOK (JSON)</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Recipients (Comma separated)</label>
                                    <input name="recipients" required className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-medium focus:outline-none" placeholder="cfo@company.com, admin@company.com" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">SQL Analytics Source</label>
                                    <textarea name="query" required className="w-full bg-slate-950 text-indigo-400 font-mono text-[10px] rounded-xl px-4 py-3 h-32 focus:outline-none border border-slate-800" defaultValue="SELECT * FROM system_data_logs LIMIT 100" />
                                </div>
                            </div>
                            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                                <button type="button" onClick={() => setShowNewModal(false)} className="px-6 py-2 text-slate-500 text-[11px] font-bold uppercase tracking-widest">Cancel</button>
                                <button type="submit" className="px-8 py-2 bg-indigo-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20">Init Pipeline</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScheduledReports;
