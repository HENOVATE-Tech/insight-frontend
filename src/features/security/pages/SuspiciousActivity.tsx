import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Activity,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Bell,
    TrendingUp,
    ShieldAlert,
    Clock,
    User,
    ArrowRight
} from 'lucide-react';
import { securityAPI } from '../../../services/api';

interface SuspiciousActivityProps {
    onNavigate?: (view: string) => void;
}

const SuspiciousActivity: React.FC<SuspiciousActivityProps> = ({ onNavigate }) => {
    // Mock Data Fetching
    // Real Data Fetching
    const { data: alerts, isLoading } = useQuery({
        queryKey: ['security', 'alerts'],
        queryFn: async () => {
            const data = await securityAPI.getSuspiciousActivity(20);
            return data.map((item: any) => ({
                id: item.event_id,
                type: item.description, // using description as type/title
                user: item.affected_user || 'Unknown',
                severity: item.severity,
                confidence: item.confidence,
                status: item.status,
                timestamp: item.timestamp
            }));
        },
        refetchInterval: 15000
    });

    const { data: stats } = useQuery({
        queryKey: ['security', 'stats'],
        queryFn: securityAPI.getStats
    });

    const kpis = {
        active: stats?.active_threats || 0,
        highSev: alerts?.filter((a: any) => a.severity === 'HIGH').length || 0,
        unresolved: alerts?.filter((a: any) => a.status !== 'RESOLVED').length || 0,
        mttr: 'N/A' // Need a backend metric for this
    };

    const getSeverityStyle = (sev: string) => {
        switch (sev) {
            case 'HIGH': return 'bg-red-500 text-white border-red-600 shadow-red-500/30';
            case 'MEDIUM': return 'bg-amber-500 text-white border-amber-600 shadow-amber-500/30';
            case 'LOW': return 'bg-blue-500 text-white border-blue-600 shadow-blue-500/30';
            default: return 'bg-slate-500 text-white';
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'OPEN': return 'text-red-600 bg-red-50 border-red-100';
            case 'INVESTIGATING': return 'text-amber-600 bg-amber-50 border-amber-100';
            case 'RESOLVED': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
            default: return 'text-slate-600';
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/20">
                        <ShieldAlert className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Suspicious Activity</h1>
                        <p className="text-xs text-slate-500 font-medium">Real-time Threat Monitoring</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-full animate-pulse">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <span className="text-[10px] font-bold text-red-600 dark:text-red-400">LIVE MONITORING ACTIVE</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">

                {/* Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                        <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Bell className="w-16 h-16 text-red-500" />
                        </div>
                        <div className="relative z-10">
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Active Alerts</p>
                            <h2 className="text-3xl font-black text-slate-800 dark:text-white">{kpis.active}</h2>
                            <p className="text-[10px] font-bold text-red-500 mt-1">+2 since last hour</p>
                        </div>
                    </div>

                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                        <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <ShieldAlert className="w-16 h-16 text-amber-500" />
                        </div>
                        <div className="relative z-10">
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">High Severity</p>
                            <h2 className="text-3xl font-black text-amber-500">{kpis.highSev}</h2>
                            <p className="text-[10px] font-bold text-slate-400 mt-1">Requires immediate attention</p>
                        </div>
                    </div>

                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                        <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Clock className="w-16 h-16 text-blue-500" />
                        </div>
                        <div className="relative z-10">
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Avg MTTR</p>
                            <h2 className="text-3xl font-black text-blue-500">{kpis.mttr}</h2>
                            <p className="text-[10px] font-bold text-emerald-500 mt-1">↓ 15% improvement</p>
                        </div>
                    </div>

                    <div className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl text-white shadow-lg overflow-hidden flex flex-col justify-center items-center text-center">
                        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mb-2 backdrop-blur-sm">
                            <TrendingUp className="w-6 h-6 text-emerald-400" />
                        </div>
                        <h3 className="font-bold text-sm">Risk Score Trend</h3>
                        <p className="text-[10px] text-slate-400 mt-1">Stable at Low Levels</p>
                    </div>
                </div>

                {/* Main Content Grid: Feed + Details Panel logic could be added, just Feed for now as per minimal req */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <Activity className="w-4 h-4 text-slate-400" />
                            Alert Feed
                        </h3>
                        <div className="flex gap-2">
                            {['HIGH', 'MEDIUM', 'LOW'].map(sev => (
                                <span key={sev} className="text-[10px] font-bold px-2 py-1 rounded bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 text-slate-500 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700">
                                    {sev}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {alerts?.map((alert: any) => (
                            <div
                                key={alert.id}
                                onClick={() => onNavigate && onNavigate('investigation-overview')}
                                className="p-4 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-all flex items-start gap-4 group cursor-pointer border-l-2 border-transparent hover:border-indigo-500"
                            >
                                <div className={`shrink-0 w-2 h-2 mt-2 rounded-full ${alert.status === 'OPEN' ? 'bg-red-500 animate-pulse' : 'bg-slate-300'}`}></div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                            {alert.type}
                                            <span className="text-[10px] font-normal text-slate-400 font-mono">#{alert.id}</span>
                                        </h4>
                                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {new Date(alert.timestamp).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
                                        <span className="flex items-center gap-1">
                                            <User className="w-3 h-3" /> {alert.user}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-sm border ${getSeverityStyle(alert.severity)}`}>
                                            {alert.severity}
                                        </span>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusStyle(alert.status)}`}>
                                            {alert.status}
                                        </span>
                                        <span className="text-[10px] font-bold text-slate-400 ml-auto">
                                            Confidence: {alert.confidence}%
                                        </span>
                                    </div>
                                </div>

                                <div className="self-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (onNavigate) onNavigate('investigation-overview');
                                        }}
                                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-indigo-600">
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-center">
                        <button className="text-xs font-bold text-indigo-600 hover:text-indigo-700">LOAD MORE HITS</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SuspiciousActivity;
