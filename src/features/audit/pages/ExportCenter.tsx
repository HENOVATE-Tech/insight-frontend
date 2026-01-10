import React, { useState } from 'react';
import {
    Download,
    UploadCloud,
    Calendar,
    FileText,
    Database,
    Archive
} from 'lucide-react';

const ExportCenter = () => {
    const [selectedType, setSelectedType] = useState('audit');

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-sky-600 flex items-center justify-center shadow-lg shadow-sky-600/20">
                        <UploadCloud className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Data Export Center</h1>
                        <p className="text-xs text-slate-500 font-medium">Bulk Data Retrieval & Archival</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
                <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left: Configuration */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* 1. Select Data Type */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs">1</span>
                                Select Data Type
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { id: 'audit', label: 'Audit Logs', icon: FileText, desc: 'User activity & system events' },
                                    { id: 'financial', label: 'Financial Transactions', icon: Database, desc: 'Processed transaction records' },
                                    { id: 'users', label: 'User Directory', icon: Database, desc: 'User accounts & roles' },
                                    { id: 'archive', label: 'Full System Archive', icon: Archive, desc: 'Complete tenant backup (SQL)' },
                                ].map((type) => (
                                    <div
                                        key={type.id}
                                        onClick={() => setSelectedType(type.id)}
                                        className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedType === type.id
                                                ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-500 dark:bg-sky-900/20'
                                                : 'bg-slate-50 border-slate-200 dark:bg-slate-950/50 dark:border-slate-800 hover:border-sky-300'
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <type.icon className={`w-5 h-5 ${selectedType === type.id ? 'text-sky-600' : 'text-slate-400'}`} />
                                            <div>
                                                <div className="text-sm font-bold text-slate-800 dark:text-white mb-1">{type.label}</div>
                                                <div className="text-xs text-slate-500">{type.desc}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 2. Select Range & Format */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs">2</span>
                                Configuration
                            </h3>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-2 block">Date Range</label>
                                    <select className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20">
                                        <option>Last 30 Days</option>
                                        <option>Last Quarter (Q3 2024)</option>
                                        <option>Year to Date (YTD)</option>
                                        <option>Custom Range...</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-2 block">Format</label>
                                    <div className="flex gap-2">
                                        <button className="flex-1 py-2 bg-sky-600 text-white rounded-lg text-sm font-bold shadow-md">CSV / Excel</button>
                                        <button className="flex-1 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-sm font-bold border border-slate-200 dark:border-slate-700">JSON</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button className="w-full py-4 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-lg shadow-sky-600/20 transition-all flex items-center justify-center gap-2">
                            <Download className="w-5 h-5" />
                            PREPARE EXPORT PACKAGE
                        </button>
                    </div>

                    {/* Right: Recent Exports */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col h-full shadow-sm">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Recent Exports</h3>
                        <div className="flex-1 space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-lg border border-slate-100 dark:border-slate-800 group hover:border-sky-200 transition-colors">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Audit Logs (Sep 2024)</span>
                                        <span className="text-[10px] bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded font-bold">READY</span>
                                    </div>
                                    <div className="text-[10px] text-slate-400 mb-2">Generated just now by You</div>
                                    <div className="flex gap-2">
                                        <button className="flex-1 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-bold text-slate-600 dark:text-slate-400 hover:text-sky-600 transition-colors">
                                            DOWNLOAD (45MB)
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ExportCenter;
