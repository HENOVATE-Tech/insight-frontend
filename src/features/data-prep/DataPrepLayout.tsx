import React, { useEffect, useState, useMemo } from 'react';
import {
    Download, Share2, Printer, Save, Undo, Redo, RotateCcw,
    MoreHorizontal, Filter, Search, Plus, Minus,
    ChevronDown, Layout, Settings, Play, Database,
    FileText, Type, Table, Calculator, BarChart3,
    PieChart, LineChart, Binary, Wand2, Sparkles,
    CheckCircle2, AlertCircle, XCircle, Trash2,
    Copy, Scissors, Columns, Rows, ArrowUpDown,
    Split, Layers, Eraser, AlignLeft, Bold, Italic,
    Underline, List, Calendar, CalendarCheck, ArrowLeft, Workflow, Ban,
    LayoutPanelLeft, Code2, Clipboard, FileSpreadsheet, AlertTriangle, ShieldAlert, Key, Map, FilePlus, ArrowRight, Zap
} from 'lucide-react';
import { useToast } from '../../components/feedback/Toast';
import { DataPrepGrid, GridSelection } from './DataPrepGrid';
import { datasetsAPI } from '../../services/api';
import { SchemaMapping } from '../ingestion/file/pages/SchemaMapping';
import { CleaningRules } from '../ingestion/file/pages/CleaningRules';
import { CodeEditor } from '../../components/ui/CodeEditor';
import { IngestDiffModal } from './IngestDiffModal';

const RibbonTab = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
    <button
        onClick={onClick}
        className={`px-5 py-2 text-xs font-medium border-t-2 transition-colors relative top-[1px] ${active ? 'border-emerald-500 text-emerald-700 bg-white border-x border-x-slate-200' : 'border-transparent text-slate-500 hover:bg-slate-50'}`}
    >
        {label}
    </button>
);

const RibbonGroup = ({ label, children }: { label: string, children: React.ReactNode }) => (
    <div className="flex flex-col px-3 border-r border-slate-200 dark:border-slate-700 h-full justify-between pb-1.5 min-w-max">
        <div className="flex items-center gap-1 h-full">{children}</div>
        <div className="text-[9px] text-slate-400 text-center font-medium uppercase tracking-wider">{label}</div>
    </div>
);

const RibbonButton = ({ icon: Icon, label, onClick, featured = false, color = "text-slate-600" }: any) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center justify-center h-full min-w-[50px] px-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group ${featured ? 'bg-slate-50' : ''}`}
    >
        <Icon size={20} className={`${color} mb-1.5 group-hover:scale-110 transition-transform`} />
        <span className="text-[10px] text-slate-500 leading-tight text-center">{label}</span>
    </button>
);

// --- Recipe Step Type ---
interface RecipeStep {
    id: string;
    description: string;
    type: 'clean' | 'format' | 'logic' | 'ai';
    params?: any;
}

interface Sheet {
    id: string;
    name: string;
    status?: string;
    path?: string;
}

// --- Main Layout ---
interface DataPrepLayoutProps {
    datasetId: string;
    onBack: () => void;
    onNavigate?: (page: string) => void;
    initialMode?: 'dashboard' | 'grid' | 'mapping' | 'cleaning';
}

export const DataPrepLayout: React.FC<DataPrepLayoutProps> = ({ datasetId, onBack, onNavigate, initialMode = 'dashboard' }) => {
    const { addToast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'dashboard' | 'grid' | 'mapping' | 'cleaning'>(initialMode);

    // Sync viewMode if initialMode prop changes (e.g. navigation from parent)
    useEffect(() => {
        setViewMode(initialMode);
    }, [initialMode]);

    // Multi-sheet State (Declared early for use in Effects)
    const [sheets, setSheets] = useState<Sheet[]>([]);
    const [activeSheetId, setActiveSheetId] = useState<string | null>(null);
    const [selection, setSelection] = useState<GridSelection | undefined>(undefined);


    // Schema Mapping State (Lifted & Partitioned by Sheet)
    const [columnMappings, setColumnMappings] = useState<Record<string, Record<string, string>>>({});
    const [recipes, setRecipes] = useState<Record<string, RecipeStep[]>>({});
    const [isSourceColumnsOpen, setIsSourceColumnsOpen] = useState(true);

    const [data, setData] = useState<any[]>([]);
    const [totalRows, setTotalRows] = useState<number>(0); // Total rows in backend
    const [columns, setColumns] = useState<string[]>([]);
    const [activeTab, setActiveTab] = useState('Home'); // Start on Home
    const [statusMsg, setStatusMsg] = useState('Ready');
    const [recipe, setRecipe] = useState<RecipeStep[]>([]);
    const [showRecipePanel, setShowRecipePanel] = useState(true);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [columnStats, setColumnStats] = useState<any>(null);
    const [showCode, setShowCode] = useState(false);
    const [generatedCode, setGeneratedCode] = useState("");
    const [showDiffModal, setShowDiffModal] = useState(false);

    // AUTO-SAVE: Persistence for Mappings and Recipes
    useEffect(() => {
        const timeout = setTimeout(async () => {
            if (!datasetId) return;
            const payload: any = {};
            if (Object.keys(columnMappings).length > 0) payload.column_mappings = columnMappings;
            if (Object.keys(recipes).length > 0) payload.cleaning_rules = recipes;

            if (Object.keys(payload).length > 0) {
                try {
                    await datasetsAPI.updateDataset(datasetId, payload);
                } catch (e) {
                    console.error("Auto-save failed", e);
                }
            }
        }, 1000); // 1s debounce (Reduced from 2s for better responsiveness)
        return () => clearTimeout(timeout);
    }, [columnMappings, recipes, datasetId]);

    // SYNC RECIPE: When local recipe changes, update the store
    useEffect(() => {
        if (activeSheetId) {
            setRecipes(prev => {
                if (JSON.stringify(prev[activeSheetId]) === JSON.stringify(recipe)) return prev;
                return { ...prev, [activeSheetId]: recipe };
            });
        }
    }, [recipe, activeSheetId]);


    // Pagination State
    const [offset, setOffset] = useState(0);
    const LIMIT = 20000;

    const handleLoadMore = async () => {
        if (!sessionId) return;
        setIsLoading(true);
        setStatusMsg(`Loading more rows...`);
        try {
            const nextOffset = offset + LIMIT;
            const res = await datasetsAPI.getWorkspaceRows(sessionId, nextOffset, LIMIT);
            if (res.rows && res.rows.length > 0) {
                setData(prev => [...prev, ...res.rows]);
                setOffset(nextOffset);
                addToast(`Loaded ${res.rows.length} more rows.`, 'info');
            } else {
                addToast("No more rows to load.", 'info');
            }
        } catch (e) {
            console.error("Failed to load more rows", e);
            addToast("Failed to load more rows.", "error");
        } finally {
            setIsLoading(false);
            setStatusMsg("Ready.");
        }
    };


    // Selection Stats
    const selectionStats = useMemo(() => {
        if (!selection || !data.length) return null;
        if (selection.type === 'column' && typeof selection.id === 'string') {
            const col = selection.id;
            const numericValues = data.map(r => Number(r[col])).filter(n => !isNaN(n));
            const sum = numericValues.reduce((a, b) => a + b, 0);
            const count = numericValues.length;
            const avg = count ? sum / count : 0;
            return { type: 'Column', name: col, sum, count, avg };
        }
        if (selection.type === 'cell' && selection.cell) {
            // value is in data[selection.cell.r][selection.cell.c]
            return { type: 'Cell', val: data[selection.cell.r]?.[selection.cell.c] };
        }
        return null; // Row or All not handled yet
    }, [selection, data]);

    // Initial Load: Create Session
    useEffect(() => {
        // Fallback: Check localStorage if prop is empty (recover from navigation loss)
        const targetDatasetId = datasetId || localStorage.getItem('activeIngestionDatasetId');

        if (!targetDatasetId) {
            setIsLoading(false);
            setStatusMsg("No dataset selected. Please return to uploads.");
            return;
        }

        const loadDatasetAndSession = async () => {
            setIsLoading(true);
            try {
                // 1. Fetch Dataset Metadata to build sheets
                const dataset = await datasetsAPI.getDataset(targetDatasetId);
                console.log("DataPrepLayout: Loaded Dataset", dataset);

                let foundSheets: any[] = [];
                // Check if dataset has files (Group) or is single
                let rawFiles = dataset.file_manifest || dataset.files || [];

                // Safe Parse if it's a string (SQLite/JSON edge case)
                if (typeof rawFiles === 'string') {
                    try {
                        rawFiles = JSON.parse(rawFiles);
                    } catch (e) {
                        console.error("Failed to parse file_manifest", e);
                        rawFiles = [];
                    }
                }

                if (Array.isArray(rawFiles) && rawFiles.length > 0) {
                    foundSheets = rawFiles.map((f: any) => ({
                        id: f.id || f.file_id || `${dataset.dataset_id || dataset.id}-${f.name || f.filename}`,
                        name: f.name || f.filename || "Unnamed File",
                        path: f.path || dataset.file_path, // Store real path
                        status: f.status || 'uploaded'
                    }));
                } else {
                    // Fallback for legacy or single file datasets
                    foundSheets = [{
                        id: dataset.dataset_id || dataset.id || "main",
                        name: dataset.name || "Main Dataset",
                        path: dataset.file_path
                    }];
                }

                console.log("DataPrepLayout: Found Sheets", foundSheets);
                setSheets(foundSheets);
                addToast(`Schema stage active: ${foundSheets.length} source(s) identified.`, 'info');

                const files = Array.isArray(rawFiles) ? rawFiles : [];

                // 2. Load Existing Mappings & Rules from Manifest
                let existingRecipes: Record<string, RecipeStep[]> = {};
                if (files.length > 0) {
                    const existingMappings: Record<string, Record<string, string>> = {};

                    files.forEach((f: any) => {
                        const fid = f.id || f.file_id || `${dataset.dataset_id || dataset.id}-${f.name || f.filename}`;
                        if (f.column_mapping) existingMappings[fid] = f.column_mapping;
                        if (f.cleaning_rules) existingRecipes[fid] = f.cleaning_rules;
                    });
                    setColumnMappings(existingMappings);
                    setRecipes(existingRecipes);
                }

                // 3. Determine Active Sheet (Default to first)
                if (foundSheets.length > 0) {
                    const initialInfo = foundSheets[0];
                    setActiveSheetId(initialInfo.id);

                    // 3. Init Session for this sheet
                    await initSessionForSheet(datasetId, initialInfo.id, initialInfo.name, initialInfo.path, existingRecipes[initialInfo.id]);
                } else {
                    setStatusMsg("No files found in this dataset.");
                    setIsLoading(false);
                }

            } catch (error) {
                console.error("Failed to load layout", error);
                setStatusMsg("Error loading dataset metadata.");
                setIsLoading(false);
            }
        };

        loadDatasetAndSession();
    }, [datasetId]);

    const initSessionForSheet = async (dsId: string, sheetId: string, sheetName: string, filePath?: string, savedRules?: RecipeStep[]) => {
        setIsLoading(true);
        setStatusMsg(`Loading ${sheetName}...`);
        try {
            // Use real path if available, else try simple name (which likely fails if not in CWD, but better than mock)
            // Ideally backend handles lookup by ID if Path is missing.
            const targetPath = filePath || sheetName;

            // 2. Initialize Backend Session (Authenticated)
            const initData = await datasetsAPI.initWorkspace({
                dataset_id: dsId,
                file_id: sheetId,
                file_path: targetPath,
                sheet_name: sheetName.includes('[') ? (sheetName.match(/\[(.*?)\]/) || [])[1] : undefined
            });

            const { session_id, columns: cols, preview, column_stats, total_rows, history } = initData;

            setSessionId(session_id);
            setColumns(cols);
            setData(preview);
            if (history && history.length > 0) {
                setRecipe(history.map((op: any) => ({
                    id: op.id,
                    description: op.description || op.type,
                    type: 'clean'
                })));
            } else if (savedRules) {
                setRecipe(savedRules);
            } else {
                setRecipe([]);
            }
            setColumnStats(column_stats);
            setTotalRows(total_rows || preview.length); // Fallback if missing
            setOffset(0); // Reset pagination
            setIsLoading(false);
            setStatusMsg(`Loaded ${sheetName}.`);
        } catch (err) {
            console.error("Init Session Failed:", err);
            // @ts-ignore
            if (err.response) {
                // @ts-ignore
                console.error("Backend Response:", err.response.data);
                // @ts-ignore
                setStatusMsg(`Error: ${err.response.data.detail || 'Backend error'}`);
            } else {
                setStatusMsg('Error loading session. Backend might not be running.');
            }
            setIsLoading(false);
        }
    };

    const handleConfirmAndIngest = () => {
        setShowDiffModal(true);
    };

    const handleActualIngest = async () => {
        setShowDiffModal(false);
        try {
            setIsLoading(true);
            setStatusMsg("Finalizing cleaned data...");
            if (sessionId) {
                await datasetsAPI.finalizeWorkspace(sessionId);
            }

            setStatusMsg("Saving mapping and starting ingestion...");
            // Send full mapping board for the entire dataset
            const targetDatasetId = datasetId || localStorage.getItem('activeIngestionDatasetId') || '';

            // Explicitly sync current recipe to store before final save
            const finalRecipes = { ...recipes };
            if (activeSheetId) {
                finalRecipes[activeSheetId] = recipe;
            }

            await datasetsAPI.updateDataset(targetDatasetId, {
                column_mappings: columnMappings,
                cleaning_rules: finalRecipes
            });
            await datasetsAPI.ingestDataset(targetDatasetId);

            addToast("Ingestion started successfully!", "success");
            onBack(); // Go back to library
        } catch (e: any) {
            console.error("Ingestion failed - FULL ERROR:", e);
            if (e.response) {
                console.error("Error response data:", e.response.data);
                console.error("Error response status:", e.response.status);
            }
            const errorMsg = e.response?.data?.detail || e.message || "Failed to finalize or ingest data";
            addToast(`Error: ${errorMsg}`, "error");
            setStatusMsg(`Ingestion failed: ${errorMsg}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSwitchSheet = (sheet: Sheet) => {
        if (sheet.id === activeSheetId) return;
        setActiveSheetId(sheet.id);
        const targetId = datasetId || localStorage.getItem('activeIngestionDatasetId') || '';
        initSessionForSheet(targetId, sheet.id, sheet.name, sheet.path, recipes[sheet.id]);
    };

    const handleAddSheet = () => {
        // Trigger file input
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.csv,.xlsx,.xls';
        input.onchange = async (e: any) => {
            const file = e.target.files[0];
            if (!file) return;

            // TODO: Implement actual file upload to dataset
            // For now, valid simulation: Add to sheets list as if uploaded
            const newSheet: Sheet = {
                id: `new-${Date.now()}`,
                name: file.name,
                path: file.name, // Placeholder
                status: 'uploaded'
            };
            setSheets(prev => [...prev, newSheet]);
            setActiveSheetId(newSheet.id);
            // In real app: await datasetsAPI.uploadFile(datasetId, file);
            addToast(`Uploaded ${file.name}`, 'success');
        };
        input.click();
    };

    // Operation Logic
    const handleApplyOp = async (opType: string, params: any = {}) => {
        if (!sessionId) return;

        // Determine scope
        let targetColumns: string[] = [];
        if (selection?.type === 'column' && typeof selection.id === 'string') {
            targetColumns = [selection.id];
        } else if (selection?.type === 'all') {
            // All columns
            targetColumns = []; // Backend usually interprets empty as all, or we send all
        } else if (opType === 'delete_row' && selection?.type === 'row') {
            // Handle row deletion specifically if backend supports it
            params = { ...params, row_index: selection.id };
        } else if (selection?.type === 'cell') {
            // For now, default to column of the cell? or warn?
            // Let's default to the column the cell belongs to for transforms
            if (selection.cell) targetColumns = [selection.cell.c];
        }

        const mappedOpType = mapOpToBackend(opType);

        setStatusMsg(`Running: ${opType} on ${targetColumns.length > 0 ? targetColumns.join(', ') : 'Dataset'}...`);
        setIsLoading(true);

        try {

            // Inject 'mode' for text operations if mapped to normalize_text
            if (mappedOpType === 'normalize_text' && !params.mode) {
                if (['upper', 'lower', 'title', 'trim', 'remove_punct'].includes(opType)) {
                    params.mode = opType;
                }
            }

            // Inject 'target_type' for change_type
            if (mappedOpType === 'change_type' && !params.target_type) {
                if (opType === 'to_numeric') params.target_type = 'numeric';
                else if (opType === 'to_string') params.target_type = 'string';
                else if (opType === 'to_date' || opType === 'smart_date') params.target_type = 'datetime';
                else if (opType === 'to_bool') params.target_type = 'bool';
            }

            const resData = await datasetsAPI.applyOperation(sessionId, {
                operation_type: mappedOpType,
                params: params,
                columns: targetColumns
            });
            setData(resData.preview);
            setColumnStats(resData.column_stats); // Update stats
            if (resData.total_rows !== undefined) {
                setTotalRows(resData.total_rows);
            }

            // Map Backend History to Recipe
            const newRecipe = resData.history.map((op: any) => ({
                id: op.id,
                description: op.description || op.type,
                type: 'clean' // simplify for now
            }));
            setRecipe(newRecipe);

            // Fetch Updated Code
            fetchCode();

            setStatusMsg(`Operation ${mappedOpType} applied successfully.`);
            setIsLoading(false);
        } catch (err) {
            console.error(err);
            setStatusMsg('Operation failed.');
            setIsLoading(false);
        }
    };

    const handleSaveCheckpoint = async (stepName: string, description: string) => {
        setIsLoading(true);
        setStatusMsg('Saving version checkpoint...');
        try {
            // Simulate saving checkpoint by updating dataset metadata
            // In a real implementation, this would be a dedicated proper endpoint
            // For now, we update the dataset with a new history entry

            // 1. Get current
            const currentDs = await datasetsAPI.getDataset(datasetId);
            const newHistoryItem = {
                step: stepName,
                timestamp: new Date().toISOString(),
                description: description,
                version: (currentDs.history?.length || 0) + 1,
                user: 'Current User' // Replace with actual user if available
            };

            const updatedHistory = [...(currentDs.history || []), newHistoryItem];

            // 2. Update
            await datasetsAPI.updateDataset(datasetId, {
                history: updatedHistory,
                status: stepName === 'CLEAN' ? 'Cleaned' : 'Mapped' // Explicit statuses
            });

            addToast(`Version ${newHistoryItem.version} saved successfully!`, 'success');
            setStatusMsg('Checkpoint saved.');
        } catch (e) {
            console.error(e);
            addToast('Failed to save checkpoint', 'error');
            setStatusMsg('Save failed.');
        } finally {
            setIsLoading(false);
        }
    };



    // Fetch Python Code
    const fetchCode = async () => {
        if (!sessionId) return;
        try {
            const data = await datasetsAPI.getWorkspaceCode(sessionId);
            setGeneratedCode(data.python_code);
        } catch (e) {
            console.error(e);
        }
    };

    const handleUndo = async () => {
        if (!sessionId) return;
        setIsLoading(true);
        try {
            const resData = await datasetsAPI.undoWorkspaceOperation(sessionId);
            setData(resData.preview);
            const newRecipe = resData.history.map((op: any) => ({
                id: op.id,
                description: op.description || op.type,
                type: 'clean'
            }));
            setRecipe(newRecipe);
            setStatusMsg('Undo successful.');
        } catch (err) {
            setStatusMsg('Undo failed.');
        } finally {
            setIsLoading(false);
        }
    }

    // Keyboard Shortcuts (Moved here to fix ReferenceError)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'z') {
                    e.preventDefault();
                    if (e.shiftKey) {
                        handleApplyOp('redo');
                    } else {
                        handleUndo();
                    }
                } else if (e.key === 'y') {
                    e.preventDefault();
                    handleApplyOp('redo');
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [sessionId]); // Removed dependency on handlers to avoid cycles if they aren't stable

    // Helper mapping
    const mapOpToBackend = (uiOp: string) => {
        switch (uiOp) {
            case 'run_custom_code': return 'run_custom_code';
            case 'remove_duplicates': return 'remove_duplicates';
            case 'fill_missing': return 'fill_missing';
            case 'auto_clean': return 'auto_clean';
            case 'uppercase': return 'normalize_text';
            case 'upper': return 'normalize_text';
            case 'lower': return 'normalize_text';
            case 'title': return 'normalize_text';
            case 'remove_punct': return 'normalize_text';
            case 'drop_missing': return 'drop_missing';
            case 'trim': return 'normalize_text';
            case 'pii_mask': return 'normalize_text';
            case 'smart_date': return 'change_type';
            case 'to_numeric': return 'change_type';
            case 'to_string': return 'change_type';
            case 'to_date': return 'change_type';
            case 'to_bool': return 'change_type';
            case 'split_column': return 'split_column';
            case 'remove_outliers': return 'filter';
            case 'sort': return 'sort';
            case 'filter': return 'filter';
            // Simulations
            case 'regex_pattern': return 'normalize_text';
            case 'hash_id': return 'normalize_text';
            case 'region_std': return 'normalize_text';
            case 'flag_row': return 'filter';
            case 'save_template': return 'auto_clean';
            case 'run_all': return 'auto_clean';
            case 'paste': return 'auto_clean';
            case 'copy': return 'auto_clean';
            case 'cut': return 'auto_clean';
            case 'redo': return 'auto_clean';
            case 'profile': return 'auto_clean';
            case 'run_custom_code': return 'run_custom_code';

            default: return 'auto_clean';
        }
    }

    // Grid Editing Logic
    const handleCellUpdate = (rowIndex: number, column: string, value: any, colIndex?: number) => {
        const newData = [...data];

        // 1. Expand Rows if needed
        if (rowIndex >= newData.length) {
            for (let i = newData.length; i <= rowIndex; i++) {
                newData[i] = {}; // Create empty row object
            }
        }

        // 2. Expand Columns if needed (Fixing Shift Bug)
        if (colIndex !== undefined && colIndex >= columns.length) {
            // Helper to generate labels (same as Grid)
            const getColLabel = (index: number): string => {
                let label = '';
                let i = index;
                while (i >= 0) {
                    label = String.fromCharCode((i % 26) + 65) + label;
                    i = Math.floor(i / 26) - 1;
                }
                return label;
            };

            const newCols = [...columns];
            // Fill gaps from current length up to the edited column index
            for (let i = columns.length; i <= colIndex; i++) {
                // If it's the target column, use the passed name (usually same as label), otherwise generate
                const colName = (i === colIndex) ? column : getColLabel(i);
                newCols.push(colName);
            }
            setColumns(newCols);
        } else if (!columns.includes(column)) {
            // Fallback if no index (shouldn't happen with new Grid)
            setColumns(prev => [...prev, column]);
        }

        // 3. Update Value
        newData[rowIndex] = { ...newData[rowIndex], [column]: value };

        // PERSIST TO BACKEND
        if (sessionId) {
            datasetsAPI.applyOperation(sessionId, {
                operation_type: 'update_cell',
                params: {
                    row_index: rowIndex,
                    column: column,
                    value: value
                },
                columns: [column]
            }).then(resData => {
                setColumnStats(resData.column_stats);
                const newRecipe = resData.history.map((op: any) => ({
                    id: op.id,
                    description: op.description || op.type,
                    type: 'clean'
                }));
                setRecipe(newRecipe);
                fetchCode();
            }).catch(err => {
                console.error("Failed to persist cell update", err);
                addToast("Failed to save cell edit to server", "error");
            });
        }

        setData(newData);
        setStatusMsg(`Updated cell[${rowIndex + 1}, ${column}] to "${value}"`);
    };

    // Header Actions
    const handleHeaderAction = (col: string, action: string) => {
        if (action === 'sort') {
            handleApplyOp('sort', { column: col, ascending: true });
        } else if (action === 'filter') {
            // Mock filter for now, or prompt user
            handleApplyOp('filter', { query: `${col} != ''` });
        } else if (action === 'profile') {
            handleApplyOp('profile'); // Forces stats refresh
        }
    };

    return (
        <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden text-slate-900 font-sans selection:bg-emerald-100">

            {/* 1. Window Title Bar */}
            <div className="h-9 bg-[#107c41] flex items-center justify-between px-4 text-white shadow-sm z-20">
                <div className="flex items-center gap-4">
                    <button onClick={() => viewMode === 'dashboard' ? onBack() : setViewMode('dashboard')} className="p-1.5 hover:bg-white/10 rounded-full transition-colors"><ArrowLeft size={16} /></button>
                    <div className="flex items-center gap-2">
                        <FileSpreadsheet size={16} className="opacity-80" />
                        <span className="text-sm font-semibold tracking-wide">Data Prep Engine</span>
                    </div>
                    <div className="h-4 w-px bg-white/20 mx-2"></div>
                    <span className="text-xs font-mono opacity-90 bg-white/10 px-2 py-0.5 rounded">{datasetId} {viewMode !== 'dashboard' && ` / ${viewMode === 'grid' ? 'Cleaning' : 'Mapping'}`}</span>
                </div>
                <div className="flex items-center gap-3 text-xs opacity-90">
                    <button
                        onClick={() => setShowRecipePanel(!showRecipePanel)}
                        className={`px-2 py-1 rounded flex items-center gap-1 transition-colors ${showRecipePanel ? 'bg-white/20' : 'hover:bg-white/10'} `}
                    >
                        <List size={14} /> Recipe
                    </button>
                    <button
                        onClick={() => setShowCode(!showCode)}
                        className={`px-2 py-1 rounded flex items-center gap-1 transition-colors ${showCode ? 'bg-white/20' : 'hover:bg-white/10'} `}
                    >
                        <Code2 size={14} /> Code
                    </button>
                    <button className="hover:bg-white/10 px-2 py-1 rounded flex items-center gap-1"><Save size={14} /> Autosave On</button>
                </div>
            </div>

            {/* VIEW: DASHBOARD */}
            {viewMode === 'dashboard' && (
                <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900 p-8 flex items-center justify-center animate-in zoom-in-95 duration-300">
                    <div className="max-w-6xl w-full grid md:grid-cols-3 gap-8">

                        {/* Card: Mapping */}
                        <div
                            onClick={() => setViewMode('mapping')}
                            className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all group cursor-pointer relative overflow-hidden flex flex-col min-h-[420px]"
                        >
                            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                                <Layers size={180} />
                            </div>
                            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform relative">
                                <Layers size={32} />
                                <div className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-lg shadow-indigo-500/40">NEW</div>
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">
                                Schema Mapping
                            </h3>
                            <p className="text-slate-500 leading-relaxed mb-8 flex-1 text-sm font-medium">
                                Harmonize your data structure. Map columns across multiple files or sheets to the standard global schema for consistent reporting.
                            </p>
                            <div className="flex items-center gap-2 text-indigo-600 font-bold group-hover:translate-x-1 transition-transform">
                                Start Mapping <ArrowRight size={18} />
                            </div>
                        </div>

                        {/* Card: Cleaning */}
                        <div
                            onClick={() => setViewMode('grid')}
                            className="bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all group cursor-pointer relative overflow-hidden flex flex-col min-h-[420px]"
                        >
                            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                                <Sparkles size={180} />
                            </div>
                            <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform">
                                <Table size={32} />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">Cleanup & Prep</h3>
                            <p className="text-slate-500 leading-relaxed mb-8 flex-1 text-sm font-medium">
                                View the spreadsheet grid. Clean outliers, fill missing/incorrect values, and transform data types manually or with AI agents.
                            </p>
                            <div className="flex items-center gap-2 text-emerald-600 font-bold group-hover:translate-x-1 transition-transform">
                                Open Browser <ArrowRight size={18} />
                            </div>
                        </div>

                        {/* Card: Finalize */}
                        <div
                            onClick={handleConfirmAndIngest}
                            className={`bg-white dark:bg-slate-800 rounded-3xl p-8 border border-slate-200 dark:border-slate-700 hover:border-blue-600 hover:shadow-2xl hover:shadow-blue-500/10 transition-all group cursor-pointer relative overflow-hidden flex flex-col min-h-[420px] ${isLoading ? 'opacity-80 pointer-events-none' : ''}`}
                        >
                            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                                <CheckCircle2 size={180} />
                            </div>
                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform ${isLoading ? 'bg-slate-100 dark:bg-slate-700' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600'}`}>
                                {isLoading ? <RotateCcw className="animate-spin" size={32} /> : <CheckCircle2 size={32} />}
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">Finalize & Ingest</h3>
                            <p className="text-slate-500 leading-relaxed mb-8 flex-1 text-sm font-medium">
                                Once mapping and cleaning is complete, move data to the production pipeline for reporting, risk analysis and automated settlement.
                            </p>
                            <div className={`flex items-center gap-2 font-bold group-hover:translate-x-1 transition-transform ${isLoading ? 'text-slate-400' : 'text-blue-600'}`}>
                                {isLoading ? 'Processing Ingestion...' : 'Confirm & Ingest Data'} <ArrowRight size={18} />
                            </div>
                        </div>

                    </div>
                </div>
            )}

            {/* VIEW: MAPPING */}
            {/* VIEW: MAPPING */}
            {viewMode === 'cleaning' && (
                <div className="flex-1 overflow-hidden relative">
                    <CleaningRules
                        fileColumns={columns}
                        onBack={() => setViewMode('grid')}
                        onApply={(rules) => {
                            // Apply rules logic here
                            // For MVP, we can just log or add a history item
                            handleSaveCheckpoint('CLEAN', `Applied ${rules.length} cleaning rules`);
                            setViewMode('grid');
                        }}
                    />
                </div>
            )}

            {/* VIEW: MAPPING */}
            {viewMode === 'mapping' && (
                <div className="flex-1 overflow-hidden relative">
                    <SchemaMapping
                        isSourceColumnsOpen={isSourceColumnsOpen}
                        setIsSourceColumnsOpen={setIsSourceColumnsOpen}
                        fileColumns={columns}
                        columnMapping={activeSheetId ? (columnMappings[activeSheetId] || {}) : {}}
                        setColumnMapping={(mapping: any) => {
                            if (!activeSheetId) return;
                            setColumnMappings(prev => ({
                                ...prev,
                                [activeSheetId]: typeof mapping === 'function' ? mapping(prev[activeSheetId] || {}) : mapping
                            }));
                        }}
                        columnMappings={columnMappings}
                        viewingFile={sheets.find(s => s.id === activeSheetId)}
                        sheets={sheets}
                        activeSheetId={activeSheetId}
                        onSwitchSheet={handleSwitchSheet}
                        onTabChange={() => setViewMode('grid')}
                        onConfirm={handleConfirmAndIngest}
                    />
                </div>
            )}

            {/* VIEW: GRID (Original Workspace) */}
            {viewMode === 'grid' && (
                <>
                    {/* 2. Ribbon Interface */}
                    <div className="bg-[#f3f4f6] dark:bg-slate-900 flex flex-col border-b border-slate-300 dark:border-slate-800 shadow-sm z-10">
                        {/* Tabs */}
                        <div className="flex px-4 pt-2 gap-1 bg-[#f3f4f6] dark:bg-slate-900">
                            <RibbonTab label="Home" active={activeTab === 'Home'} onClick={() => setActiveTab('Home')} />
                            <RibbonTab label="Clean" active={activeTab === 'Clean'} onClick={() => setActiveTab('Clean')} />
                            <RibbonTab label="Transform" active={activeTab === 'Transform'} onClick={() => setActiveTab('Transform')} />
                            <RibbonTab label="Automation" active={activeTab === 'Automation'} onClick={() => setActiveTab('Automation')} />
                            <RibbonTab label="Analyze" active={activeTab === 'Analyze'} onClick={() => setActiveTab('Analyze')} />
                            <RibbonTab label="AI Copilot" active={activeTab === 'AI Copilot'} onClick={() => setActiveTab('AI Copilot')} />
                        </div>

                        {/* Toolbar Container */}
                        <div className="h-28 bg-white dark:bg-slate-900 w-full px-4 py-2 flex items-stretch gap-2 overflow-x-auto">
                            {activeTab === 'Clean' && (
                                <RibbonGroup label="Rules">
                                    <RibbonButton icon={List} label="Cleaning Rules" onClick={() => setViewMode('cleaning')} featured color="text-emerald-600" />
                                </RibbonGroup>
                            )}

                            {/* AUTOMATION TAB */}
                            {activeTab === 'Automation' && (
                                <>
                                    <RibbonGroup label="Configuration">
                                        <RibbonButton icon={Zap} label="Workflows" onClick={() => onNavigate?.('automation')} featured color="text-amber-500" />
                                    </RibbonGroup>

                                    <RibbonGroup label="Smart Pattern">
                                        <RibbonButton icon={Wand2} label="Detect" onClick={() => handleApplyOp('smart_pattern')} featured color="text-purple-600" />
                                        <RibbonButton icon={Wand2} label="Regex" onClick={() => handleApplyOp('regex_pattern')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Standardize">
                                        <RibbonButton icon={ShieldAlert} label="Phone" onClick={() => handleApplyOp('std_phone')} />
                                        <RibbonButton icon={ShieldAlert} label="Email" onClick={() => handleApplyOp('std_email')} />
                                        <RibbonButton icon={Eraser} label="Clean Chars" onClick={() => handleApplyOp('remove_special_chars')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Dynamic Rules">
                                        <RibbonButton icon={Filter} label="If/Then" onClick={() => handleApplyOp('dynamic_rule')} />
                                        <RibbonButton icon={AlertTriangle} label="Flag" onClick={() => handleApplyOp('flag_row')} color="text-amber-600" />
                                    </RibbonGroup>

                                    <RibbonGroup label="Privacy & Security">
                                        <RibbonButton icon={ShieldAlert} label="PII Guard" onClick={() => handleApplyOp('pii_mask')} color="text-red-600" />
                                        <RibbonButton icon={Key} label="Hash IDs" onClick={() => handleApplyOp('hash_id')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Intelligent Format">
                                        <RibbonButton icon={CalendarCheck} label="Smart Date" onClick={() => handleApplyOp('smart_date')} color="text-blue-600" />
                                        <RibbonButton icon={Map} label="Region Std" onClick={() => handleApplyOp('region_std')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Data Quality">
                                        <RibbonButton icon={Eraser} label="Anomaly Zap" onClick={() => handleApplyOp('remove_outliers')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Bulk Actions">
                                        <RibbonButton icon={Play} label="Run All" onClick={() => handleApplyOp('run_all')} featured color="text-emerald-600" />
                                    </RibbonGroup>
                                </>
                            )}

                            {/* HOME TAB */}
                            {activeTab === 'Home' && (
                                <>
                                    <RibbonGroup label="Clipboard">
                                        <RibbonButton icon={Clipboard} label="Paste" onClick={() => handleApplyOp('paste')} />
                                        <RibbonButton icon={Scissors} label="Cut" onClick={() => handleApplyOp('cut')} />
                                        <RibbonButton icon={Copy} label="Copy" onClick={() => handleApplyOp('copy')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Edit">
                                        <RibbonButton icon={Undo} label="Undo" onClick={handleUndo} />
                                        <RibbonButton icon={Redo} label="Redo" onClick={() => handleApplyOp('redo')} />
                                        {selection?.type === 'row' && (
                                            <RibbonButton icon={Trash2} label="Del Row" onClick={() => handleApplyOp('delete_row')} color="text-red-600" />
                                        )}
                                    </RibbonGroup>

                                    <RibbonGroup label="Cleaning">
                                        <RibbonButton icon={Sparkles} label="Auto Clean" onClick={() => handleApplyOp('auto_clean')} featured color="text-purple-500" />
                                    </RibbonGroup>
                                </>
                            )}

                            {/* TAB: CLEAN */}
                            {activeTab === 'Clean' && (
                                <>
                                    <RibbonGroup label="Text Operations">
                                        <RibbonButton icon={AlignLeft} label="Trim Space" onClick={() => handleApplyOp('trim')} />
                                        <RibbonButton icon={Bold} label="UPPER" onClick={() => handleApplyOp('upper')} />
                                        <RibbonButton icon={Italic} label="lower" onClick={() => handleApplyOp('lower')} />
                                        <RibbonButton icon={FileText} label="Title Case" onClick={() => handleApplyOp('title')} />
                                        <RibbonButton icon={Eraser} label="No Punct" onClick={() => handleApplyOp('remove_punct')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Missing Data">
                                        <RibbonButton icon={Database} label="Fill 0" onClick={() => handleApplyOp('fill_missing', { strategy: 'value', value: 0 })} />
                                        <RibbonButton icon={Database} label="Fill Mean" onClick={() => handleApplyOp('fill_missing', { strategy: 'mean' })} />
                                        <RibbonButton icon={Ban} label="Drop Nulls" onClick={() => handleApplyOp('drop_missing')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Rows">
                                        <RibbonButton icon={Copy} label="Dedup" onClick={() => handleApplyOp('remove_duplicates')} />
                                        {selection && selection.type === 'row' && (
                                            <RibbonButton icon={Trash2} label="Del Row" onClick={() => handleApplyOp('delete_row')} />
                                        )}
                                    </RibbonGroup>
                                </>
                            )}

                            {activeTab === 'Transform' && (
                                <>
                                    <RibbonGroup label="Data Types">
                                        <RibbonButton icon={ArrowUpDown} label="To Number" onClick={() => handleApplyOp('to_numeric')} />
                                        <RibbonButton icon={FileText} label="To String" onClick={() => handleApplyOp('to_string')} />
                                        <RibbonButton icon={CalendarCheck} label="To Date" onClick={() => handleApplyOp('to_date')} />
                                        <RibbonButton icon={CheckCircle2} label="To Bool" onClick={() => handleApplyOp('to_bool')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Columns">
                                        <RibbonButton icon={Split} label="Split" onClick={() => handleApplyOp('split_column')} />
                                        <RibbonButton icon={Layers} label="Merge" onClick={() => handleApplyOp('merge_column')} />
                                    </RibbonGroup>
                                </>
                            )}

                            {activeTab === 'Analyze' && (
                                <>
                                    <RibbonGroup label="Visuals">
                                        <RibbonButton icon={BarChart3} label="Bar" onClick={() => handleApplyOp('viz_bar')} />
                                        <RibbonButton icon={PieChart} label="Pie" onClick={() => handleApplyOp('viz_pie')} />
                                    </RibbonGroup>

                                    <RibbonGroup label="Summary">
                                        <RibbonButton icon={List} label="Stats" onClick={() => handleApplyOp('profile')} featured color="text-blue-500" />
                                    </RibbonGroup>

                                    <RibbonGroup label="Export">
                                        <RibbonButton icon={Download} label="Download" onClick={() => handleApplyOp('download')} />
                                        <RibbonButton icon={Share2} label="Share" onClick={() => handleApplyOp('share')} />
                                    </RibbonGroup>
                                </>
                            )}

                            {activeTab === 'AI Copilot' && (
                                <>
                                    <RibbonGroup label="Assistant">
                                        <RibbonButton icon={Wand2} label="Ask AI" onClick={() => handleApplyOp('ai_suggest')} featured color="text-purple-600" />
                                        <RibbonButton icon={Sparkles} label="Insight" onClick={() => handleApplyOp('ai_insight')} />
                                    </RibbonGroup>
                                </>
                            )}
                        </div>
                    </div>

                    {/* 3. Main Workspace Area */}
                    <div className="flex-1 flex overflow-hidden relative">

                        {/* Center: Grid & Formula */}
                        <div className="flex-1 flex flex-col min-w-0 relative">
                            {/* Formula Bar (Excel specific) */}
                            <div className="h-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center px-2 z-10">
                                <div className="w-8 flex justify-center text-slate-400 font-mono text-xs">fx</div>
                                <div className="h-4 w-px bg-slate-300 mx-2"></div>
                                <input type="text" className="flex-1 bg-transparent text-sm outline-none text-slate-700 dark:text-slate-200" placeholder="Function or value..." />
                            </div>

                            {/* Grid Wrapper */}
                            <div className="flex-1 overflow-hidden relative bg-slate-100 dark:bg-slate-950">
                                <div className="h-full w-full p-2 pb-8"> {/* pb-8 for sheet bar clearance? No, sheet bar is outside */}
                                    <DataPrepGrid
                                        columns={columns}
                                        data={data}
                                        isLoading={isLoading}
                                        onCellUpdate={handleCellUpdate}
                                        columnStats={columnStats}
                                        onHeaderAction={handleHeaderAction}
                                        selection={selection}
                                        onSelectionChange={setSelection}
                                    />
                                </div>

                                {/* Code Panel Overlay (Floating) */}
                                {showCode && (
                                    <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[#1e1e1e] text-white shadow-2xl border-l border-slate-700 flex flex-col animate-in slide-in-from-right duration-300 z-30">
                                        <div className="h-10 border-b border-white/10 flex items-center justify-between px-4 bg-white/5">
                                            <span className="font-mono text-xs uppercase tracking-wider text-emerald-400">Python Transformation Code</span>
                                            <button onClick={() => setShowCode(false)} className="hover:bg-white/10 p-1 rounded"><ArrowLeft size={14} /></button>
                                        </div>
                                        <div className="flex-1 overflow-hidden font-mono text-xs leading-relaxed opacity-90 relative">
                                            <CodeEditor
                                                value={generatedCode || "# Write your custom pandas transformations here...\nimport pandas as pd\n\ndef transform(df):\n    # df is your dataframe\n    return df"}
                                                onChange={(val) => setGeneratedCode(val || "")}
                                                language="python"
                                                theme="vs-dark"
                                            />
                                        </div>
                                        <div className="p-3 border-t border-white/10 bg-white/5 flex justify-end gap-2">
                                            <button
                                                onClick={() => { navigator.clipboard.writeText(generatedCode) }}
                                                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded text-xs"
                                            >
                                                Copy
                                            </button>
                                            <button
                                                onClick={() => {
                                                    // Placeholder for execution logic (would call backend apply_code)
                                                    handleApplyOp('run_custom_code', { code: generatedCode });
                                                }}
                                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 rounded text-xs font-bold flex items-center gap-2"
                                            >
                                                <Play size={10} /> Run Script
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right: Recipe Panel */}
                        {showRecipePanel && (
                            <div className="w-64 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col z-10 shrink-0">
                                <div className="h-9 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-3 bg-slate-50 dark:bg-slate-800/50">
                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide">Applied Steps</span>
                                    <span className="text-[10px] text-slate-400 bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded-full">{recipe.length}</span>
                                </div>
                                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                    {recipe.length === 0 && (
                                        <div className="text-center py-8 text-slate-400 text-xs italic">
                                            No operations applied yet.
                                        </div>
                                    )}
                                    {recipe.map((step, i) => (
                                        <div key={step.id || i} className="p-2 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs shadow-sm flex items-start gap-2 group">
                                            <div className="mt-0.5 text-emerald-600"><CheckCircle2 size={12} /></div>
                                            <div className="flex-1">
                                                <div className="font-semibold text-slate-700 dark:text-slate-200 line-clamp-2">{step.description}</div>
                                                <div className="text-[10px] text-slate-400 mt-0.5 uppercase">{step.type}</div>
                                            </div>
                                            <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-opacity">
                                                <XCircle size={12} className="text-slate-400" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                                    <button onClick={() => handleApplyOp('export_recipe')} className="w-full py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-emerald-600 transition-colors flex items-center justify-center gap-2">
                                        <Workflow size={12} /> Save Recipe
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 4. Sheet Bar (Tabs) */}
                    <div className="h-8 bg-[#f3f4f6] dark:bg-slate-900 border-t border-slate-300 dark:border-slate-800 flex items-center px-2 z-20">
                        <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
                            <button onClick={handleAddSheet} className="w-8 h-full flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-sm">
                                <Plus size={16} />
                            </button>
                            {sheets.map(sheet => (
                                <button
                                    key={sheet.id}
                                    onClick={() => handleSwitchSheet(sheet)}
                                    className={`px-4 py-1 text-xs font-medium border-b-2 transition-colors min-w-[100px] text-center truncate ${activeSheetId === sheet.id
                                        ? 'bg-white dark:bg-slate-800 text-emerald-700 border-emerald-500 shadow-sm'
                                        : 'text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-800 border-transparent'
                                        }`}
                                >
                                    {sheet.name}
                                </button>
                            ))}
                            <button onClick={handleAddSheet} className="h-full px-3 hover:bg-[#0c5e31] text-white/80 transition-colors flex items-center justify-center">
                                <Plus size={14} />
                            </button>
                        </div>
                        <div className="flex items-center gap-4 px-2 text-xs font-mono text-slate-600 dark:text-slate-400">
                            <div className="flex items-center gap-3">
                                <span>ROWS: <span className="text-slate-900 dark:text-slate-200 font-bold">{data.length.toLocaleString()}</span> <span className="opacity-50">OF</span> <span className="text-indigo-600 font-bold">{totalRows.toLocaleString()}</span></span>
                                {data.length < totalRows && (
                                    <button
                                        onClick={handleLoadMore}
                                        disabled={isLoading}
                                        className="px-2 py-0.5 bg-indigo-600 text-white text-[10px] font-bold rounded hover:bg-indigo-700 shadow-sm active:scale-95 transition-all flex items-center gap-1 animate-pulse"
                                        title="Load next 1,000 rows"
                                    >
                                        <Plus size={10} strokeWidth={3} /> LOAD NEXT 20K
                                    </button>
                                )}
                                <span>COLS: <span className="text-slate-900 dark:text-slate-200 font-bold">{columns.length}</span></span>
                            </div>

                            <div className="h-3 w-px bg-slate-300 dark:bg-slate-700"></div>

                            <div className="flex items-center gap-3 min-w-[200px]">
                                {selectionStats?.type === 'Column' ? (
                                    <>
                                        <span>SUM: <span className="font-bold text-slate-900 dark:text-slate-200">{selectionStats.sum.toLocaleString()}</span></span>
                                        <span>AVG: <span className="font-bold text-slate-900 dark:text-slate-200">{selectionStats.avg.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span></span>
                                        <span>COUNT: <span className="font-bold text-slate-900 dark:text-slate-200">{selectionStats.count}</span></span>
                                    </>
                                ) : selectionStats?.type === 'Cell' ? (
                                    <span>VALUE: <span className="font-bold text-slate-900 dark:text-slate-200">{String(selectionStats.val)}</span></span>
                                ) : (
                                    <span className="opacity-80">{statusMsg}</span>
                                )}
                            </div>

                            <div className="flex-1"></div>

                            {/* Zoom Controls (Visual) */}
                            <div className="flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity">
                                <button className="hover:bg-slate-200 dark:hover:bg-slate-800 p-0.5 rounded"><Minus size={12} /></button>
                                <span>100%</span>
                                <button className="hover:bg-slate-200 dark:hover:bg-slate-800 p-0.5 rounded"><Plus size={12} /></button>
                            </div>
                        </div>
                    </div>
                </>
            )}
            <IngestDiffModal
                isOpen={showDiffModal}
                onClose={() => setShowDiffModal(false)}
                onConfirm={handleActualIngest}
                recipe={recipe}
                mappingsCount={Object.keys(columnMappings).reduce((acc, sheetId) => {
                    const sheetMapping = columnMappings[sheetId] || {};
                    // Only count keys that have a non-empty value
                    const mappedInSheet = Object.values(sheetMapping).filter(v => v && v.trim() !== "").length;
                    return acc + mappedInSheet;
                }, 0)}
                isLoading={isLoading}
            />
        </div>
    );
};
