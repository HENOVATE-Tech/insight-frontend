import React from 'react';
import { ShieldCheck, History, AlertTriangle, FileCheck, X, ArrowRight } from 'lucide-react';

interface IngestDiffModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    recipe: Array<{ id: string, description: string }>;
    mappingsCount: number;
    isLoading: boolean;
}

export const IngestDiffModal: React.FC<IngestDiffModalProps> = ({ isOpen, onClose, onConfirm, recipe, mappingsCount, isLoading }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
            <div className="relative bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl max-w-2xl w-full p-10 border border-indigo-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                <div className="absolute top-0 right-0 p-10 opacity-[0.03] text-indigo-500 pointer-events-none">
                    <ShieldCheck size={280} />
                </div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Final Ingestion Summary</h2>
                            <p className="text-slate-500 font-medium mt-1">Verify your changes before committing to production.</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                            <X size={24} className="text-slate-400" />
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-10">
                        <div className="bg-indigo-50/50 dark:bg-indigo-900/10 p-6 rounded-3xl border border-indigo-100 dark:border-indigo-900/20">
                            <div className="flex items-center gap-3 mb-4 text-indigo-600 dark:text-indigo-400">
                                <History size={20} strokeWidth={2.5} />
                                <span className="text-xs font-black uppercase tracking-widest">Cleaning Operations</span>
                            </div>
                            <div className="space-y-3 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                                {recipe.length > 0 ? recipe.map((step, i) => (
                                    <div key={i} className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                        {step.description}
                                    </div>
                                )) : (
                                    <div className="text-sm text-slate-400 font-medium italic">No cleaning rules applied.</div>
                                )}
                            </div>
                        </div>

                        <div className="bg-emerald-50/50 dark:bg-emerald-900/10 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-900/20">
                            <div className="flex items-center gap-3 mb-4 text-emerald-600 dark:text-emerald-400">
                                <FileCheck size={20} strokeWidth={2.5} />
                                <span className="text-xs font-black uppercase tracking-widest">Schema Mapping</span>
                            </div>
                            <div className="text-center py-4">
                                <div className="text-4xl font-black text-emerald-600 dark:text-emerald-400 mb-1">{mappingsCount}</div>
                                <div className="text-xs font-black text-emerald-700/60 uppercase tracking-widest">Columns Mapped</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900/10 p-4 rounded-2xl border border-amber-100 dark:border-amber-900/20 flex gap-4 mb-10">
                        <div className="p-2 bg-white dark:bg-slate-800 rounded-xl text-amber-500 shrink-0">
                            <AlertTriangle size={20} />
                        </div>
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 leading-relaxed">
                            Once ingested, these changes will update your Analytical dashboards. Records with matching reference IDs will be updated with your cleaned data.
                        </p>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex-1 py-4 px-6 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-transparent hover:border-slate-300"
                        >
                            Back to Editor
                        </button>
                        <button
                            onClick={onConfirm}
                            disabled={isLoading}
                            className="flex-[2] py-4 px-6 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/30 flex items-center justify-center gap-2 group"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    Confirm Ingestion <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
