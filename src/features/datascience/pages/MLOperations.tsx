import React, { useState } from 'react';
import {
    GitBranch,
    Box,
    Activity,
    Server,
    CheckCircle,
    AlertTriangle,
    Clock,
    MoreVertical,
    UploadCloud,
    History,
    FileText,
    Play,
    StopCircle
} from 'lucide-react';

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm ${className}`}>
        {children}
    </div>
);

const StatusBadge = ({ status }: { status: string }) => {
    const styles: any = {
        production: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        staging: 'bg-blue-100 text-blue-700 border-blue-200',
        archived: 'bg-slate-100 text-slate-600 border-slate-200',
        failed: 'bg-red-100 text-red-700 border-red-200',
        deploying: 'bg-amber-100 text-amber-700 border-amber-200'
    };
    return (
        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border ${styles[status.toLowerCase()] || styles.archived}`}>
            {status}
        </span>
    );
};

export const MLOperations = () => {
    // Mock Data - Transaction/Client Focused
    const models = [
        { id: 'MOD-001', name: 'SWIFT MT103 Parser', version: 'v2.4.1', stage: 'Production', lastUpdated: '2 days ago', author: 'System', accuracy: '99.9%' },
        { id: 'MOD-002', name: 'Sanctions Screening (OFAC)', version: 'v1.1.0', stage: 'Production', lastUpdated: '4 hours ago', author: 'Compliance', accuracy: '99.9%' },
        { id: 'MOD-003', name: 'High Value Txn Scorer', version: 'v2.3.0', stage: 'Staging', lastUpdated: '1 hour ago', author: 'Risk Team', accuracy: '88.5%' },
        { id: 'MOD-004', name: 'RuleSet: AML Layering', version: 'v0.9.5-beta', stage: 'Deploying', lastUpdated: 'Just now', author: 'Dr. A. Smith', accuracy: '-' },
    ];

    const deployments = [
        { id: 'DEP-1024', model: 'Real-time Scoring API', env: 'us-east-1', status: 'Healthy', replicas: '24/24', uptime: '14d 2h' },
        { id: 'DEP-1025', model: 'Batch Reconciliation V3', env: 'eu-central-1', status: 'Warning', replicas: '4/8', uptime: '1h 15m' },
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="p-4">
                    <div className="text-sm text-slate-500 font-medium mb-1">Active Classifiers</div>
                    <div className="flex items-end justify-between">
                        <div className="text-2xl font-bold text-slate-800 dark:text-white">14</div>
                        <div className="text-emerald-500 text-xs font-bold bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                            <Activity size={12} /> All Healthy
                        </div>
                    </div>
                </Card>
                <Card className="p-4">
                    <div className="text-sm text-slate-500 font-medium mb-1">Scoring Latency (P99)</div>
                    <div className="flex items-end justify-between">
                        <div className="text-2xl font-bold text-slate-800 dark:text-white">18ms</div>
                        <div className="text-emerald-500 text-xs font-bold bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                            -4ms optimized
                        </div>
                    </div>
                </Card>
                <Card className="p-4">
                    <div className="text-sm text-slate-500 font-medium mb-1">Transactions Scored</div>
                    <div className="flex items-end justify-between">
                        <div className="text-2xl font-bold text-slate-800 dark:text-white">8.4M</div>
                        <div className="text-blue-500 text-xs font-bold bg-blue-50 px-2 py-0.5 rounded">
                            Today
                        </div>
                    </div>
                </Card>
                <Card className="p-4">
                    <div className="text-sm text-slate-500 font-medium mb-1">Fraud Block Rate</div>
                    <div className="flex items-end justify-between">
                        <div className="text-2xl font-bold text-slate-800 dark:text-white">0.04%</div>
                        <div className="text-amber-500 text-xs font-bold bg-amber-50 px-2 py-0.5 rounded flex items-center gap-1">
                            <AlertTriangle size={12} /> ~$1.2M Saved
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Model Registry */}
                <Card className="lg:col-span-2 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                        <div>
                            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <Box size={18} className="text-indigo-500" /> Transaction Model Registry
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">Manage classifiers, parsers, and risk rule sets</p>
                        </div>
                        <button className="px-3 py-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-bold shadow-sm hover:shadow transition-all flex items-center gap-2">
                            <UploadCloud size={14} /> Register Model
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500 font-bold tracking-wider">
                                <tr>
                                    <th className="px-6 py-3">Model Name</th>
                                    <th className="px-6 py-3">Version</th>
                                    <th className="px-6 py-3">Stage</th>
                                    <th className="px-6 py-3">Accuracy</th>
                                    <th className="px-6 py-3">Updated</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {models.map((m, i) => (
                                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                        <td className="px-6 py-3 font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2">
                                            <div className="p-1.5 bg-indigo-50 dark:bg-indigo-900/30 rounded text-indigo-600">
                                                <GitBranch size={14} />
                                            </div>
                                            {m.name}
                                        </td>
                                        <td className="px-6 py-3 font-mono text-xs text-slate-500">{m.version}</td>
                                        <td className="px-6 py-3"><StatusBadge status={m.stage} /></td>
                                        <td className="px-6 py-3 font-bold text-slate-700 dark:text-slate-300">{m.accuracy}</td>
                                        <td className="px-6 py-3 text-xs text-slate-400">{m.lastUpdated}</td>
                                        <td className="px-6 py-3 text-right">
                                            <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><MoreVertical size={16} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Active Deployments */}
                <div className="space-y-6">
                    <Card className="p-0 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <Server size={18} className="text-emerald-500" /> Active Pipelines
                            </h3>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {deployments.map(dep => (
                                <div key={dep.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <div className="flex items-start justify-between mb-2">
                                        <div>
                                            <div className="font-bold text-xs text-slate-700 dark:text-slate-300">{dep.model}</div>
                                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">{dep.env.toUpperCase()} • {dep.id}</div>
                                        </div>
                                        <div className={`w-2 h-2 rounded-full ${dep.status === 'Healthy' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                                        <div className="bg-slate-50 dark:bg-slate-900 rounded px-2 py-1 border border-slate-100 dark:border-slate-700">
                                            <span className="font-bold">Replicas:</span> {dep.replicas}
                                        </div>
                                        <div className="bg-slate-50 dark:bg-slate-900 rounded px-2 py-1 border border-slate-100 dark:border-slate-700">
                                            <span className="font-bold">Uptime:</span> {dep.uptime}
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-3">
                                        <button className="flex-1 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded hover:shadow-sm text-slate-600 dark:text-slate-300">Logs</button>
                                        <button className="flex-1 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded hover:shadow-sm text-slate-600 dark:text-slate-300">Metrics</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};
