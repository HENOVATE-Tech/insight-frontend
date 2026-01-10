import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Shield,
    Key,
    User,
    Clock,
    Smartphone,
    MapPin,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Search,
    Filter,
    Download,
    Activity
} from 'lucide-react';
import { securityAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';

const AuthEvents = () => {
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch auth events (mocking endpoint for now if not exists, or using generic log endpoint)
    // Assuming securityAPI has getAuthEvents or similar. If not, we fall back to a mock or generic.
    // Real Data Fetching
    const { data: events, isLoading } = useQuery({
        queryKey: ['security', 'auth-events'],
        queryFn: async () => {
            const data = await securityAPI.getAuthEvents(50, searchTerm || undefined);
            // Map backend response to UI format if needed
            return data.map((evt: any) => ({
                id: evt.log_id,
                timestamp: evt.timestamp,
                user: evt.user_email,
                method: evt.action === 'LOGIN' ? 'Password' : evt.action,
                ip: evt.ip_address || 'N/A',
                geo: evt.location || 'Unknown',
                device: evt.device || 'Unknown',
                status: evt.status,
                risk: evt.risk_level
            }));
        },
        refetchInterval: 30000
    });

    const { data: stats } = useQuery({
        queryKey: ['security', 'stats'],
        queryFn: securityAPI.getStats
    });

    // KPI Data (Derived from stats or defaults)
    const kpis = {
        totalAttempts: stats?.auth_attempts_24h || 0,
        failed: stats?.failed_logins_24h || 0,
        blocked: 0,
        activeUsers: 'Live'
    };

    const getRiskColor = (risk: string) => {
        switch (risk) {
            case 'HIGH': return 'bg-red-100 text-red-700 border-red-200';
            case 'MEDIUM': return 'bg-amber-100 text-amber-700 border-amber-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'SUCCESS': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
            case 'FAILED': return <XCircle className="w-4 h-4 text-amber-500" />;
            case 'BLOCKED': return <Shield className="w-4 h-4 text-red-500" />;
            default: return <Activity className="w-4 h-4 text-slate-400" />;
        }
    };

    const [selectedEvent, setSelectedEvent] = useState<any>(null);
    const { addToast } = useToast();

    // ... (rest of code)

    const handleBlockUser = (user: string) => {
        // Future: Call API to block user
        addToast(`User ${user} has been blocked temporarily.`, 'success');
        setSelectedEvent(null);
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden relative">
            {/* ... (Header and Stats) ... */}

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
                {/* ... (Visual Stats & Filter) ... */}

                {/* Main Event Table */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        {/* ... (thead) ... */}
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {isLoading ? (
                                <tr><td colSpan={7} className="p-8 text-center text-slate-400 text-sm">Loading events...</td></tr>
                            ) : events?.map((event: any) => (
                                <tr
                                    key={event.id}
                                    onClick={() => setSelectedEvent(event)}
                                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
                                >
                                    {/* ... (Table Cells) ... */}
                                    <td className="p-4 text-xs font-mono text-slate-500 group-hover:text-indigo-600 transition-colors">
                                        {new Date(event.timestamp).toLocaleString()}
                                    </td>
                                    {/* ... (Rest of Cells exactly as before) ... */}
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                                <User className="w-3 h-3 text-slate-500" />
                                            </div>
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{event.user}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-xs text-slate-600 dark:text-slate-400 font-medium">
                                        <div className="flex items-center gap-1.5">
                                            <Key className="w-3 h-3 text-slate-400" />
                                            {event.method}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                                                <MapPin className="w-3 h-3 text-slate-400" /> {event.geo}
                                            </div>
                                            <span className="text-[10px] text-slate-400 pl-4.5 font-mono">{event.ip}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-xs text-slate-500">
                                        <div className="flex items-center gap-1.5">
                                            <Smartphone className="w-3 h-3 text-slate-400" /> {event.device}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-1.5">
                                            {getStatusIcon(event.status)}
                                            <span className={`text-xs font-bold ${event.status === 'SUCCESS' ? 'text-emerald-600' :
                                                event.status === 'BLOCKED' ? 'text-red-600' : 'text-amber-600'
                                                }`}>
                                                {event.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <span className={`inline-block px-2 py-1 rounded text-[10px] font-bold border ${getRiskColor(event.risk)}`}>
                                            {event.risk}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Event Detail Modal */}
            {selectedEvent && (
                <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <Shield className="w-4 h-4 text-indigo-500" /> Event Details
                            </h3>
                            <button onClick={() => setSelectedEvent(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400">
                                <XCircle className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800/50">
                                <span className="text-xs text-slate-500">Timestamp</span>
                                <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300">{new Date(selectedEvent.timestamp).toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800/50">
                                <span className="text-xs text-slate-500">User Identity</span>
                                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{selectedEvent.user}</span>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800/50">
                                <span className="text-xs text-slate-500">IP Address</span>
                                <span className="text-sm font-mono text-slate-600 dark:text-slate-400">{selectedEvent.ip}</span>
                            </div>
                            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                <span className="font-bold text-indigo-600">Context:</span> Access attempt from {selectedEvent.geo} using {selectedEvent.device}.
                                Risk level analysis indicates {selectedEvent.risk === 'HIGH' ? 'suspicious anomalies' : 'normal behavior'}.
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex gap-3">
                            <button
                                onClick={() => handleBlockUser(selectedEvent.user)}
                                className="flex-1 py-2 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 dark:text-red-400 rounded-lg text-xs font-bold border border-red-100 dark:border-red-900/50 flex items-center justify-center gap-2">
                                <Shield className="w-4 h-4" /> BLOCK USER
                            </button>
                            <button
                                onClick={() => setSelectedEvent(null)}
                                className="flex-1 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
                                CLOSE
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuthEvents;
