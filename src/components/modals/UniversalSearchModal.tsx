import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Search, FileText, AlertTriangle, CreditCard, ChevronRight, User, ArrowRight } from 'lucide-react';
import { investigationAPI, transactionsAPI, intelligenceAPI } from '../../services/api';

interface UniversalSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate?: (path: string) => void;
}

export const UniversalSearchModal: React.FC<UniversalSearchModalProps> = ({ isOpen, onClose, onNavigate }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [debouncedQuery, setDebouncedQuery] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(query), 500);
        return () => clearTimeout(timer);
    }, [query]);

    useEffect(() => {
        if (debouncedQuery.length > 2) {
            performSearch();
        } else {
            setResults([]);
        }
    }, [debouncedQuery]);

    const performSearch = async () => {
        setIsLoading(true);
        try {
            // Parallel search across domains
            const [cases, anomalies, transactions] = await Promise.allSettled([
                investigationAPI.getCases(), // In real app, passes query
                intelligenceAPI.getFeedbackQueue(), // In real app, passes query
                transactionsAPI.getTransactions({ page: 1, limit: 5, search: debouncedQuery })
            ]);

            const combinedResults = [];

            // Process Cases
            if (cases.status === 'fulfilled') {
                const matchedCases = cases.value.filter((c: any) =>
                    c.title.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
                    c.case_id.toLowerCase().includes(debouncedQuery.toLowerCase())
                ).slice(0, 3);

                matchedCases.forEach((c: any) => combinedResults.push({
                    type: 'CASE',
                    id: c.case_id,
                    title: c.title,
                    subtitle: `Priority: ${c.priority} • Status: ${c.status}`,
                    icon: FileText,
                    color: 'text-blue-500 bg-blue-50'
                }));
            }

            // Process Anomalies
            if (anomalies.status === 'fulfilled') {
                const matchedAnoms = anomalies.value.filter((a: any) =>
                    (a.anomaly_type || 'Anomaly').toLowerCase().includes(debouncedQuery.toLowerCase()) ||
                    (a.event_id || '').toLowerCase().includes(debouncedQuery.toLowerCase())
                ).slice(0, 3);

                matchedAnoms.forEach((a: any) => combinedResults.push({
                    type: 'ANOMALY',
                    id: a.event_id || a.trace_id,
                    title: `Anomaly: ${a.anomaly_type || 'Unknown'}`,
                    subtitle: `Severity: ${a.severity} • Confidence: ${(a.confidence_score * 100).toFixed(0)}%`,
                    icon: AlertTriangle,
                    color: 'text-amber-500 bg-amber-50'
                }));
            }

            // Process Transactions
            if (transactions.status === 'fulfilled' && transactions.value.data) {
                transactions.value.data.forEach((t: any) => combinedResults.push({
                    type: 'TRANSACTION',
                    id: t.trace_id,
                    title: `Txn: ${t.amount_major} ${t.currency}`,
                    subtitle: `To: ${t.recipient_id} • Status: ${t.status}`,
                    icon: CreditCard,
                    color: 'text-emerald-500 bg-emerald-50'
                }));
            }

            setResults(combinedResults);

        } catch (error) {
            console.error("Search failed", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelect = (item: any) => {
        // Navigate logic would go here
        onClose();
        if (onNavigate) {
            if (item.type === 'CASE') onNavigate('case-inbox');
            if (item.type === 'ANOMALY') onNavigate('anomaly-overview');
            if (item.type === 'TRANSACTION') onNavigate('transaction-explorer');
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Universal Search"
            size="lg"
            footer={
                <div className="flex justify-between w-full text-xs text-slate-400">
                    <span>Press ESC to close</span>
                    <span>Search across Cases, Transactions, and Anomalies</span>
                </div>
            }
        >
            <div className="flex flex-col gap-4 min-h-[300px]">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        autoFocus
                        type="text"
                        className="w-full pl-12 pr-4 py-4 text-lg border-b border-slate-200 dark:border-slate-800 bg-transparent outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
                        placeholder="Search for anything (e.g., 'CASE-102', 'High Res Risk'...)"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    {isLoading && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                            <div className="w-5 h-5 border-2 border-slate-200 border-t-indigo-500 rounded-full animate-spin"></div>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto max-h-[400px]">
                    {results.length > 0 ? (
                        <div className="space-y-2">
                            {results.map((result, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSelect(result)}
                                    className="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl flex items-center gap-4 transition-colors group"
                                >
                                    <div className={`p-3 rounded-lg ${result.color}`}>
                                        <result.icon size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                            {result.title}
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500">{result.type}</span>
                                        </h4>
                                        <p className="text-xs text-slate-500">{result.subtitle}</p>
                                    </div>
                                    <ChevronRight className="text-slate-300 group-hover:text-slate-500 transition-colors" size={16} />
                                </button>
                            ))}
                        </div>
                    ) : (
                        debouncedQuery.length > 2 && !isLoading && (
                            <div className="text-center py-12 text-slate-400">
                                <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p>No results found for "{debouncedQuery}"</p>
                            </div>
                        )
                    )}

                    {debouncedQuery.length <= 2 && (
                        <div className="py-8">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 px-2">Recent Searches</h4>
                            {/* Placeholder Recents */}
                            <div className="space-y-1">
                                {['Payment Failure', 'User Admin', 'High Severity'].map(s => (
                                    <button key={s} onClick={() => setQuery(s)} className="w-full text-left px-3 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg flex items-center gap-2">
                                        <ClockIcon className="w-4 h-4 text-slate-300" /> {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

const ClockIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
);
