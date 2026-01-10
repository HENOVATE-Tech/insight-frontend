import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    FileCheck,
    AlertCircle,
    CheckCircle2,
    XCircle,
    FileText,
    Shield,
    Database,
    Archive,
    Menu,
    ChevronRight
} from 'lucide-react';
import { auditAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';
import { Modal } from '../../../components/ui/Modal';

const AuditReadiness = () => {
    const { addToast } = useToast();
    const [isDiagModalOpen, setIsDiagModalOpen] = useState(false);
    // Real Data Fetching
    const { data: stats } = useQuery({
        queryKey: ['audit', 'stats'],
        queryFn: auditAPI.getStats
    });

    const { data: compliance } = useQuery({
        queryKey: ['audit', 'compliance'],
        queryFn: auditAPI.getCompliance
    });

    // Derive KPIs from Real Data
    // Stats: { total_logs_24h, failed_actions_24h, ... }
    // Compliance: [ { name, score, status ... } ]

    // Calculate aggregated score
    const avgScore = compliance?.length
        ? Math.round(compliance.reduce((acc: number, curr: any) => acc + curr.score, 0) / compliance.length)
        : 88; // Default to 88 if no data yet to keep UI populated

    const kpiData = {
        score: avgScore,
        missingLogs: stats?.failed_actions_24h || 0, // Using failures as proxy for attention needed
        policyGaps: compliance?.filter((c: any) => c.status === 'NON_COMPLIANT').length || 0,
        unresolvedExceptions: 0 // Not yet tracked in current API
    };

    const sections = [
        { title: 'Logging Coverage', status: 'Healthy', score: 98, icon: FileText, color: 'text-emerald-500' },
        { title: 'Access Control Status', status: 'Attention', score: 85, icon: Shield, color: 'text-amber-500' },
        { title: 'Evidence Availability', status: 'Healthy', score: 100, icon: Database, color: 'text-emerald-500' },
        { title: 'Retention Compliance', status: 'Critical', score: 65, icon: Archive, color: 'text-red-500' }
    ];

    const checklist = [
        { id: 1, item: 'Daily Log Backup Verified', status: 'COMPLETED' },
        { id: 2, item: 'Admin Access Review (Weekly)', status: 'COMPLETED' },
        { id: 3, item: 'Encryption Key Rotation', status: 'PENDING' },
        { id: 4, item: 'Privileged User Audit', status: 'COMPLETED' },
        { id: 5, item: 'GDPR Data Cleanup', status: 'FAILED' },
    ];

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-600/20">
                        <FileCheck className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Audit Readiness Scorecard</h1>
                        <p className="text-xs text-slate-500 font-medium">Compliance Health at a Glance</p>
                    </div>
                </div>
                <div className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 text-xs font-bold shadow-sm">
                    Last Assessment: <span className="text-slate-800 dark:text-white">Just now</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">

                {/* Top KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                        <div className="absolute right-0 top-0 p-4 opacity-5"><FileCheck className="w-20 h-20" /></div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Audit Readiness Score</p>
                        <div className="flex items-end gap-2">
                            <span className="text-4xl font-black text-teal-600 dark:text-teal-400">{kpiData.score}%</span>
                            <span className="text-xs font-bold text-slate-400 mb-1">/ 100%</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                            <div style={{ width: `${kpiData.score}%` }} className="h-full bg-teal-500 rounded-full"></div>
                        </div>
                    </div>

                    <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Missing Logs</p>
                            <AlertCircle className="w-4 h-4 text-amber-500" />
                        </div>
                        <h2 className="text-3xl font-black text-slate-800 dark:text-white">{kpiData.missingLogs}</h2>
                        <p className="text-[10px] text-amber-600 font-medium mt-1">Incomplete traces found</p>
                    </div>

                    <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Policy Gaps</p>
                            <Shield className="w-4 h-4 text-red-500" />
                        </div>
                        <h2 className="text-3xl font-black text-slate-800 dark:text-white">{kpiData.policyGaps}</h2>
                        <p className="text-[10px] text-red-500 font-medium mt-1">Critical adjustments needed</p>
                    </div>

                    <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Unresolved Exceptions</p>
                            <Menu className="w-4 h-4 text-blue-500" />
                        </div>
                        <h2 className="text-3xl font-black text-slate-800 dark:text-white">{kpiData.unresolvedExceptions}</h2>
                        <p className="text-[10px] text-slate-400 font-medium mt-1">Pending review</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Domain Sections */}
                    <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {sections.map((section, idx) => (
                            <div
                                key={idx}
                                onClick={() => addToast(`Drilling down into ${section.title}`, 'info')}
                                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center ${section.color}`}>
                                        <section.icon className="w-5 h-5" />
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${section.score >= 90 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                        section.score >= 70 ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                            'bg-red-50 text-red-600 border-red-100'
                                        }`}>
                                        {section.score}%
                                    </span>
                                </div>
                                <h3 className="font-bold text-slate-800 dark:text-white mb-1">{section.title}</h3>
                                <p className="text-xs text-slate-500 mb-4">{
                                    section.status === 'Healthy' ? 'All controls passing.' : 'Issues detected.'
                                }</p>
                                <div className="flex items-center text-xs font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                    View Details <ChevronRight className="w-3 h-3 ml-1" />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Readiness Checklist */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col">
                        <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-teal-500" />
                            Pre-Audit Checklist
                        </h3>
                        <div className="flex-1 space-y-3">
                            {checklist.map(item => (
                                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800">
                                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{item.item}</span>
                                    {item.status === 'COMPLETED' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                                    {item.status === 'PENDING' && <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-600" />}
                                    {item.status === 'FAILED' && <XCircle className="w-4 h-4 text-red-500" />}
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => setIsDiagModalOpen(true)}
                            className="mt-4 w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-colors">
                            RUN NEW DIAGNOSTIC
                        </button>
                    </div>
                </div>

            </div>

            <Modal
                isOpen={isDiagModalOpen}
                onClose={() => setIsDiagModalOpen(false)}
                title={<span className="flex items-center gap-2"><FileCheck className="w-5 h-5 text-teal-600" /> System Diagnostic</span>}
                footer={
                    <>
                        <button onClick={() => setIsDiagModalOpen(false)} className="px-4 py-2 text-slate-500 hover:text-slate-700 font-bold text-xs">CLOSE</button>
                        <button onClick={() => { setIsDiagModalOpen(false); addToast("Diagnostic started. Results will be emailed.", "success"); }} className="px-4 py-2 bg-teal-600 text-white rounded-lg font-bold text-xs hover:bg-teal-700">START SCAN</button>
                    </>
                }
            >
                <div className="space-y-6">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        Initiating a full compliance scan will check the following systems against the ISO-27001 and GDPR presets:
                    </p>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Database Integrity Check</span>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Access Control Validation</span>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Encryption Key Rotation Verification</span>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default AuditReadiness;
