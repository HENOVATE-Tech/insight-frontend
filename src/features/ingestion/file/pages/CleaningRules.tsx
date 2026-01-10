import React, { useState } from 'react';
import {
    Eraser, Plus, Trash2, Save, Play, ArrowRight,
    Settings, CheckCircle2, AlertCircle, ArrowLeft
} from 'lucide-react';
import { useToast } from '../../../../components/feedback/Toast';
import { CodeEditor } from '../../../../components/ui/CodeEditor';

interface CleaningRulesProps {
    fileColumns: string[];
    onBack: () => void;
    onApply?: (rules: any[]) => void;
}

export const CleaningRules: React.FC<CleaningRulesProps> = ({ fileColumns, onBack, onApply }) => {
    const { addToast } = useToast();
    const [rules, setRules] = useState<any[]>([
        { id: 1, type: 'remove_duplicates', column: 'Global', params: {} }
    ]);

    const availableRules = [
        { id: 'remove_duplicates', label: 'Remove Duplicates', category: 'Global' },
        { id: 'trim_whitespace', label: 'Trim Whitespace', category: 'Text' },
        { id: 'to_uppercase', label: 'To Uppercase', category: 'Text' },
        { id: 'to_lowercase', label: 'To Lowercase', category: 'Text' },
        { id: 'fill_missing', label: 'Fill Missing Values', category: 'Values' },
        { id: 'standardize_date', label: 'Standardize Date Format', category: 'Format' },
        { id: 'remove_special_chars', label: 'Remove Special Characters', category: 'Text' },
        { id: 'custom_script', label: 'Custom Python/Regex', category: 'Advanced' }
    ];

    const addRule = () => {
        setRules([...rules, {
            id: Date.now(),
            type: 'trim_whitespace',
            column: fileColumns[0] || 'Global',
            params: {}
        }]);
    };

    const removeRule = (id: number) => {
        setRules(rules.filter(r => r.id !== id));
    };

    const updateRule = (id: number, field: string, value: any) => {
        setRules(rules.map(r => r.id === id ? { ...r, [field]: value } : r));
    };

    const handleApply = () => {
        if (onApply) {
            onApply(rules);
        }
        addToast("Cleaning rules applied successfully.", "success");
    };

    return (
        <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950/50">
            {/* Header */}
            <div className="px-8 py-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                            <Eraser className="text-emerald-500" />
                            Cleaning Rules
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Define a sequence of cleaning operations</p>
                    </div>
                </div>
                <button
                    onClick={handleApply}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm shadow-emerald-500/20"
                >
                    <Play size={18} />
                    Apply Rules
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
                <div className="max-w-4xl mx-auto">

                    {/* Rules List */}
                    <div className="space-y-4">
                        {rules.map((rule, index) => (
                            <React.Fragment key={rule.id}>
                                <div className={`bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center gap-4 group ${rule.type === 'custom_script' ? 'rounded-b-none border-b-0' : ''}`}>
                                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 text-sm font-bold">
                                        {index + 1}
                                    </div>

                                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {/* Operation Type */}
                                        <div className="flex flex-col">
                                            <label className="text-xs font-bold text-slate-400 mb-1">Operation</label>
                                            <select
                                                value={rule.type}
                                                onChange={(e) => updateRule(rule.id, 'type', e.target.value)}
                                                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                            >
                                                {availableRules.map(opt => (
                                                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Target Column */}
                                        <div className="flex flex-col">
                                            <label className="text-xs font-bold text-slate-400 mb-1">Target Column</label>
                                            <select
                                                value={rule.column}
                                                onChange={(e) => updateRule(rule.id, 'column', e.target.value)}
                                                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                            >
                                                <option value="Global">All Columns (Global)</option>
                                                {fileColumns.map(col => (
                                                    <option key={col} value={col}>{col}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Params */}
                                        <div className="flex flex-col justify-center min-w-0">
                                            {rule.type === 'fill_missing' && (
                                                <input
                                                    type="text"
                                                    placeholder="Value to fill..."
                                                    className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm"
                                                />
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => removeRule(rule.id)}
                                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                {/* Custom Script Editor */}
                                {rule.type === 'custom_script' && (
                                    <div className="mx-4 mb-4 p-4 bg-slate-50 dark:bg-slate-950 border-x border-b border-slate-200 dark:border-slate-800 rounded-b-xl animate-in slide-in-from-top-2 relative top-[-1px]">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-xs font-bold text-slate-400 uppercase">Python / Regex Script</span>
                                        </div>
                                        <div className="h-48 border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden">
                                            <CodeEditor
                                                value={rule.params?.script || "# Python Mode: value is the cell value\nif isinstance(value, str):\n    return value.strip()"}
                                                onChange={(val) => updateRule(rule.id, 'params', { ...rule.params, script: val })}
                                                language="python"
                                                theme="vs-dark"
                                            />
                                        </div>
                                    </div>
                                )}
                            </React.Fragment>
                        ))}
                    </div>

                    {/* Add Button */}
                    <button
                        onClick={addRule}
                        className="mt-6 w-full py-3 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-slate-500 hover:text-emerald-600 hover:border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-all flex items-center justify-center gap-2 font-medium"
                    >
                        <Plus size={20} />
                        Add Cleaning Step
                    </button>

                </div>
            </div>
        </div>
    );
};
