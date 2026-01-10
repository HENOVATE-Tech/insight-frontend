import React, { useState, useEffect, useRef } from 'react';
import { analyticsAPI } from '../../../services/api';
import {
    Play, RotateCcw, Database, Table, Code, Search, AlertCircle, Clock,
    Save, Download, Plus, X, BarChart2, FileText, ChevronRight, ChevronDown,
    Layout, ArrowLeft, Book, HelpCircle, Info, Lightbulb, Zap
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import * as XLSX from 'xlsx';
import { CodeEditor } from '../../../components/ui/CodeEditor';

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

// --- Local Components ---
const IconButton = ({ onClick, icon: Icon, title, disabled = false, className = '' }: any) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors disabled:opacity-50 ${className}`}
        title={title}
    >
        <Icon className="w-3.5 h-3.5" />
    </button>
);

// --- Interfaces ---
interface SchemaTable {
    name: string;
    description: string;
    columns: string[];
}

interface QueryResult {
    columns: string[];
    rows: any[];
    execution_time_ms: number;
    total_rows: number;
}

interface QueryTab {
    id: string;
    title: string;
    query: string;
    result: QueryResult | null;
    error: string | null;
    isLoading: boolean;
    viewMode: 'table' | 'chart' | 'json' | 'pivot';
    chartType: 'bar' | 'line' | 'area' | 'pie';
}

interface IntelligenceReport {
    summary: string;
    anomalies: string[];
    suggestions: string[];
}

interface SavedQuery {
    id: string;
    name: string;
    query: string;
    description?: string;
}

interface QueryWorkspaceProps {
    onNavigate?: (view: any) => void;
}

// --- Main Component ---
export const QueryWorkspace = ({ onNavigate }: QueryWorkspaceProps) => {
    interface HistoryItem {
        name: string;
        query: string;
        timestamp: number;
    }

    // -> State
    const [schema, setSchema] = useState<SchemaTable[]>([]);
    const [tabs, setTabs] = useState<QueryTab[]>([
        { id: '1', title: 'New Analysis', query: 'SELECT * FROM system_data_logs LIMIT 50', result: null, error: null, isLoading: false, viewMode: 'table', chartType: 'bar' }
    ]);
    const [activeTabId, setActiveTabId] = useState('1');
    const [savedQueries, setSavedQueries] = useState<SavedQuery[]>([]);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [intelOpen, setIntelOpen] = useState(false);
    const [showGuide, setShowGuide] = useState(false);
    const [variables, setVariables] = useState<Record<string, string>>({});
    const [intelReport, setIntelReport] = useState<IntelligenceReport | null>(null);

    // -> Effects
    useEffect(() => {
        loadSchema();
        // Load saved queries from local storage mock
        const stored = localStorage.getItem('saved_queries');
        if (stored) setSavedQueries(JSON.parse(stored));

        // Check for pending query from Metrics Catalog
        const pending = localStorage.getItem('pending_query');
        if (pending) {
            try {
                const { query, title } = JSON.parse(pending);
                const newId = Date.now().toString();
                const newTab: QueryTab = {
                    id: newId,
                    title: title || 'Metric Analysis',
                    query: query,
                    result: null,
                    error: null,
                    isLoading: false,
                    viewMode: 'table',
                    chartType: 'bar'
                };
                setTabs(prev => [...prev, newTab]);
                setActiveTabId(newId);
                // Clear it so it doesn't open again on manual navigation
                localStorage.removeItem('pending_query');
            } catch (e) {
                console.error("Failed to parse pending query", e);
            }
        }

        // Check for direct guide request
        if (localStorage.getItem('open_guide') === 'true') {
            setShowGuide(true);
            localStorage.removeItem('open_guide');
        }
    }, []);

    // -> Helpers
    const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];
    const updateTab = (id: string, updates: Partial<QueryTab>) => {
        setTabs(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    };

    // -> Dynamic Intelligence: Detect Variables {{var}}
    useEffect(() => {
        const matches = activeTab.query.match(/{{\s*[\w]+\s*}}/g);
        if (matches) {
            const newKeys = matches.map(m => m.replace(/[{} \s]/g, ''));
            const currentKeys = Object.keys(variables);

            const hasNew = newKeys.some(k => !currentKeys.includes(k));
            if (hasNew) {
                const newVars = { ...variables };
                newKeys.forEach(k => {
                    if (!(k in newVars)) newVars[k] = '';
                });
                setVariables(newVars);
            }
        }
    }, [activeTab.query, variables]);

    const loadSchema = async () => {
        try {
            const data = await analyticsAPI.getSchema();
            setSchema(data.tables);
        } catch (e) {
            console.error("Failed to load schema", e);
        }
    };

    // -> Actions

    const addTab = () => {
        const newId = Date.now().toString();
        setTabs(prev => [...prev, {
            id: newId,
            title: `Query ${prev.length + 1}`,
            query: 'SELECT * FROM system_data_logs LIMIT 50',
            result: null,
            error: null,
            isLoading: false,
            viewMode: 'table',
            chartType: 'bar'
        }]);
        setActiveTabId(newId);
    };

    const closeTab = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (tabs.length === 1) return;
        setTabs(prev => prev.filter(t => t.id !== id));
        if (activeTabId === id) {
            setActiveTabId(tabs[tabs.findIndex(t => t.id === id) - 1]?.id || tabs[1].id);
        }
    };

    const runQuery = async () => {
        let finalQuery = activeTab.query;
        // Inject variables with safe defaults (0 for numbers/empty)
        Object.entries(variables).forEach(([key, val]) => {
            const safeVal = val === '' ? '0' : val;
            finalQuery = finalQuery.replace(new RegExp(`{{\\s*${key}\\s*}}`, 'g'), safeVal);
        });

        updateTab(activeTabId, { isLoading: true, error: null });
        try {
            const result = await analyticsAPI.runQuery(finalQuery);
            updateTab(activeTabId, { result, isLoading: false });

            // Generate Intelligence Report
            generateIntelligence(result);

            // Add to history
            const newHistoryItem = {
                name: activeTab.title,
                query: activeTab.query,
                timestamp: Date.now()
            };
            setHistory(prev => [newHistoryItem, ...prev.slice(0, 19)]);
        } catch (e: any) {
            const detail = e.response?.data?.detail || e.message || "Failed to execute query";
            updateTab(activeTabId, { error: detail, isLoading: false });
        }
    };

    const generateIntelligence = (result: QueryResult) => {
        if (!result.rows || result.rows.length === 0) return;

        const numCols = result.columns.filter(c => typeof result.rows[0][c] === 'number');
        const summary = `Analyzed ${result.total_rows} records across ${result.columns.length} features. Primary metric detected: ${numCols[0] || 'Count'}.`;

        const anomalies: string[] = [];
        if (numCols.length > 0) {
            const vals = result.rows.map(r => r[numCols[0]]);
            const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
            const max = Math.max(...vals);
            if (max > avg * 3) anomalies.push(`Extreme spike detected in ${numCols[0]} (${max.toFixed(2)} vs avg ${avg.toFixed(2)})`);
        }

        setIntelReport({
            summary,
            anomalies: anomalies.length > 0 ? anomalies : ["No statistical outliers detected in this sample."],
            suggestions: [
                "Try grouping by 'status' to see distribution.",
                "Compare current window with previous week using a JOIN.",
                "Export to Excel for deep pivot analysis."
            ]
        });
    };

    const saveQuery = () => {
        const newQuery: SavedQuery = {
            id: Date.now().toString(),
            name: activeTab.title,
            query: activeTab.query
        };
        const updated = [newQuery, ...savedQueries];
        setSavedQueries(updated);
        localStorage.setItem('saved_queries', JSON.stringify(updated));
    };

    const exportResults = () => {
        if (!activeTab.result) return;
        const ws = XLSX.utils.json_to_sheet(activeTab.result.rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Results");
        XLSX.writeFile(wb, `${activeTab.title.replace(/\s+/g, '_')}_results.xlsx`);
    };

    const insertText = (text: string) => {
        updateTab(activeTabId, { query: text });
    };

    // -> Renderers
    const renderChart = (result: QueryResult) => {
        if (!result.rows || result.rows.length === 0) {
            return (
                <div className="flex h-full items-center justify-center text-slate-400 italic text-xs">
                    No data available to chart.
                </div>
            );
        }

        const keyCol = result.columns.find(c => typeof result.rows[0][c] === 'string' || c.includes('id') || c.includes('date')) || result.columns[0];
        const valCol = result.columns.find(c => typeof result.rows[0][c] === 'number') || result.columns[1];

        if (!valCol) {
            return (
                <div className="flex h-full items-center justify-center text-slate-400 text-xs text-center px-4">
                    Cannot auto-detect chartable values.
                </div>
            );
        }

        const data = result.rows.slice(0, 50);

        return (
            <ResponsiveContainer width="100%" height="100%">
                {activeTab.chartType === 'bar' ? (
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                        <XAxis dataKey={keyCol} tick={{ fontSize: 9 }} interval={'preserveStartEnd'} />
                        <YAxis tick={{ fontSize: 9 }} />
                        <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey={valCol} fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                ) : activeTab.chartType === 'line' ? (
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                        <XAxis dataKey={keyCol} tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 9 }} />
                        <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                        <Line type="monotone" dataKey={valCol} stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                ) : activeTab.chartType === 'area' ? (
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                        <XAxis dataKey={keyCol} tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 9 }} />
                        <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                        <Area type="monotone" dataKey={valCol} stroke="#6366f1" fillOpacity={1} fill="url(#colorVal)" />
                    </AreaChart>
                ) : (
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey={valCol}
                            nameKey={keyCol}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={80}
                            paddingAngle={5}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                    </PieChart>
                )}
            </ResponsiveContainer>
        );
    };

    return (
        <div className="h-[calc(100vh-64px)] flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden">
            {/* Ultra Slim Top Bar */}
            <div className="h-10 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center px-3 justify-between shrink-0">
                <div className="flex items-center gap-2">
                    <div className="bg-indigo-600 rounded p-1"><Code className="w-3 h-3 text-white" /></div>
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-100 mr-2">SQL ENGINE</span>
                    <div className="hidden md:flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 rounded-full">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[9px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-tight">Secure Enclave: Read-Only</span>
                    </div>
                </div>
                <div className="flex items-center gap-1.5">
                    <button
                        onClick={() => setShowGuide(true)}
                        className="p-1 px-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-1"
                        title="Operator Manual"
                    >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold uppercase">Guide</span>
                    </button>
                    <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />
                    <button
                        onClick={() => onNavigate && onNavigate('metrics-catalog')}
                        className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded uppercase tracking-tighter transition-all"
                    >
                        <ArrowLeft className="w-3 h-3" /> Catalog
                    </button>
                    <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />
                    <button onClick={saveQuery} className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-100 rounded dark:text-slate-300 dark:hover:bg-slate-800 uppercase tracking-tighter">
                        <Save className="w-3 h-3" /> Save
                    </button>
                    <button onClick={exportResults} disabled={!activeTab.result} className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-100 rounded dark:text-slate-300 dark:hover:bg-slate-800 disabled:opacity-50 uppercase tracking-tighter">
                        <Download className="w-3 h-3" /> Export
                    </button>
                    <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />
                    <button
                        onClick={runQuery}
                        disabled={activeTab.isLoading}
                        className={`flex items-center gap-1 bg-indigo-600 text-white px-3 py-1 rounded text-[10px] font-bold hover:bg-indigo-700 shadow-sm transition-all disabled:opacity-50 uppercase tracking-widest relative overflow-hidden ${activeTab.isLoading ? 'ring-2 ring-indigo-400 ring-offset-2 animate-pulse' : ''
                            }`}
                    >
                        {activeTab.isLoading ? (
                            <div className="flex items-center gap-1.5">
                                <span className="animate-spin text-xs">⟳</span>
                                <span>Solving...</span>
                            </div>
                        ) : (
                            <>
                                <Play className="w-3 h-3 fill-current" />
                                <span>Execute</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Slim Sidebar */}
                {sidebarOpen && (
                    <div className="w-56 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col shrink-0">
                        <div className="flex-1 overflow-y-auto">
                            {/* Saved Queries */}
                            <div className="p-2.5">
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Saved Analyses</div>
                                <div className="space-y-0.5">
                                    {savedQueries.map(sq => (
                                        <div key={sq.id} onClick={() => {
                                            insertText(sq.query);
                                            updateTab(activeTabId, { title: sq.name });
                                        }} className="flex items-center gap-2 p-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer text-[11px] mb-0.5 transition-colors group">
                                            <FileText className="w-3 h-3 text-indigo-500 shrink-0" />
                                            <span className="truncate flex-1">{sq.name}</span>
                                        </div>
                                    ))}
                                    {savedQueries.length === 0 && <div className="text-[10px] text-slate-400 italic p-1">None</div>}
                                </div>
                            </div>

                            {/* Schema Explorer */}
                            <div className="p-2.5 border-t border-slate-50 dark:border-slate-800/50">
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Schema Explorer</div>
                                <div className="space-y-0.5">
                                    {schema.map(table => (
                                        <details key={table.name} className="group">
                                            <summary className="flex items-center gap-1.5 p-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer text-[11px] list-none select-none">
                                                <Database className="w-3 h-3 text-slate-400 shrink-0" />
                                                <span className="font-bold flex-1 truncate">{table.name}</span>
                                                <ChevronRight className="w-2.5 h-2.5 opacity-30 group-open:rotate-90" />
                                            </summary>
                                            <div className="pl-5 pr-1 py-0.5 space-y-0.5 text-[10px] text-slate-500">
                                                {table.columns.map(col => (
                                                    <div
                                                        key={col}
                                                        className="flex items-center gap-1.5 hover:text-indigo-600 cursor-pointer py-0.5 truncate"
                                                        onClick={() => insertText(`SELECT ${col} FROM ${table.name} LIMIT 10`)}
                                                    >
                                                        <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                                                        {col}
                                                    </div>
                                                ))}
                                            </div>
                                        </details>
                                    ))}
                                </div>
                            </div>

                            {/* History */}
                            <div className="p-2.5 border-t border-slate-50 dark:border-slate-800/50">
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Recent Runs</div>
                                <div className="space-y-0.5">
                                    {history.slice(0, 8).map((h, i) => (
                                        <div key={i} onClick={() => {
                                            insertText(h.query);
                                            updateTab(activeTabId, { title: h.name });
                                        }} className="p-1.5 text-[10px] hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer rounded truncate group">
                                            <div className="font-bold text-slate-700 dark:text-slate-300 truncate">{h.name}</div>
                                            <div className="text-slate-400 font-mono truncate text-[9px]">{h.query}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="w-2 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" onClick={() => setSidebarOpen(!sidebarOpen)} />

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950">
                    {/* Tabs Bar */}
                    <div className="flex items-center overflow-x-auto border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                        {tabs.map(tab => (
                            <div
                                key={tab.id}
                                onClick={() => setActiveTabId(tab.id)}
                                className={`flex items-center gap-2 px-3 py-1.5 text-[11px] border-r border-slate-200 dark:border-slate-800 cursor-pointer min-w-[100px] max-w-[150px] group transition-all ${activeTabId === tab.id
                                    ? 'bg-white dark:bg-slate-950 text-indigo-600 font-bold border-t-2 border-t-indigo-600'
                                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 border-t-2 border-t-transparent'
                                    }`}
                            >
                                <span className="truncate flex-1">{tab.title}</span>
                                <button
                                    onClick={(e) => closeTab(tab.id, e)}
                                    className={`opacity-0 group-hover:opacity-100 p-0.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded ${tabs.length === 1 ? 'hidden' : ''}`}
                                >
                                    <X className="w-2.5 h-2.5" />
                                </button>
                            </div>
                        ))}
                        <button onClick={addTab} className="p-1.5 text-slate-400 hover:text-indigo-600"><Plus className="w-3.5 h-3.5" /></button>
                    </div>

                    <div className="flex-1 flex flex-col">
                        {/* SQL Editor */}
                        <div className="h-[25%] min-h-[140px] flex flex-col border-b border-slate-100 dark:border-slate-800 relative group">
                            <div className="flex items-center gap-2 px-3 py-1 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-50 dark:border-slate-800/30">
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Query Target</span>
                                <input
                                    className="flex-1 bg-transparent border-none outline-none text-[11px] font-bold text-indigo-500 dark:text-indigo-400"
                                    value={activeTab.title}
                                    onChange={(e) => updateTab(activeTab.id, { title: e.target.value })}
                                />
                            </div>
                            <div className="flex-1 flex flex-col relative">
                                <CodeEditor
                                    value={activeTab.query}
                                    onChange={(val) => updateTab(activeTab.id, { query: val || '' })}
                                    language="sql"
                                    theme="vs-dark"
                                />
                                <div className="absolute bottom-1 right-2 text-[8px] font-bold text-slate-300 uppercase tracking-tighter z-10 bg-slate-900/50 px-1 rounded">PostgreSQL Dialect</div>
                            </div>

                            {/* Parameters Bar */}
                            {Object.keys(variables).length > 0 && (
                                <div className="px-3 py-1.5 bg-indigo-50/50 dark:bg-indigo-950/20 border-t border-indigo-100 dark:border-indigo-900/30 flex items-center gap-4 animate-in slide-in-from-bottom-1 blur-in-0 duration-300">
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                                        <span className="text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Parameters Detected</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {Object.entries(variables).map(([key, val]) => (
                                            <div key={key} className="flex items-center gap-2 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-indigo-100 dark:border-indigo-800 shadow-sm">
                                                <span className="text-[10px] font-bold text-slate-500">{key}:</span>
                                                <input
                                                    className="bg-transparent border-none outline-none text-[10px] font-bold text-indigo-600 dark:text-indigo-400 w-20"
                                                    value={val}
                                                    onChange={(e) => setVariables({ ...variables, [key]: e.target.value })}
                                                    placeholder="value..."
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </div>

                        {/* Results Section */}
                        <div className="flex-1 flex flex-col min-h-0 bg-slate-50/30 dark:bg-slate-900/20">
                            {/* Result Controls */}
                            <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-0.5 p-0.5 bg-slate-50 dark:bg-slate-900 rounded-md border border-slate-100 dark:border-slate-800">
                                        {['table', 'chart', 'json'].map((mode) => (
                                            <button
                                                key={mode}
                                                onClick={() => updateTab(activeTab.id, { viewMode: mode as any })}
                                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${activeTab.viewMode === mode ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
                                            >
                                                {mode}
                                            </button>
                                        ))}
                                    </div>

                                    {activeTab.viewMode === 'chart' && (
                                        <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
                                            {['bar', 'line', 'area', 'pie'].map((type) => (
                                                <button
                                                    key={type}
                                                    onClick={() => updateTab(activeTab.id, { chartType: type as any })}
                                                    className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${activeTab.chartType === type ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                                                >
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400">
                                    <button
                                        onClick={() => setIntelOpen(!intelOpen)}
                                        className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition-all ${intelOpen ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm' : 'border-slate-200 text-slate-400 hover:border-indigo-200 hover:text-indigo-600'}`}
                                    >
                                        <Zap className={`w-3 h-3 ${intelOpen ? 'fill-indigo-600' : ''}`} />
                                        NEURAL INSIGHTS
                                    </button>
                                    <div className="h-4 w-px bg-slate-200 mx-1" />
                                    {activeTab.result && (
                                        <>
                                            <span className="flex items-center gap-1 uppercase tracking-tighter italic">Time: {activeTab.result.execution_time_ms.toFixed(0)}ms</span>
                                            <span className="flex items-center gap-1 uppercase tracking-tighter italic">Found: {activeTab.result.total_rows} rows</span>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Table/Data Area */}
                            <div className="flex-1 overflow-auto relative flex">
                                <div className="flex-1 overflow-auto">
                                    {activeTab.isLoading ? (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/40 dark:bg-slate-950/40 backdrop-blur-[1px] z-10">
                                            <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-2" />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Processing Intelligence...</span>
                                        </div>
                                    ) : activeTab.error ? (
                                        <div className="p-8 flex flex-col items-center text-center">
                                            <AlertCircle className="w-6 h-6 text-rose-500 mb-2" />
                                            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Execution Error</h3>
                                            <p className="text-[11px] text-slate-500 font-mono bg-rose-50 dark:bg-rose-950/20 p-2 rounded border border-rose-100 dark:border-rose-900/30">{activeTab.error}</p>
                                        </div>
                                    ) : activeTab.result ? (
                                        <div className="h-full w-full bg-white dark:bg-slate-950">
                                            {activeTab.viewMode === 'table' && (
                                                <div className="min-w-full inline-block">
                                                    <table className="min-w-full border-collapse">
                                                        <thead className="sticky top-0 z-10">
                                                            <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                                                                <th className="px-2 py-1.5 text-center text-[9px] font-black text-slate-400 uppercase border-r border-slate-200 dark:border-slate-800 shrink-0">#</th>
                                                                {activeTab.result.columns.map(col => (
                                                                    <th key={col} className="px-2 py-1.5 text-left text-[9px] font-black text-slate-500 uppercase tracking-tighter border-r border-slate-200 dark:border-slate-800 last:border-r-0 whitespace-nowrap">{col}</th>
                                                                ))}
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                                            {activeTab.result.rows.map((row, idx) => (
                                                                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                                                                    <td className="px-2 py-1 text-center text-[9px] text-slate-400 border-r border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30">{idx + 1}</td>
                                                                    {activeTab.result?.columns.map(col => (
                                                                        <td key={col} className={`px-2 py-1 text-[11px] border-r border-slate-100 dark:border-slate-800 last:border-r-0 truncate max-w-[200px] ${typeof row[col] === 'number' ? 'font-mono text-indigo-600 text-right' : 'text-slate-600 dark:text-slate-300'
                                                                            }`}>
                                                                            {row[col] === null ? <span className="text-slate-300 italic">null</span> : String(row[col])}
                                                                        </td>
                                                                    ))}
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                            {activeTab.viewMode === 'chart' && <div className="h-full w-full p-6">{renderChart(activeTab.result)}</div>}
                                            {activeTab.viewMode === 'json' && <pre className="p-3 text-[10px] font-mono text-slate-600 dark:text-slate-400 overflow-auto">{JSON.stringify(activeTab.result.rows, null, 2)}</pre>}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-full opacity-30">
                                            <Code className="w-8 h-8 mb-2" />
                                            <p className="text-[10px] font-black uppercase">Ready for Analysis</p>
                                        </div>
                                    )}
                                </div>

                                {/* Neural Intelligence Sidebar */}
                                {intelOpen && (
                                    <div className="w-72 border-l border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 flex flex-col animate-in slide-in-from-right duration-300">
                                        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Zap className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500" />
                                                <span className="text-[10px] font-black uppercase tracking-widest">Neural Insights</span>
                                            </div>
                                            <button onClick={() => setIntelOpen(false)} className="text-slate-400 hover:text-slate-600">
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                                            <section>
                                                <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Executive Summary</h4>
                                                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium italic">
                                                    "{intelReport?.summary || 'Execute a query to begin real-time data analysis.'}"
                                                </p>
                                            </section>

                                            <section>
                                                <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Signal Anomalies</h4>
                                                <div className="space-y-2">
                                                    {intelReport?.anomalies.map((a, i) => (
                                                        <div key={i} className="flex gap-2 p-2 bg-rose-50/50 border border-rose-100 rounded-lg">
                                                            <AlertCircle className="w-3 h-3 text-rose-500 shrink-0 mt-0.5" />
                                                            <span className="text-[10px] text-rose-700 font-medium">{a}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </section>

                                            <section>
                                                <h4 className="text-[11px] font-black text-slate-800 dark:text-slate-200 transition-colors mb-2 uppercase tracking-tighter">Optimization Paths</h4>
                                                <div className="space-y-1.5">
                                                    {intelReport?.suggestions.map((s, i) => (
                                                        <div key={i} className="flex items-center gap-2 text-[10px] text-slate-500 group cursor-pointer hover:text-indigo-600">
                                                            <Plus className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100" />
                                                            <span>{s}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </section>

                                            <div className="pt-4 mt-auto">
                                                <div className="p-3 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/20">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Lightbulb className="w-3 h-3" />
                                                        <span className="text-[9px] font-black uppercase tracking-widest">Pro Tip</span>
                                                    </div>
                                                    <p className="text-[9px] opacity-90 leading-relaxed">
                                                        Large result sets are auto-truncated to 50 rows for visualization clarity. Use EXPORT for full dataset auditing.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* User Manual Popup */}
            {showGuide && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/20">
                                    <Book className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">SQL Workspace Operator Manual</h3>
                                    <p className="text-[10px] text-slate-500 font-medium">v1.3.0 • Neural Intelligence & Extreme Querying</p>
                                </div>
                            </div>
                            <button onClick={() => setShowGuide(false)} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <X className="w-4 h-4 text-slate-400" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 overflow-y-auto max-h-[75vh]">
                            <div className="grid grid-cols-3 gap-6 mb-8">
                                <section className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Zap className="w-4 h-4 text-amber-500" />
                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Neural Insights</h4>
                                    </div>
                                    <p className="text-[11px] text-slate-500 leading-relaxed">
                                        The <span className="font-bold text-indigo-600">Neural Panel</span> uses statistical scanning to detect anomalies, outliers, and trends in real-time. It provides executive summaries and optimization paths for every result set.
                                    </p>
                                </section>

                                <section className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Code className="w-4 h-4 text-indigo-500" />
                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Smart Variables</h4>
                                    </div>
                                    <p className="text-[11px] text-slate-500 leading-relaxed">
                                        Inject dynamic parameters using <code className="text-indigo-500 font-bold">{"{{variable}}"}</code>. The engine auto-detects these tags and generates an interactive Parameter Bar for instant data adjustment.
                                    </p>
                                </section>

                                <section className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <BarChart2 className="w-4 h-4 text-emerald-500" />
                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Advanced Charts</h4>
                                    </div>
                                    <p className="text-[11px] text-slate-500 leading-relaxed">
                                        Toggle between <span className="font-bold">Bar, Line, Area, and Pie</span> charts. High-fidelity renders with automated axis mapping ensure professional presentation of complex financial metrics.
                                    </p>
                                </section>
                            </div>

                            <div className="grid grid-cols-2 gap-8 mb-8 border-t border-slate-100 dark:border-slate-800 pt-8">
                                <section className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/30">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="p-1.5 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                                            <Info className="w-4 h-4 text-indigo-600" />
                                        </div>
                                        <h4 className="text-[12px] font-black text-slate-900 dark:text-white uppercase tracking-tight">System Accuracy & Fidelity</h4>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex items-start gap-2">
                                            <div className="w-1 h-1 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                                            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal">
                                                <span className="font-bold text-slate-900 dark:text-white">100% Data Fidelity:</span> The SQL Workspace is a direct pass-through to the underlying data layer. Every query executed returns bit-perfect results from the source tables.
                                            </p>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <div className="w-1 h-1 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                                            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal">
                                                <span className="font-bold text-slate-900 dark:text-white">Audited Logic:</span> By using the <span className="italic">Metrics Catalog</span>, you leverage pre-vetted SQL logic that has been business-audited for calculation accuracy.
                                            </p>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <div className="w-1 h-1 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                                            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal">
                                                <span className="font-bold text-slate-900 dark:text-white">Verified Dialect:</span> The engine speaks native PostgreSQL/SQLite dialects, ensuring standard-compliant aggregation, windowing, and rounding logic.
                                            </p>
                                        </div>
                                    </div>
                                </section>

                                <div className="space-y-6">
                                    <section>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Table className="w-3.5 h-3.5 text-indigo-500" />
                                            <h4 className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Precision Tools</h4>
                                        </div>
                                        <ul className="text-[10px] text-slate-500 space-y-2 list-disc pl-4">
                                            <li>Use <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded uppercase">EXPLAIN</code> to view query execution plans (internal only).</li>
                                            <li>Exported XLSX files maintain high-precision float values for external reconciliation.</li>
                                            <li>The <span className="font-bold">Pivot View</span> (experimental) allows for dimensional drill-down without modifying SQL.</li>
                                        </ul>
                                    </section>
                                    <section>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Lightbulb className="w-3.5 h-3.5 text-blue-500" />
                                            <h4 className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Performance Guardrails</h4>
                                        </div>
                                        <p className="text-[10px] text-slate-500 leading-relaxed italic">
                                            The system applies a default <code className="text-slate-400">LIMIT 50</code> to browser sessions. For large-scale data harvesting, use the <span className="font-bold text-indigo-600">Report Exporting Unit</span>.
                                        </p>
                                    </section>
                                </div>
                            </div>

                            {/* Pro Templates */}
                            <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                                <div className="flex items-center gap-2 mb-4">
                                    <Layout className="w-4 h-4 text-indigo-600" />
                                    <h4 className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-widest">Pro Intelligence Templates</h4>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-xl group hover:border-indigo-500/50 transition-all">
                                        <div className="text-[10px] font-bold text-indigo-400 mb-2 uppercase tracking-tighter flex items-center justify-between">
                                            Hourly Velocity
                                            <span className="text-[8px] opacity-40">CTE + AGG</span>
                                        </div>
                                        <code className="text-[10px] text-slate-300 block whitespace-pre overflow-x-auto leading-relaxed scrollbar-hide">
                                            {`WITH hours AS (
  SELECT strftime('%H', timestamp) as hr, 
         count(*) as vol 
  FROM system_data_logs 
  GROUP BY 1
)
SELECT hr, vol FROM hours ORDER BY hr ASC`}
                                        </code>
                                    </div>
                                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-xl group hover:border-emerald-500/50 transition-all">
                                        <div className="text-[10px] font-bold text-emerald-400 mb-2 uppercase tracking-tighter flex items-center justify-between">
                                            Risk Share Distribution
                                            <span className="text-[8px] opacity-40">SCALAR SUBQUERY</span>
                                        </div>
                                        <code className="text-[10px] text-slate-300 block whitespace-pre overflow-x-auto leading-relaxed scrollbar-hide">
                                            {`SELECT status, 
       count(*) * 100.0 / (SELECT count(*) FROM system_data_logs) as share 
FROM system_data_logs 
GROUP BY 1`}
                                        </code>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 bg-slate-50/50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button
                                onClick={() => setShowGuide(false)}
                                className="px-8 py-2 bg-indigo-600 text-white text-[11px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                            >
                                Acknowledge Manual
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
