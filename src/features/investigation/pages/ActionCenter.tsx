import React, { useState } from 'react';
import {
    Inbox,
    CheckCircle,
    XCircle,
    Clock,
    AlertTriangle,
    ArrowRight,
    User,
    FileText,
    MoreHorizontal,
    Search,
    Filter,
    Gavel,
    Shield
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { investigationAPI, intelligenceAPI, dashboardAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';
import { Modal } from '../../../components/ui/Modal';

export const ApprovalInbox = () => {
    const { addToast } = useToast();
    const queryClient = useQueryClient();

    const { data: cases, isLoading } = useQuery({
        queryKey: ['investigation', 'cases', 'open'],
        queryFn: () => investigationAPI.getCases('OPEN'),
        select: (data) => data.map((c: any) => ({
            id: c.case_id,
            type: c.title.includes('Access') ? 'Access Request' : c.title.includes('Policy') ? 'Policy Change' : 'Investigation',
            subject: c.title,
            requester: 'User ' + (c.created_by_user || 'System').substring(0, 5), // Placeholder for username lookup
            urgency: c.priority,
            created: new Date(c.created_at).toLocaleString()
        }))
    });

    const mutation = useMutation({
        mutationFn: async ({ id, action }: { id: string, action: 'APPROVED' | 'REJECTED' }) => {
            await investigationAPI.addComment(id, `ACTION: ${action} by admin.`);
            if (action === 'REJECTED') {
                await investigationAPI.updateStatus(id, 'CLOSED');
            } else if (action === 'APPROVED') {
                await investigationAPI.updateStatus(id, 'RESOLVED');
            }
            return { id, action };
        },
        onSuccess: (data) => {
            addToast(`Request ${data.id} marked as ${data.action}`, data.action === 'APPROVED' ? 'success' : 'error');
            queryClient.invalidateQueries({ queryKey: ['investigation', 'cases'] });
        }
    });

    const handleAction = (id: string, action: 'APPROVED' | 'REJECTED') => {
        mutation.mutate({ id, action });
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
            <div className="px-8 py-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
                        <Inbox className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Approval Inbox</h1>
                        <p className="text-xs text-slate-500">Pending requests requiring your authorization</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {isLoading ? (
                            <div className="p-12 text-center text-slate-400">Loading cases...</div>
                        ) : !cases || cases.length === 0 ? (
                            <div className="p-12 text-center text-slate-500">
                                <CheckCircle className="w-12 h-12 mx-auto mb-4 text-emerald-500" />
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white">All caught up!</h3>
                                <p className="text-xs">No pending approvals found.</p>
                            </div>
                        ) : (
                            cases.map((app: any) => (
                                <div key={app.id} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between group">
                                    <div className="flex items-start gap-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${app.urgency === 'HIGH' ? 'bg-red-50 text-red-500' :
                                            app.urgency === 'MEDIUM' ? 'bg-amber-50 text-amber-500' :
                                                'bg-blue-50 text-blue-500'
                                            }`}>
                                            {app.type === 'Access Request' ? <User className="w-5 h-5" /> :
                                                app.type === 'Policy Change' ? <FileText className="w-5 h-5" /> :
                                                    <AlertTriangle className="w-5 h-5" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-sm font-bold text-slate-900 dark:text-white">{app.subject}</span>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${app.urgency === 'HIGH' ? 'bg-red-50 text-red-600 border-red-100' :
                                                    app.urgency === 'MEDIUM' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                        'bg-blue-50 text-blue-600 border-blue-100'
                                                    }`}>{app.urgency}</span>
                                            </div>
                                            <div className="flex items-center gap-4 text-xs text-slate-500">
                                                <span>ID: {app.id.substring(0, 8)}</span>
                                                <span>•</span>
                                                <span>Requester: {app.requester}</span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {app.created}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleAction(app.id, 'REJECTED')}
                                            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-400 transition-colors">
                                            Deny
                                        </button>
                                        <button
                                            onClick={() => handleAction(app.id, 'APPROVED')}
                                            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-lg shadow-indigo-500/20">
                                            Approve
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const PendingDecisions = () => {
    const { addToast } = useToast();
    const queryClient = useQueryClient();

    const { data: decisions, isLoading } = useQuery({
        queryKey: ['intelligence', 'feedback', 'pending'],
        queryFn: () => intelligenceAPI.getFeedbackQueue('PENDING'),
        select: (data) => data.map((d: any) => ({
            id: d.event_id || d.trace_id, // Fallback if property names differ
            title: `Anomaly: ${d.anomaly_type || 'Unknown Type'}`,
            impact: `${d.severity} Severity`,
            confidence: `${(d.confidence_score * 100).toFixed(0)}%`,
            recommended: d.confidence_score > 0.8 ? 'BLOCK' : 'INVESTIGATE'
        }))
    });

    const mutation = useMutation({
        mutationFn: async (id: string) => intelligenceAPI.submitFeedback(id, {
            human_label: 'TRUE_POSITIVE',
            status: 'LEARNED',
            internal_notes: 'Actioned via Pending Decisions Dashboard'
        }),
        onSuccess: () => {
            addToast(`Decision executed successfully`, 'success');
            queryClient.invalidateQueries({ queryKey: ['intelligence', 'feedback'] });
        },
        onError: () => addToast("Failed to submit decision", 'error')
    });

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
            <div className="px-8 py-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl text-emerald-600 dark:text-emerald-400">
                        <Gavel className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Pending Decisions</h1>
                        <p className="text-xs text-slate-500">Critical items requiring human judgment</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                {isLoading && <div className="col-span-full p-12 text-center text-slate-400">Loading decisions...</div>}

                {!isLoading && decisions?.map((dec: any) => (
                    <div key={dec.id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                                <AlertTriangle className="w-5 h-5 text-amber-500" />
                            </div>
                            <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded">
                                {dec.confidence} Confidence
                            </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{dec.title}</h3>
                        <p className="text-xs text-slate-500 mb-6">{dec.impact}</p>

                        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Rec: <span className="text-emerald-600">{dec.recommended}</span>
                            </div>
                            <button
                                onClick={() => mutation.mutate(dec.id)}
                                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 dark:text-slate-900 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-colors">
                                Execute <ArrowRight className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                ))}
                {!isLoading && (!decisions || decisions.length === 0) && (
                    <div className="col-span-full p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                        <Gavel className="w-12 h-12 mx-auto mb-4 text-emerald-500 opacity-50" />
                        <p>No pending decisions required.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export const SLAStatus = () => {
    const { data: stats, isLoading } = useQuery({
        queryKey: ['dashboard', 'stats'],
        queryFn: dashboardAPI.getStats
    });

    // Transform backend stats to SLA items
    const slaItems = stats ? [
        { service: 'Ingestion Success Rate', target: '99.9%', current: `${stats.ingestion_success_rate}%`, status: stats.ingestion_success_rate > 99 ? 'HEALTHY' : 'DEGRADED', percent: stats.ingestion_success_rate },
        { service: 'Confidence Calibration', target: '> 95%', current: `${stats.confidence_calibration.toFixed(1)}%`, status: stats.confidence_calibration > 95 ? 'HEALTHY' : 'DEGRADED', percent: stats.confidence_calibration },
        { service: 'Processing Velocity', target: '> 100 TPM', current: `${stats.velocity_tpm.toFixed(1)} TPM`, status: stats.velocity_tpm > 100 ? 'HEALTHY' : 'DEGRADED', percent: Math.min(100, (stats.velocity_tpm / 200) * 100) },
        { service: 'Risk Exposure', target: '< 5.0', current: stats.risk_exposure_index.toFixed(1), status: stats.risk_exposure_index < 5.0 ? 'HEALTHY' : 'DEGRADED', percent: Math.max(0, 100 - (stats.risk_exposure_index * 10)) },
    ] : [];

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
            <div className="px-8 py-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-amber-100 dark:bg-amber-900/30 rounded-xl text-amber-600 dark:text-amber-400">
                        <Clock className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Service Level Agreements</h1>
                        <p className="text-xs text-slate-500">Real-time performance against critical targets</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {isLoading ? <div className="col-span-full text-center p-8 text-slate-400">Loading metrics...</div> :
                        slaItems.map((sla, i) => (
                            <div key={i} className={`p-6 rounded-2xl border shadow-sm ${sla.status === 'HEALTHY' ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800' :
                                'bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/50'
                                }`}>
                                <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">{sla.service}</h3>
                                <div className="flex items-end justify-between">
                                    <span className={`text-2xl font-black ${sla.status === 'HEALTHY' ? 'text-slate-900 dark:text-white' : 'text-red-600 dark:text-red-400'
                                        }`}>{sla.current}</span>
                                    <span className="text-[10px] text-slate-400 font-mono mb-1">Target: {sla.target}</span>
                                </div>
                                <div className="mt-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                    <div className={`h-full rounded-full ${sla.status === 'HEALTHY' ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${sla.percent}%` }}></div>
                                </div>
                            </div>
                        ))}
                </div>

                {/* Detailed Table Placeholder */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white mb-4">Breach History (30 Days)</h3>
                    <div className="h-64 flex items-center justify-center text-slate-400 text-xs italic">
                        No breaches recorded in history.
                    </div>
                </div>
            </div>
        </div>
    );
};
