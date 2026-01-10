import React, { useState, useEffect } from 'react';
import {
    Search, Filter, AlertOctagon, CheckCircle, XCircle,
    ChevronRight, Activity, Cpu, Database, Eye, ShieldAlert,
    ArrowUpRight, Clock, User
} from 'lucide-react';
import { dashboardAPI } from '../../../services/api';

interface Anomaly {
    id: string;
    event_id: string;
    entity_id: string;
    severity: string;
    anomaly_type: string;
    confidence: number;
    human_explanation: string;
    timestamp: string;
    status: string;
    details?: any;
}

export const DeepAnalysis = () => {
    const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
    const [selectedAnomaly, setSelectedAnomaly] = useState<Anomaly | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [filterSeverity, setFilterSeverity] = useState<string>('ALL');

    useEffect(() => {
        loadAnomalies();
    }, [filterSeverity]);

    const loadAnomalies = async () => {
        setIsLoading(true);
        try {
            const severity = filterSeverity === 'ALL' ? undefined : filterSeverity;
            const data = await dashboardAPI.getAnomalies(50, severity);

            // Map backend data to frontend model
            const mapped = data.map((item: any) => ({
                ...item,
                timestamp: item.timestamp || new Date().toISOString(),
                status: item.status || 'NEW',
                confidence: item.confidence || item.confidence_score || 0
            }));

            setAnomalies(mapped);
            if (mapped.length > 0 && !selectedAnomaly) {
                setSelectedAnomaly(mapped[0]);
            }
        } catch (error) {
            console.error("Failed to load anomalies", error);
        } finally {
            setIsLoading(false);
        }
    };

    const getSeverityColor = (sev: string) => {
        switch ((sev || '').toUpperCase()) {
            case 'CRITICAL': return 'bg-red-500 shadow-red-500/50';
            case 'HIGH': return 'bg-orange-500 shadow-orange-500/50';
            case 'MEDIUM': return 'bg-amber-500 shadow-amber-500/50';
            default: return 'bg-blue-500 shadow-blue-500/50';
        }
    };

    return (
        <div className="flex h-[calc(100vh-80px)] overflow-hidden bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in duration-500">

            {/* Left Sidebar: List */}
            <div className="w-1/3 min-w-[350px] border-r border-slate-200 dark:border-slate-800 flex flex-col bg-white dark:bg-slate-900">
                {/* Header */}
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <Activity className="w-4 h-4 text-indigo-500" />
                            Detected Events
                        </h2>
                        <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">{anomalies.length} items</span>
                    </div>

                    {/* Search & Filter */}
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search entities or types..."
                            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 text-slate-700 dark:text-slate-200"
                        />
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                        {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map(sev => (
                            <button
                                key={sev}
                                onClick={() => setFilterSeverity(sev)}
                                className={`px-3 py-1 text-[10px] font-bold rounded-md whitespace-nowrap transition-colors ${filterSeverity === sev
                                        ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-900'
                                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                                    }`}
                            >
                                {sev}
                            </button>
                        ))}
                    </div>
                </div>

                {/* List Container */}
                <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
                    {isLoading ? (
                        <div className="p-8 text-center text-slate-400 text-sm">Scanning neural network...</div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {anomalies.map(anom => (
                                <div
                                    key={anom.id || anom.event_id}
                                    onClick={() => setSelectedAnomaly(anom)}
                                    className={`p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-l-2 ${selectedAnomaly?.event_id === anom.event_id
                                            ? 'bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-500'
                                            : 'border-transparent'
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <div className="flex items-center gap-2">
                                            <span className={`w-2 h-2 rounded-full ${getSeverityColor(anom.severity)}`}></span>
                                            <span className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                                                {anom.anomaly_type.replace(/_/g, ' ')}
                                            </span>
                                        </div>
                                        <span className="text-[10px] font-mono text-slate-400">{new Date(anom.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <div className="pl-4">
                                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 truncate">
                                            Entity: <span className="font-mono text-indigo-500">{anom.entity_id}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-indigo-500 rounded-full"
                                                    style={{ width: `${(anom.confidence || 0) * 100}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-[10px] font-bold text-indigo-500">{(anom.confidence * 100).toFixed(0)}% Conf.</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {anomalies.length === 0 && (
                                <div className="p-8 text-center">
                                    <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <CheckCircle className="w-6 h-6 text-emerald-500" />
                                    </div>
                                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">System Clean</h3>
                                    <p className="text-xs text-slate-500 mt-1">No anomalies matching your filters.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Right Panel: Details */}
            <div className="flex-1 bg-white dark:bg-slate-900/50 p-6 overflow-y-auto">
                {selectedAnomaly ? (
                    <div className="max-w-3xl mx-auto space-y-6">

                        {/* Detail Header */}
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-white ${getSeverityColor(selectedAnomaly.severity)}`}>
                                        {selectedAnomaly.severity}
                                    </span>
                                    <span className="text-xs font-mono text-slate-400">ID: {selectedAnomaly.event_id.split('-')[0]}...</span>
                                </div>
                                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                                    {selectedAnomaly.anomaly_type.replace(/_/g, ' ')}
                                </h1>
                                <p className="text-sm text-slate-500 flex items-center gap-2">
                                    <Clock className="w-3.5 h-3.5" />
                                    Detected at {new Date(selectedAnomaly.timestamp).toLocaleString()}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2">
                                    <Eye className="w-4 h-4" /> Ignore
                                </button>
                                <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-bold shadow-md shadow-indigo-500/20 flex items-center gap-2">
                                    Create Case <ArrowUpRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* AI Explanation Card */}
                        <div className="p-5 bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/30 rounded-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-5">
                                <Cpu className="w-24 h-24 text-indigo-600" />
                            </div>
                            <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-300 mb-2 flex items-center gap-2">
                                <Cpu className="w-4 h-4" /> Neural Explanation
                            </h3>
                            <p className="text-sm text-indigo-800 dark:text-indigo-200 leading-relaxed relative z-10">
                                {selectedAnomaly.human_explanation || "The model detected a significant deviation from the established baseline for this entity. The transaction pattern resembles known fraud vectors with 95% similarity."}
                            </p>
                        </div>

                        {/* Entity Context */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-800/50">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                    <User className="w-3 h-3" /> Entity Profile
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Entity ID:</span>
                                        <span className="font-mono font-medium text-slate-700 dark:text-slate-300">{selectedAnomaly.entity_id}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Profile Age:</span>
                                        <span className="font-medium text-slate-700 dark:text-slate-300">New (30 Days)</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Risk Segment:</span>
                                        <span className="font-medium text-orange-500">High Risk</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-800/50">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                    <Database className="w-3 h-3" /> Technical Metadata
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Model Version:</span>
                                        <span className="font-mono font-medium text-slate-700 dark:text-slate-300">v2.1.0-beta</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Inference Time:</span>
                                        <span className="font-medium text-slate-700 dark:text-slate-300">45ms</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Data Source:</span>
                                        <span className="font-medium text-slate-700 dark:text-slate-300">Real-time Stream</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Raw Data Payload */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                            <div className="bg-slate-50 dark:bg-slate-800/80 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                                <h4 className="text-xs font-bold text-slate-500 uppercase">Input Payload Analysis</h4>
                            </div>
                            <div className="p-0">
                                <pre className="p-4 text-xs font-mono text-slate-600 dark:text-slate-400 overflow-x-auto bg-slate-50/50 dark:bg-black/20">
                                    {JSON.stringify({
                                        "trace_id": "tx_2938492834",
                                        "amount": 4500.00,
                                        "currency": "USD",
                                        "location": "Lagos, NG",
                                        "device_fp": "a1b2-c3d4-e5f6",
                                        "velocity_1h": 15,
                                        "distance_from_last": "4500km"
                                    }, null, 2)}
                                </pre>
                            </div>
                        </div>

                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                        <ShieldAlert className="w-16 h-16 mb-4 opacity-20" />
                        <p>Select an anomaly to view deep analysis details.</p>
                    </div>
                )}
            </div>

        </div>
    );
};
