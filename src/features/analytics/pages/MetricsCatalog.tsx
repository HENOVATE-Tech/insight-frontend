import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../../../services/api';
import {
    Book, Search, Filter, Shield, Activity, TrendingUp,
    Cpu, Database, HelpCircle, Code, User, ChevronRight,
    ArrowUpRight, Info, Clock, AlertCircle, Plus, X, Save
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';

interface Metric {
    id: string;
    name: string;
    category: string;
    definition: string;
    formula: string;
    query: string; // The SQL template to run
    unit: string;
    owner: string;
    trend: 'up' | 'down' | 'neutral';
    impact: 'Critical' | 'High' | 'Medium' | 'Low';
    frequency: string;
    source: string;
}

interface MetricsCatalogProps {
    onNavigate?: (view: any) => void;
}

export const MetricsCatalog = ({ onNavigate }: MetricsCatalogProps) => {
    const [metrics, setMetrics] = useState<Metric[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [showDefaults, setShowDefaults] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newMetric, setNewMetric] = useState({
        name: '', category: 'Financial',
        definition: '', query: '', unit: '', impact: 'Medium', frequency: 'Daily',
        formula: 'Custom', owner: 'User', trend: 'neutral', source: 'custom_sql'
    });

    // Simple toast mock if context not available, or use real one
    // Assuming useToast is available in a context, let's verify imports first.
    // Ideally we import useToast. For now using console.

    const handleCreate = async () => {
        if (!newMetric.name || !newMetric.query) return;

        try {
            const created = await analyticsAPI.createMetric({
                ...newMetric,
                owner: 'User', // Force owner
                source: 'user_defined'
            });
            setMetrics([...metrics, created]);
            setIsCreating(false);
            setNewMetric({
                name: '', category: 'Financial',
                definition: '', query: '', unit: '', impact: 'Medium', frequency: 'Daily',
                formula: 'Custom', owner: 'User', trend: 'neutral', source: 'custom_sql'
            });
        } catch (e) {
            console.error("Failed to create metric", e);
        }
    };

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const data = await analyticsAPI.getMetrics();
                setMetrics(data.metrics);
            } catch (e) {
                console.error("Failed to fetch metrics", e);
            } finally {
                setLoading(false);
            }
        };
        fetchMetrics();
    }, []);

    const categories = ['All', ...Array.from(new Set(metrics.map(m => m.category)))];

    const filteredMetrics = metrics.filter(m => {
        const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
            m.definition.toLowerCase().includes(search.toLowerCase()) ||
            m.source.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory;
        const matchesDefaults = showDefaults || m.owner !== 'System';
        return matchesSearch && matchesCategory && matchesDefaults;
    });

    const handleRun = (metric: Metric) => {
        if (!onNavigate) return;

        // Store the query in localStorage for QueryWorkspace to pick up
        localStorage.setItem('pending_query', JSON.stringify({
            query: metric.query,
            title: `Analyze: ${metric.name}`
        }));

        onNavigate('query-workspace');
    };

    const getCategoryIcon = (category: string) => {
        switch (category.toLowerCase()) {
            case 'operational': return <Activity className="w-4 h-4 text-blue-500" />;
            case 'risk': return <Shield className="w-4 h-4 text-rose-500" />;
            case 'performance': return <Cpu className="w-4 h-4 text-amber-500" />;
            case 'financial': return <TrendingUp className="w-4 h-4 text-emerald-500" />;
            case 'intelligence': return <Cpu className="w-4 h-4 text-purple-500" />;
            case 'security': return <Shield className="w-4 h-4 text-indigo-500" />;
            case 'compliance': return <AlertCircle className="w-4 h-4 text-slate-600" />;
            case 'governance': return <User className="w-4 h-4 text-indigo-400" />;
            default: return <Database className="w-4 h-4 text-slate-500" />;
        }
    };

    return (
        <div className="p-6 max-w-[1600px] mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="p-1.5 bg-indigo-600 rounded-lg shadow-sm">
                            <Book className="w-4 h-4 text-white" />
                        </div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Metrics Catalog</h1>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
                        Central directory for organizational logic, KPIs, and data definitions.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsCreating(true)}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-indigo-500/20 transition-all flex items-center gap-1.5"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Create Metric
                    </button>

                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

                    <div className="flex items-center gap-2 mr-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-1">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">System Metrics</span>
                        <button
                            onClick={() => setShowDefaults(!showDefaults)}
                            className={`w-8 h-4 rounded-full p-0.5 transition-colors ${showDefaults ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                        >
                            <div className={`w-3 h-3 rounded-full bg-white transition-transform ${showDefaults ? 'translate-x-4' : 'translate-x-0'}`} />
                        </button>
                    </div>

                    <button
                        onClick={() => {
                            localStorage.setItem('open_guide', 'true');
                            onNavigate && onNavigate('query-workspace');
                        }}
                        className="p-1 px-2 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all flex items-center gap-1.5"
                    >
                        <HelpCircle className="w-3.5 h-3.5" />
                        GUIDE
                    </button>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="pl-9 pr-4 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs w-64 focus:ring-1 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Compact Summary Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 bg-indigo-600 rounded-xl shadow-sm flex items-center gap-3">
                    <div className="p-2 bg-white/10 rounded-lg">
                        <Database className="w-4 h-4 text-indigo-100" />
                    </div>
                    <div>
                        <div className="text-lg font-bold text-white leading-none">{metrics.length}</div>
                        <div className="text-[10px] font-medium text-indigo-100 uppercase mt-0.5">Total Metrics</div>
                    </div>
                </div>
                <Card className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                        <Activity className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white leading-none">{categories.length - 1}</div>
                        <div className="text-[10px] font-medium text-slate-500 uppercase mt-0.5">Domains</div>
                    </div>
                </Card>
                <Card className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                    <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                        <Shield className="w-4 h-4 text-rose-500" />
                    </div>
                    <div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white leading-none">
                            {metrics.filter(m => m.impact === 'Critical').length}
                        </div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Critical</div>
                    </div>
                </Card>
                <Card className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <Clock className="w-4 h-4 text-blue-500" />
                    </div>
                    <div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white leading-none">Live</div>
                        <div className="text-[10px] font-medium text-slate-500 uppercase mt-0.5">Status</div>
                    </div>
                </Card>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-slate-100 dark:border-slate-800/50">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all whitespace-nowrap ${selectedCategory === cat
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                            : 'bg-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Metrics Grid - More Columns, Smaller Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 pb-12">
                {loading ? (
                    <div className="col-span-full h-64 flex flex-col items-center justify-center gap-3">
                        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Loading Catalog...</p>
                    </div>
                ) : filteredMetrics.map(metric => (
                    <Card key={metric.id} className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all duration-300 flex flex-col">
                        {/* Compact Header */}
                        <div className="px-4 py-2 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/30 dark:bg-slate-950/20">
                            <span className={`w-1.5 h-1.5 rounded-full ${metric.impact === 'Critical' ? 'bg-rose-500' :
                                metric.impact === 'High' ? 'bg-orange-500' : 'bg-emerald-500'
                                }`} />
                            <div className="flex gap-2">
                                <span className="text-[9px] font-bold text-slate-400 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-800">
                                    {metric.frequency.toUpperCase()}
                                </span>
                                <span className="text-[9px] font-bold text-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 px-1.5 py-0.5 rounded border border-indigo-100/50 dark:border-indigo-800/30">
                                    {metric.source.split('_')[0].toUpperCase()}
                                </span>
                            </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                            <div className="flex items-start gap-3 mb-3">
                                <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                                    {getCategoryIcon(metric.category)}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate" title={metric.name}>{metric.name}</h3>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">{metric.category}</span>
                                        <span className="text-[9px] text-indigo-500 font-mono font-bold">#{metric.id.substring(0, 6)}</span>
                                    </div>
                                </div>
                            </div>

                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal mb-4 flex-1 line-clamp-3">
                                {metric.definition}
                            </p>

                            {/* Tech Spec Block */}
                            <div className="bg-slate-950 rounded-lg px-3 py-2.5 mb-2 border border-slate-800">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-[8px] font-bold text-indigo-400 uppercase tracking-widest">SQL Execution Logic</span>
                                    <span className="text-[8px] font-semibold text-slate-500">FORMAT: SQL</span>
                                </div>
                                <code className="text-[9px] font-mono text-emerald-400/90 break-words leading-tight block">
                                    {metric.query || metric.formula}
                                </code>
                            </div>

                            <div className="flex items-center gap-2 mb-4">
                                <span className="text-[8px] font-bold text-slate-500 uppercase">Calculation:</span>
                                <span className="text-[8px] font-mono text-slate-400 truncate flex-1">{metric.formula}</span>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-3 border-t border-slate-50 dark:border-slate-800 mt-auto">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 font-bold text-[10px]">
                                        {metric.owner.charAt(0)}
                                    </div>
                                    <div className="flex flex-col select-none">
                                        <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 leading-none">{metric.owner}</span>
                                        <span className="text-[8px] text-slate-500 mt-0.5 uppercase tracking-tighter">Owner</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleRun(metric)}
                                    className="px-3 py-1.5 text-[10px] font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-md hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white transition-all flex items-center gap-1"
                                >
                                    RUN <ChevronRight className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Create Metric Modal */}
            {isCreating && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 relative">
                        <button
                            onClick={() => setIsCreating(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Define New Metric</h2>
                            <p className="text-xs text-slate-500">Create a new standardized metric definition for your organization.</p>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">Metric Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Daily Revenue"
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                                        value={newMetric.name}
                                        onChange={e => setNewMetric({ ...newMetric, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">Category</label>
                                    <select
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                                        value={newMetric.category}
                                        onChange={e => setNewMetric({ ...newMetric, category: e.target.value })}
                                    >
                                        <option value="Financial">Financial</option>
                                        <option value="Operational">Operational</option>
                                        <option value="Risk">Risk</option>
                                        <option value="Performance">Performance</option>
                                        <option value="Compliance">Compliance</option>
                                        <option value="Growth">Growth</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">Description</label>
                                <textarea
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs h-20 resize-none"
                                    placeholder="Explain how this metric is calculated and why it matters..."
                                    value={newMetric.definition}
                                    onChange={e => setNewMetric({ ...newMetric, definition: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">SQL Logic</label>
                                <div className="relative">
                                    <textarea
                                        className="w-full pl-3 pr-3 pt-3 pb-8 bg-slate-900 text-emerald-400 font-mono border border-slate-800 rounded-lg text-[10px] h-24 resize-none"
                                        placeholder="SELECT count(*) FROM..."
                                        value={newMetric.query}
                                        onChange={e => setNewMetric({ ...newMetric, query: e.target.value })}
                                    />
                                    <div className="absolute bottom-2 right-3 text-[9px] font-bold text-slate-500 uppercase pointer-events-none">Read Only Access</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">Unit</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. USD, Users"
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                                        value={newMetric.unit}
                                        onChange={e => setNewMetric({ ...newMetric, unit: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">Impact</label>
                                    <select
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                                        value={newMetric.impact}
                                        onChange={e => setNewMetric({ ...newMetric, impact: e.target.value as any })}
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">Frequency</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Daily"
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                                        value={newMetric.frequency}
                                        onChange={e => setNewMetric({ ...newMetric, frequency: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <button
                                onClick={() => setIsCreating(false)}
                                className="px-4 py-2 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreate}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
                            >
                                <Save className="w-3.5 h-3.5" />
                                Save Definition
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
