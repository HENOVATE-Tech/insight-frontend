import React, { useState, useEffect } from 'react';
import {
    AlertTriangle, Brain, CheckCircle, ChevronRight, Filter,
    Search, ShieldAlert, Sparkles, UserCheck, XCircle,
    ArrowRightLeft, FileText, Globe, Landmark, Scale, Zap
} from 'lucide-react';
import { reconAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';
import { Card } from '../../../components/ui/Card';

/**
 * Reconciliation Exceptions Investigation Page
 * -------------------------------------------
 * Features:
 * - REAL Backend Integration for Exceptions
 * - AI-Suggestion Confidence Visualization
 * - "Sovereign-Scale" Audit Controls
 * - Human-in-the-loop Resolution (Approve/Reject)
 */
export const ReconciliationExceptions: React.FC = () => {
    const [exceptions, setExceptions] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedException, setSelectedException] = useState<any>(null);
    const [filterStatus, setFilterStatus] = useState('OPEN');
    const { addToast } = useToast();

    useEffect(() => {
        fetchExceptions();
    }, []);

    const fetchExceptions = async () => {
        try {
            setIsLoading(true);
            const data = await reconAPI.getExceptions();
            setExceptions(data);
        } catch (e) {
            addToast('error', { title: 'Fetch Failed', message: 'Unable to load exceptions queue.' } as any);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResolve = async (action: string, candidateId?: string) => {
        if (!selectedException) return;

        try {
            addToast('info', { title: 'Processing', message: 'Committing resolution decision...' } as any);
            await reconAPI.resolveException(
                selectedException.exception_id,
                action,
                { candidate_id: candidateId }
            );

            addToast('success', { title: 'Resolved', message: 'Exception history updated and matching committed.' } as any);
            setSelectedException(null);
            fetchExceptions();
        } catch (e) {
            addToast('error', { title: 'Resolution Error', message: 'Failed to commit decision.' } as any);
        }
    };

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex justify-between items-end">
                <div>
                    <div className="flex items-center gap-2 text-indigo-600 mb-1">
                        <Scale className="w-5 h-5" />
                        <span className="text-xs font-black uppercase tracking-[0.2em]">Autonomous Investigation</span>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Reconciliation Exceptions</h1>
                    <p className="text-slate-500 mt-2 font-medium">Resolving discrepancies across the Enterprise Chain of Trust.</p>
                </div>

                <div className="flex gap-4">
                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shadow-inner font-bold text-sm">
                        <button
                            onClick={() => setFilterStatus('OPEN')}
                            className={`px-4 py-2 rounded-lg transition-all ${filterStatus === 'OPEN' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                        >
                            Open Bureau
                        </button>
                        <button
                            onClick={() => setFilterStatus('RESOLVED')}
                            className={`px-4 py-2 rounded-lg transition-all ${filterStatus === 'RESOLVED' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                        >
                            Resolved
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8">
                {/* List of Exceptions */}
                <div className="col-span-12 xl:col-span-7 space-y-4">
                    <Card className="p-0 overflow-hidden border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50">
                        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-500" />
                                Pending Investigations ({exceptions.length})
                            </span>
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search Ref / Amount..."
                                    className="pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500/20 outline-none w-64"
                                />
                            </div>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {isLoading ? (
                                <div className="p-20 text-center"><Zap className="w-12 h-12 text-slate-200 mx-auto animate-pulse mb-4" /><p className="text-slate-400 font-bold">Consulting Intelligence Bureau...</p></div>
                            ) : exceptions.length === 0 ? (
                                <div className="p-20 text-center text-slate-400 font-medium">No unresolved exceptions found. Clear Bureau.</div>
                            ) : (
                                exceptions.map((exc) => (
                                    <div
                                        key={exc.exception_id}
                                        onClick={() => setSelectedException(exc)}
                                        className={`p-6 cursor-pointer transition-all hover:bg-slate-50 group ${selectedException?.exception_id === exc.exception_id ? 'bg-indigo-50/50 border-l-4 border-indigo-600' : 'bg-transparent'}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-5">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${exc.side === 'BANK' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}>
                                                    {exc.side === 'BANK' ? <Landmark className="w-6 h-6" /> : <Scale className="w-6 h-6" />}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="font-bold text-slate-900 text-lg uppercase tracking-tight">{exc.reference || 'SYSTEM_REF'}</h4>
                                                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-900 text-white uppercase">{exc.side}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-1.5">
                                                        <span className="text-xs font-bold text-slate-400">{new Date(exc.transaction_date).toLocaleDateString()}</span>
                                                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                        <span className="text-xs font-black text-rose-600 uppercase tracking-widest">{exc.failure_reason.replace('_', ' ')}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-right flex flex-col items-end gap-2">
                                                <div className="text-2xl font-black text-slate-900 leading-none">{exc.amount.toLocaleString()}</div>
                                                {exc.top_suggestion_score > 0 && (
                                                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-600 text-white rounded-full animate-in slide-in-from-right-4 duration-500">
                                                        <Brain className="w-3.5 h-3.5" />
                                                        <span className="text-[10px] font-black uppercase">AI Match: {Math.round(exc.top_suggestion_score * 100)}%</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>

                {/* Detailed Investigation Panel */}
                <div className="col-span-12 xl:col-span-5">
                    {selectedException ? (
                        <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-300">
                            {/* Record Header */}
                            <Card className="p-6 border-slate-200 dark:border-slate-800 bg-slate-900 text-white overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12"><Scale className="w-24 h-24" /></div>
                                <div className="relative z-10">
                                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <ShieldAlert className="w-3.5 h-3.5" /> Forensic Context
                                    </h3>
                                    <h2 className="text-3xl font-black tracking-tight">{selectedException.reference}</h2>
                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                                            <p className="text-[10px] text-slate-400 font-bold uppercase">Reported Amount</p>
                                            <p className="text-xl font-black">{selectedException.amount.toLocaleString()}</p>
                                        </div>
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                                            <p className="text-[10px] text-slate-400 font-bold uppercase">Ingestion Batch</p>
                                            <p className="text-sm font-mono truncate">{selectedException.batch_id}</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            {/* AI Recommendations */}
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                                        <Brain className="w-4 h-4 text-indigo-600" />
                                        Intelligence Candidates
                                    </h3>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Non-Binding Suggestions</span>
                                </div>

                                {selectedException.ai_suggestions && selectedException.ai_suggestions.length > 0 ? (
                                    selectedException.ai_suggestions.map((sug: any, idx: number) => (
                                        <Card key={idx} className="p-5 border-indigo-100 bg-indigo-50/20 group hover:border-indigo-400 transition-all cursor-default">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-white border border-indigo-100 flex items-center justify-center text-indigo-600 font-black text-xs shadow-sm">
                                                        {Math.round(sug.score * 100)}%
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-black text-slate-800 uppercase tracking-tight">{sug.candidate_ref}</p>
                                                        <p className="text-[10px] text-slate-500 font-medium">Trace ID: {sug.candidate_id.substring(0, 12)}...</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleResolve('APPROVE_SUGGESTION', sug.candidate_id)}
                                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                                                >
                                                    <CheckCircle className="w-3.5 h-3.5" /> Approve Match
                                                </button>
                                            </div>
                                            <div className="p-3 bg-white/50 rounded-lg border border-indigo-50 text-xs text-indigo-800 font-medium italic">
                                                "{sug.reason}"
                                            </div>
                                        </Card>
                                    ))
                                ) : (
                                    <Card className="p-10 text-center text-slate-400 font-medium border-dashed border-2">
                                        No strong candidates found. Requires manual audit discovery.
                                    </Card>
                                )}
                            </div>

                            {/* Manual Override Actions */}
                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                                <button
                                    onClick={() => handleResolve('IGNORE')}
                                    className="p-4 bg-white border border-slate-200 rounded-xl hover:bg-rose-50 hover:border-rose-200 text-left group transition-all"
                                >
                                    <div className="bg-slate-100 w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 mb-3 group-hover:bg-rose-100 group-hover:text-rose-600"><XCircle className="w-5 h-5" /></div>
                                    <div className="font-black text-slate-800 text-sm uppercase tracking-tight">Post Default</div>
                                    <div className="text-[10px] text-slate-400 mt-1 font-bold">Write-off variance to general ledger</div>
                                </button>
                                <button className="p-4 bg-white border border-slate-200 rounded-xl hover:bg-amber-50 hover:border-amber-200 text-left group transition-all">
                                    <div className="bg-slate-100 w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 mb-3 group-hover:bg-amber-100 group-hover:text-amber-600"><AlertTriangle className="w-5 h-5" /></div>
                                    <div className="font-black text-slate-800 text-sm uppercase tracking-tight">Dispute Flow</div>
                                    <div className="text-[10px] text-slate-400 mt-1 font-bold">Escalate to External Clearing House</div>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center p-20 text-center space-y-4 border-2 border-dashed border-slate-100 rounded-3xl">
                            <div className="p-6 bg-slate-50 rounded-full animate-bounce duration-3000">
                                <Search className="w-12 h-12 text-slate-300" />
                            </div>
                            <h3 className="font-black text-slate-900 text-xl tracking-tight">Select an Exception</h3>
                            <p className="text-slate-400 text-sm font-medium">Click on an item from the bureau list to launch the Forensic AI Researcher.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
