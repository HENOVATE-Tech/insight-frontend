import React, { useState, useEffect } from 'react';
import { Layers, FileText, ChevronRight, ChevronDown, CheckCircle2, AlertCircle, Clock, Trash2, ArrowRight, Search, File, Sheet, X, Loader2 } from 'lucide-react';

import { datasetsAPI } from '../../../../services/api';
import { ConfirmationModal } from '../../../../components/feedback/ConfirmationModal';
import { useToast } from '../../../../components/feedback/Toast';

interface FileLibraryProps {
    datasets?: any[];
    onEscalate?: (dataset?: any) => void;
    onRefresh?: () => void;
}

export const FileLibrary: React.FC<FileLibraryProps> = ({ datasets = [], onEscalate, onRefresh }) => {
    // const [datasets, setDatasets] = useState<any[]>([]); // Lifted up
    const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
    const [searchQuery, setSearchQuery] = useState('');

    // Delete Modal State
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteMode, setDeleteMode] = useState<string>('WIPE'); // 'WIPE', 'UNLIST', 'QUARANTINE'
    const { addToast } = useToast();

    const toggleGroup = (id: string) => {
        const newSet = new Set(expandedGroups);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setExpandedGroups(newSet);
    };

    const handleDeleteClick = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setDeleteId(id);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await datasetsAPI.deleteDataset(deleteId, deleteMode); // Pass cleanupMode
            addToast('Action completed successfully', 'success');
            if (onRefresh) onRefresh();
            setIsDeleteModalOpen(false);
            setDeleteId(null);
            setDeleteMode('WIPE'); // Reset
        } catch (err) {
            console.error(err);
            addToast('Failed to delete dataset', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleEscalate = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (onEscalate) onEscalate();
    };

    // Filter Logic
    const filteredDatasets = datasets.filter(d => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        // Multi-keyword search
        const keywords = q.split(' ').filter(k => k.trim());
        const text = `${d.name} ${d.tag_id} ${d.status}`.toLowerCase();
        return keywords.every(k => text.includes(k));
    });

    // if (loading && datasets.length === 0) {
    //    return <div className="p-4 text-center text-slate-500 text-xs">Loading library...</div>;
    // }

    return (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
            {/* Header with Search */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-5 h-5 text-slate-400" />
                        Recent Uploads Library
                    </h3>
                    <p className="text-sm text-slate-500">Manage and track your ingestion history</p>
                </div>

                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search name, tag, status..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                            <th className="px-6 py-3">Dataset Name</th>
                            <th className="px-6 py-3">Tag ID</th>
                            <th className="px-6 py-3">Type</th>
                            <th className="px-6 py-3">Content</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Uploaded</th>
                            <th className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredDatasets.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-slate-400 text-sm">
                                    No datasets found matching your search.
                                </td>
                            </tr>
                        ) : (
                            filteredDatasets.map((dataset) => {
                                const isGroup = dataset.type === 'GROUP' || (dataset.files && dataset.files.length > 0);
                                const isExpanded = expandedGroups.has(dataset.id);
                                const fileCount = dataset.files ? dataset.files.length : 0;

                                return (
                                    <React.Fragment key={dataset.id}>
                                        <tr
                                            onClick={() => isGroup && toggleGroup(dataset.id)}
                                            className={`group transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/30 ${isExpanded ? 'bg-slate-50 dark:bg-slate-800/30' : ''}`}
                                        >
                                            {/* Name */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${isExpanded ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'} dark:bg-slate-800`}>
                                                        {isGroup ? <Layers className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-slate-700 dark:text-slate-200 text-sm block">{dataset.name || 'Untitled Dataset'}</span>
                                                        {isGroup && <span className="text-[10px] text-indigo-500 font-medium flex items-center gap-1">
                                                            {isExpanded ? 'Click to collapse' : 'Click to see files'}
                                                            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                                                        </span>}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Tag ID */}
                                            <td className="px-6 py-4">
                                                <code className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                                    {dataset.tag_id || 'N/A'}
                                                </code>
                                            </td>

                                            {/* Type */}
                                            <td className="px-6 py-4">
                                                <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${dataset.type === 'GROUP'
                                                    ? 'bg-purple-50 text-purple-700 border-purple-100'
                                                    : 'bg-blue-50 text-blue-700 border-blue-100'
                                                    }`}>
                                                    {dataset.type || 'SINGLE'}
                                                </span>
                                            </td>

                                            {/* Content Count */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 text-xs font-medium">
                                                    <FileText className="w-3.5 h-3.5" />
                                                    {fileCount} {isGroup ? 'Files' : 'Sheet/File'}
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-4">
                                                {(() => {
                                                    // Map status to step index for visualization
                                                    const s = (dataset.status || 'pending').toLowerCase();
                                                    const step = (() => {
                                                        if (['uploading', 'pending', 'processed', 'uploaded'].includes(s)) return 0;
                                                        if (s === 'cleaned') return 1;
                                                        if (s === 'mapped') return 2;
                                                        if (['ingested', 'active', 'completed'].includes(s)) return 3;
                                                        if (s === 'reconciled') return 4;
                                                        if (['error', 'failed_schema_check', 'failed'].includes(s)) return -1;
                                                        return 0;
                                                    })();

                                                    const isFailed = step === -1;

                                                    return (
                                                        <div className="flex flex-col gap-1.5 py-1">
                                                            {isFailed ? (
                                                                <div className="space-y-1">
                                                                    <div className="flex items-center gap-2 text-rose-600 bg-rose-50 dark:bg-rose-900/10 px-3 py-1 rounded-full border border-rose-100 dark:border-rose-900/20 w-fit">
                                                                        <AlertCircle className="w-4 h-4" />
                                                                        <span className="text-[10px] font-black uppercase tracking-wider">
                                                                            {s === 'failed_schema_check' ? 'Schema Rejected' : 'System Error'}
                                                                        </span>
                                                                    </div>
                                                                    {dataset.processing_notes && (
                                                                        <div className="text-[10px] text-rose-500 dark:text-rose-400 font-medium max-w-[220px] leading-tight flex items-start gap-1">
                                                                            <span className="mt-0.5">↳</span>
                                                                            <span className="italic">{dataset.processing_notes}</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <>
                                                                    <div className="flex items-center gap-1.5 min-w-[180px]">
                                                                        {[
                                                                            { label: 'Up', stepKey: 'UPLOAD', idx: 0 },
                                                                            { label: 'Cln', stepKey: 'CLEAN', idx: 1 },
                                                                            { label: 'Sch', stepKey: 'SCHEMA', idx: 2 },
                                                                            { label: 'Ing', stepKey: 'INGEST', idx: 3 },
                                                                            { label: 'Rec', stepKey: 'RECON', idx: 4 }
                                                                        ].map((st, i) => {
                                                                            const isActive = step >= st.idx;
                                                                            const displayCount = isActive ? 1 : 0;

                                                                            return (
                                                                                <div key={st.label} className="flex flex-col items-center gap-0.5 group/step cursor-help" title={st.label}>
                                                                                    <span className={`text-[8px] font-bold uppercase ${isActive ? 'text-slate-700 dark:text-slate-300' : 'text-slate-300 dark:text-slate-600'}`}>
                                                                                        {st.label}
                                                                                    </span>
                                                                                    <div className="flex items-center">
                                                                                        <div className="flex gap-0.5 h-1.5 items-end">
                                                                                            {displayCount > 0 ? (
                                                                                                Array.from({ length: Math.min(displayCount, 3) }).map((_, di) => (
                                                                                                    <div key={di} className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`} />
                                                                                                ))
                                                                                            ) : (
                                                                                                <div className="w-1.5 h-1.5 rounded-full border border-slate-300 dark:border-slate-600" />
                                                                                            )}
                                                                                        </div>
                                                                                        {i < 4 && <div className={`h-[1px] w-2 mx-0.5 ${step > st.idx ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`} />}
                                                                                    </div>
                                                                                </div>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                    {dataset.processing_notes && (s === 'processing' || s === 'pending') && (
                                                                        <div className="flex items-center gap-2 text-[9px] text-indigo-500 dark:text-indigo-400 font-bold uppercase tracking-widest animate-pulse ml-1">
                                                                            <Loader2 className="w-3 h-3 animate-spin" />
                                                                            {dataset.processing_notes}
                                                                        </div>
                                                                    )}
                                                                </>
                                                            )}
                                                        </div>
                                                    );
                                                })()}
                                            </td>

                                            {/* Date */}
                                            <td className="px-6 py-4 text-xs text-slate-500">
                                                {new Date(dataset.created_at).toLocaleDateString()}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={(e) => handleDeleteClick(e, dataset.id)}
                                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Delete Dataset"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if (onEscalate) onEscalate(dataset); // Pass dataset!
                                                        }}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-bold transition-colors"
                                                        title="Proceed to Mapping"
                                                    >
                                                        Review & Map
                                                        <ArrowRight className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                        {/* EXPANDED ROW: Inline Table */}
                                        {isExpanded && isGroup && (
                                            <tr className="bg-slate-50/50 dark:bg-slate-900/50 animate-in fade-in slide-in-from-top-1">
                                                <td colSpan={7} className="p-0 border-b border-slate-100 dark:border-slate-800">
                                                    <div className="px-14 py-4 pr-6">
                                                        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                                                            <table className="w-full text-left">
                                                                <thead>
                                                                    <tr className="bg-slate-50 dark:bg-slate-800 text-[9px] uppercase font-bold text-slate-400">
                                                                        <th className="px-4 py-2">Internal File Name</th>
                                                                        <th className="px-4 py-2">Role Assigned</th>
                                                                        <th className="px-4 py-2">Sheet/Tab</th>
                                                                        <th className="px-4 py-2">File Size</th>
                                                                        <th className="px-4 py-2">Rows Skipped</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                                                    {(dataset.file_manifest || dataset.files || []).map((file: any, idx: number) => (
                                                                        <tr key={idx} className="text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                                                                            <td className="px-4 py-3 font-medium">
                                                                                <div className="flex items-center gap-2">
                                                                                    {file.sheet_name ? (
                                                                                        <Sheet className="w-3 h-3 text-emerald-500" />
                                                                                    ) : (
                                                                                        <File className="w-3 h-3 text-slate-400" />
                                                                                    )}
                                                                                    <div>
                                                                                        <div className="text-slate-700 dark:text-slate-200 leading-tight">
                                                                                            {file.sheet_name || file.name}
                                                                                        </div>
                                                                                        {file.sheet_name && (
                                                                                            <div className="text-[9px] text-slate-400 font-mono mt-0.5">
                                                                                                {file.name}
                                                                                            </div>
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                            </td>
                                                                            <td className="px-4 py-3">
                                                                                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-bold uppercase tracking-wide">
                                                                                    {file.role_category} / {file.role_type}
                                                                                </span>
                                                                            </td>
                                                                            <td className="px-4 py-3">
                                                                                {file.sheet_name ? (
                                                                                    <div className="flex items-center gap-1.5 text-emerald-600 font-mono text-[10px]">
                                                                                        <Sheet className="w-3 h-3" />
                                                                                        {file.sheet_name}
                                                                                    </div>
                                                                                ) : (
                                                                                    <span className="text-slate-300">-</span>
                                                                                )}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-mono opacity-80">
                                                                                {(file.size / 1024).toFixed(1)} KB
                                                                            </td>
                                                                            <td className="px-4 py-3">
                                                                                <span className="px-2 py-0.5 border border-slate-200 rounded text-[10px] font-mono">
                                                                                    Skip: {file.skip_rows || 0}
                                                                                </span>
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                </td >
                                            </tr >
                                        )}
                                    </React.Fragment >
                                );
                            })
                        )}
                    </tbody >
                </table >
            </div >

            {/* DELETE STRATEGY MODAL */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="p-6 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start">
                            <div className="flex gap-4">
                                <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full h-fit">
                                    <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Delete Dataset</h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Select how you want to remove this data.</p>
                                </div>
                            </div>
                            <button onClick={() => setIsDeleteModalOpen(false)} className="text-slate-400 hover:text-slate-500"><X className="w-5 h-5" /></button>
                        </div>

                        {/* Body */}
                        <div className="p-6 space-y-4">
                            {/* Option 1: WIPE */}
                            <label className={`flex gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${deleteMode === 'WIPE'
                                ? 'border-red-500 bg-red-50 dark:bg-red-900/10'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                                }`}>
                                <input
                                    type="radio"
                                    name="deleteMode"
                                    value="WIPE"
                                    checked={deleteMode === 'WIPE'}
                                    onChange={(e) => setDeleteMode(e.target.value)}
                                    className="mt-1"
                                />
                                <div>
                                    <span className="font-bold text-slate-800 dark:text-slate-200 block">Clean from System (Recommended)</span>
                                    <span className="text-xs text-slate-500 block mt-1">Permanently wipes the file, batches, and all ingested transactions from the core database.</span>
                                </div>
                            </label>

                            {/* Option 2: UNLIST */}
                            <label className={`flex gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${deleteMode === 'UNLIST'
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                                }`}>
                                <input
                                    type="radio"
                                    name="deleteMode"
                                    value="UNLIST"
                                    checked={deleteMode === 'UNLIST'}
                                    onChange={(e) => setDeleteMode(e.target.value)}
                                    className="mt-1"
                                />
                                <div>
                                    <span className="font-bold text-slate-800 dark:text-slate-200 block">Delete from File Upload</span>
                                    <span className="text-xs text-slate-500 block mt-1">Removes this file from your list but KEEPS the transaction data in history.</span>
                                </div>
                            </label>

                            {/* Option 3: QUARANTINE */}
                            <label className={`flex gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${deleteMode === 'QUARANTINE'
                                ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/10'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                                }`}>
                                <input
                                    type="radio"
                                    name="deleteMode"
                                    value="QUARANTINE"
                                    checked={deleteMode === 'QUARANTINE'}
                                    onChange={(e) => setDeleteMode(e.target.value)}
                                    className="mt-1"
                                />
                                <div>
                                    <span className="font-bold text-slate-800 dark:text-slate-200 block">Quarantine Data for Audit</span>
                                    <span className="text-xs text-slate-500 block mt-1">Isolates data. Removes from active analytics but preserves for forensic audit.</span>
                                </div>
                            </label>

                            {deleteMode === 'WIPE' && (
                                <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg font-medium">
                                    <AlertCircle className="w-4 h-4" />
                                    Warning: This action cannot be undone.
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-6 pt-0 flex justify-end gap-3">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={isDeleting}
                                className={`px-4 py-2 text-sm font-bold text-white rounded-lg shadow-sm flex items-center gap-2 transition-all ${deleteMode === 'WIPE' ? 'bg-red-600 hover:bg-red-700' :
                                    deleteMode === 'UNLIST' ? 'bg-blue-600 hover:bg-blue-700' :
                                        'bg-amber-600 hover:bg-amber-700'
                                    }`}
                            >
                                {isDeleting && <Clock className="w-4 h-4 animate-spin" />}
                                {isDeleting ? 'Processing...' : 'Confirm Action'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div >
    );
};
