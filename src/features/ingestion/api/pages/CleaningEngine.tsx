
import React, { useState } from 'react';
import {
    Eraser, Play, Save, RotateCcw, Plus, Trash2, CheckCircle2,
    AlertTriangle, ArrowRight, Wand2, Search, Code
} from 'lucide-react';
import { Card } from '../../../../components/ui/Card';
import { dataPrepAPI } from '../../../../services/api';
import { CodeEditor } from '../../../../components/ui/CodeEditor';

export default function CleaningEngine() {
    // State for Rule Manager - Declarations
    const [rules, setRules] = useState<any[]>([]);
    const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
    const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
    const [currentRule, setCurrentRule] = useState<{ id?: string, name: string, type: string, description: string, logicType: 'regex' | 'python', script: string }>({
        name: '', type: 'transformation', description: '', logicType: 'python', script: ''
    });

    // State for Metrics and Logs
    const [metrics, setMetrics] = useState({ sanitized: '0M', transformed: '0M', quality: '0%' });
    const [recentLogs, setRecentLogs] = useState<any[]>([]);

    // State for Test Bench
    const [inputData, setInputData] = useState('{\n  "name": "  AdelEK e   ",\n  "amount": "₦ 50,000.00",\n  "email": "invalid-email",\n  "status": "null"\n}');
    const [outputData, setOutputData] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    // State for Drilldowns
    const [selectedStat, setSelectedStat] = useState<string | null>(null);
    const [editingRecord, setEditingRecord] = useState<any | null>(null);
    const [drilldownData, setDrilldownData] = useState<any[]>([
        { id: 101, source: 'API_GATEWAY', field: 'email', original: 'john.doe@', current: 'john.doe@', status: 'Quarantined', issue: 'Invalid Format' },
        { id: 102, source: 'FILE_UPLOAD', field: 'amount', original: '-500', current: '500', status: 'Cleaned', issue: 'Negative Value Fixed' },
        { id: 103, source: 'LEGACY_DB', field: 'phone', original: '(080) 123', current: '080123', status: 'Cleaned', issue: 'Formatting' },
        { id: 104, source: 'API_GATEWAY', field: 'name', original: 'null', current: null, status: 'Quarantined', issue: 'Mandatory Field Missing' },
    ]);

    // Default Client-Side Rules (Fallback / Instant Load)
    const DEFAULT_RULES = [
        { id: '1', name: 'Standardize Nulls', type: 'transformation', active: true, description: "Converts 'nan', 'null' to real nulls.", logicType: 'python', script: "if str(value).lower() in ['nan', 'null', 'n/a', 'undefined', '']: return None" },
        { id: '2', name: 'Trim Whitespace', type: 'transformation', active: true, description: "Removes leading/trailing spaces.", logicType: 'python', script: "return value.strip()" },
        { id: '3', name: 'Fix Text Casing', type: 'transformation', active: true, description: "Title Case for names.", logicType: 'regex', script: "s/(?:^|\\s)\\S/\\u$&/g" },
        { id: '4', name: 'Currency Normalization', type: 'transformation', active: true, description: "Extracts amount.", logicType: 'python', script: "return float(re.sub(r'[^0-9.]', '', value))" },
        { id: '5', name: 'Email Validation', type: 'validation', active: true, description: "Quarantines invalid email formats.", logicType: 'python', script: "import re\nif not re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$', value):\n    return 'INVALID_EMAIL'" },
        { id: '6', name: 'Phone Normalization', type: 'transformation', active: true, description: "Standardizes phone numbers to digits only.", logicType: 'regex', script: "s/[^0-9]//g" },
        { id: '7', name: 'Remove Special Chars', type: 'transformation', active: false, description: "Removes non-alphanumeric characters.", logicType: 'regex', script: "s/[^a-zA-Z0-9\\s]//g" },
        { id: '8', name: 'Mask Credit Cards', type: 'security', active: true, description: "Masks 16-digit card numbers.", logicType: 'python', script: "import re\nreturn re.sub(r'\\d{4}-\\d{4}-\\d{4}-(\\d{4})', '****-****-****-\\1', value)" },
        { id: '9', name: 'Date Standardization', type: 'transformation', active: true, description: "Normalizes dates to ISO format.", logicType: 'python', script: "try:\n    return pd.to_datetime(value).strftime('%Y-%m-%d')\nexcept:\n    return value" },
        { id: '10', name: 'Boolean Normalization', type: 'transformation', active: true, description: "Converts yes/no to True/False.", logicType: 'python', script: "if str(value).lower() in ['yes', '1']: return True\nreturn False" },
        { id: '11', name: 'URL Validation', type: 'validation', active: true, description: "Checks for valid URLs.", logicType: 'python', script: "if not str(value).startswith('http'): return 'INVALID_URL'" }
    ];

    // --- EFFECTS & LOGIC (Declarations must be above) ---

    // Define Helper Functions *before* use (or use function declarations for hoisting, but maintaining const style here)
    const loadRules = async () => {
        try {
            console.log("Fetching rules from backend...");
            const data = await dataPrepAPI.getRules();
            if (Array.isArray(data) && data.length >= 4) {
                setRules(data);
            } else {
                setRules(DEFAULT_RULES);
            }
        } catch (e) {
            console.error("Failed to load rules", e);
            setRules(DEFAULT_RULES);
        }
    };

    const loadMetrics = async () => {
        try {
            const data = await dataPrepAPI.getMetrics();
            if (data) setMetrics(data);
        } catch (e) {
            console.error("Failed to load metrics", e);
        }
    };

    const loadLogs = async () => {
        try {
            const data = await dataPrepAPI.getLogs();
            if (Array.isArray(data)) setRecentLogs(data);
        } catch (e) {
            console.error("Failed to load logs", e);
        }
    };

    const loadData = async () => {
        loadRules();
        loadMetrics();
    };

    // Load Rules on Mount
    React.useEffect(() => {
        loadData();
    }, []);

    React.useEffect(() => {
        if (isLogsModalOpen) loadLogs();
    }, [isLogsModalOpen]);
    const handleRetry = (id: number) => {
        // Simulate retry logic
        setDrilldownData(prev => prev.map(item =>
            item.id === id ? { ...item, status: 'Retrying...', issue: 'Pending Processing' } : item
        ));
        setTimeout(() => {
            setDrilldownData(prev => prev.map(item =>
                item.id === id ? { ...item, status: 'Cleaned', issue: 'Fixed via Manual Override' } : item
            ));
        }, 1500);
    };

    const handleSaveEdit = () => {
        if (!editingRecord) return;
        setDrilldownData(prev => prev.map(item =>
            item.id === editingRecord.id ? { ...item, current: editingRecord.current } : item
        ));
        setEditingRecord(null);
    };

    const toggleRule = async (id: string) => {
        try {
            await dataPrepAPI.toggleRule(id);
            // Optimistic update or reload
            setRules(rules.map(r => r.id === id ? { ...r, active: !r.active } : r));
        } catch (e) {
            console.error("Toggle rule failed", e);
        }
    };

    const handleSaveRule = async () => {
        if (!currentRule.name) return;

        try {
            if (currentRule.id) {
                // Update
                await dataPrepAPI.updateRule(currentRule.id, currentRule);
            } else {
                // Create
                await dataPrepAPI.createRule(currentRule);
            }
            await loadRules(); // Reload from server
            setCurrentRule({ name: '', type: 'transformation', description: '', logicType: 'python', script: '' });
            setIsRuleModalOpen(false);
        } catch (e) {
            console.error("Failed to save rule", e);
        }
    };

    const openCreateModal = () => {
        setCurrentRule({ name: '', type: 'transformation', description: '', logicType: 'python', script: '' });
        setIsRuleModalOpen(true);
    };

    const openEditModal = (rule: any) => {
        setCurrentRule({
            id: rule.id,
            name: rule.name,
            type: rule.type,
            description: rule.description,
            logicType: rule.logicType || 'python',
            script: rule.script || ''
        });
        setIsRuleModalOpen(true);
    };

    const runTest = async () => {
        setIsProcessing(true);
        try {
            const result = await dataPrepAPI.dryRun(inputData);
            if (result.success) {
                setOutputData(result.output_data);
            } else {
                setOutputData(`Error: ${result.error}`);
            }
        } catch (e: any) {
            console.error("Dry run failed:", e);
            if (e.response && e.response.status === 404) {
                setOutputData(`Error (404): Backend endpoint not found.\nPlease RESTART your backend server to apply updates.`);
            } else {
                setOutputData(`System Error: ${e.message || 'Unknown error occurred'}`);
            }
        }
        setIsProcessing(false);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Eraser className="w-6 h-6 text-indigo-500" />
                        Cleaning Engine
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                        Configure global data sanitization rules for your ingestion pipelines.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsLogsModalOpen(true)}
                        className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                    >
                        View Logs
                    </button>
                    <button
                        onClick={() => setIsRuleModalOpen(true)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-500/20"
                    >
                        Manage Rule Sets
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card
                    onClick={() => setSelectedStat('sanitized')}
                    className="p-4 flex items-center gap-4 bg-gradient-to-br from-indigo-50 to-white dark:bg-slate-800 dark:bg-none border-indigo-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all group relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5">
                        <Wand2 className="w-16 h-16 text-indigo-600 dark:text-indigo-400 transform rotate-12" />
                    </div>
                    <div className="p-3 bg-indigo-100 dark:bg-slate-900 rounded-xl group-hover:scale-110 transition-transform relative z-10">
                        <Wand2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">Records Sanitized</p>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{metrics.sanitized}</h3>
                    </div>
                </Card>
                <Card
                    onClick={() => setSelectedStat('transformed')}
                    className="p-4 flex items-center gap-4 bg-gradient-to-br from-amber-50 to-white dark:bg-slate-800 dark:bg-none border-amber-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all group relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5">
                        <RotateCcw className="w-16 h-16 text-amber-600 dark:text-amber-400 transform rotate-12" />
                    </div>
                    <div className="p-3 bg-amber-100 dark:bg-slate-900 rounded-xl group-hover:scale-110 transition-transform relative z-10">
                        <RotateCcw className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">Transformations Applied</p>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{metrics.transformed}</h3>
                    </div>
                </Card>
                <Card
                    onClick={() => setSelectedStat('quality')}
                    className="p-4 flex items-center gap-4 bg-gradient-to-br from-emerald-50 to-white dark:bg-slate-800 dark:bg-none border-emerald-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all group relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5">
                        <CheckCircle2 className="w-16 h-16 text-emerald-600 dark:text-emerald-400 transform rotate-12" />
                    </div>
                    <div className="p-3 bg-emerald-100 dark:bg-slate-900 rounded-xl group-hover:scale-110 transition-transform relative z-10">
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">Data Quality Score</p>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{metrics.quality}</h3>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">

                {/* Left: Active Rules */}
                <div className="lg:col-span-1 flex flex-col gap-4 h-full">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Active Rules</h2>
                        <button
                            onClick={openCreateModal}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                        >
                            <Plus className="w-4 h-4 text-slate-500" />
                        </button>
                    </div>

                    <div className="flex-1 relative min-h-0">
                        <div className="absolute inset-0 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                            {rules.length > 0 ? (
                                <>
                                    {rules.map((rule) => (
                                        <div
                                            key={rule.id}
                                            className={`
                                            p-4 rounded-xl border transition-all cursor-pointer group relative overflow-hidden
                                            ${rule.active
                                                    ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm'
                                                    : 'bg-slate-50 dark:bg-slate-900/50 border-transparent opacity-75'}
                                        `}
                                            onClick={() => openEditModal(rule)}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        onClick={(e) => { e.stopPropagation(); toggleRule(rule.id); }}
                                                        className={`
                                                        w-10 h-5 rounded-full p-0.5 transition-colors duration-300 flex items-center
                                                        ${rule.active ? 'bg-indigo-500 justify-end' : 'bg-slate-300 dark:bg-slate-600 justify-start'}
                                                    `}
                                                    >
                                                        <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                                                    </div>
                                                    <h3 className="font-medium text-slate-900 dark:text-white text-sm">{rule.name}</h3>
                                                </div>
                                                <div className={`
                                                px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider
                                                ${rule.type === 'validation'
                                                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400'
                                                        : 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'}
                                            `}>
                                                    {rule.type}
                                                </div>
                                            </div>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 ml-12 leading-relaxed line-clamp-2">
                                                {rule.description}
                                            </p>
                                            {(rule as any).script && (
                                                <div className="ml-12 mt-2 p-2 bg-slate-100 dark:bg-slate-950/50 rounded-md border border-slate-200 dark:border-slate-800">
                                                    <code className="text-[10px] font-mono text-slate-600 dark:text-slate-400 block truncate">
                                                        {(rule as any).script}
                                                    </code>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </>
                            ) : (
                                <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                                    <p className="text-slate-500 mb-2">No active rules loaded.</p>
                                    <button
                                        onClick={loadRules}
                                        className="text-indigo-600 hover:text-indigo-500 text-sm font-medium flex items-center justify-center gap-2"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                        Retry Connection
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Interactive Test Bench */}
                <div className="lg:col-span-2 flex flex-col h-full">
                    <Card className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                        {/* Toolbar */}
                        <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-mono">
                                <Search className="w-3 h-3" />
                                <span>Dry Run / Simulation</span>
                            </div>
                            <button
                                onClick={runTest}
                                disabled={isProcessing}
                                className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition-all disabled:opacity-50 shadow-sm"
                            >
                                {isProcessing ? (
                                    <RotateCcw className="w-3 h-3 animate-spin" />
                                ) : (
                                    <Play className="w-3 h-3" />
                                )}
                                TEST RULES
                            </button>
                        </div>

                        {/* Editor Area */}
                        <div className="flex-1 grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-800">
                            {/* Input */}
                            <div className="flex flex-col">
                                <div className="px-4 py-2 bg-slate-100 dark:bg-slate-950/50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                    Input (Dirty Data)
                                </div>
                                <textarea
                                    value={inputData}
                                    onChange={(e) => setInputData(e.target.value)}
                                    className="flex-1 bg-transparent p-4 font-mono text-sm text-slate-900 dark:text-slate-300 focus:outline-none resize-none placeholder-slate-400 dark:placeholder-slate-700"
                                    spellCheck={false}
                                />
                            </div>

                            {/* Output */}
                            <div className="flex flex-col bg-slate-50/50 dark:bg-slate-950/30">
                                <div className="px-4 py-2 bg-slate-100 dark:bg-slate-950/50 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex justify-between">
                                    <span>Output (Clean Data)</span>
                                    {outputData && <span className="text-emerald-500">Success</span>}
                                </div>
                                <div className="flex-1 p-4 font-mono text-sm">
                                    {outputData ? (
                                        <pre className="text-emerald-600 dark:text-emerald-400 whitespace-pre-wrap">{outputData}</pre>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 gap-2">
                                            <Wand2 className="w-8 h-8 opacity-20" />
                                            <p className="text-xs">Run test to see results</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

            </div>
            {isLogsModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/50">
                            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Search className="w-4 h-4 text-slate-500" />
                                Cleaning Operations Log
                            </h3>
                            <button onClick={() => setIsLogsModalOpen(false)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-colors">
                                <RotateCcw className="w-4 h-4 text-slate-500 rotate-45" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-0 font-mono text-xs">
                            <table className="w-full text-left">
                                <thead className="bg-slate-100 dark:bg-slate-800/50 text-slate-500 sticky top-0">
                                    <tr>
                                        <th className="p-3 font-medium">Time</th>
                                        <th className="p-3 font-medium">Source</th>
                                        <th className="p-3 font-medium">Operation</th>
                                        <th className="p-3 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {recentLogs.length > 0 ? recentLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="p-3 text-slate-500">{log.time}</td>
                                            <td className="p-3 text-indigo-400">{log.source}</td>
                                            <td className="p-3 text-slate-700 dark:text-slate-300">
                                                <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400 px-1.5 py-0.5 rounded mr-2">{log.operation.split(' ')[0]}</span>
                                                {log.operation}
                                            </td>
                                            <td className={`p-3 font-medium ${log.status === 'Success' ? 'text-emerald-500' : 'text-rose-500'}`}>{log.status}</td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={4} className="p-4 text-center text-slate-400">No recent logs found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Data Drilldown Modal */}
            {selectedStat && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/50">
                            <div>
                                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-lg">
                                    {selectedStat === 'sanitized' && <Wand2 className="w-5 h-5 text-indigo-500" />}
                                    {selectedStat === 'transformed' && <RotateCcw className="w-5 h-5 text-amber-500" />}
                                    {selectedStat === 'quality' && <AlertTriangle className="w-5 h-5 text-rose-500" />}
                                    {selectedStat === 'sanitized' ? 'Sanitized Records' : selectedStat === 'transformed' ? 'Transformation Log' : 'Data Quality Exceptions'}
                                </h3>
                                <p className="text-xs text-slate-500 mt-1">Investigate, Edit, and Retry records for this category.</p>
                            </div>
                            <button onClick={() => setSelectedStat(null)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-colors">
                                <RotateCcw className="w-5 h-5 text-slate-500 rotate-45" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-0">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-slate-100 dark:bg-slate-800/50 text-slate-500 sticky top-0 z-10 text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="p-4 font-semibold">ID</th>
                                        <th className="p-4 font-semibold">Source & Field</th>
                                        <th className="p-4 font-semibold">Value Comparison</th>
                                        <th className="p-4 font-semibold">Status / Issue</th>
                                        <th className="p-4 font-semibold text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                                    {drilldownData.map(item => (
                                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                                            <td className="p-4 text-slate-400 font-mono text-xs">#{item.id}</td>
                                            <td className="p-4">
                                                <div className="font-medium text-slate-800 dark:text-slate-200">{item.source}</div>
                                                <div className="text-xs text-slate-500 font-mono mt-0.5">{item.field}</div>
                                            </td>
                                            <td className="p-4">
                                                {editingRecord?.id === item.id ? (
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 py-1 text-slate-900 dark:text-white text-xs w-32 focus:ring-2 focus:ring-indigo-500 outline-none"
                                                            value={editingRecord.current || ''}
                                                            onChange={(e) => setEditingRecord({ ...editingRecord, current: e.target.value })}
                                                            autoFocus
                                                        />
                                                        <button
                                                            onClick={handleSaveEdit}
                                                            className="p-1 bg-emerald-100 text-emerald-600 rounded hover:bg-emerald-200"
                                                        >
                                                            <Save className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center gap-2 text-rose-500 dark:text-rose-400 line-through text-xs opacity-70">
                                                            {item.original || <span className="italic">null</span>}
                                                        </div>
                                                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                                                            <ArrowRight className="w-3 h-3" />
                                                            {item.current || <span className="italic">null</span>}
                                                        </div>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <div className={`
                                                    inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border
                                                    ${item.status === 'Cleaned' ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' :
                                                        item.status.includes('Retrying') ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-500/10 dark:text-blue-400' :
                                                            'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'}
                                                `}>
                                                    {item.status === 'Cleaned' ? <CheckCircle2 className="w-3 h-3" /> : item.status.includes('Retrying') ? <RotateCcw className="w-3 h-3 animate-spin" /> : <AlertTriangle className="w-3 h-3" />}
                                                    {item.status}
                                                </div>
                                                <div className="text-xs text-slate-500 mt-1">{item.issue}</div>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => setEditingRecord({ ...item })}
                                                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium rounded-md transition-colors"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleRetry(item.id)}
                                                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-medium rounded-md transition-colors flex items-center gap-1"
                                                    >
                                                        <RotateCcw className="w-3 h-3" />
                                                        Retry
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {drilldownData.length === 0 && (
                                <div className="p-12 text-center text-slate-400">
                                    <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <p>No records found for this category.</p>
                                </div>
                            )}
                        </div>
                        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex justify-between items-center text-xs text-slate-500">
                            <span>Showing {drilldownData.length} records</span>
                            <div className="flex gap-2">
                                <button className="px-3 py-1 border rounded hover:bg-white dark:hover:bg-slate-800 transition-colors">Previous</button>
                                <button className="px-3 py-1 border rounded hover:bg-white dark:hover:bg-slate-800 transition-colors">Next</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Rule Management Modal */}
            {isRuleModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <h3 className="font-bold text-slate-900 dark:text-white">Add New Rule</h3>
                            <button onClick={() => setIsRuleModalOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
                                <RotateCcw className="w-4 h-4 text-slate-500 rotate-45" />
                            </button>
                        </div>
                        <div className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Rule Name</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g. Sanitize Phone Numbers"
                                    value={currentRule.name}
                                    onChange={(e) => setCurrentRule({ ...currentRule, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setCurrentRule({ ...currentRule, type: 'transformation' })}
                                        className={`flex-1 py-2 rounded-lg text-sm font-medium border ${currentRule.type === 'transformation' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'border-slate-200 dark:border-slate-700'}`}
                                    >
                                        Transformation
                                    </button>
                                    <button
                                        onClick={() => setCurrentRule({ ...currentRule, type: 'validation' })}
                                        className={`flex-1 py-2 rounded-lg text-sm font-medium border ${currentRule.type === 'validation' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'border-slate-200 dark:border-slate-700'}`}
                                    >
                                        Validation
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                                <textarea
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none h-16"
                                    placeholder="Describe what this rule does..."
                                    value={currentRule.description}
                                    onChange={(e) => setCurrentRule({ ...currentRule, description: e.target.value })}
                                />
                            </div>

                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Rule Logic Script</label>
                                    <select
                                        value={currentRule.logicType}
                                        onChange={(e) => setCurrentRule({ ...currentRule, logicType: e.target.value as any })}
                                        className="text-xs bg-slate-100 dark:bg-slate-800 border-none rounded px-2 py-1 outline-none"
                                    >
                                        <option value="python">Python (Pandas)</option>
                                        <option value="regex">Regex</option>
                                        <option value="sql">SQL Expression</option>
                                    </select>
                                </div>
                                <div className="relative group">
                                    <div className="h-64 border border-slate-700 rounded-lg overflow-hidden relative">
                                        <CodeEditor
                                            value={currentRule.script}
                                            onChange={(val) => setCurrentRule({ ...currentRule, script: val || '' })}
                                            language={currentRule.logicType === 'regex' ? 'ini' : currentRule.logicType}
                                            theme="vs-dark"
                                        />
                                        <div className="absolute right-3 bottom-3 opacity-50 z-10 text-[10px] text-slate-400 bg-slate-900/50 px-2 py-1 rounded">
                                            {currentRule.script.length} chars
                                        </div>
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
                                        <Code className="w-3 h-3" />
                                        Script runs for every record in the ingestion batch.
                                    </p>
                                </div>
                            </div>
                            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 flex justify-end gap-3">
                                <button
                                    onClick={() => setIsRuleModalOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveRule}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                                >
                                    {currentRule.id ? 'Save Changes' : 'Create Rule'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
