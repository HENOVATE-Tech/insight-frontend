import React, { useState, useEffect } from 'react';
import { X, Search, ShieldCheck, FileText, Lock, ArrowRight, History, Clock, Filter, AlertTriangle, CheckCircle2, Gavel } from 'lucide-react';
import { auditAPI, complianceAPI } from '../../services/api';

interface AuditSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (tab: string, params?: any) => void;
}

export const AuditSearchModal: React.FC<AuditSearchModalProps> = ({ isOpen, onClose, onNavigate }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<{ type: 'LOG' | 'POLICY', data: any }[]>([]);
    const [loading, setLoading] = useState(false);
    const [recentSearches, setRecentSearches] = useState<string[]>(['LOGIN_FAILURE_ADMIN', 'KYC_POLICY_REVISION', 'DATA_EXPORT_LOGS']);

    useEffect(() => {
        if (!isOpen) {
            setQuery('');
            setResults([]);
        }
    }, [isOpen]);

    const handleSearch = async (searchQuery: string) => {
        if (!searchQuery.trim()) return;
        setLoading(true);
        try {
            const [logs, policies] = await Promise.all([
                auditAPI.getLogs({ limit: 10 }),
                complianceAPI.getPolicies()
            ]);

            const filteredLogs = logs.filter((l: any) =>
                l.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                l.user_id?.toLowerCase().includes(searchQuery.toLowerCase())
            ).map((l: any) => ({ type: 'LOG', data: l }));

            const filteredPolicies = policies.filter((p: any) =>
                p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.category?.toLowerCase().includes(searchQuery.toLowerCase())
            ).map((p: any) => ({ type: 'POLICY', data: p }));

            setResults([...filteredPolicies, ...filteredLogs].slice(0, 8) as any);
        } catch (e) {
            console.error("Search failed", e);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Search Header */}
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4 bg-slate-50/50 dark:bg-slate-800/50">
                    <div className="bg-amber-600 p-2 rounded-lg text-white shadow-lg shadow-amber-500/20">
                        <ShieldCheck size={20} />
                    </div>
                    <div className="flex-1 relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            autoFocus
                            type="text"
                            placeholder="Search Audit Logs, Users, or Policies..."
                            className="w-full pl-10 pr-4 py-2.5 bg-transparent border-none focus:ring-0 text-slate-900 dark:text-white font-medium text-base"
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                if (e.target.value.length > 2) handleSearch(e.target.value);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSearch(query);
                                if (e.key === 'Escape') onClose();
                            }}
                        />
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-400">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {query.length === 0 ? (
                        <div className="p-6">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                <History size={12} /> Audit History
                            </h4>
                            <div className="grid grid-cols-1 gap-2">
                                {recentSearches.map((s, i) => (
                                    <button
                                        key={i}
                                        onClick={() => { setQuery(s); handleSearch(s); }}
                                        className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all group text-left"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-amber-100 dark:group-hover:bg-amber-900 group-hover:text-amber-600 transition-colors">
                                            <Clock size={16} />
                                        </div>
                                        <span className="font-bold text-sm text-slate-700 dark:text-slate-300">{s}</span>
                                        <ArrowRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-amber-500" />
                                    </button>
                                ))}
                            </div>

                            <div className="mt-8">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                    <Filter size={12} /> Quick Actions
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    <button onClick={() => { onNavigate('audit-readiness'); onClose(); }} className="px-4 py-2 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg text-xs font-bold hover:bg-amber-100 transition-colors flex items-center gap-2">
                                        <Gavel size={14} /> Audit readiness
                                    </button>
                                    <button onClick={() => { onNavigate('policy-enforcement'); onClose(); }} className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center gap-2">
                                        <Lock size={14} /> Enforcement
                                    </button>
                                    <button onClick={() => { onNavigate('security-monitor'); onClose(); }} className="px-4 py-2 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg text-xs font-bold hover:bg-rose-100 transition-colors flex items-center gap-2">
                                        <AlertTriangle size={14} /> Threat Monitoring
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-2 space-y-1">
                            {loading ? (
                                <div className="p-12 flex flex-col items-center justify-center gap-4">
                                    <div className="w-8 h-8 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
                                    <p className="text-sm font-bold text-slate-400">Querying Governance Engine...</p>
                                </div>
                            ) : results.length > 0 ? (
                                results.map((res, i) => (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            onNavigate(res.type === 'POLICY' ? 'policy-enforcement' : 'audit-readiness');
                                            onClose();
                                        }}
                                        className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all group relative overflow-hidden text-left"
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${res.type === 'POLICY' ? 'bg-indigo-100 text-indigo-600' : 'bg-amber-100 text-amber-600'}`}>
                                            {res.type === 'POLICY' ? <Lock size={20} /> : <FileText size={20} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h5 className="font-black text-slate-900 dark:text-white truncate">
                                                    {res.type === 'POLICY' ? res.data.name : res.data.action}
                                                </h5>
                                                <span className={`text-[9px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded border bg-slate-50 border-slate-100 text-slate-500`}>
                                                    {res.type}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 font-medium truncate">
                                                {res.type === 'POLICY' ? res.data.category : `User: ${res.data.user_id}`} • {res.type === 'POLICY' ? res.data.status : new Date(res.data.created_at).toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-amber-500 font-black uppercase mt-1">Review →</div>
                                        </div>
                                        {/* Hover Indicator */}
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-600 -translate-x-full group-hover:translate-x-0 transition-transform" />
                                    </button>
                                ))
                            ) : (
                                <div className="p-12 text-center">
                                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Search size={24} className="text-slate-300" />
                                    </div>
                                    <h4 className="font-black text-slate-900 dark:text-white">No matches found</h4>
                                    <p className="text-sm text-slate-500 mt-1 max-w-[240px] mx-auto leading-relaxed">We couldn't find any governance records for "{query}".</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <div className="flex items-center gap-1.5"><kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-sm">Enter</kbd> to search</div>
                        <div className="flex items-center gap-1.5"><kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-sm">Esc</kbd> to close</div>
                    </div>
                    <button
                        onClick={() => { onNavigate('audit-readiness'); onClose(); }}
                        className="text-xs font-black text-amber-600 hover:text-amber-700 flex items-center gap-1 transition-colors uppercase tracking-widest"
                    >
                        Go to Audit Hub <ArrowRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};
