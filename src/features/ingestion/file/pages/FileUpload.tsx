import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { UploadCloud, Layers, X, FileText, Table2, Info, Shuffle, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, ArrowRight, Check, Sparkles, Bot } from 'lucide-react';
import { FILE_ROLE_TAXONOMY, FILE_SUBTYPES } from '../../../../config/fileRoles';
import { FileLibrary } from '../components/FileLibrary';
import { useAI } from '../../../../context/AIContext';

interface FileItem {
    id: string;
    file: File;
}

interface FileUploadProps {
    // ... existing props
    dragActive: boolean;
    selectedFiles: FileItem[];
    datasetName: string;
    setDatasetName: (name: string) => void;
    tagMethod: string;
    setTagMethod: (method: 'auto' | 'manual') => void;
    customTag: string;
    setCustomTag: (tag: string) => void;
    isUploading: boolean;
    uploadProgress: number;
    fileConfigs: any[];
    setFileConfigs: React.Dispatch<React.SetStateAction<any[]>>;
    handleDrag: (e: React.DragEvent) => void;
    handleDrop: (e: React.DragEvent) => void;
    handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleUpload: () => void;
    removeFile: (index: number) => void;
    onNavigate?: (path: string) => void;
    onSelectDataset?: (id: string) => void;
    datasets?: any[];
    onRefresh?: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({
    dragActive,
    selectedFiles,
    datasetName,
    setDatasetName,
    tagMethod,
    setTagMethod,
    customTag,
    setCustomTag,
    isUploading,
    uploadProgress,
    fileConfigs,
    setFileConfigs,
    handleDrag,
    handleDrop,
    handleChange,
    handleUpload,
    removeFile,
    onNavigate,
    onSelectDataset,
    datasets = [], // Default to empty array
    onRefresh
}) => {
    const { openAI, askAI } = useAI();
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    const [isClassGuideOpen, setIsClassGuideOpen] = useState(true);

    // Initial AI Prompt
    useEffect(() => {
        // We can optionally auto-open or just set context
        // openAI("How does the file upload process work in Henovate?", { context: "File Upload Guide" });
    }, []);

    return (
        <div className="flex flex-col gap-4 w-full max-w-none h-full overflow-y-auto custom-scrollbar px-4 pb-6" data-ai-context="File Upload Screen">

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xl shadow-slate-200/40 dark:shadow-none transition-all duration-500">
                <div className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center gap-4 cursor-pointer" onClick={() => setIsGuideOpen(!isGuideOpen)}>
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
                            <Layers className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                            <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">How to Map Files Together</h3>
                            <p className="text-xs text-slate-500 font-medium tracking-wide">A Quick Guide to Help You Get Accurate Results</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={(e) => { e.stopPropagation(); askAI("Help me understand file upload requirements", { context: "File Upload Guide" }); }}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                        >
                            <Sparkles className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-wider">Ask AI Guide</span>
                        </button>
                        <button onClick={() => setIsGuideOpen(!isGuideOpen)} className="flex items-center gap-3 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 capitalize">{isGuideOpen ? 'Hide' : 'Show'} Guide</span>
                            {isGuideOpen ? <ChevronUp className="w-5 h-5 text-indigo-600" /> : <ChevronDown className="w-5 h-5 text-indigo-600" />}
                        </button>
                    </div>
                </div>

                {isGuideOpen && (
                    <div className="px-10 pb-12 pt-4 animate-in slide-in-from-top-4 duration-700">
                        <div className="space-y-16">
                            {/* Step 1 & 2: Setup */}
                            <div className="grid lg:grid-cols-2 gap-12">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-black text-sm">1</div>
                                        <h4 className="text-lg font-bold text-slate-900 dark:text-white">Step 1: Choose Multiple File Upload</h4>
                                    </div>
                                    <div className="pl-11 pr-6">
                                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                                            If you want to reconcile data (compare two or more files), select <strong>Multiple File Upload</strong>.
                                        </p>
                                        <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl text-xs text-amber-800 dark:text-amber-200">
                                            Use Single File Upload only when you are analyzing one file on its own.
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-black text-sm">2</div>
                                        <h4 className="text-lg font-bold text-slate-900 dark:text-white">Step 2: Create a Reconciliation Group</h4>
                                    </div>
                                    <div className="pl-11 pr-6 space-y-4">
                                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                            All files that should be compared must belong to the same group. Give the group a clear name.
                                        </p>
                                        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                                            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">Example Name</div>
                                            <div className="text-sm font-mono text-slate-800 dark:text-slate-200">Bank vs POS – March 2025</div>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['Track', 'Review', 'Investigate'].map((item) => (
                                                <div key={item} className="p-2 text-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg text-[10px] font-bold text-slate-500">
                                                    {item}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Step 3: Assign Roles (Detailed) */}
                            <div className="space-y-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-black text-sm">3</div>
                                    <h4 className="text-xl font-bold text-slate-900 dark:text-white">Step 3: Assign Each File a Role</h4>
                                </div>

                                <p className="pl-11 text-sm text-slate-600 dark:text-slate-400 max-w-2xl italic">
                                    Think of it like a conversation — every file has a part to play. Each file must be told what role it plays in the reconciliation.
                                </p>

                                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 pl-11">
                                    {/* Primary */}
                                    <div className="group p-6 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20 rounded-3xl transition-all hover:shadow-lg hover:shadow-blue-500/10">
                                        <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg mb-4">
                                            <CheckCircle2 className="w-6 h-6" />
                                        </div>
                                        <h5 className="text-sm font-black text-blue-900 dark:text-blue-200 uppercase tracking-tighter mb-2">🟦 Primary Record</h5>
                                        <p className="text-[11px] text-blue-800/70 dark:text-blue-300/60 leading-relaxed mb-4">
                                            Your main or trusted data source.
                                        </p>
                                        <ul className="space-y-1 text-[10px] text-blue-900/50 dark:text-blue-400/50 font-bold">
                                            <li>• Internal Ledger</li>
                                            <li>• Core System Export</li>
                                            <li>• Wallet Balance File</li>
                                        </ul>
                                    </div>

                                    {/* Counterparty */}
                                    <div className="group p-6 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/20 rounded-3xl transition-all hover:shadow-lg hover:shadow-emerald-500/10">
                                        <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-lg mb-4">
                                            <Shuffle className="w-6 h-6" />
                                        </div>
                                        <h5 className="text-sm font-black text-emerald-900 dark:text-emerald-200 uppercase tracking-tighter mb-2">🟩 Counterparty Record</h5>
                                        <p className="text-[11px] text-emerald-800/70 dark:text-emerald-300/60 leading-relaxed mb-4">
                                            The data you are comparing against.
                                        </p>
                                        <ul className="space-y-1 text-[10px] text-emerald-900/50 dark:text-emerald-400/50 font-bold">
                                            <li>• Bank Statement</li>
                                            <li>• POS Transactions</li>
                                            <li>• Payment Processor</li>
                                        </ul>
                                    </div>

                                    {/* Settlement */}
                                    <div className="group p-6 bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 rounded-3xl transition-all hover:shadow-lg hover:shadow-amber-500/10">
                                        <div className="w-10 h-10 bg-amber-600 text-white rounded-xl flex items-center justify-center shadow-lg mb-4">
                                            <Table2 className="w-6 h-6" />
                                        </div>
                                        <h5 className="text-sm font-black text-amber-900 dark:text-amber-200 uppercase tracking-tighter mb-2">🟨 Settlement</h5>
                                        <p className="text-[11px] text-amber-800/70 dark:text-amber-300/60 leading-relaxed mb-4">
                                            Confirms what was settled or completed.
                                        </p>
                                        <ul className="space-y-1 text-[10px] text-amber-900/50 dark:text-amber-400/50 font-bold">
                                            <li>• Settlement Reports</li>
                                            <li>• Clearing Files</li>
                                            <li>• Acquirer Confirm</li>
                                        </ul>
                                    </div>

                                    {/* Reference */}
                                    <div className="group p-6 bg-purple-50/50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-900/20 rounded-3xl transition-all hover:shadow-lg hover:shadow-purple-500/10">
                                        <div className="w-10 h-10 bg-purple-600 text-white rounded-xl flex items-center justify-center shadow-lg mb-4">
                                            <Info className="w-6 h-6" />
                                        </div>
                                        <h5 className="text-sm font-black text-purple-900 dark:text-purple-200 uppercase tracking-tighter mb-2">🟪 Reference</h5>
                                        <p className="text-[11px] text-purple-800/70 dark:text-purple-300/60 leading-relaxed mb-4">
                                            Supports reconciliation but is not matched directly.
                                        </p>
                                        <ul className="space-y-1 text-[10px] text-purple-900/50 dark:text-purple-400/50 font-bold">
                                            <li>• FX Rates</li>
                                            <li>• Merchant Master</li>
                                            <li>• Fee Schedules</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            {/* Step 4 & 5: Types & Behavior */}
                            <div className="grid lg:grid-cols-2 gap-12 border-t border-slate-100 dark:border-slate-800 pt-16">
                                <div className="space-y-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-black text-sm">4</div>
                                        <h4 className="text-lg font-bold text-slate-900 dark:text-white">Step 4: Choose the File Type (Auto-Guided)</h4>
                                    </div>
                                    <div className="pl-11 pr-6 space-y-4">
                                        <p className="text-sm text-slate-600 dark:text-slate-400">
                                            After selecting a role, choose what kind of file it is (Bank Statement, POS Log, etc.). This helps the system:
                                        </p>
                                        <div className="flex flex-wrap gap-2 text-xs text-slate-500 font-bold">
                                            <span className="p-2 border border-slate-100 rounded-lg">Understand structure</span>
                                            <span className="p-2 border border-slate-100 rounded-lg">Suggest matching rules</span>
                                            <span className="p-2 border border-slate-100 rounded-lg">Reduce errors</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-black text-sm">5</div>
                                        <h4 className="text-lg font-bold text-slate-900 dark:text-white">Step 5: Advanced Options Explained</h4>
                                    </div>
                                    <div className="pl-11 pr-6 space-y-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                        <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
                                            <p><span className="font-bold text-indigo-600">Header Skip Rows:</span> Use this if your file has titles or metadata above the actual column headers. Example: Set to 2 to skip rows 1 and 2.</p>
                                            <p><span className="font-bold text-indigo-600">Dataset Name:</span> Give your upload a name (e.g., "End of Year Audit") to easily find it later. Mandatory for groups.</p>
                                            <p><span className="font-bold text-indigo-600">Tagging Strategy:</span>
                                                <ul className="pl-4 list-disc mt-1 space-y-1 opacity-80">
                                                    <li><b>Auto-Tag:</b> System generates a unique ID (e.g., AUTO-1234). Good for routine uploads.</li>
                                                    <li><b>Custom Tag:</b> You define the ID (e.g., Q4_2025). Useful for tracking specific projects.</li>
                                                </ul>
                                            </p>
                                            <p><span className="font-bold text-indigo-600">Single vs. Group:</span> Use <b>Single</b> for individual file analysis. Use <b>Group</b> when uploading multiple files that need to be reconciled together.</p>
                                            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                                                <p><span className="font-bold text-indigo-600">💡 Tip: Excel with Multiple Sheets</span></p>
                                                <p className="opacity-90 mt-1">
                                                    If you upload a single Excel file with multiple sheets, the system treats it exactly like a <b>Group Upload</b>. Each sheet becomes a separate "file" that requires its own Role (Category/Type).
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Step 6: Review */}
                            <div className="p-10 bg-slate-900 dark:bg-slate-800 rounded-[2.5rem] text-white overflow-hidden relative shadow-2xl shadow-indigo-500/10">
                                <div className="absolute top-0 right-0 p-8 opacity-5">
                                    <CheckCircle2 className="w-40 h-40" />
                                </div>
                                <div className="relative z-10 grid lg:grid-cols-3 gap-12 items-center">
                                    <div className="lg:col-span-2 space-y-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-white text-slate-900 flex items-center justify-center font-black text-lg">6</div>
                                            <h4 className="text-2xl font-black tracking-tight">Step 6: Review Before Proceeding</h4>
                                        </div>
                                        <p className="text-sm text-slate-400 leading-relaxed max-w-xl">
                                            Before moving forward, make sure all files are in the correct group and each file has a role. Once confirmed, the system will lock the mapping.
                                        </p>
                                    </div>
                                    <div className="space-y-4">
                                        {['Accurate Reconciliation', 'Clear Mismatch Logic', 'Reliable Audit Trails'].map(text => (
                                            <div key={text} className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 text-[10px] font-bold uppercase tracking-widest">
                                                <Check className="w-4 h-4 text-emerald-400" />
                                                {text}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Footer Sections */}
                            <div className="grid md:grid-cols-2 gap-8 border-t border-slate-100 dark:border-slate-800 pt-12">
                                <div className="space-y-4">
                                    <h5 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Helpful Tips</h5>
                                    <ul className="space-y-2">
                                        {[
                                            'Use clear group names',
                                            'Only compare related files',
                                            'One primary record is best',
                                            'Reference files don’t reconcile directly',
                                            'When in doubt, keep it simple'
                                        ].map(tip => (
                                            <li key={tip} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                                                <Check className="w-4 h-4 text-emerald-500" />
                                                {tip}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="p-6 bg-indigo-600 rounded-3xl text-white">
                                    <h5 className="text-sm font-black uppercase tracking-widest mb-4">Why This Matters</h5>
                                    <p className="text-[11px] leading-relaxed opacity-80">
                                        Correct file mapping ensures accurate reconciliation, clear explanations for mismatches, faster investigations, and reliable audit trails.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-500">
                        <UploadCloud className="w-6 h-6" />
                    </div>
                    Upload Zone
                </h2>

                <div
                    data-ai-context="Upload Drag and Drop Zone. You can drop CSV, Excel, or JSON files here."
                    className={`min-h-[200px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 transition-colors ${dragActive
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-slate-600'
                        }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 rounded-full flex items-center justify-center mb-6 shadow-sm animate-bounce-slow">
                        <UploadCloud className="w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Drag and drop files</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 text-center max-w-[240px] mb-8 leading-relaxed">
                        Supported: CSV, Excel, JSON, XML, TXT, ZIP <br />
                        <span className="text-xs opacity-75">(Max 100MB per file)</span>
                    </p>
                    <label className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer transition-transform active:scale-95 shadow-lg shadow-indigo-500/20 flex items-center gap-2">
                        <span>Browse Computer</span>
                        <input type="file" multiple className="hidden" onChange={handleChange} accept=".csv,.xlsx,.xls,.json,.xml,.txt,.zip" />
                    </label>
                </div>
            </div >

            {/* Selected Files Configuration Area */}
            {
                selectedFiles.length > 0 && (
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800 animate-in slide-in-from-top-4">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Layers className="w-4 h-4 text-indigo-500" />
                                {selectedFiles.length > 1 ? 'Reconciliation Group' : 'Single File Upload'}
                            </h3>
                            {selectedFiles.length > 1 && (
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Group ID:</span>
                                    <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded border border-slate-200 dark:border-slate-700">
                                        PENDING-GEN
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">Dataset Name (Optional)</label>
                                    <input
                                        type="text"
                                        placeholder="Auto-generated if empty..."
                                        value={datasetName}
                                        onChange={(e) => setDatasetName(e.target.value)}
                                        className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="block text-xs font-bold text-slate-500 uppercase">Tagging Strategy</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => setTagMethod('auto')}
                                            className={`px-4 py-3 rounded-xl border text-left transition-all ${tagMethod === 'auto' ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 ring-1 ring-indigo-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}
                                        >
                                            <span className="text-xs font-bold block mb-1">Auto-Tag</span>
                                            <span className="text-[10px] text-slate-500 block leading-tight">Use file timestamps & user ID</span>
                                        </button>
                                        <button
                                            onClick={() => setTagMethod('manual')}
                                            className={`px-4 py-3 rounded-xl border text-left transition-all ${tagMethod === 'manual' ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 ring-1 ring-indigo-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}
                                        >
                                            <span className="text-xs font-bold block mb-1">Custom Tag</span>
                                            <span className="text-[10px] text-slate-500 block leading-tight">Enter a custom identifier</span>
                                        </button>
                                    </div>
                                    {tagMethod === 'manual' && (
                                        <input
                                            type="text"
                                            placeholder="Enter custom tag (e.g. Q3_FINANCE)"
                                            value={customTag}
                                            onChange={(e) => setCustomTag(e.target.value)}
                                            className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm animate-in fade-in"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
                                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{selectedFiles.length} File{selectedFiles.length !== 1 && 's'} Selected</span>
                                    <button onClick={() => {
                                        // clear logic should be handled by parent if needed, or iterate removeFile
                                        // For now assumes individual remove
                                    }} className="text-[10px] text-red-500 font-bold hover:underline">Clear All</button>
                                </div>
                                <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-[240px] custom-scrollbar">
                                    {selectedFiles.map((fileItem, idx) => (
                                        <div key={fileItem.id} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex items-center gap-3 overflow-hidden">
                                                    <div className="w-8 h-8 rounded bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 shrink-0">
                                                        <FileText className="w-4 h-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                                                            {fileItem.file.name} {(fileItem.file as any).sheetName ? `[${(fileItem.file as any).sheetName}]` : ''}
                                                        </p>
                                                        <div className="flex items-center gap-2">
                                                            <p className="text-[10px] text-slate-400">{(fileItem.file.size / 1024).toFixed(1)} KB</p>
                                                            <span className="text-[9px] font-bold px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded-full dark:bg-amber-900/30 dark:text-amber-400">
                                                                STAGED
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <button onClick={() => removeFile(idx)} className="text-slate-400 hover:text-red-500 transition-colors p-1">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>

                                            {/* File Specific Classification (Tiered) */}
                                            <div className="pl-11 space-y-3 mt-2">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                                    {/* Tier 1: Category */}
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-bold text-slate-400 uppercase">File Category</label>
                                                        <select
                                                            value={fileConfigs[idx]?.role_category || ''}
                                                            onChange={(e) => {
                                                                const newConfigs = [...fileConfigs];
                                                                newConfigs[idx] = {
                                                                    ...newConfigs[idx],
                                                                    role_category: e.target.value,
                                                                    role_type: '', // specific type resets on category change
                                                                    type: e.target.value // keeping legacy 'type' sync for now if needed, or better, derive it
                                                                };
                                                                setFileConfigs(newConfigs);
                                                            }}
                                                            className="w-full h-8 text-[10px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 outline-none focus:border-indigo-500 font-medium"
                                                        >
                                                            <option value="">-- Select Category --</option>
                                                            {Object.entries(FILE_ROLE_TAXONOMY).map(([key, config]) => (
                                                                <option key={key} value={key}>{config.label}</option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    {/* Tier 2: Type (Dependent) */}
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-bold text-slate-400 uppercase">Domain Type</label>
                                                        <select
                                                            disabled={!fileConfigs[idx]?.role_category}
                                                            value={fileConfigs[idx]?.role_type || ''}
                                                            onChange={(e) => {
                                                                const newConfigs = [...fileConfigs];
                                                                newConfigs[idx] = { ...newConfigs[idx], role_type: e.target.value, type: e.target.value }; // sync legacy type to specific role_type
                                                                setFileConfigs(newConfigs);
                                                            }}
                                                            className="w-full h-8 text-[10px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 outline-none focus:border-indigo-500 disabled:opacity-50"
                                                        >
                                                            <option value="">-- Select Type --</option>
                                                            {fileConfigs[idx]?.role_category && (FILE_ROLE_TAXONOMY as any)[fileConfigs[idx]?.role_category]?.types.map((t: any) => (
                                                                <option key={t.value} value={t.value}>{t.label}</option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    {/* Tier 3: Subtype (Optional) */}
                                                    <div className="space-y-1">
                                                        <label className="text-[9px] font-bold text-slate-400 uppercase">Subtype (Optional)</label>
                                                        <select
                                                            value={fileConfigs[idx]?.role_subtype || ''}
                                                            onChange={(e) => {
                                                                const newConfigs = [...fileConfigs];
                                                                newConfigs[idx] = { ...newConfigs[idx], role_subtype: e.target.value };
                                                                setFileConfigs(newConfigs);
                                                            }}
                                                            className="w-full h-8 text-[10px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 outline-none focus:border-indigo-500 text-slate-500"
                                                        >
                                                            <option value="">-- Default --</option>
                                                            {FILE_SUBTYPES.map(st => (
                                                                <option key={st.value} value={st.value}>{st.label}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>

                                                {/* Skip Rows Option */}
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] text-slate-400">Header Skip Rows:</span>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={fileConfigs[idx]?.skipRows || 0}
                                                        onChange={(e) => {
                                                            const newConfigs = [...fileConfigs];
                                                            newConfigs[idx] = { ...newConfigs[idx], skipRows: parseInt(e.target.value) || 0 };
                                                            setFileConfigs(newConfigs);
                                                        }}
                                                        className="h-7 w-12 text-[10px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 outline-none focus:border-indigo-500"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={handleUpload}
                                disabled={isUploading}
                                className={`px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2 ${isUploading ? 'opacity-70 cursor-wait' : ''}`}
                            >
                                {isUploading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Uploading... {Math.round(uploadProgress)}%</span>
                                    </>
                                ) : (
                                    <>
                                        <UploadCloud className="w-5 h-5" />
                                        <span>Begin Upload Process</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}

            {/* File Library Section */}
            <FileLibrary
                datasets={datasets}
                onRefresh={onRefresh}
                onEscalate={(file: any) => {
                    if (onSelectDataset) onSelectDataset(file.id);
                    if (onNavigate) onNavigate('upload-mapping');
                }} />
        </div >
    );
};
