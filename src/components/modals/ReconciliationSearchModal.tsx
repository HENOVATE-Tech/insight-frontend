import React, { useState, useEffect } from 'react';
import { X, Search, Scale, FileText, Database, ArrowRight, History, Clock, Filter, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { reconAPI } from '../../services/api';

interface ReconciliationSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (tab: string, params?: any) => void;
}

export const ReconciliationSearchModal: React.FC<ReconciliationSearchModalProps> = ({ isOpen, onClose, onNavigate }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [recentSearches, setRecentSearches] = useState<string[]>(['BATCH_2024_001', 'TXN_9921_AF', 'LEDGER_SYNC_04']);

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
            const data = await reconAPI.getTransactions();
            const filtered = data.filter((t: any) =>
                t.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.source?.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setResults(filtered.slice(0, 5));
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
                    <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg shadow-blue-500/20">
                        <Scale size={20} />
                    </div>
                    <div className="flex-1 relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            autoFocus
                            type="text"
                            placeholder="Search Transaction ID, Batch ID, or Source..."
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
                                <History size={12} /> Recent Explorations
                            </h4>
                            <div className="grid grid-cols-1 gap-2">
                                {recentSearches.map((s, i) => (
                                    <button
                                        key={i}
                                        onClick={() => { setQuery(s); handleSearch(s); }}
                                        className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all group text-left"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-blue-100 dark:group-hover:bg-blue-900 group-hover:text-blue-600 transition-colors">
                                            <Clock size={16} />
                                        </div>
                                        <span className="font-bold text-sm text-slate-700 dark:text-slate-300">{s}</span>
                                        <ArrowRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-blue-500" />
                                    </button>
                                ))}
                            </div>

                            <div className="mt-8">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                    <Filter size={12} /> Quick Filters
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    <button onClick={() => { onNavigate('recon-engine'); onClose(); }} className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center gap-2">
                                        <Database size={14} /> Active Batches
                                    </button>
                                    <button onClick={() => { onNavigate('recon-engine'); onClose(); }} className="px-4 py-2 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg text-xs font-bold hover:bg-rose-100 transition-colors flex items-center gap-2">
                                        <AlertTriangle size={14} /> Failed Matches
                                    </button>
                                    <button onClick={() => { onNavigate('recon-engine'); onClose(); }} className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors flex items-center gap-2">
                                        <CheckCircle2 size={14} /> Completed Cycles
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-2 space-y-1">
                            {loading ? (
                                <div className="p-12 flex flex-col items-center justify-center gap-4">
                                    <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                                    <p className="text-sm font-bold text-slate-400">Searching Neural Engine...</p>
                                </div>
                            ) : results.length > 0 ? (
                                results.map((res, i) => (
                                    <button
                                        key={i}
                                        onClick={() => { onNavigate('recon-engine'); onClose(); }}
                                        className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all group group relative overflow-hidden"
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${res.status === 'MATCHED' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                            {res.status === 'MATCHED' ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h5 className="font-black text-slate-900 dark:text-white truncate">{res.id}</h5>
                                                <span className={`text-[9px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded border ${res.status === 'MATCHED' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-rose-50 border-rose-100 text-rose-700'}`}>
                                                    {res.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 font-medium truncate">{res.source} • {res.currency} {res.bankAmount?.toLocaleString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xs font-bold text-slate-400">{new Date(res.date).toLocaleDateString()}</div>
                                            <div className="text-[10px] text-blue-500 font-black uppercase mt-1">Investigate →</div>
                                        </div>
                                        {/* Hover Indicator */}
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 -translate-x-full group-hover:translate-x-0 transition-transform" />
                                    </button>
                                ))
                            ) : (
                                <div className="p-12 text-center">
                                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Search size={24} className="text-slate-300" />
                                    </div>
                                    <h4 className="font-black text-slate-900 dark:text-white">No matches found</h4>
                                    <p className="text-sm text-slate-500 mt-1 max-w-[240px] mx-auto leading-relaxed">We couldn't find any results for "{query}". Try searching for a different ID.</p>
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
                        onClick={() => { onNavigate('recon-engine'); onClose(); }}
                        className="text-xs font-black text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors uppercase tracking-widest"
                    >
                        Go to Engine <ArrowRight size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};
