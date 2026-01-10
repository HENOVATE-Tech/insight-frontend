import React, { useState, useEffect } from 'react';
import { FileText, Check, Database, AlertCircle, Play, Settings, Filter, Trash2, RefreshCw, Loader2, FileSpreadsheet, Activity, Layers, ArrowRight, X } from 'lucide-react';
import { ingestAPI } from '../../services/api';
import { useToast } from '../feedback/Toast';

interface UploadPanelProps {
    theme?: string;
}

export const UploadPanel: React.FC<UploadPanelProps> = ({ theme = 'light' }) => {
    const { addToast } = useToast();
    const isLight = theme === 'light';
    const textColor = isLight ? 'text-slate-900' : 'text-white';
    const subText = isLight ? 'text-slate-500' : 'text-slate-400';
    const cardBg = isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800';

    const [datasets, setDatasets] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedDatasetId, setExpandedDatasetId] = useState<string | null>(null);

    const toggleExpand = (id: string) => {
        setExpandedDatasetId(expandedDatasetId === id ? null : id);
    };

    useEffect(() => {
        loadDatasets();
    }, []);

    const loadDatasets = async () => {
        try {
            const data = await ingestAPI.getDatasets();
            setDatasets(data);
        } catch (error) {
            console.error("Failed to load datasets", error);
            // Don't show toast on mount error to avoid annoyance, just log
        } finally {
            setIsLoading(false);
        }
    };

    const filteredDatasets = datasets.filter(ds =>
        ds.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ds.dataset_id?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusStep = (status: string) => {
        // Map status to step index [Upload, Clean, Schema, Ingest, Recon]
        switch (status) {
            case 'Uploading': return 0;
            case 'Pending': return 0; // Uploaded, waiting for Clean
            case 'Cleaned': return 1; // Clean done
            case 'Mapped': return 2; // Schema done
            case 'Processed': return 0; // Legacy default -> Treat as Pending
            case 'Ingested': return 3;
            case 'Reconciled': return 4;
            case 'Error': return -1;
            default: return 0;
        }
    };

    return (
        <div className="h-full flex flex-col">
            <div className={`p-4 border-b ${isLight ? 'border-slate-200' : 'border-slate-800'} flex justify-between items-center`}>
                <div>
                    <h3 className={`font-bold text-lg ${textColor}`}>Uploaded Files</h3>
                    <p className={`text-xs ${subText} mt-1`}>Manage & Track Ingestion</p>
                </div>
                <button onClick={loadDatasets} disabled={isLoading} className={`p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${isLoading ? 'animate-spin' : ''} ${subText}`}>
                    <RefreshCw size={16} />
                </button>
            </div>

            {/* Search Bar */}
            <div className={`px-4 py-3 border-b ${isLight ? 'border-slate-50' : 'border-slate-800'}`}>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${isLight ? 'bg-slate-50 border-slate-200 focus-within:border-indigo-400' : 'bg-slate-900 border-slate-800 focus-within:border-indigo-500'} transition-colors`}>
                    <Filter size={14} className={subText} />
                    <input
                        type="text"
                        placeholder="Search files..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`bg-transparent border-none text-xs w-full focus:outline-none ${textColor} placeholder:${subText}`}
                    />
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="text-slate-400 hover:text-slate-600">
                            <X size={12} />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-48 space-y-3">
                        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                        <p className={`text-xs ${subText}`}>Loading file library...</p>
                    </div>
                ) : filteredDatasets.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-48 space-y-3 text-center opacity-60">
                        <Database className="w-10 h-10 text-slate-300" />
                        <p className={`text-sm font-medium ${textColor}`}>{searchTerm ? 'No matches found' : 'No files found'}</p>
                        <p className={`text-xs ${subText}`}>Uploaded files will appear here</p>
                    </div>
                ) : (
                    filteredDatasets.map((ds, idx) => {
                        const step = getStatusStep(ds.status);
                        const isError = ds.status === 'Error';

                        return (
                            <div key={ds.dataset_id || idx} className={`p-4 rounded-xl border flex flex-col gap-3 transition-all hover:border-indigo-500/30 hover:shadow-sm ${cardBg}`}>
                                {/* Header */}
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3 overflow-hidden">
                                        <div className={`p-2 rounded-lg shrink-0 ${isLight ? 'bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-600' : 'bg-indigo-900/20 text-indigo-400'}`}>
                                            <FileSpreadsheet size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <h4 className={`text-sm font-bold truncate pr-4 ${textColor}`}>{ds.name}</h4>
                                            <div className="flex items-center gap-2 mt-1">
                                                <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono ${isLight ? 'bg-slate-100 text-slate-500' : 'bg-slate-800 text-slate-400'}`}>
                                                    <Activity size={8} /> {ds.dataset_id?.slice(0, 6)}
                                                </div>
                                                <span className={`text-[10px] ${subText}`}>{new Date(ds.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    {isError ? (
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-bold text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full mb-1">Failed</span>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full mb-1">Active</span>
                                        </div>
                                    )}
                                </div>

                                {/* Pipeline Status Visualization */}
                                <div className="mt-1 relative">
                                    <div className="flex justify-between items-center text-[9px] font-bold bg-slate-50 dark:bg-slate-800/50 rounded-lg p-2">
                                        {[
                                            { label: 'Upload', stepKey: 'UPLOAD', idx: 0 },
                                            { label: 'Clean', stepKey: 'CLEAN', idx: 1 },
                                            { label: 'Schema', stepKey: 'SCHEMA', idx: 2 },
                                            { label: 'Ingest', stepKey: 'INGEST', idx: 3 },
                                            { label: 'Recon', stepKey: 'RECON', idx: 4 }
                                        ].map((s, i) => {
                                            const isActive = step >= s.idx;
                                            // Count history entries for this step (mock match logic for now)
                                            // Example history: [{step: 'CLEAN', ...}, {step: 'CLEAN', ...}]
                                            const historyCount = (ds.history || []).filter((h: any) => h.step === s.stepKey).length;
                                            // Always show at least one mark if active, else 0
                                            const displayCount = Math.max(isActive ? 1 : 0, historyCount);

                                            return (
                                                <React.Fragment key={s.label}>
                                                    <div className={`flex flex-col items-center gap-1 ${isActive ? 'text-emerald-500' : 'text-slate-400'}`}>
                                                        {displayCount > 1 ? (
                                                            <div className="flex gap-0.5" title={`${displayCount} versions saved`}>
                                                                {Array.from({ length: Math.min(displayCount, 5) }).map((_, di) => (
                                                                    <div key={di} className="w-2 h-2 rounded-full bg-emerald-500 cursor-pointer hover:scale-125 transition-transform" />
                                                                ))}
                                                                {displayCount > 5 && <span className="text-[8px]">+</span>}
                                                            </div>
                                                        ) : (
                                                            <Check size={10} className={isActive ? 'opacity-100' : 'opacity-20'} />
                                                        )}
                                                        <span>{s.label}</span>
                                                    </div>
                                                    {i < 4 && <div className={`h-px w-3 ${step > s.idx ? 'bg-emerald-500/50' : 'bg-slate-200 dark:bg-slate-700'}`} />}
                                                </React.Fragment>
                                            );
                                        })}
                                    </div>
                                </div>



                                {/* Footer Stats */}
                                <div className="flex flex-col pt-2 border-t border-dashed border-slate-200 dark:border-slate-800">
                                    <div className="flex items-center justify-between">
                                        <span className={`text-[10px] ${subText}`}>
                                            {(ds.file_manifest?.length || 0)} file(s)
                                        </span>
                                        <button
                                            onClick={() => toggleExpand(ds.dataset_id)}
                                            className="text-[10px] font-bold text-blue-500 flex items-center gap-1 hover:underline focus:outline-none"
                                        >
                                            {expandedDatasetId === ds.dataset_id ? 'Hide Details' : 'View Details'}
                                            <ArrowRight size={10} className={`transition-transform duration-200 ${expandedDatasetId === ds.dataset_id ? 'rotate-90' : ''}`} />
                                        </button>
                                    </div>

                                    {/* Expanded File Details */}
                                    {expandedDatasetId === ds.dataset_id && (
                                        <div className="mt-3 space-y-2 animate-in fade-in slide-in-from-top-1">
                                            {(ds.file_manifest || []).length === 0 ? (
                                                <p className="text-[10px] text-slate-400 italic">No file metadata found.</p>
                                            ) : (
                                                (ds.file_manifest || []).map((file: any, fIdx: number) => (
                                                    <div key={fIdx} className={`p-2 rounded border text-[10px] ${isLight ? 'bg-slate-50 border-slate-100' : 'bg-slate-800/50 border-slate-700'}`}>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <FileText size={10} className="text-blue-500" />
                                                            <span className={`font-medium ${textColor} truncate`}>{file.name}</span>
                                                        </div>
                                                        <div className={`grid grid-cols-2 gap-2 ${subText}`}>
                                                            <div>Rows: <span className={textColor}>{file.row_count !== undefined ? file.row_count.toLocaleString() : '-'}</span></div>
                                                            <div>Cols: <span className={textColor}>{file.column_count !== undefined ? file.column_count : '-'}</span></div>
                                                            <div className="col-span-2 truncate">Sheet: <span className={textColor}>{file.sheet_name || 'Default'}</span></div>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};
