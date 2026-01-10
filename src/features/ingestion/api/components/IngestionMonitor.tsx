import React, { useState, useEffect } from 'react';
import {
    RefreshCcw, AlertCircle, CheckCircle, Clock, Edit2, X, Play, Eye, Maximize2, Minimize2
} from "lucide-react";
import { ingestionAPI } from "../../../../services/api";

interface IngestionEvent {
    trace_id: string;
    source_id: string;
    timestamp: string;
    status: string;
    amount: number;
    currency: string;
    error_message?: string;
    raw_payload: any;
}

interface IngestionMonitorProps {
    embedded?: boolean;
    initialFilters?: {
        startTime?: string;
        endTime?: string;
        searchQuery?: string;
    };
    autoFetch?: boolean;
}

export const IngestionMonitor: React.FC<IngestionMonitorProps> = ({
    embedded = false,
    initialFilters = {},
    autoFetch = true
}) => {
    const [events, setEvents] = useState<IngestionEvent[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<IngestionEvent | null>(null);
    const [editPayload, setEditPayload] = useState("");
    const [isRetryLoading, setIsRetryLoading] = useState(false);

    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [searchQuery, setSearchQuery] = useState(initialFilters.searchQuery || "");

    const fetchEvents = async () => {
        setLoading(true);
        try {
            // Pass status filter if it's not ALL
            const status = statusFilter !== "ALL" ? statusFilter : undefined;
            const data = await ingestionAPI.getEvents(
                50,
                status,
                initialFilters.startTime,
                initialFilters.endTime
            );
            setEvents(data);
        } catch (error) {
            console.error("Failed to fetch events", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (autoFetch) {
            fetchEvents();
            const interval = setInterval(fetchEvents, 10000);
            return () => clearInterval(interval);
        } else {
            fetchEvents(); // Initial fetch
        }
    }, [statusFilter, initialFilters.startTime, initialFilters.endTime]); // Re-fetch when filter changes

    // Client-side search filtering
    const filteredEvents = events.filter(event => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            event.trace_id.toLowerCase().includes(query) ||
            event.source_id.toLowerCase().includes(query) ||
            (event.error_message && event.error_message.toLowerCase().includes(query))
        );
    });

    const handleRetry = async (event: IngestionEvent) => {
        try {
            await ingestionAPI.retryTransaction(event.trace_id);
            // Refresh logic handled by re-fetching
            setTimeout(fetchEvents, 500);
        } catch (error) {
            console.error("Retry failed", error);
            alert("Retry failed to trigger");
        }
    };

    const openEditModal = (event: IngestionEvent) => {
        setSelectedEvent(event);
        setEditPayload(JSON.stringify(event.raw_payload, null, 2));
    };

    const handleInitialRetryIncludeUpdate = async () => {
        if (!selectedEvent) return;
        setIsRetryLoading(true);
        try {
            const parsedPayload = JSON.parse(editPayload);
            await ingestionAPI.retryTransaction(selectedEvent.trace_id, parsedPayload);
            setSelectedEvent(null);
            setTimeout(fetchEvents, 1000);
        } catch (error) {
            console.error("Update & Retry failed", error);
            alert("Failed to update and retry. Check JSON syntax.");
        } finally {
            setIsRetryLoading(false);
        }
    };

    const [isFullScreen, setIsFullScreen] = useState(false);

    const toggleFullScreen = () => {
        setIsFullScreen(!isFullScreen);
    };

    return (
        <div className="space-y-6">
            {/* Main Header - Hide if embedded */}
            {!embedded && !isFullScreen && (
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Clock className="w-6 h-6 text-indigo-500" />
                            Live Ingestion Stream
                        </h3>
                        <p className="text-sm text-slate-500 mt-1">Real-time tracking of transaction events and failures.</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
                        {/* Status Filter */}
                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                            {['ALL', 'SUCCESS', 'FAILED'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${statusFilter === status
                                        ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-3 flex-1 lg:flex-none">
                            {/* Search Input */}
                            <div className="relative flex-1 lg:w-64">
                                <input
                                    type="text"
                                    placeholder="Search Ref / Txn ID..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                                />
                                <svg className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                            </div>

                            <button
                                onClick={fetchEvents}
                                disabled={loading}
                                className="flex items-center justify-center w-10 h-10 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 shadow-sm"
                                title="Refresh Stream"
                            >
                                <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            </button>

                            <button
                                onClick={toggleFullScreen}
                                className="flex items-center justify-center w-10 h-10 bg-indigo-50 dark:bg-slate-800 border border-indigo-100 dark:border-slate-700 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-slate-700 transition-colors shadow-sm"
                                title="Maximize View"
                            >
                                <Maximize2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <div className={`
                ${isFullScreen
                    ? 'fixed inset-4 md:inset-10 z-[100] bg-white dark:bg-slate-950 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200'
                    : 'overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm relative'}
            `}>
                {isFullScreen && (
                    <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                        <div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Clock className="w-6 h-6 text-indigo-500" />
                                Live Ingestion Dashboard
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">Expanded view for monitoring transactions.</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                            {/* Controls in Modal Header */}
                            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                                {['ALL', 'SUCCESS', 'FAILED'].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => setStatusFilter(status)}
                                        className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${statusFilter === status
                                            ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm'
                                            : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>

                            <div className="relative flex-1 xl:w-64">
                                <input
                                    type="text"
                                    placeholder="Search Ref / Txn ID..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                                />
                                <svg className="w-4 h-4 absolute left-3 top-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={fetchEvents}
                                    className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"
                                    title="Refresh"
                                >
                                    <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                </button>
                                <button
                                    onClick={toggleFullScreen}
                                    className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors"
                                    title="Minimize"
                                >
                                    <Minimize2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className={`${isFullScreen ? 'flex-1 overflow-auto -mx-6 px-6' : ''}`}>

                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-[140px]">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Time</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Trace ID</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Amount</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-[30%]">Info</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right w-[120px]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredEvents.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-16 text-slate-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full">
                                                <RefreshCcw className="w-6 h-6 text-slate-300" />
                                            </div>
                                            <p>{loading ? "Loading transactions..." : "No transactions found."}</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredEvents.map((event) => (
                                    <tr key={event.trace_id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${event.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-900' :
                                                event.status === 'FAILED' ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-900/20 dark:border-rose-900' :
                                                    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:border-slate-700'
                                                }`}>
                                                {event.status === 'FAILED' ? <AlertCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                                                {event.status}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">
                                            {new Date(event.timestamp).toLocaleTimeString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-xs text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded select-all">
                                                {event.trace_id.substring(0, 8)}...
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white text-right whitespace-nowrap">
                                            {event.currency} {event.amount.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="max-w-[250px] truncate text-xs font-medium" title={event.error_message}>
                                                {event.error_message ? (
                                                    <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                                                        <AlertCircle className="w-4 h-4" />
                                                        {event.error_message}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-400">-</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end items-center gap-2">
                                                <button
                                                    onClick={() => openEditModal(event)}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                                                    title="View Details"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>

                                                {event.status === 'FAILED' && (
                                                    <button
                                                        onClick={() => handleRetry(event)}
                                                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                                                        title="Quick Retry"
                                                    >
                                                        <RefreshCcw className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Custom Modal Overlay */}
            {selectedEvent && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                                {selectedEvent.status === 'FAILED' ? 'Inspect & Retry Transaction' : 'Transaction Details'}
                            </h3>
                            <button onClick={() => setSelectedEvent(null)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-xs text-slate-500 uppercase tracking-wider block">Trace ID</span>
                                    <span className="font-mono text-slate-700 dark:text-slate-300">{selectedEvent.trace_id}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-slate-500 uppercase tracking-wider block">Source ID</span>
                                    <span className="font-mono text-slate-700 dark:text-slate-300">{selectedEvent.source_id}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-slate-500 uppercase tracking-wider block">Timestamp</span>
                                    <span className="text-slate-700 dark:text-slate-300">{new Date(selectedEvent.timestamp).toLocaleString()}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-slate-500 uppercase tracking-wider block">Amount</span>
                                    <span className="font-medium text-slate-900 dark:text-white">{selectedEvent.currency} {selectedEvent.amount.toLocaleString()}</span>
                                </div>
                            </div>

                            {selectedEvent.error_message && (
                                <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-700 text-xs font-medium flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                    {selectedEvent.error_message}
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Payload (JSON)</label>
                                <textarea
                                    value={editPayload}
                                    onChange={(e) => setEditPayload(e.target.value)}
                                    // Make read-only if success
                                    readOnly={selectedEvent.status === 'SUCCESS'}
                                    className={`w-full h-[200px] font-mono text-xs p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500
                                        ${selectedEvent.status === 'SUCCESS' ? 'opacity-75 cursor-default' : ''}`}
                                    spellCheck={false}
                                />
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                            <button
                                onClick={() => setSelectedEvent(null)}
                                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                            >
                                Close
                            </button>

                            {/* Only show Retry button if FAILED */}
                            {selectedEvent.status === 'FAILED' && (
                                <button
                                    onClick={handleInitialRetryIncludeUpdate}
                                    disabled={isRetryLoading}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-70"
                                >
                                    {isRetryLoading ? (
                                        <>
                                            <RefreshCcw className="w-4 h-4 animate-spin" /> Retrying...
                                        </>
                                    ) : (
                                        <>
                                            <Play className="w-4 h-4" /> Update & Retry
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
