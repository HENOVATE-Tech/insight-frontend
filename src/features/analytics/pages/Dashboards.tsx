import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard, Plus, MoreVertical, Edit2, Trash2,
    BarChart3, PieChart, LineChart as LineChartIcon, Activity,
    Calendar, Filter, Share2, Download, X, Search, Check,
    ArrowRight, Settings, Grid, List as ListIcon, Maximize2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, LineChart, Line } from 'recharts';
import { useToast } from '../../../components/feedback/Toast';
import { analyticsAPI } from '../../../services/api';

// --- Types ---
interface DashboardWidget {
    id: string;
    title: string;
    type: 'metric' | 'chart-line' | 'chart-bar' | 'chart-area';
    size: 'sm' | 'md' | 'lg' | 'full';
    dataKey?: string;
    value?: string | number;
    change?: number;
    description?: string;
    metricId?: string;
}

interface DashboardConfig {
    id: string;
    title: string;
    description: string;
    lastUpdated: string;
    updated_at?: string;
    isShared?: boolean;
    widgets: DashboardWidget[];
    tags?: string[];
}

// --- Mock Data ---
// --- Constants ---
const AVAILABLE_METRICS = [
    // Financial & Revenue
    { id: 'revenue', label: 'Total Revenue', value: '$4.2M', change: 12.5, type: 'currency', category: 'Financial' },
    { id: 'velocity', label: 'Global Velocity', value: '2.4k tx/m', change: 8.2, type: 'number', category: 'Financial' },
    { id: 'avg_tx', label: 'Avg Transaction', value: '$245', change: -1.2, type: 'currency', category: 'Financial' },
    { id: 'flagged_pmt', label: 'Flagged Payments', value: '₦1.2M', change: 15.4, type: 'currency', category: 'Financial' },

    // AI & Intelligence
    { id: 'anomaly_density', label: 'Anomaly Density', value: '0.42%', change: -5.1, type: 'percentage', category: 'AI' },
    { id: 'model_accuracy', label: 'Model Accuracy', value: '99.4%', change: 0.2, type: 'percentage', category: 'AI' },
    { id: 'confidence', label: 'Confidence Score', value: '88.5%', change: 2.1, type: 'percentage', category: 'AI' },
    { id: 'entities', label: 'Entities Profiled', value: '142k', change: 12.0, type: 'number', category: 'AI' },

    // Compliance & AML
    { id: 'risk_exposure', label: 'Risk Exposure', value: 'Low', change: 0, type: 'status', category: 'Compliance' },
    { id: 'sanction_hits', label: 'Sanction Hits', value: '12', change: 200, type: 'number', category: 'Compliance' },
    { id: 'compliance_score', label: 'Compliance Index', value: '94/100', change: 1.5, type: 'number', category: 'Compliance' },
    { id: 'open_issues', label: 'Open Issues', value: '8', change: -2, type: 'number', category: 'Compliance' },

    // Operational Performance
    { id: 'latency', label: 'Avg Latency', value: '45ms', change: -8.0, type: 'time', category: 'Operations' },
    { id: 'throughput', label: 'Throughput (TPS)', value: '14.2k', change: 1.2, type: 'number', category: 'Operations' },
    { id: 'cache_hit', label: 'Cache Hit Rate', value: '98.4%', change: 0.5, type: 'percentage', category: 'Operations' },
    { id: 'uptime', label: 'System Uptime', value: '99.99%', change: 0.0, type: 'percentage', category: 'Operations' },
    { id: 'errors', label: 'Error Rate', value: '0.02%', change: -0.1, type: 'percentage', category: 'Operations' },

    // Data Ingestion
    { id: 'sources_active', label: 'Sources Active', value: '24', change: 4, type: 'number', category: 'Ingestion' },
    { id: 'cleaning_rate', label: 'Cleaning Efficiency', value: '99.92%', change: 0.01, type: 'percentage', category: 'Ingestion' },
    { id: 'blocked_records', label: 'Blocked Records', value: '1,420', change: 8.5, type: 'number', category: 'Ingestion' },
];

const MOCK_DATA = [
    { name: 'Mon', value: 400, uv: 2400 },
    { name: 'Tue', value: 300, uv: 1398 },
    { name: 'Wed', value: 200, uv: 9800 },
    { name: 'Thu', value: 278, uv: 3908 },
    { name: 'Fri', value: 189, uv: 4800 },
    { name: 'Sat', value: 239, uv: 3800 },
    { name: 'Sun', value: 349, uv: 4300 },
];

const DATA_SERIES: Record<string, any[]> = {
    'revenue': [{ name: 'M', value: 400 }, { name: 'T', value: 300 }, { name: 'W', value: 500 }, { name: 'T', value: 280 }, { name: 'F', value: 590 }],
    'velocity': [{ name: 'M', value: 1200 }, { name: 'T', value: 2400 }, { name: 'W', value: 1800 }, { name: 'T', value: 3600 }, { name: 'F', value: 2400 }],
    'avg_tx': [{ name: 'M', value: 210 }, { name: 'T', value: 245 }, { name: 'W', value: 230 }, { name: 'T', value: 250 }, { name: 'F', value: 245 }],
    'flagged_pmt': [{ name: 'M', value: 10 }, { name: 'T', value: 5 }, { name: 'W', value: 15 }, { name: 'T', value: 2 }, { name: 'F', value: 8 }],
    'anomaly_density': [{ name: 'M', value: 0.1 }, { name: 'T', value: 0.4 }, { name: 'W', value: 0.2 }, { name: 'T', value: 0.5 }, { name: 'F', value: 0.42 }],
    'model_accuracy': [{ name: 'M', value: 98.2 }, { name: 'T', value: 98.5 }, { name: 'W', value: 99.0 }, { name: 'T', value: 99.2 }, { name: 'F', value: 99.4 }],
    'confidence': [{ name: 'M', value: 85 }, { name: 'T', value: 87 }, { name: 'W', value: 86 }, { name: 'T', value: 89 }, { name: 'F', value: 88.5 }],
    'entities': [{ name: 'M', value: 120 }, { name: 'T', value: 130 }, { name: 'W', value: 135 }, { name: 'T', value: 140 }, { name: 'F', value: 142 }],
    'compliance_score': [{ name: 'M', value: 92 }, { name: 'T', value: 93 }, { name: 'W', value: 91 }, { name: 'T', value: 95 }, { name: 'F', value: 94 }],
    'latency': [{ name: 'M', value: 45 }, { name: 'T', value: 42 }, { name: 'W', value: 48 }, { name: 'T', value: 40 }, { name: 'F', value: 44 }],
    'throughput': [{ name: 'M', value: 12000 }, { name: 'T', value: 14200 }, { name: 'W', value: 13500 }, { name: 'T', value: 15000 }, { name: 'F', value: 14200 }],
    'cache_hit': [{ name: 'M', value: 97 }, { name: 'T', value: 98 }, { name: 'W', value: 98.2 }, { name: 'T', value: 98.4 }, { name: 'F', value: 98.4 }],
    'errors': [{ name: 'M', value: 2 }, { name: 'T', value: 5 }, { name: 'W', value: 1 }, { name: 'T', value: 0 }, { name: 'F', value: 3 }],
    'cleaning_rate': [{ name: 'M', value: 99.8 }, { name: 'T', value: 99.85 }, { name: 'W', value: 99.9 }, { name: 'T', value: 99.91 }, { name: 'F', value: 99.92 }],
    'uptime': [{ name: 'M', value: 100 }, { name: 'T', value: 99.9 }, { name: 'W', value: 100 }, { name: 'T', value: 99.8 }, { name: 'F', value: 100 }],
    'risk_exposure': [{ name: 'M', value: 20 }, { name: 'T', value: 18 }, { name: 'W', value: 15 }, { name: 'T', value: 12 }, { name: 'F', value: 10 }],
    'sanction_hits': [{ name: 'M', value: 2 }, { name: 'T', value: 8 }, { name: 'W', value: 4 }, { name: 'T', value: 1 }, { name: 'F', value: 12 }],
    'open_issues': [{ name: 'M', value: 12 }, { name: 'T', value: 10 }, { name: 'W', value: 11 }, { name: 'T', value: 9 }, { name: 'F', value: 8 }],
    'sources_active': [{ name: 'M', value: 20 }, { name: 'T', value: 21 }, { name: 'W', value: 22 }, { name: 'T', value: 23 }, { name: 'F', value: 24 }],
    'blocked_records': [{ name: 'M', value: 1200 }, { name: 'T', value: 1500 }, { name: 'W', value: 1300 }, { name: 'T', value: 1600 }, { name: 'F', value: 1420 }]
};

const DEFAULT_DASHBOARDS: DashboardConfig[] = [
    {
        id: 'dash_001',
        title: 'Executive Financial Overview',
        description: 'C-Suite view of revenue, acquisition, and burn rate.',
        lastUpdated: 'Updated 10 mins ago',
        isShared: true,
        tags: ['Finance', 'Executive'],
        widgets: [
            { id: 'w1', title: 'Total Revenue', type: 'metric', size: 'sm', value: '$4.2M', change: 12.5, description: 'vs last month', metricId: 'revenue' },
            { id: 'w2', title: 'Global Velocity', type: 'metric', size: 'sm', value: '2.4k tx/m', change: 8.2, description: 'vs last month', metricId: 'velocity' },
            { id: 'w3', title: 'Avg Transaction', type: 'metric', size: 'sm', value: '$245', change: -1.2, description: 'vs last month', metricId: 'avg_tx' },
            { id: 'w4', title: 'Revenue Trend', type: 'chart-area', size: 'lg', dataKey: 'revenue', metricId: 'revenue' },
            { id: 'w5', title: 'Anomaly Density', type: 'chart-bar', size: 'md', metricId: 'anomaly_density' },
        ]
    }
];

// --- Sub-Components ---
const DashboardWidgetCard = ({
    widget,
    isEditMode,
    onDelete,
    onEdit
}: {
    widget: DashboardWidget;
    isEditMode: boolean;
    onDelete: () => void;
    onEdit: () => void;
}) => {
    const [data, setData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (widget.metricId && widget.type.startsWith('chart')) {
            fetchWidgetData();
        }
    }, [widget.metricId]);

    const fetchWidgetData = async () => {
        try {
            setIsLoading(true);
            const result = await analyticsAPI.getMetricData(widget.metricId!);
            // Map backend columns to 'name' and 'value' for Recharts
            if (result.rows && result.rows.length > 0) {
                const cols = result.columns;
                const mapped = result.rows.map((r: any) => ({
                    name: String(r[cols[0]]), // Category or Date
                    value: Number(r[cols[1]] || r[cols[0]]) // Numeric value
                }));
                setData(mapped);
            }
        } catch (e) {
            console.error("Widget data fetch failed", e);
            setError("Failed to load live data");
            // Fallback to static series if available
            if (widget.metricId && DATA_SERIES[widget.metricId]) {
                setData(DATA_SERIES[widget.metricId]);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const colSpan = {
        'sm': 'col-span-12 md:col-span-6 lg:col-span-3',
        'md': 'col-span-12 md:col-span-6',
        'lg': 'col-span-12 md:col-span-8',
        'full': 'col-span-12'
    }[widget.size];

    const chartData = data.length > 0 ? data : (widget.metricId ? (DATA_SERIES[widget.metricId] || MOCK_DATA) : MOCK_DATA);

    return (
        <div className={`${colSpan} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-all relative group animate-in zoom-in-95 duration-300`}>
            {/* Edit Controls */}
            {isEditMode && (
                <div className="absolute top-2 right-2 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={onEdit} className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-500 hover:text-blue-600">
                        <Edit2 className="w-3 h-3" />
                    </button>
                    <button onClick={onDelete} className="p-1.5 bg-red-50 dark:bg-red-900/20 rounded text-red-500 hover:text-red-600">
                        <Trash2 className="w-3 h-3" />
                    </button>
                </div>
            )}

            <div className="flex justify-between items-start mb-4">
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    {widget.type === 'metric' && <span className="p-1.5 bg-blue-50 dark:bg-blue-900/20 rounded text-blue-600"><Activity className="w-3 h-3" /></span>}
                    {widget.type === 'chart-area' && <span className="p-1.5 bg-purple-50 dark:bg-purple-900/20 rounded text-purple-600"><Activity className="w-3 h-3" /></span>}
                    {widget.type === 'chart-bar' && <span className="p-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded text-emerald-600"><BarChart3 className="w-3 h-3" /></span>}
                    {widget.title}
                </h4>
                {isLoading && (
                    <span className="w-3 h-3 border border-blue-500 border-t-transparent rounded-full animate-spin"></span>
                )}
            </div>

            {widget.type === 'metric' && (
                <div className="mt-2">
                    <div className="text-3xl font-bold font-display text-slate-900 dark:text-white mb-1 tracking-tight">{widget.value ?? 0}</div>
                    <div className="flex items-center gap-2 text-xs">
                        <span className={`font-bold ${widget.change && widget.change > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                            {widget.change && widget.change > 0 ? '+' : ''}{widget.change}%
                        </span>
                        <span className="text-slate-400 font-medium">{widget.description}</span>
                    </div>
                </div>
            )}

            {widget.type.startsWith('chart') && (
                <div className="h-48 w-full mt-2 relative">
                    {error && !data.length && <div className="absolute inset-0 flex items-center justify-center text-[10px] text-slate-400 italic bg-white/50 dark:bg-slate-900/50 z-10">{error}</div>}
                    <ResponsiveContainer width="100%" height="100%">
                        {widget.type === 'chart-bar' ? (
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                            </BarChart>
                        ) : widget.type === 'chart-line' ? (
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <YAxis hide />
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        ) : (
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id={`color${widget.id}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={widget.id === 'w4' ? '#6366f1' : '#3b82f6'} stopOpacity={0.1} />
                                        <stop offset="95%" stopColor={widget.id === 'w4' ? '#6366f1' : '#3b82f6'} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <YAxis hide />
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke={widget.id === 'w4' ? '#6366f1' : '#3b82f6'}
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill={`url(#color${widget.id})`}
                                />
                            </AreaChart>
                        )}
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
};

export const Dashboards = () => {
    const { addToast } = useToast();

    // View State
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [activeDashboard, setActiveDashboard] = useState<DashboardConfig | null>(null);
    const [dashboards, setDashboards] = useState<DashboardConfig[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchDashboards = async () => {
        try {
            setIsLoading(true);
            const data = await analyticsAPI.getDashboards();
            setDashboards(data.dashboards);
            // If we have an active dashboard, refresh it
            if (activeDashboard) {
                const refreshed = data.dashboards.find((d: any) => d.id === activeDashboard.id);
                if (refreshed) setActiveDashboard(refreshed);
            }
        } catch (error) {
            addToast("Failed to fetch dashboards", "error");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboards();
    }, []);

    const saveDashboard = async (updated: DashboardConfig) => {
        try {
            await analyticsAPI.updateDashboard(updated.id, updated);
            setDashboards(dashboards.map(d => d.id === updated.id ? updated : d));
            setActiveDashboard(updated);
        } catch (error) {
            addToast("Failed to save dashboard", "error");
        }
    };

    // Edit/Filter State
    const [isEditMode, setIsEditMode] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Form State
    const [newDashName, setNewDashName] = useState('');
    const [newDashDesc, setNewDashDesc] = useState('');

    // Add Widget State
    const [showAddWidgetModal, setShowAddWidgetModal] = useState(false);
    const [newWidgetType, setNewWidgetType] = useState<DashboardWidget['type']>('metric');
    const [newWidgetTitle, setNewWidgetTitle] = useState('');
    const [newWidgetMetric, setNewWidgetMetric] = useState<string>('revenue');
    const [newWidgetSize, setNewWidgetSize] = useState<DashboardWidget['size']>('sm');

    const handleWidgetAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeDashboard || !newWidgetTitle.trim()) return;

        // Get default values from selected metric
        const metricData = AVAILABLE_METRICS.find(m => m.id === newWidgetMetric);

        const newWidget: DashboardWidget = {
            id: `w_${Date.now()}`,
            title: newWidgetTitle,
            type: newWidgetType,
            size: newWidgetSize,
            value: metricData?.value || '0',
            change: metricData?.change || 0,
            description: metricData?.label || 'Custom Metric',
            metricId: newWidgetMetric
        };

        const updatedDashboard = {
            ...activeDashboard,
            widgets: [...activeDashboard.widgets, newWidget]
        };

        await saveDashboard(updatedDashboard);

        setShowAddWidgetModal(false);
        setNewWidgetTitle('');
        setNewWidgetType('metric');
        setNewWidgetSize('sm');
        setNewWidgetMetric('revenue');
        addToast("Widget added successfully", "success");
    };

    const handleCreateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newDashName.trim()) return;

        try {
            const newDashData = {
                title: newDashName,
                description: newDashDesc || 'No description provided',
                widgets: [],
                tags: ['Custom']
            };

            const created = await analyticsAPI.createDashboard(newDashData);

            setDashboards([...dashboards, created]);
            setShowCreateModal(false);
            setNewDashName('');
            setNewDashDesc('');
            setActiveDashboard(created);
            setIsEditMode(true); // Auto-enter edit mode for new dash
            addToast("Dashboard created successfully", "success");
        } catch (error) {
            addToast("Failed to create dashboard", "error");
        }
    };

    const handleDelete = async (id: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this dashboard?')) {
            try {
                await analyticsAPI.deleteDashboard(id);
                setDashboards(dashboards.filter(d => d.id !== id));
                if (activeDashboard?.id === id) setActiveDashboard(null);
                addToast("Dashboard deleted", "success");
            } catch (error) {
                addToast("Failed to delete dashboard", "error");
            }
        }
    };

    const handleBack = () => {
        setActiveDashboard(null);
        setIsEditMode(false);
    };

    // --- Renderers ---

    const renderWidgetGrid = () => {
        if (!activeDashboard) return null;
        return activeDashboard.widgets.map((widget, index) => (
            <DashboardWidgetCard
                key={widget.id}
                widget={widget}
                isEditMode={isEditMode}
                onDelete={() => {
                    const updated = { ...activeDashboard, widgets: activeDashboard.widgets.filter(w => w.id !== widget.id) };
                    saveDashboard(updated);
                    addToast("Widget removed", "info");
                }}
                onEdit={() => addToast("Widget configuration coming soon", "info")}
            />
        ));
    };

    // --- DETAIL VIEW ---
    if (activeDashboard) {
        return (
            <div className="h-full flex flex-col space-y-6">
                {/* Breadcrumb / Top Nav */}
                <div className="flex items-center gap-3">
                    <button onClick={handleBack} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                        Dashboards <ArrowRight className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {activeDashboard.title}
                    </span>
                </div>

                {/* Header */}
                <div className="flex items-start justify-between bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                                {activeDashboard.title}
                            </h2>
                            {activeDashboard.isShared && (
                                <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full text-[10px] font-bold uppercase tracking-wider border border-blue-100 dark:border-blue-800">
                                    Shared Team View
                                </span>
                            )}
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-2xl">
                            {activeDashboard.description}
                        </p>
                        <div className="flex gap-2 mt-4">
                            {activeDashboard.tags?.map(tag => (
                                <span key={tag} className="text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">#{tag}</span>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${showFilters ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'}`}
                        >
                            <Filter className="w-4 h-4" /> Filters
                        </button>
                        <button
                            onClick={() => {
                                setIsEditMode(!isEditMode);
                                addToast(isEditMode ? "Saved Layout Changes" : "Edit Mode Active: Drag & Resize Widgets", "info");
                            }}
                            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${isEditMode ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200' : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'}`}
                        >
                            <Settings className="w-4 h-4" /> {isEditMode ? 'Save Layout' : 'Edit Layout'}
                        </button>
                        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all">
                            <Share2 className="w-4 h-4" /> Share
                        </button>
                    </div>
                </div>

                {/* Filters Panel (Collapsible) */}
                {showFilters && (
                    <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg p-4 animate-in slide-in-from-top-2">
                        <div className="flex gap-4 items-end">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Time Range</label>
                                <select className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-40">
                                    <option>Last 24 Hours</option>
                                    <option>Last 7 Days</option>
                                    <option>Last 30 Days</option>
                                    <option>YTD</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Region</label>
                                <select className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-40">
                                    <option>All Regions</option>
                                    <option>US East</option>
                                    <option>EU West</option>
                                </select>
                            </div>
                            <div className="flex-1"></div>
                            <button onClick={() => addToast("Global Filters Applied", "success")} className="px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-md text-sm font-bold">Apply Changes</button>
                        </div>
                    </div>
                )}

                {/* Widget Grid */}
                <div className="grid grid-cols-12 gap-6 pb-20">
                    {renderWidgetGrid()}

                    {/* Add Widget Ghost Card (Only in edit mode) */}
                    {isEditMode && (
                        <div className="col-span-12 md:col-span-4 min-h-[200px] border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/10 transition-all cursor-pointer animate-pulse"
                            onClick={() => setShowAddWidgetModal(true)}>
                            <Plus className="w-10 h-10 mb-3" />
                            <span className="font-bold">Add New Widget</span>
                        </div>
                    )}
                </div>

                {/* Add Widget Modal */}
                {showAddWidgetModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add New Widget</h3>
                                <button onClick={() => setShowAddWidgetModal(false)}><X className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
                            </div>
                            <form onSubmit={handleWidgetAdd} className="p-6 space-y-4">
                                <div>
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-2">Widget Title</label>
                                    <input
                                        autoFocus
                                        type="text"
                                        value={newWidgetTitle}
                                        onChange={e => setNewWidgetTitle(e.target.value)}
                                        placeholder="e.g. Daily Active Users"
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-2">Data Source</label>
                                    <select
                                        value={newWidgetMetric}
                                        onChange={(e) => setNewWidgetMetric(e.target.value)}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    >
                                        {Array.from(new Set(AVAILABLE_METRICS.map(m => m.category))).map(cat => (
                                            <optgroup key={cat} label={cat}>
                                                {AVAILABLE_METRICS.filter(m => m.category === cat).map(m => (
                                                    <option key={m.id} value={m.id}>{m.label}</option>
                                                ))}
                                            </optgroup>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-2">Type</label>
                                        <select
                                            value={newWidgetType}
                                            onChange={(e) => setNewWidgetType(e.target.value as any)}
                                            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        >
                                            <option value="metric">Metric Card</option>
                                            <option value="chart-line">Line Chart</option>
                                            <option value="chart-bar">Bar Chart</option>
                                            <option value="chart-area">Area Chart</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-2">Size</label>
                                        <select
                                            value={newWidgetSize}
                                            onChange={(e) => setNewWidgetSize(e.target.value as any)}
                                            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        >
                                            <option value="sm">Small (1/4)</option>
                                            <option value="md">Medium (1/2)</option>
                                            <option value="lg">Large (2/3)</option>
                                            <option value="full">Full Width</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-4 flex gap-3">
                                    <button type="button" onClick={() => setShowAddWidgetModal(false)} className="flex-1 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800">Cancel</button>
                                    <button type="submit" disabled={!newWidgetTitle.trim()} className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed">Add Widget</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // --- MAIN LIST VIEW ---
    return (
        <div className="h-full flex flex-col space-y-8 p-1">

            {/* Top Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <LayoutDashboard className="w-8 h-8 text-blue-600" />
                        My Dashboards
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
                        Centralized analytics command center. Create, manage, and share custom business intelligence views.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-lg flex">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded ${viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <Grid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded ${viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <ListIcon className="w-4 h-4" />
                        </button>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
                    >
                        <Plus className="w-4 h-4" /> Create Dashboard
                    </button>
                </div>
            </div>

            {/* Content Area */}
            {isLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center py-20">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-500 font-medium">Synchronizing with Analytics Engine...</p>
                </div>
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {dashboards.length === 0 && (
                        <div className="col-span-full py-20 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center">
                            <div className="p-4 bg-white dark:bg-slate-900 rounded-full shadow-sm mb-4">
                                <Plus className="w-8 h-8 text-slate-300" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No custom dashboards yet</h3>
                            <p className="text-slate-500 max-w-xs mt-2 mb-6">Create your first custom view to monitor specific KPIs and data trends.</p>
                            <button onClick={() => setShowCreateModal(true)} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold">Create First Dashboard</button>
                        </div>
                    )}
                    {dashboards.map(dash => (
                        <div
                            key={dash.id}
                            onClick={() => setActiveDashboard(dash)}
                            className="group relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm hover:shadow-xl hover:border-blue-200 dark:hover:border-blue-900 transition-all cursor-pointer h-[260px] flex flex-col animate-in fade-in zoom-in-95 duration-300"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                                    <LayoutDashboard className="w-6 h-6 text-slate-400 group-hover:text-blue-600" />
                                </div>
                                {dash.isShared && (
                                    <span className="p-1.5 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-full">
                                        <Share2 className="w-3 h-3" />
                                    </span>
                                )}
                            </div>

                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">
                                {dash.title}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-6 flex-1 leading-relaxed">
                                {dash.description}
                            </p>

                            <div className="mt-auto space-y-3">
                                <div className="flex gap-1 flex-wrap">
                                    {dash.tags?.slice(0, 2).map(t => (
                                        <span key={t} className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-1 rounded font-medium">{t}</span>
                                    ))}
                                    {(dash.tags?.length || 0) > 2 && <span className="text-[10px] text-slate-400 px-1 py-1">+{(dash.tags?.length || 0) - 2}</span>}
                                </div>
                                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[10px] font-mono text-slate-400">
                                    <span>{dash.widgets.length} Widgets</span>
                                    <span>{dash.lastUpdated}</span>
                                </div>
                            </div>

                            {/* Hover Actions */}
                            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-1 group-hover:translate-x-0 duration-200">
                                <button
                                    className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:text-red-500 shadow-sm"
                                    onClick={(e) => handleDelete(dash.id, e)}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Dashboard Name</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tags</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Last Updated</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {dashboards.map(dash => (
                                <tr key={dash.id} onClick={() => setActiveDashboard(dash)} className="hover:bg-blue-50/50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <LayoutDashboard className="w-4 h-4 text-slate-400" />
                                            <span className="font-bold text-slate-700 dark:text-slate-200">{dash.title}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 max-w-md truncate">{dash.description}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-1">
                                            {dash.tags?.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">{t}</span>)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-xs font-mono text-slate-400">
                                        {dash.updated_at ? new Date(dash.updated_at).toLocaleDateString() : dash.lastUpdated}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={(e) => handleDelete(dash.id, e)} className="text-slate-400 hover:text-red-500">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )
            }

            {/* Create Modal */}
            {
                showCreateModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create New Dashboard</h3>
                                <button onClick={() => setShowCreateModal(false)}><X className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
                            </div>
                            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
                                <div>
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-2">Dashboard Name</label>
                                    <input
                                        autoFocus
                                        type="text"
                                        value={newDashName}
                                        onChange={e => setNewDashName(e.target.value)}
                                        placeholder="e.g. Fraud Operations Daily"
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-2">Description</label>
                                    <textarea
                                        value={newDashDesc}
                                        onChange={e => setNewDashDesc(e.target.value)}
                                        placeholder="Briefly describe the purpose of this view..."
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-blue-500 outline-none transition-all min-h-[100px]"
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800">Cancel</button>
                                    <button type="submit" disabled={!newDashName.trim()} className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed">Create Dashboard</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
};
