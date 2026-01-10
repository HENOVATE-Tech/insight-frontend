import React, { useState, useEffect } from 'react';
import { ingestionAPI } from '../../../services/api';
import { Download, RefreshCw, Filter, ShieldCheck, Search, X } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import * as XLSX from 'xlsx';

// Local UI Wrappers since Card.tsx is simple
const CardHeader = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`p-6 pb-0 ${className}`}>{children}</div>
);
const CardTitle = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <h3 className={`font-semibold leading-none tracking-tight ${className}`}>{children}</h3>
);
const CardDescription = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <p className={`text-sm text-muted-foreground mt-2 ${className}`}>{children}</p>
);
const CardContent = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`p-6 pt-0 ${className}`}>{children}</div>
);


interface CleanTransaction {
    trace_id: string;
    external_ref_id: string;
    source_id: string;
    amount_major: number;
    currency: string;
    transaction_timestamp: string;
    flow_direction: string;
    status: string;
    quality_score: number;
    category: string;
}

export const CleanDataBoard = () => {
    const [data, setData] = useState<CleanTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    // Filter State
    const [filters, setFilters] = useState({
        category: '',
        status: '',
        min_amount: '',
        max_amount: '',
        min_quality: '',
        start_date: '',
        end_date: ''
    });

    const loadData = async () => {
        try {
            setRefreshing(true);
            // Convert empty strings to undefined for API
            const apiFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, v]) => v !== '')
            );
            const result = await ingestionAPI.getCleanData(100, 0, apiFilters);
            setData(result);
        } catch (error) {
            console.error("Failed to fetch clean data", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const resetFilters = () => {
        setFilters({
            category: '',
            status: '',
            min_amount: '',
            max_amount: '',
            min_quality: '',
            start_date: '',
            end_date: ''
        });
    };

    const applyFilters = () => {
        loadData();
        setShowFilters(false);
    };

    const exportToExcel = () => {
        if (data.length === 0) return;
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Clean Data");
        XLSX.writeFile(workbook, `Clean_Data_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: currency || 'NGN'
        }).format(amount);
    };

    const getQualityColor = (score: number) => {
        if (score >= 0.9) return "text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400";
        if (score >= 0.7) return "text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400";
        return "text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400";
    };

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Clean Data & Views</h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Unified view of all standardized, canonical transactions processed by the ingestion engine.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={loadData}
                        disabled={refreshing}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none border border-input bg-background hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 h-9 px-3"
                    >
                        <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors h-9 px-3 border ${showFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'border-input bg-background hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800'}`}
                    >
                        <Filter className="w-4 h-4 mr-2" />
                        {Object.values(filters).some(v => v !== '') ? 'Filtered' : 'Filter'}
                    </button>
                    <button
                        onClick={exportToExcel}
                        disabled={data.length === 0}
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-emerald-600 text-white hover:bg-emerald-700 h-9 px-3 disabled:opacity-50"
                    >
                        <Download className="w-4 h-4 mr-2" />
                        Export View
                    </button>
                </div>
            </div>

            {/* Filter Panel */}
            {showFilters && (
                <Card className="border-indigo-100 dark:border-indigo-900 shadow-sm bg-indigo-50/30 dark:bg-indigo-950/10">
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-500">Category</label>
                                <select
                                    name="category"
                                    value={filters.category}
                                    onChange={handleFilterChange}
                                    className="w-full h-9 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-1 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                                >
                                    <option value="">All Categories</option>
                                    <option value="PAYMENT">Payment</option>
                                    <option value="TRANSFER">Transfer</option>
                                    <option value="CASH_OUT">Cash Out</option>
                                    <option value="FEE">Fee</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-500">Status</label>
                                <select
                                    name="status"
                                    value={filters.status}
                                    onChange={handleFilterChange}
                                    className="w-full h-9 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-1 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                                >
                                    <option value="">All Statuses</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="FAILED">Failed</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-500">Min Quality (%)</label>
                                <input
                                    type="number"
                                    name="min_quality"
                                    value={filters.min_quality}
                                    onChange={handleFilterChange}
                                    placeholder="e.g. 80"
                                    className="w-full h-9 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-1 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-500">Amount Range</label>
                                <div className="flex gap-2">
                                    <input
                                        type="number"
                                        name="min_amount"
                                        value={filters.min_amount}
                                        onChange={handleFilterChange}
                                        placeholder="Min"
                                        className="w-1/2 h-9 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-1 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                                    />
                                    <input
                                        type="number"
                                        name="max_amount"
                                        value={filters.max_amount}
                                        onChange={handleFilterChange}
                                        placeholder="Max"
                                        className="w-1/2 h-9 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-1 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-500">Start Date</label>
                                <input
                                    type="date"
                                    name="start_date"
                                    value={filters.start_date}
                                    onChange={handleFilterChange}
                                    className="w-full h-9 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-1 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-slate-500">End Date</label>
                                <input
                                    type="date"
                                    name="end_date"
                                    value={filters.end_date}
                                    onChange={handleFilterChange}
                                    className="w-full h-9 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-1 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="md:col-span-2 flex items-end gap-2">
                                <button
                                    onClick={applyFilters}
                                    className="flex-1 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 h-9 rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
                                >
                                    Apply Filters
                                </button>
                                <button
                                    onClick={resetFilters}
                                    className="px-4 border border-slate-200 dark:border-slate-800 h-9 rounded-md text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                                >
                                    Reset
                                </button>
                                <button
                                    onClick={() => setShowFilters(false)}
                                    className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-500">Total Cleaned Records</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{data.length}</div>
                        <p className="text-xs text-green-600 flex items-center mt-1">
                            <ShieldCheck className="w-3 h-3 mr-1" />
                            100% Schema Validated
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-500">Avg Quality Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">
                            {(data.reduce((acc, curr) => acc + curr.quality_score, 0) / (data.length || 1) * 100).toFixed(1)}%
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Based on completeness & validity</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-500">Total Volume</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">
                            {formatCurrency(data.reduce((acc, curr) => acc + curr.amount_major, 0), 'NGN')}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Processed value</p>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-slate-200 dark:border-slate-800">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Canonical Data Grid</CardTitle>
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by trace ID..."
                                className="pl-9 h-9 w-64 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                        </div>
                    </div>
                    <CardDescription>Real-time stream of standardized transaction records.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border border-slate-200 dark:border-slate-800 overflow-hidden">
                        <div className="w-full overflow-auto">
                            <table className="w-full caption-bottom text-sm">
                                <thead className="[&_tr]:border-b bg-slate-50 dark:bg-slate-900/50">
                                    <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">Trace ID</th>
                                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Reference</th>
                                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Timestamp</th>
                                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Category</th>
                                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Direction</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Amount</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-center">Quality</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0 text-slate-900 dark:text-slate-100">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={8} className="p-4 align-middle text-center h-24">
                                                Loading data...
                                            </td>
                                        </tr>
                                    ) : data.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="p-4 align-middle text-center h-24 text-slate-500">
                                                No clean data records found. Try adjusting filters or ingest more data.
                                            </td>
                                        </tr>
                                    ) : (
                                        data.map((row) => (
                                            <tr key={row.trace_id} className="border-b transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/50">
                                                <td className="p-4 align-middle font-mono text-xs text-slate-500">{row.trace_id.substring(0, 8)}...</td>
                                                <td className="p-4 align-middle font-medium text-sm">{row.external_ref_id || '-'}</td>
                                                <td className="p-4 align-middle text-sm text-slate-500">
                                                    {new Date(row.transaction_timestamp).toLocaleString()}
                                                </td>
                                                <td className="p-4 align-middle">
                                                    <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 font-normal">
                                                        {row.category || 'Uncategorized'}
                                                    </span>
                                                </td>
                                                <td className="p-4 align-middle">
                                                    {row.flow_direction === 'INFLOW' ? (
                                                        <span className="text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded text-xs font-medium">IN</span>
                                                    ) : (
                                                        <span className="text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded text-xs font-medium">OUT</span>
                                                    )}
                                                </td>
                                                <td className="p-4 align-middle text-right font-medium">
                                                    {formatCurrency(row.amount_major, row.currency)}
                                                </td>
                                                <td className="p-4 align-middle text-center">
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getQualityColor(row.quality_score)}`}>
                                                        {(row.quality_score * 100).toFixed(0)}%
                                                    </span>
                                                </td>
                                                <td className="p-4 align-middle text-right">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${row.status === 'COMPLETED' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                                                            row.status === 'FAILED' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                                                                'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                                                        }`}>
                                                        {row.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
