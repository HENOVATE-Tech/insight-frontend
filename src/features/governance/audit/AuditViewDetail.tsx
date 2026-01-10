import React from 'react';
import { Eye } from 'lucide-react';
import { useToast } from '../../../components/feedback/Toast';
import { exportAPI } from '../../../services/api';
import { downloadBlob } from '../../../services/downloadUtils';

const AuditView = ({ theme }: { theme?: 'light' | 'dark' }) => {
    const { addToast } = useToast();
    const handleExport = async () => {
        try {
            const blob = await exportAPI.exportAudit({ date: new Date().toISOString() });
            downloadBlob(blob, `audit_trail_${new Date().toISOString().split('T')[0]}.csv`);
            addToast("Audit report generated", "success");
        } catch (e) {
            addToast("Export failed", "error");
        }
    };

    return (
        <div className="space-y-6">
            {/* Audit Stream Header */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                                <Eye className="w-6 h-6" />
                            </div>
                            Audit Trail
                        </h2>
                        <div className="flex gap-2">
                            <button
                                onClick={handleExport}
                                className="px-3 py-1.5 text-sm font-medium bg-slate-900 dark:bg-emerald-600 text-white rounded-md shadow-sm hover:bg-slate-800 dark:hover:bg-emerald-700 transition-colors"
                            >
                                Export Report
                            </button>
                        </div>
                    </div>

                    {/* Log Table Simulation */}
                    <div className="overflow-hidden border border-slate-200 dark:border-slate-800 rounded-lg">
                        <div className="bg-slate-50 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            <div className="w-32">Timestamp</div>
                            <div className="w-24">Actor</div>
                            <div className="w-24">Action</div>
                            <div className="flex-1">Resource / Details</div>
                            <div className="w-24">Status</div>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                            {[
                                { time: '12:10:05.882', actor: 'neural_engine', action: 'BASELINE_ establecer', detail: 'Recalculated 14 entity peer-group norms for Q4', status: 'SUCCESS' },
                                { time: '12:08:42.112', actor: 'gatekeeper', action: 'INGEST_BLOCK', detail: 'Blocked 42 records from CoreBanking (TEST_DATA_MATCH)', status: 'SUCCESS' },
                                { time: '10:45:22.045', actor: 'sys_admin', action: 'CONFIG_CHANGE', detail: 'Updated firewall rule #882', status: 'SUCCESS' },
                                { time: '10:44:10.112', actor: 'service_risk', action: 'MODEL_UPDATE', detail: 'Deployed v4.2.1 to production', status: 'SUCCESS' },
                                { time: '10:42:05.991', actor: 'usr_sarah', action: 'EXPORT_DATA', detail: 'Exported KYC report (PDF)', status: 'SUCCESS' },
                                { time: '10:30:00.000', actor: 'cron_job', action: 'DB_BACKUP', detail: 'Full backup initiated', status: 'RUNNING' },
                                { time: '10:15:22.401', actor: 'usr_mike', action: 'LOGIN_ATTEMPT', detail: 'Invalid credentials provided', status: 'FAILURE' },
                            ].map((log, i) => (
                                <div key={i} className="px-4 py-3 flex items-center text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-default">
                                    <div className="w-32 font-mono text-xs text-slate-500 dark:text-slate-400">{log.time}</div>
                                    <div className="w-24 font-medium text-slate-700 dark:text-slate-300">{log.actor}</div>
                                    <div className="w-24">
                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">{log.action}</span>
                                    </div>
                                    <div className="flex-1 text-slate-600 dark:text-slate-400 truncate pr-4">{log.detail}</div>
                                    <div className="w-24">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${log.status === 'SUCCESS' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30' :
                                            log.status === 'FAILURE' ? 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/30' :
                                                'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30'
                                            }`}>{log.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Side Stats */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <h3 className="font-bold text-slate-800 dark:text-white mb-4">Integrity Status</h3>
                        <div className="space-y-4">
                            <div className="relative pt-4 pb-2 text-center">
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div>
                                        <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-500">100%</p>
                                        <p className="text-xs text-slate-400 dark:text-slate-500 uppercase">Valid</p>
                                    </div>
                                </div>
                                <svg className="w-32 h-32 mx-auto rotate-[-90deg]" viewBox="0 0 36 36">
                                    <path className="text-slate-100 dark:text-slate-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                    <path className="text-emerald-500 dark:text-emerald-400" strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                </svg>
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Ledger Immutable</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Last hash verification: 2s ago</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 text-white">
                        <h3 className="font-bold mb-2">Compliance</h3>
                        <p className="text-sm text-slate-400 mb-4">Regulatory reporting status.</p>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-300">ISO 27001</span>
                                <span className="text-emerald-400 font-bold">Compliant</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-300">GDPR</span>
                                <span className="text-emerald-400 font-bold">Compliant</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-300">PCI DSS</span>
                                <span className="text-emerald-400 font-bold">Compliant</span>
                            </div>
                            <div className="mt-4 pt-4 border-t border-slate-800 text-center">
                                <button className="text-xs text-blue-400 hover:text-blue-300 font-medium">Download Certificates</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuditView;
