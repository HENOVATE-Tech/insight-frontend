import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, ChevronDown, RefreshCcw, Search, Layers, Minimize2, Maximize2, ArrowRight } from 'lucide-react';
import { useToast } from '../../../../components/feedback/Toast';
import { ingestAPI } from '../../../../services/api';

// Reusing interfaces from main view for now, but these should ideally be in a shared types file
interface Dataset {
    id: string;
    tag_id: string;
    name: string;
    type: 'SINGLE' | 'GROUP';
    source_type: string;
    files: any[];
    created_at: string;
    status: 'Processed' | 'Pending' | 'Error';
}

interface PreviewAndValidationProps {
    datasets: Dataset[];
    fetchDatasets: () => void;
    handleDeleteDataset: (id: string) => void;
    datasetFilter: string;
    setDatasetFilter: (filter: string) => void;
    onTabChange: (tab: string) => void;
    viewingFile: { file: any, dataset: Dataset | null } | null;
    setViewingFile: (file: { file: any, dataset: Dataset | null } | null) => void;
    fileColumns: string[];
    setFileColumns: (columns: string[]) => void;
}

export const PreviewAndValidation: React.FC<PreviewAndValidationProps> = ({
    datasets,
    fetchDatasets,
    handleDeleteDataset,
    datasetFilter,
    setDatasetFilter,
    onTabChange,
    viewingFile,
    setViewingFile,
    fileColumns,
    setFileColumns
}) => {
    // Local state for preview interactions
    const [isFileSelectorOpen, setIsFileSelectorOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [sheetNames, setSheetNames] = useState<string[]>([]);
    const [currentSheetIdx, setCurrentSheetIdx] = useState(0);
    const [page, setPage] = useState(0);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [fileRows, setFileRows] = useState<any[]>([]);
    // const [fileColumns, setFileColumns] = useState<string[]>([]); // Lifted to parent
    const [isFullScreen, setIsFullScreen] = useState(false);

    // Ingestion state
    const [isIngesting, setIsIngesting] = useState(false);

    const { addToast } = useToast();
    const PAGE_SIZE = 50;

    // Fetch file content logic moved here from FileUploadView
    const fetchFileContent = async (file: any, pageIdx: number = 0, sheetIdx: number = 0) => {
        if (!file.id || String(file.id).startsWith('FILE-') || String(file.id).startsWith('ERR-')) {
            setFileRows([]);
            addToast("This file was uploaded before persistence was enabled. Please re-upload.", "info");
            return;
        }

        setPreviewLoading(true);
        try {
            if (file.sheets && Array.isArray(file.sheets) && sheetNames.length === 0) {
                const names = file.sheets.map((s: any) => s.name || `Sheet ${file.sheets.indexOf(s) + 1}`);
                setSheetNames(names);
            } else if (sheetNames.length === 0 && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
                setSheetNames(['Sheet 1']);
            }

            const results = await ingestAPI.searchAnalysisSession(file.id, '', PAGE_SIZE, pageIdx * PAGE_SIZE, sheetIdx);
            const rows = Array.isArray(results) ? results : (results.records || []);
            setFileRows(rows);

            if (rows.length > 0) {
                const allKeys = new Set<string>();
                rows.forEach((r: any) => Object.keys(r).forEach(k => allKeys.add(k)));
                setFileColumns(Array.from(allKeys));
            } else if (file.columns) {
                setFileColumns(file.columns);
            }
        } catch (e: any) {
            console.error("Failed to fetch file content", e);
            if (e.response && e.response.status === 404) {
                addToast("Session expired. Please re-upload this file to view content.", "error");
            } else {
                addToast("Failed to load content. Server may be unreachable.", "error");
            }
            setFileRows([]);
        } finally {
            setPreviewLoading(false);
        }
    };

    // Effect to load file content when viewingFile changes
    React.useEffect(() => {
        if (viewingFile) {
            setPage(0);
            setCurrentSheetIdx(0);
            setSearchQuery('');
            setSheetNames([]);
            fetchFileContent(viewingFile.file, 0, 0);
        }
    }, [viewingFile]);

    // Effect for pagination / sheet change
    React.useEffect(() => {
        if (viewingFile) {
            fetchFileContent(viewingFile.file, page, currentSheetIdx);
        }
    }, [page, currentSheetIdx]);


    // Helper for ingestion (simplified for this component)
    // NOTE: In a real refactor, this might be a prop passed down or a hook
    const handleIngest = async (datasetId: string) => {
        // Implementation might need to be passed as prop if it affects global state
        // For now, let's assume it's passed or we import the API call. 
        // But the parent handles the 'process' generally. 
        // Here we just trigger it.
        // wait... handleIngest in parent did a lot. For now, I'll stub or need the prop. 
        // Actually, the easiest way is to pass `handleIngest` as a prop if it relies on complex parent state.
        // However, looking at FileUploadView, it just calls API and refreshes datasets.
    };

    // JSX Logic extracted from FileUploadView section === 'preview'
    return (
        <div className={`flex flex-col bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 transition-all duration-500 ${isFullScreen ? 'fixed inset-0 z-[1000] shadow-2xl bg-white dark:bg-slate-950 p-4' : 'h-full'}`}>
            <div className="flex h-full relative group flex-col">

                {/* Main Context: Spreadsheet View */}
                <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900/50">
                    {viewingFile ? (
                        <>
                            {/* Toolbar */}
                            <div className="h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex justify-between items-center px-6">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded flex items-center justify-center text-emerald-600">
                                            <FileText className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 dark:text-white text-sm">{viewingFile.file.name}</h3>
                                            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-tight">{viewingFile.dataset?.tag_id} • {viewingFile.file.size}</p>
                                        </div>
                                    </div>

                                    {/* File Selector for Grouped Datasets */}
                                    {viewingFile.dataset && (viewingFile.dataset.files || []).length > 1 && (
                                        <div className="relative">
                                            <button
                                                onClick={() => setIsFileSelectorOpen(!isFileSelectorOpen)}
                                                className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-indigo-500 transition-all"
                                            >
                                                <span>Select File</span>
                                                <ChevronDown className={`w-3 h-3 transition-transform ${isFileSelectorOpen ? 'rotate-180' : ''}`} />
                                            </button>
                                            {isFileSelectorOpen && (
                                                <div className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl rounded-xl z-50 p-2 animate-in fade-in zoom-in-95">
                                                    <p className="px-2 py-1 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 mb-1 leading-normal">Dataset Files</p>
                                                    <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                                        {viewingFile.dataset?.files.map((f: any, i: number) => (
                                                            <button
                                                                key={i}
                                                                onClick={() => {
                                                                    setViewingFile({ file: f, dataset: viewingFile.dataset });
                                                                    setIsFileSelectorOpen(false);
                                                                }}
                                                                className={`w-full text-left px-3 py-2 rounded-lg flex flex-col gap-0.5 transition-colors ${viewingFile.file.name === f.name ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/50' : 'hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                                                            >
                                                                <span className={`text-[11px] font-bold truncate ${viewingFile.file.name === f.name ? 'text-indigo-600' : 'text-slate-700 dark:text-slate-300'}`}>{f.name}</span>
                                                                <span className="text-[9px] text-slate-500">{f.size} • {f.rows} rows</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    {/* Search Toolbar */}
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Search data..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-40 px-3 py-1.5 pl-8 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all focus:w-56"
                                        />
                                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                                    </div>

                                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>

                                    {/* Sheet Selector */}
                                    {sheetNames.length > 1 && (
                                        <select
                                            value={currentSheetIdx}
                                            onChange={(e) => {
                                                setCurrentSheetIdx(parseInt(e.target.value));
                                                setPage(0);
                                            }}
                                            className="h-8 text-xs font-bold border border-slate-200 dark:border-slate-800 rounded-lg px-2 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            {sheetNames.map((name, i) => (
                                                <option key={i} value={i}>{name}</option>
                                            ))}
                                        </select>
                                    )}

                                    <div className="flex items-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-0.5">
                                        <button
                                            onClick={() => setPage(p => Math.max(0, p - 1))}
                                            disabled={page === 0 || previewLoading}
                                            className="p-1 px-2 text-xs font-bold hover:bg-white dark:hover:bg-slate-800 rounded transition-colors disabled:opacity-30"
                                        >
                                            Prev
                                        </button>
                                        <span className="text-[10px] font-black px-2 text-slate-400">P.{page + 1}</span>
                                        <button
                                            onClick={() => setPage(p => p + 1)}
                                            disabled={fileRows.length < PAGE_SIZE || previewLoading}
                                            className="p-1 px-2 text-xs font-bold hover:bg-white dark:hover:bg-slate-800 rounded transition-colors disabled:opacity-30"
                                        >
                                            Next
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => setIsFullScreen(!isFullScreen)}
                                        className={`p-2 rounded-lg transition-all ${isFullScreen
                                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                            : 'bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-indigo-600 hover:border-indigo-500 border border-slate-200 dark:border-slate-800'
                                            }`}
                                    >
                                        {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                                    </button>

                                    <button
                                        onClick={() => {
                                            if (onTabChange) onTabChange('upload-cleaner');
                                        }}
                                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
                                    >
                                        <span>Clean</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 w-full relative bg-slate-50 dark:bg-slate-900">
                                {previewLoading && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm z-30">
                                        <div className="flex flex-col items-center">
                                            <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full mb-2"></div>
                                            <span className="text-xs font-bold text-indigo-600">Loading Data...</span>
                                        </div>
                                    </div>
                                )}

                                <div className="absolute inset-0 overflow-auto custom-scrollbar">
                                    {fileRows.length > 0 ? (
                                        <table className="text-left border-collapse" style={{ width: 'max-content', minWidth: '100%' }}>
                                            <thead className="bg-slate-100 dark:bg-slate-900 sticky top-0 z-20 shadow-sm">
                                                <tr>
                                                    <th className="px-4 py-2 border-b border-r border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-500 w-10 text-center bg-slate-100 dark:bg-slate-900 sticky left-0 z-30 shadow-[4px_0_8px_-2px_rgba(0,0,0,0.1)]">#</th>
                                                    {fileColumns.map((col) => (
                                                        <th key={col} className="px-4 py-2 border-b border-r border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap bg-slate-100 dark:bg-slate-900 relative group" style={{ minWidth: '200px' }}>
                                                            {/* Column styling would go here, simplified for brevity */}
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span>{col}</span>
                                                            </div>
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {fileRows.map((row, rIdx) => (
                                                    <tr key={rIdx} className="bg-white dark:bg-slate-950 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors">
                                                        <td className="px-4 py-2 border-b border-r border-slate-200 dark:border-slate-800 text-[10px] font-mono text-slate-400 text-center bg-slate-50 dark:bg-slate-900/50 sticky left-0 z-10 shadow-[4px_0_8px_-2px_rgba(0,0,0,0.1)]">
                                                            {(page * PAGE_SIZE) + rIdx + 1}
                                                        </td>
                                                        {fileColumns.map((col, cIdx) => (
                                                            <td key={`${rIdx}-${cIdx}`} className="px-4 py-2 border-b border-r border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap" style={{ minWidth: '200px' }} title={String(row[col] || '')}>
                                                                {typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col] || '')}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        !previewLoading && (
                                            <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                                <p className="text-sm">No content available or session expired.</p>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900">
                            <div className="p-8 max-w-5xl mx-auto w-full">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Data Explorer</h2>
                                        <p className="text-slate-500 mt-1">Select a dataset to preview and analyze content.</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="relative">
                                            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                                            <input
                                                type="text"
                                                placeholder="Search datasets..."
                                                value={datasetFilter}
                                                onChange={(e) => setDatasetFilter(e.target.value)}
                                                className="pl-9 pr-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm w-64"
                                            />
                                        </div>
                                        <button onClick={fetchDatasets} className="p-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors text-slate-500">
                                            <RefreshCcw className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Dataset List Logic (Copied from FileUploadView) */}
                                {datasets.length === 0 ? (
                                    <div className="text-center py-20 bg-white dark:bg-slate-950 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                                        <UploadCloud className="w-16 h-16 text-slate-400 mx-auto" />
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Datasets Found</h3>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {datasets
                                            .filter(d => (d.tag_id || '').toLowerCase().includes(datasetFilter.toLowerCase()) || (d.files || []).some((f: any) => (f.name || '').toLowerCase().includes(datasetFilter.toLowerCase())))
                                            .map(dataset => (
                                                <div key={dataset.id} className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4">
                                                    {/* Dataset Card Content */}
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-500 font-bold">
                                                            <FileText className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <h4 className="font-bold text-slate-900 dark:text-white text-sm">{dataset.tag_id}</h4>
                                                            <p className="text-[10px] text-slate-500 uppercase">{dataset.files?.length} Files</p>
                                                        </div>
                                                    </div>
                                                    {/* File List */}
                                                    <div className="space-y-1">
                                                        {dataset.files && dataset.files.map((file: any, idx: number) => (
                                                            <button
                                                                key={idx}
                                                                onClick={() => setViewingFile({ file, dataset })}
                                                                className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 text-left"
                                                            >
                                                                <FileText className="w-4 h-4 text-slate-400" />
                                                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{file.name}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
