import React from 'react';
import { X, FileText, Database, Layers } from 'lucide-react';

interface FileDetails {
    name: string;
    path: string;
    size: number;
    uploaded_at: string;
    role_category: string;
    role_type: string;
    role_subtype?: string;
    sheet_name?: string;
    skip_rows?: number;
    source_type?: string;
}

interface FileDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    dataset: {
        dataset_id: string;
        name: string;
        type: string;
        file_manifest: FileDetails[];
    } | null;
}

export const FileDetailsModal: React.FC<FileDetailsModalProps> = ({ isOpen, onClose, dataset }) => {
    if (!isOpen || !dataset) return null;

    const files = dataset.file_manifest || [];

    const formatSize = (bytes: number) => {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col border border-slate-200 dark:border-slate-800">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${dataset.type === 'GROUP' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                                {dataset.type === 'GROUP' ? <Layers className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                            </div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{dataset.name}</h2>
                        </div>
                        <p className="text-sm text-slate-500 mt-1 ml-12">
                            Dataset ID: <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">{dataset.dataset_id}</span>
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                            <Database className="w-4 h-4 text-indigo-500" />
                            Contained Files / Sheets ({files.length})
                        </h3>
                    </div>

                    <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-700">
                                <tr>
                                    <th className="px-4 py-3">File / Sheet Name</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Size</th>
                                    <th className="px-4 py-3">Skip Rows</th>
                                    <th className="px-4 py-3">Uploaded At</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {files.map((file, idx) => (
                                    <tr key={idx} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <FileText className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                                                <div>
                                                    <p className="font-medium text-slate-900 dark:text-slate-200">
                                                        {file.sheet_name ? file.sheet_name : file.name}
                                                    </p>
                                                    {file.sheet_name && <p className="text-xs text-slate-400">Sheet in {file.name}</p>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                                    {file.role_type || 'Unknown'}
                                                </span>
                                                <span className="text-xs text-slate-500">{file.role_category}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 font-mono text-xs">
                                            {formatSize(file.size)}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">
                                            {file.skip_rows || 0}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                                            {file.uploaded_at ? new Date(file.uploaded_at).toLocaleString() : '-'}
                                        </td>
                                    </tr>
                                ))}
                                {files.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-8 text-center text-slate-500 italic">
                                            No details available for this dataset.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl hover:shadow-lg transition-all"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
