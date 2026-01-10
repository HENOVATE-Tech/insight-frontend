import React, { useState } from 'react';
import {
    FileText,
    Download,
    Filter,
    Calendar,
    Search,
    Eye
} from 'lucide-react';

const ComplianceReports = () => {
    const reports = [
        { id: 'RPT-2024-001', name: 'SOC 2 Type II - Annual Audit', type: 'External Audit', date: '2024-12-15', size: '4.2 MB', status: 'Final' },
        { id: 'RPT-2024-002', name: 'GDPR Data Processing Impact Assessment', type: 'Internal Assessment', date: '2024-11-20', size: '1.8 MB', status: 'Final' },
        { id: 'RPT-2024-003', name: 'Q3 Access Control Review', type: 'Access Review', date: '2024-10-01', size: '850 KB', status: 'Final' },
        { id: 'RPT-2024-004', name: 'Penetration Test Report - Q4', type: 'Security', date: '2024-12-01', size: '12.5 MB', status: 'Draft' },
        { id: 'RPT-2024-005', name: 'Vendor Risk Analysis - AWS', type: 'Vendor Risk', date: '2024-09-15', size: '2.1 MB', status: 'Final' },
    ];

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-600/20">
                        <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Compliance Reports</h1>
                        <p className="text-xs text-slate-500 font-medium">Audit Results & Assessments</p>
                    </div>
                </div>

                <button className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-teal-600/20">
                    GENERATE NEW REPORT
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">

                {/* Filters */}
                <div className="flex items-center gap-3 mb-6">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search reports..."
                            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                        />
                    </div>
                    <button className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 text-xs font-bold flex items-center gap-2">
                        <Filter className="w-3 h-3" /> TYPE
                    </button>
                    <button className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 text-xs font-bold flex items-center gap-2">
                        <Calendar className="w-3 h-3" /> DATE RANGE
                    </button>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Report Name</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Generated</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Size</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {reports.map((report) => (
                                <tr key={report.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors group">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <FileText className="w-5 h-5 text-teal-500" />
                                            <div>
                                                <div className="text-sm font-bold text-slate-800 dark:text-white">{report.name}</div>
                                                <div className="text-[10px] text-slate-400 font-mono">{report.id}</div>
                                            </div>
                                            {report.status === 'Draft' && <span className="text-[10px] font-bold bg-amber-100 text-amber-600 px-2 py-0.5 rounded ml-2">DRAFT</span>}
                                        </div>
                                    </td>
                                    <td className="p-4 text-xs font-medium text-slate-600 dark:text-slate-300">{report.type}</td>
                                    <td className="p-4 text-xs text-slate-500">{report.date}</td>
                                    <td className="p-4 text-xs text-slate-500 font-mono">{report.size}</td>
                                    <td className="p-4 flex items-center justify-end gap-2">
                                        <button className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded transition-colors">
                                            <Eye className="w-4 h-4" />
                                        </button>
                                        <button className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded transition-colors">
                                            <Download className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ComplianceReports;
