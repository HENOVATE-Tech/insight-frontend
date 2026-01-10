import React, { useState, useEffect } from 'react';
import { Plus, FolderOpen, Clock, FileSpreadsheet, ArrowRight, Star, Folder, FileText, Search } from 'lucide-react';
import { datasetsAPI } from '../../services/api';

interface DataPrepDashboardProps {
    onLaunchWorkspace: (datasetId?: string) => void;
    user?: any;
}

interface Dataset {
    dataset_id: string;
    id?: string;
    name: string;
    status: string;
    created_at: string;
    files: any[];
    file_manifest?: any[];
}

export const DataPrepDashboard: React.FC<DataPrepDashboardProps> = ({ onLaunchWorkspace, user }) => {
    const [activeView, setActiveView] = useState<'recent' | 'explorer'>('recent');
    const [datasets, setDatasets] = useState<Dataset[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const data = await datasetsAPI.getDatasets();
            setDatasets(data || []);
        } catch (error) {
            console.error("Failed to fetch datasets", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Explorer should show all files that are ready for processing/viewing
    const processedDatasets = datasets.filter(d => ['Processed', 'Active', 'Ingested', 'Cleaned', 'Ready'].includes(d.status));
    const pendingDatasets = datasets.filter(d => ['Pending', 'Processing', 'Uploading'].includes(d.status));

    const allFiles = datasets.flatMap(d => {
        // Robust handling of manifest/files whether they arrive as objects or strings
        let fileList: any[] = [];
        try {
            if (Array.isArray(d.file_manifest)) fileList = [...d.file_manifest];
            else if (typeof d.file_manifest === 'string') fileList = JSON.parse(d.file_manifest);

            if (Array.isArray(d.files)) fileList = [...fileList, ...d.files];
        } catch (e) {
            console.error("Error parsing manifest for dataset", d.name, e);
        }

        return fileList.map(f => ({
            ...f,
            datasetId: d.dataset_id || d.id,
            datasetName: d.name,
            parentStatus: d.status
        }));
    });

    const filteredFiles = allFiles.filter(f =>
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.datasetName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredDatasets = datasets.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.status.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Data Preparation Workspace</h1>
                <p className="text-slate-500 dark:text-slate-400">Clean, transform, and prepare your datasets for ingestion.</p>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                    onClick={() => onLaunchWorkspace('new-project')} // Launch empty or prompt
                    className="p-6 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex flex-col items-start gap-4 group"
                >
                    <div className="p-3 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
                        <Plus size={24} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-lg">New Project</h3>
                        <p className="text-emerald-100 text-sm opacity-90">Start from scratch or upload new file</p>
                    </div>
                </button>

                <button className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-emerald-500 hover:shadow-md transition-all flex flex-col items-start gap-4 group">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                        <FolderOpen size={24} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Open Existing</h3>
                        <p className="text-slate-500 text-sm">Browse your Data Library</p>
                    </div>
                </button>

                <button className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-purple-500 hover:shadow-md transition-all flex flex-col items-start gap-4 group">
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                        <FileSpreadsheet size={24} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Tutorial</h3>
                        <p className="text-slate-500 text-sm">Learn how to use power tools</p>
                    </div>
                </button>
            </div>

            {/* Workspace Content Swapper */}
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden min-h-[400px]">

                {/* Tabs */}
                <div className="flex items-center gap-1 p-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                    <button
                        onClick={() => setActiveView('recent')}
                        className={`px-4 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${activeView === 'recent' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
                    >
                        <Clock size={16} /> Recent Projects
                    </button>
                    <button
                        onClick={() => setActiveView('explorer')}
                        className={`px-4 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${activeView === 'explorer' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
                    >
                        <FolderOpen size={16} /> File Explorer
                    </button>
                    <div className="flex-1"></div>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search projects or files..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-8 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-md text-xs w-64 focus:ring-2 focus:ring-emerald-500/20"
                        />
                        <Search className="absolute left-2.5 top-2 text-slate-400 w-3.5 h-3.5" />
                    </div>
                </div>

                {/* Content Area */}
                <div className="p-0">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                            <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-emerald-500 animate-spin mb-2"></div>
                            <span className="text-xs font-medium">Loading Workspace...</span>
                        </div>
                    ) : activeView === 'recent' ? (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 font-medium">
                                <tr>
                                    <th className="px-6 py-3">Project Name</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Last Modified</th>
                                    <th className="px-6 py-3">Files</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {filteredDatasets.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                                            {searchTerm ? `No projects matching "${searchTerm}"` : "No recent projects found. Start a new one!"}
                                        </td>
                                    </tr>
                                )}
                                {filteredDatasets.map((ds) => (
                                    <tr key={ds.dataset_id || ds.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
                                        <td className="px-6 py-3 font-medium text-slate-700 dark:text-slate-300 flex items-center gap-3">
                                            <FileSpreadsheet size={16} className="text-emerald-500" />
                                            {ds.name}
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ds.status === 'Processed' || ds.status === 'Ingested' ? 'bg-emerald-100 text-emerald-700' :
                                                ds.status === 'Active' || ds.status === 'Cleaned' || ds.status === 'Ready' ? 'bg-blue-100 text-blue-700' :
                                                    ds.status === 'Pending' || ds.status === 'Processing' ? 'bg-amber-100 text-amber-700' :
                                                        'bg-slate-100 text-slate-600'
                                                }`}>
                                                {ds.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-slate-500">{new Date(ds.created_at).toLocaleDateString()}</td>
                                        <td className="px-6 py-3 text-slate-500 font-mono text-xs">{(ds.file_manifest || ds.files || []).length} items</td>
                                        <td className="px-6 py-3 text-right">
                                            <button
                                                onClick={() => onLaunchWorkspace(ds.dataset_id || ds.id)}
                                                className="text-emerald-600 hover:text-emerald-700 font-medium text-xs flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                Open <ArrowRight size={12} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="p-4">
                            {/* Real Explorer View */}
                            <div className="space-y-1">
                                <h4 className="px-2 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">My Files</h4>

                                {filteredFiles.length === 0 && (
                                    <div className="px-2 py-8 text-center text-slate-400 italic flex flex-col items-center gap-2">
                                        <Folder size={24} className="opacity-20" />
                                        <span>{searchTerm ? `No files matching "${searchTerm}"` : "No ready files found. Upload a dataset to get started."}</span>
                                    </div>
                                )}

                                {filteredFiles.map((file, i) => (
                                    <div key={i} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg flex items-center gap-3 cursor-pointer group">
                                        <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                                            <FileText size={16} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{file.name}</span>
                                            <span className="text-[10px] text-slate-400 uppercase tracking-tighter">Project: {file.datasetName} • {file.parentStatus}</span>
                                        </div>
                                        <span className="text-xs text-slate-400 font-mono ml-auto">
                                            {file.size ? (file.size / 1024).toFixed(1) + ' KB' : 'N/A'}
                                        </span>
                                        <button
                                            onClick={() => onLaunchWorkspace(file.datasetId)}
                                            className="opacity-0 group-hover:opacity-100 px-3 py-1 bg-emerald-50 text-emerald-600 text-xs rounded font-bold hover:bg-emerald-100 transition-all ml-4"
                                        >
                                            Process
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
