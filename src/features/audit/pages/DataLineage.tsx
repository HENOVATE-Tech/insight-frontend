import React from 'react';
import {
    GitBranch,
    Database,
    ArrowRight,
    Server,
    FileText,
    Shield,
    Users
} from 'lucide-react';

const DataLineage = () => {
    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <GitBranch className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Data Lineage</h1>
                        <p className="text-xs text-slate-500 font-medium">End-to-End Data Flow Traceability</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Live Tracing Enabled
                </div>
            </div>

            <div className="flex-1 overflow-auto p-8 flex items-center justify-center bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px]">

                {/* Lineage Diagram */}
                <div className="flex items-center gap-8 max-w-6xl w-full">

                    {/* 1. Sources */}
                    <div className="space-y-4">
                        <Node title="API Sources" icon={Server} color="blue" count="12 streams" />
                        <Node title="File Uploads" icon={FileText} color="blue" count="4 batches" />
                        <Node title="Legacy DB" icon={Database} color="slate" count="Disconnected" faded />
                    </div>

                    <Connector />

                    {/* 2. Ingestion */}
                    <div className="space-y-4">
                        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-900 flex flex-col items-center gap-2 shadow-lg relative">
                            <div className="absolute -top-3 bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Transformation Layer</div>
                            <div className="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center text-white mb-2">
                                <GitBranch className="w-6 h-6" />
                            </div>
                            <span className="font-bold text-slate-800 dark:text-white">Ingestion Pipeline</span>
                            <div className="flex gap-2 text-xs text-slate-500">
                                <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">Sanitization</span>
                                <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">Norm.</span>
                            </div>
                        </div>
                    </div>

                    <Connector />

                    {/* 3. Storage */}
                    <div className="space-y-4">
                        <Node title="Operational DB" icon={Database} color="emerald" count="PostgreSQL" />
                        <Node title="Audit Log Store" icon={Shield} color="amber" count="Immutable" />
                    </div>

                    <Connector />

                    {/* 4. Consumption */}
                    <div className="space-y-4">
                        <Node title="Dashboards" icon={Users} color="violet" count="Admin View" />
                        <Node title="Compliance Rpt" icon={FileText} color="pink" count="Generated PDF" />
                    </div>

                </div>

            </div>
        </div>
    );
};

const Node = ({ title, icon: Icon, color, count, faded }: any) => {
    const colorMap: any = {
        blue: 'bg-blue-50 text-blue-600 border-blue-200 ring-blue-500',
        emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200 ring-emerald-500',
        amber: 'bg-amber-50 text-amber-600 border-amber-200 ring-amber-500',
        violet: 'bg-violet-50 text-violet-600 border-violet-200 ring-violet-500',
        pink: 'bg-pink-50 text-pink-600 border-pink-200 ring-pink-500',
        slate: 'bg-slate-50 text-slate-500 border-slate-200 ring-slate-500',
    };
    const c = colorMap[color] || colorMap.blue;

    return (
        <div className={`w-48 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-md flex items-center gap-3 relative group hover:scale-105 transition-transform cursor-pointer ${faded ? 'opacity-50 grayscale' : ''}`}>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${c.split(' ')[0]} ${c.split(' ')[1]}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div>
                <div className="text-xs font-bold text-slate-800 dark:text-white">{title}</div>
                <div className="text-[10px] text-slate-500">{count}</div>
            </div>
            {/* Hover Connection point */}
            <div className={`absolute -right-1 w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 group-hover:bg-indigo-500 transition-colors`} />
        </div>
    );
};

const Connector = () => (
    <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800 relative min-w-[50px]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-300">
            <ArrowRight className="w-4 h-4" />
        </div>
    </div>
);

export default DataLineage;
