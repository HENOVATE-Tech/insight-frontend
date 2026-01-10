import React, { useState } from 'react';
import { Scale, AlertCircle, CheckCircle2, XCircle, ArrowRight, Download, Search, RefreshCw, FileText, TrendingUp, Calculator, Brain, Building2, Calendar, HardDrive, Globe, Server, Cloud, Hash, FileSpreadsheet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';

// --- Types & Mock Data ---

type DataSource = 'FILE_UPLOAD' | 'API_PUSH' | 'API_PULL';

interface ReconTransaction {
   id: string; // Internal Recon ID
   batchId: string; // The Batch this transaction belongs to
   date: string;
   type: string;
   source: DataSource;
   fileName?: string; // Context for File Uploads

   // Amounts
   ledgerAmount: number;
   bankAmount: number;
   variance: number;

   // Specific Refs
   internalRef: string; // Ledger/Outflow ID
   externalRef: string; // Bank/Inflow ID

   status: 'MATCHED' | 'PARTIAL' | 'UNMATCHED';
   description: string;
   explanation?: string;
   splits?: Array<{ target: string; amount: number; ratio?: number; type?: string }>;
   commission?: number;
}

import { reconAPI, exportAPI } from '../../../../services/api';
import { downloadBlob } from '../../../../services/downloadUtils';



// --- Components ---

export const ReconciliationEngine: React.FC = () => {
   const [selectedItem, setSelectedItem] = useState<ReconTransaction | null>(null);
   const [filter, setFilter] = useState('ALL');
   const [dateRange, setDateRange] = useState({ start: '', end: '' });
   const [batchSearch, setBatchSearch] = useState('');
   const [sourceFilter, setSourceFilter] = useState('ALL');
   const [fileNameSearch, setFileNameSearch] = useState('');
   const [isTableMaximized, setIsTableMaximized] = useState(false);

   // Theme detection for Recharts
   const [theme, setTheme] = useState<'dark' | 'light'>(
      document.documentElement.classList.contains('dark') ? 'dark' : 'light'
   );

   React.useEffect(() => {
      const observer = new MutationObserver(() => {
         setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      return () => observer.disconnect();
   }, []);

   const [data, setData] = useState<ReconTransaction[]>([]);
   const [trendData, setTrendData] = useState<any[]>([]);
   const [summary, setSummary] = useState<any>(null);
   const [isSyncing, setIsSyncing] = useState(false);

   const fetchData = async () => {
      try {
         const [txns, trend, summ] = await Promise.all([
            reconAPI.getTransactions(),
            reconAPI.getTrend(),
            reconAPI.getSummary()
         ]);
         setData(txns);
         setTrendData(trend);
         setSummary(summ);
      } catch (e) {
         console.error(e);
      }
   };

   React.useEffect(() => {
      fetchData();
   }, []);

   const handleSync = async () => {
      setIsSyncing(true);
      try {
         await reconAPI.syncSources();
         await fetchData(); // Refresh
      } finally {
         setIsSyncing(false);
      }
   };

   const handleExport = async () => {
      try {
         const blob = await exportAPI.exportRecon({ date: new Date().toISOString() });
         downloadBlob(blob, `reconciliation_report_${new Date().toISOString().split('T')[0]}.csv`);
      } catch (e) {
         console.error("Export failed", e);
      }
   };

   // Derived status counts if summary isn't available yet
   // (Removed static defaults in favor of reactive 'filteredSummary' below)
   const filteredData = data.filter(item => {
      const matchesStatus = filter === 'ALL' ? true : (filter === 'UNMATCHED' ? item.status !== 'MATCHED' : item.status === filter);

      const matchesSource = sourceFilter === 'ALL' ? true :
         sourceFilter === 'BATCH' ? item.source === 'FILE_UPLOAD' :
            sourceFilter === 'API' ? (item.source === 'API_PUSH' || item.source === 'API_PULL') : true;

      const matchesFileName = !fileNameSearch || (item.fileName && item.fileName.toLowerCase().includes(fileNameSearch.toLowerCase()));

      const matchesBatch =
         item.batchId.toLowerCase().includes(batchSearch.toLowerCase()) ||
         item.internalRef.toLowerCase().includes(batchSearch.toLowerCase()) ||
         item.externalRef.toLowerCase().includes(batchSearch.toLowerCase());

      const itemDate = new Date(item.date).getTime();
      const matchesStart = dateRange.start === '' ? true : itemDate >= new Date(dateRange.start).getTime();
      const matchesEnd = dateRange.end === '' ? true : itemDate <= new Date(dateRange.end).getTime();

      return matchesStatus && matchesSource && matchesFileName && matchesBatch && matchesStart && matchesEnd;
   });

   // Recalculate metrics based on filtered data (to make the "whole screen" react)
   const filteredSummary = React.useMemo(() => {
      const ledger = filteredData.reduce((sum, item) => sum + item.ledgerAmount, 0);
      const bank = filteredData.reduce((sum, item) => sum + item.bankAmount, 0);
      const variance = filteredData.reduce((sum, item) => sum + item.variance, 0);
      const matched = filteredData.filter(i => i.status === 'MATCHED').length;
      return {
         totalLedgerVolume: ledger,
         totalStatementVolume: bank,
         netVariance: variance,
         autoMatchRate: filteredData.length > 0 ? (matched / filteredData.length) * 100 : 0
      };
   }, [filteredData]);

   const totalLedger = filteredSummary.totalLedgerVolume;
   const totalBank = filteredSummary.totalStatementVolume;
   const netVariance = filteredSummary.netVariance;
   const matchRate = filteredSummary.autoMatchRate;
   const getSourceIcon = (source: DataSource) => {
      switch (source) {
         case 'FILE_UPLOAD': return <FileSpreadsheet className="w-3 h-3" />;
         case 'API_PUSH': return <Server className="w-3 h-3" />;
         case 'API_PULL': return <Cloud className="w-3 h-3" />;
      }
   };

   return (
      <div className="h-full flex flex-col gap-6">
         {/* Header */}
         <div className="flex items-center justify-between flex-shrink-0">
            <div>
               <h2 className="text-2xl font-bold text-primary-900 dark:text-white font-display">Daily Reconciliation</h2>
               <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Granular transaction matching across batches and data sources.</p>
            </div>
            <div className="flex gap-2">
               <button
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 font-medium disabled:opacity-50 transition-colors"
               >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} /> {isSyncing ? 'Syncing...' : 'Sync Sources'}
               </button>
               <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 text-sm bg-primary-900 dark:bg-primary-600 text-white rounded-md hover:bg-primary-800 dark:hover:bg-primary-500 font-medium shadow-sm transition-colors"
               >
                  <Download className="w-4 h-4" /> Export Report
               </button>
            </div>
         </div>

         {/* Metrics & Trends */}
         <div className="flex flex-col gap-4 flex-shrink-0">
            {/* Key Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                     <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Ledger Volume</p>
                     <FileText className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                     {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(totalLedger)}
                  </p>
               </div>
               <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                     <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Statement Volume</p>
                     <Building2 className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                     {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(totalBank)}
                  </p>
               </div>
               <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2 relative z-10">
                     <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Auto-Match Rate</p>
                     <Calculator className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                  </div>
                  <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 relative z-10">{matchRate.toFixed(1)}%</p>
                  <div className="absolute right-0 bottom-0 w-16 h-16 bg-emerald-50 dark:bg-emerald-900/20 rounded-tl-3xl opacity-50"></div>
               </div>
               <div className={`bg-white dark:bg-slate-900 p-5 rounded-xl border shadow-sm ${Math.abs(netVariance) > 1000 ? 'border-red-200 dark:border-red-900/50 bg-red-50/30 dark:bg-red-900/10' : 'border-slate-200 dark:border-slate-800'}`}>
                  <div className="flex items-center justify-between mb-2">
                     <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Net Variance</p>
                     <AlertCircle className={`w-4 h-4 ${Math.abs(netVariance) > 1000 ? 'text-red-500' : 'text-slate-400 dark:text-slate-500'}`} />
                  </div>
                  <p className={`text-2xl font-bold font-mono ${netVariance > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                     {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(netVariance)}
                  </p>
               </div>
            </div>

            {/* Trend Chart */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm h-64 hidden lg:block">
               <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">30-Day Volume Trend (Ledger vs. Bank)</h3>
               <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={trendData} barGap={0} barCategoryGap="20%">
                        <XAxis dataKey="day" hide />
                        <Tooltip
                           cursor={{ fill: theme === 'dark' ? '#1e293b' : '#f1f5f9' }}
                           contentStyle={{
                              backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                              border: theme === 'dark' ? '1px solid #1e293b' : 'none',
                              color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                              borderRadius: '8px',
                              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                           }}
                        />
                        <Bar dataKey="ledger" name="Internal Ledger" fill={theme === 'dark' ? '#64748b' : '#475569'} radius={[2, 2, 0, 0]} />
                        <Bar dataKey="bank" name="Bank Feed" fill={theme === 'dark' ? '#34d399' : '#10b981'} radius={[2, 2, 0, 0]} />
                     </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>
         </div>

         {/* Main Content Area */}
         <div className="flex-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
            {/* Toolbar */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
               <div className="flex gap-4">
                  <div className="flex flex-col gap-1.5">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Match Quality</span>
                     <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                        {['ALL', 'UNMATCHED', 'MATCHED'].map(f => (
                           <button
                              key={f}
                              onClick={() => setFilter(f)}
                              className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${filter === f ? 'bg-white dark:bg-slate-700 text-primary-900 dark:text-white shadow-sm ring-1 ring-slate-200/50' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'}`}
                           >
                              {f}
                           </button>
                        ))}
                     </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Ingestion Source</span>
                     <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                        {[
                           { id: 'ALL', label: 'ALL SOURCES' },
                           { id: 'BATCH', label: 'BATCH/FILES' },
                           { id: 'API', label: 'API STREAMS' }
                        ].map(s => (
                           <button
                              key={s.id}
                              onClick={() => setSourceFilter(s.id)}
                              className={`px-3 py-1 text-xs font-extrabold rounded-md transition-all ${sourceFilter === s.id ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm ring-1 ring-slate-200/50' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'}`}
                           >
                              {s.label}
                           </button>
                        ))}
                     </div>
                  </div>
               </div>

               <div className="flex flex-wrap gap-3 items-end">
                  <div className="flex flex-col gap-1.5">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">File Name</span>
                     <div className="relative">
                        <FileSpreadsheet className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                        <input
                           type="text"
                           value={fileNameSearch}
                           onChange={(e) => setFileNameSearch(e.target.value)}
                           placeholder="Filter by Upload Name..."
                           className="pl-8 pr-4 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs w-48 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
                        />
                     </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Temporal Range</span>
                     <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 bg-slate-50 dark:bg-slate-950">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        <input
                           type="date"
                           value={dateRange.start}
                           onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                           className="text-xs bg-transparent border-none focus:ring-0 text-slate-600 dark:text-slate-300 w-24 p-0 dark:[color-scheme:dark]"
                        />
                        <span className="text-slate-300 dark:text-slate-600">-</span>
                        <input
                           type="date"
                           value={dateRange.end}
                           onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                           className="text-xs bg-transparent border-none focus:ring-0 text-slate-600 dark:text-slate-300 w-24 p-0 dark:[color-scheme:dark]"
                        />
                     </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Reference Search</span>
                     <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        <input
                           type="text"
                           value={batchSearch}
                           onChange={(e) => setBatchSearch(e.target.value)}
                           placeholder="Batch / Tx ID..."
                           className="pl-9 pr-4 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg text-xs w-48 focus:outline-none focus:ring-2 focus:ring-primary-500/20 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                     </div>
                  </div>

                  <button
                     onClick={() => setIsTableMaximized(true)}
                     className="px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white text-[10px] font-extrabold rounded-lg hover:bg-slate-800 transition-all flex items-center gap-2 shadow-lg"
                  >
                     <HardDrive className="w-3.5 h-3.5" /> FOCUS VIEW
                  </button>
               </div>
            </div>

            {/* Table */}
            <div className="overflow-auto flex-1">
               <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                     <tr>
                        <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display">Batch Info</th>
                        <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display">Source & File</th>
                        <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display">Transaction Refs</th>
                        <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display text-right">Ledger Amount</th>
                        <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display text-right">Bank Amount</th>
                        <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display text-center">Variance</th>
                        <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display text-center">Status</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                     {filteredData.map(item => (
                        <tr
                           key={item.id}
                           onClick={() => setSelectedItem(item)}
                           className={`hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors ${selectedItem?.id === item.id ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}
                        >
                           <td className="px-6 py-3">
                              <div className="flex flex-col">
                                 <span className="font-mono text-xs text-blue-600 dark:text-blue-400 font-bold">{item.batchId}</span>
                                 <span className="text-[10px] text-slate-400">{new Date(item.date).toLocaleDateString()}</span>
                              </div>
                           </td>
                           <td className="px-6 py-3">
                              <div className="flex items-center gap-2">
                                 <div className={`p-1.5 rounded-full ${item.source === 'FILE_UPLOAD' ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400' : 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'}`}>
                                    {getSourceIcon(item.source)}
                                 </div>
                                 <div className="flex flex-col">
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{item.source.replace('_', ' ')}</span>
                                    {item.fileName && <span className="text-[10px] text-slate-400 font-mono">{item.fileName}</span>}
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-3">
                              <div className="flex flex-col gap-1">
                                 <div className="flex items-center gap-1">
                                    <ArrowRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />
                                    <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400">IN: {item.externalRef}</span>
                                 </div>
                                 <div className="flex items-center gap-1">
                                    <ArrowRight className="w-3 h-3 text-slate-300 dark:text-slate-600 rotate-180" />
                                    <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400">OUT: {item.internalRef}</span>
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-3 text-right font-mono text-slate-600 dark:text-slate-300 font-medium">
                              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.ledgerAmount)}
                           </td>
                           <td className="px-6 py-3 text-right font-mono text-slate-600 dark:text-slate-300 font-medium">
                              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.bankAmount)}
                           </td>
                           <td className="px-6 py-3 text-center">
                              <span className={`font-mono font-bold ${item.variance === 0 ? 'text-slate-300 dark:text-slate-600' : 'text-red-500'}`}>
                                 {item.variance === 0 ? '-' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.variance)}
                              </span>
                           </td>
                           <td className="px-6 py-3 text-center">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${item.status === 'MATCHED' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800' :
                                 item.status === 'PARTIAL' ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-800' :
                                    'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-100 dark:border-red-800'
                                 }`}>
                                 {item.status}
                              </span>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>

         {/* Transaction Detail Modal (Big Popup) */}
         {selectedItem && (
            <div className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-xl flex items-center justify-center p-4 lg:p-24 overflow-y-auto">
               <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] border border-slate-100 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                  <div className="px-10 py-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/30 dark:bg-slate-950/20">
                     <div className="flex items-center gap-4">
                        <div className={`p-4 rounded-2xl ${selectedItem.status === 'MATCHED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                           <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <div>
                           <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Transaction Integrity Audit</h3>
                           <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Trace ID: {selectedItem.id}</p>
                        </div>
                     </div>
                     <button onClick={() => setSelectedItem(null)} className="p-4 text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">
                        <XCircle className="w-8 h-8" />
                     </button>
                  </div>

                  <div className="p-10 overflow-y-auto flex-1 bg-white dark:bg-slate-900">
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        {/* Comparison Panel */}
                        <div className="space-y-8">
                           <div>
                              <h4 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">Reconciliation Bridge</h4>
                              <div className="grid grid-cols-2 gap-4">
                                 <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-inner">
                                    <div className="flex items-center gap-2 mb-3 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                       <Calculator className="w-3.5 h-3.5" /> Internal Ledger
                                    </div>
                                    <p className="text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tighter">
                                       {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedItem.ledgerAmount)}
                                    </p>
                                    <p className="text-[10px] text-slate-400 mt-2 font-mono bg-slate-200/50 dark:bg-slate-800/50 px-2 py-1 rounded inline-block">{selectedItem.internalRef}</p>
                                 </div>

                                 <div className="p-6 bg-emerald-50/30 dark:bg-emerald-900/10 rounded-3xl border border-emerald-100/50 dark:border-emerald-900/30">
                                    <div className="flex items-center gap-2 mb-3 text-emerald-600/70 text-[10px] font-black uppercase tracking-widest">
                                       <Building2 className="w-3.5 h-3.5" /> Bank Feed
                                    </div>
                                    <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tighter">
                                       {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedItem.bankAmount)}
                                    </p>
                                    <p className="text-[10px] text-emerald-600/40 mt-2 font-mono bg-emerald-100/50 dark:bg-emerald-900/30 px-2 py-1 rounded inline-block">{selectedItem.externalRef}</p>
                                 </div>
                              </div>
                           </div>

                           <div className="p-8 bg-slate-50/50 dark:bg-slate-950 rounded-[2rem] border border-slate-100 dark:border-slate-800/50">
                              <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                                 <Hash className="w-4 h-4 text-primary-500" /> Validation Construct
                              </h5>
                              <div className="space-y-4">
                                 <div className="flex justify-between items-center group">
                                    <span className="text-sm font-bold text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">Gross Transaction Value</span>
                                    <span className="font-mono font-black text-slate-900 dark:text-white text-base">
                                       {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedItem.ledgerAmount)}
                                    </span>
                                 </div>
                                 <div className="h-px bg-slate-200/50 dark:bg-slate-800/50" />
                                 {selectedItem.commission && (
                                    <div className="flex justify-between items-center pl-4 border-l-4 border-emerald-500/30 group">
                                       <span className="text-sm font-bold text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">Calculated Platform Fee (5%)</span>
                                       <span className="font-mono font-black text-emerald-600">
                                          -{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedItem.commission)}
                                       </span>
                                    </div>
                                 )}
                                 {selectedItem.splits && selectedItem.splits.map((split, i) => (
                                    <div key={i} className="flex justify-between items-center pl-4 border-l-4 border-blue-500/30 group">
                                       <span className="text-sm font-bold text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{split.target}</span>
                                       <span className="font-mono font-black text-blue-600">
                                          -{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(split.amount)}
                                       </span>
                                    </div>
                                 ))}
                                 <div className="h-px bg-slate-200/50 dark:bg-slate-800/50" />
                                 <div className="flex justify-between items-center py-2">
                                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest text-[10px]">Net Structural Balance</span>
                                    <span className="font-mono font-black text-slate-400">$0.00</span>
                                 </div>
                              </div>
                           </div>
                        </div>

                        {/* intelligence Panel */}
                        <div className="space-y-8">
                           <div className={`p-8 rounded-[2rem] border transition-all duration-500 ${Math.abs(selectedItem.variance) < 0.01 ? 'bg-emerald-50/30 border-emerald-100/50 dark:border-emerald-900/20' : 'bg-red-50/30 border-red-100/50 dark:border-red-900/20'}`}>
                              <div className="flex items-center justify-between mb-4">
                                 <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Resolution Status</p>
                                 <Scale className={`w-6 h-6 ${Math.abs(selectedItem.variance) < 0.01 ? 'text-emerald-500' : 'text-red-500 animate-pulse'}`} />
                              </div>
                              <p className={`text-4xl font-black font-mono tracking-tighter ${Math.abs(selectedItem.variance) < 0.01 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                                 {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedItem.variance)}
                              </p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">Precision Variance Offset</p>
                           </div>

                           {Math.abs(selectedItem.variance) > 0.01 && (
                              <div className="p-8 bg-indigo-900/5 dark:bg-indigo-500/10 rounded-[2.5rem] border border-indigo-200/50 dark:border-indigo-500/20 relative overflow-hidden group">
                                 <div className="absolute -top-10 -right-10 opacity-[0.03] group-hover:scale-110 transition-transform duration-1000">
                                    <Brain className="w-56 h-56 text-indigo-600" />
                                 </div>
                                 <div className="relative z-10">
                                    <h4 className="flex items-center gap-3 text-indigo-900 dark:text-indigo-300 font-black text-sm uppercase tracking-widest mb-6">
                                       <Brain className="w-5 h-5" /> Intelligence Directive
                                    </h4>
                                    <p className="text-sm text-indigo-800/80 dark:text-indigo-300/80 leading-relaxed font-bold italic">
                                       "{selectedItem.explanation}"
                                    </p>
                                    <div className="mt-8 grid grid-cols-2 gap-3">
                                       <button className="py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-500/20 transition-all active:scale-95">
                                          Approve Write-off
                                       </button>
                                       <button className="py-4 bg-white/50 dark:bg-slate-800/50 backdrop-blur-md text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all">
                                          Escalate Audit
                                       </button>
                                    </div>
                                 </div>
                              </div>
                           )}

                           <div className="space-y-6">
                              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Lifecycle Telemetry</h4>
                              <div className="relative px-2">
                                 <div className="absolute top-2 left-0 w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full" />
                                 <div className="relative flex justify-between">
                                    {[
                                       { label: 'Ingested', completed: true },
                                       { label: 'Analyzed', completed: true },
                                       { label: 'Matched', completed: selectedItem.status === 'MATCHED' },
                                       { label: 'Closed', completed: false }
                                    ].map((step, idx) => (
                                       <div key={idx} className="flex flex-col items-center gap-3">
                                          <div className={`w-4 h-4 rounded-full border-4 ${step.completed ? 'bg-primary-600 border-primary-100 dark:border-primary-900 shadow-lg shadow-primary-500/20' : 'bg-slate-200 dark:bg-slate-700 border-white dark:border-slate-800'}`} />
                                          <span className={`text-[10px] font-black uppercase tracking-widest ${step.completed ? 'text-primary-600' : 'text-slate-300'}`}>{step.label}</span>
                                       </div>
                                    ))}
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="px-10 py-8 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex flex-wrap justify-between items-center gap-6">
                     <div className="flex gap-10">
                        <div className="flex flex-col gap-1">
                           <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Source Architecture</span>
                           <span className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white uppercase tracking-tighter">
                              <span className="p-1.5 bg-white dark:bg-slate-800 rounded-lg shadow-sm">{getSourceIcon(selectedItem.source)}</span>
                              {selectedItem.source.replace('_', ' ')}
                           </span>
                        </div>
                        {selectedItem.fileName && (
                           <div className="flex flex-col gap-1">
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Linked Document</span>
                              <span className="text-xs font-black text-slate-900 dark:text-white font-mono bg-blue-500/10 text-blue-600 px-2 py-1 rounded-lg border border-blue-500/20">{selectedItem.fileName}</span>
                           </div>
                        )}
                        <div className="flex flex-col gap-1 text-right lg:text-left">
                           <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Ingestion Batch</span>
                           <span className="text-xs font-black text-slate-900 dark:text-white font-mono tracking-tighter uppercase">{selectedItem.batchId}</span>
                        </div>
                     </div>
                     <button
                        onClick={() => setSelectedItem(null)}
                        className="px-10 py-5 bg-slate-900 dark:bg-slate-700 text-white font-black rounded-[1.5rem] shadow-2xl hover:bg-slate-800 transition-all active:scale-95 text-xs uppercase tracking-[0.2em]"
                     >
                        Finalize Review
                     </button>
                  </div>
               </div>
            </div>
         )}

         {/* Table Modal (Big Popup) */}
         {isTableMaximized && (
            <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 lg:p-12">
               <div className="bg-white dark:bg-slate-900 w-full h-full rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-300">
                  <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
                     <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-900 dark:bg-primary-600 text-white rounded-2xl shadow-lg ring-4 ring-primary-500/10">
                           <HardDrive className="w-6 h-6" />
                        </div>
                        <div>
                           <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Full Recon Transaction Ledger</h3>
                           <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Viewing {filteredData.length} matches from processed sources</p>
                        </div>
                     </div>
                     <button
                        onClick={() => setIsTableMaximized(false)}
                        className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl transition-all hover:rotate-90"
                     >
                        <XCircle className="w-6 h-6" />
                     </button>
                  </div>

                  <div className="flex-1 overflow-auto bg-white dark:bg-slate-950">
                     <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                           <tr>
                              <th className="px-8 py-4 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em] text-[10px]">Batch Detail</th>
                              <th className="px-8 py-4 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em] text-[10px]">Origin Architecture</th>
                              <th className="px-8 py-4 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em] text-[10px]">Reference Signals</th>
                              <th className="px-8 py-4 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em] text-[10px] text-right">Ledger Asset</th>
                              <th className="px-8 py-4 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em] text-[10px] text-right">Bank Counterparty</th>
                              <th className="px-8 py-4 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em] text-[10px] text-center">Variance Signal</th>
                              <th className="px-8 py-4 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em] text-[10px] text-center">Verification Status</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                           {filteredData.map(item => (
                              <tr
                                 key={item.id}
                                 className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                              >
                                 <td className="px-8 py-4">
                                    <div className="flex flex-col">
                                       <span className="font-mono text-sm text-primary-600 dark:text-primary-400 font-extrabold">{item.batchId}</span>
                                       <div className="flex items-center gap-1.5 mt-0.5">
                                          <Calendar className="w-3 h-3 text-slate-400" />
                                          <span className="text-[10px] text-slate-500 font-bold">{new Date(item.date).toDateString()}</span>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-8 py-4">
                                    <div className="flex items-center gap-3">
                                       <div className={`p-2.5 rounded-xl shadow-sm ${item.source === 'FILE_UPLOAD' ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'}`}>
                                          {getSourceIcon(item.source)}
                                       </div>
                                       <div className="flex flex-col">
                                          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 tracking-tight">{item.source.replace('_', ' ')}</span>
                                          {item.fileName && (
                                             <span className="text-[9px] text-slate-400 font-mono flex items-center gap-1 bg-slate-100 dark:bg-slate-800/50 px-1.5 py-0.5 rounded mt-0.5">
                                                <FileText className="w-2.5 h-2.5" /> {item.fileName}
                                             </span>
                                          )}
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-8 py-4">
                                    <div className="flex flex-col gap-1.5">
                                       <div className="flex items-center gap-2">
                                          <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                                          <span className="font-mono text-[10px] text-slate-500 font-bold tracking-tighter">I: {item.externalRef}</span>
                                       </div>
                                       <div className="flex items-center gap-2">
                                          <div className="w-1.5 h-1.5 rounded-full bg-primary-400/50" />
                                          <span className="font-mono text-[10px] text-slate-500 font-bold tracking-tighter">O: {item.internalRef}</span>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-8 py-4 text-right font-mono text-slate-700 dark:text-slate-200 font-extrabold text-sm">
                                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.ledgerAmount)}
                                 </td>
                                 <td className="px-8 py-4 text-right font-mono text-slate-700 dark:text-slate-200 font-extrabold text-sm">
                                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.bankAmount)}
                                 </td>
                                 <td className="px-8 py-4 text-center">
                                    <div className={`inline-block font-mono font-black text-sm px-3 py-1 rounded-lg ${Math.abs(item.variance) < 0.01 ? 'text-slate-300 dark:text-slate-800' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'}`}>
                                       {Math.abs(item.variance) < 0.01 ? '0.00' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.variance)}
                                    </div>
                                 </td>
                                 <td className="px-8 py-4 text-center">
                                    <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.15em] shadow-sm border ${item.status === 'MATCHED' ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/50' :
                                       item.status === 'PARTIAL' ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/50' :
                                          'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border-red-200/50 dark:border-red-800/50'
                                       }`}>
                                       <span className={`w-1.5 h-1.5 rounded-full mr-2 ${item.status === 'MATCHED' ? 'bg-emerald-500' : item.status === 'PARTIAL' ? 'bg-amber-500' : 'bg-red-500'}`} />
                                       {item.status}
                                    </span>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>

                  <div className="p-8 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                     <div className="flex gap-8">
                        <div>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Matched</p>
                           <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(filteredData.filter(i => i.status === 'MATCHED').reduce((s, i) => s + i.ledgerAmount, 0))}
                           </p>
                        </div>
                        <div className="w-px bg-slate-200 dark:bg-slate-800" />
                        <div>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Variance</p>
                           <p className="text-xl font-black text-red-600 dark:text-red-400 font-mono">
                              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(filteredData.reduce((s, i) => s + i.variance, 0))}
                           </p>
                        </div>
                     </div>
                     <button
                        onClick={() => setIsTableMaximized(false)}
                        className="px-8 py-4 bg-primary-900 dark:bg-primary-600 text-white font-black rounded-2xl shadow-2xl hover:bg-primary-800 dark:hover:bg-primary-500 transition-all active:scale-95"
                     >
                        RETURN TO DASHBOARD
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};
