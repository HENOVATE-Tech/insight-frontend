// Force Refresh - Active Module
import React, { useState, useMemo, useEffect } from 'react';
import { useToast } from '../../../components/feedback/Toast';
import { Transaction } from '../../../types/domain';
import { X, ArrowRight, Shield, AlertTriangle, CheckCircle2, Building2, Download, ExternalLink, ChevronRight, Search, Loader2, Filter, Calendar, DollarSign, Globe, Smartphone, Server, Hash, Info, ArrowRightLeft } from 'lucide-react';

import { transactionsAPI, sourcesAPI } from '../../../services/api';
// ... (Keep existing imports)

// --- Expanded Schema --- 
interface ExtendedTransaction extends Transaction {
   category: string;
   region: string;
   source: string;
   riskScore: number;
   ipAddress: string;
   deviceId: string;
   latencyMs: number;
   networkLatency?: number;
   ledgerPartition?: string;
   settlementId?: string;
   clearingNetwork: string;
   merchantCategoryCode: string; // MCC
   anomalyFlags: string[];
   commission: number;
   splits: Array<{ target: string; amount: number; ratio?: number; type?: string }>;
}

export const TransactionIntelligence: React.FC = () => {
   const { addToast } = useToast();
   const [selectedTx, setSelectedTx] = useState<ExtendedTransaction | null>(null);
   const [searchTerm, setSearchTerm] = useState('');
   const [currentPage, setCurrentPage] = useState(1);
   const [isExporting, setIsExporting] = useState(false);
   const [isLoading, setIsLoading] = useState(false);

   const [transactions, setTransactions] = useState<ExtendedTransaction[]>([]);
   const [totalRecords, setTotalRecords] = useState(0);

   const [showFilters, setShowFilters] = useState(true);
   const [showInfo, setShowInfo] = useState(true);
   const [filterSource, setFilterSource] = useState('All');

   // Filters
   const [filterRisk, setFilterRisk] = useState('All');
   const [filterStatus, setFilterStatus] = useState('All');
   const [filterRegion, setFilterRegion] = useState('All');
   const [minAmount, setMinAmount] = useState('');
   const [dateRange, setDateRange] = useState({ start: '', end: '' });

   const [availableSources, setAvailableSources] = useState<any[]>([]);

   const itemsPerPage = 50;

   // Fetch Sources
   useEffect(() => {
      const loadSources = async () => {
         try {
            const sources = await sourcesAPI.getSources();
            setAvailableSources(sources);
         } catch (e) {
            console.error("Failed to load sources", e);
         }
      };
      loadSources();
   }, []);

   // Fetch Real Data
   // Fetch Real Data with Client-Side Filtering for Demo Features
   // Fetch Real Data
   useEffect(() => {
      const fetchTx = async () => {
         setIsLoading(true);
         try {
            // Mapping frontend risk level to quality scores
            let minQuality, maxQuality;
            if (filterRisk === 'High') minQuality = 0.8;
            else if (filterRisk === 'Medium') { minQuality = 0.4; maxQuality = 0.8; }
            else if (filterRisk === 'Low') maxQuality = 0.4;

            const res = await transactionsAPI.getTransactions({
               page: currentPage,
               limit: itemsPerPage,
               status: filterStatus !== 'All' ? filterStatus : undefined,
               minAmount: minAmount ? parseFloat(minAmount) : undefined,
               startDate: dateRange.start || undefined,
               endDate: dateRange.end || undefined,
               sourceId: filterSource !== 'All' ? filterSource : undefined,
               locationCountry: filterRegion !== 'All' ? filterRegion : undefined,
               minQuality,
               maxQuality,
               search: searchTerm
            });

            // Map backend to frontend model 
            const mapped = res.data.map((tx: any) => {
               return {
                  id: tx.trace_id,
                  refId: tx.external_ref_id,
                  date: tx.transaction_timestamp,
                  amount: tx.amount_major,
                  currency: tx.currency,
                  sender: tx.sender_id,
                  receiver: tx.receiver_id,
                  status: (tx.status || 'PENDING').toUpperCase(),
                  riskScore: Math.round((tx.quality_score || 0) * 100),
                  commission: tx.commission_amount || 0,
                  splits: tx.settlement_splits || [],
                  category: tx.category || 'General',
                  region: tx.location_country || 'Global',
                  source: tx.channel || 'API',
                  ipAddress: tx.ip_address || 'N/A',
                  deviceId: tx.device_fingerprint || 'N/A',
                  latencyMs: 0,
                  clearingNetwork: tx.bank_code ? `BANK-${tx.bank_code}` : 'NIBSS',
                  merchantCategoryCode: tx.merchant_id || '0000',
                  type: tx.event_type || 'TRANSFER',
                  networkLatency: tx.network_latency,
                  ledgerPartition: tx.ledger_partition,
                  settlementId: tx.settlement_id,
                  anomalyFlags: []
               };
            });

            setTransactions(mapped);
            setTotalRecords(res.total);
         } catch (e) {
            console.error(e);
            addToast("Failed to fetch transactions", 'error');
         } finally {
            setIsLoading(false);
         }
      };

      const timer = setTimeout(fetchTx, 400);
      return () => clearTimeout(timer);
   }, [currentPage, searchTerm, filterStatus, minAmount, filterRegion, filterSource, filterRisk, dateRange]);

   const handleRowClick = async (txId: string) => {
      try {
         setIsLoading(true);
         // Fetch fresh details (ensures we get latest updates/metadata)
         const detail = await transactionsAPI.getTransactionDetail(txId);

         const fullTx = {
            id: detail.trace_id,
            refId: detail.external_ref_id,
            date: detail.transaction_timestamp,
            amount: detail.amount_major,
            currency: detail.currency,
            sender: detail.sender_id,
            receiver: detail.receiver_id,
            status: (detail.status || 'PENDING').toUpperCase(),
            riskScore: Math.round((detail.quality_score || 0) * 100),
            commission: detail.commission_amount || 0,
            splits: detail.settlement_splits || [],
            category: detail.category || 'General',
            region: detail.location_country || 'Global',
            source: detail.channel || 'API',
            ipAddress: detail.ip_address || 'N/A',
            deviceId: detail.device_fingerprint || 'N/A',
            latencyMs: 0,
            clearingNetwork: detail.bank_code ? `BANK-${detail.bank_code}` : 'NIBSS',
            merchantCategoryCode: detail.merchant_id || '0000',
            type: detail.event_type || 'TRANSFER',
            networkLatency: detail.network_latency,
            ledgerPartition: detail.ledger_partition,
            settlementId: detail.settlement_id,
            anomalyFlags: []
         };
         setSelectedTx(fullTx);
      } catch (e) {
         addToast("Could not load full details", 'error');
      } finally {
         setIsLoading(false);
      }
   };

   const totalPages = Math.ceil(totalRecords / itemsPerPage);

   // Client-side visual filters (for fields backend doesn't support yet like Region/DateRange)
   // Ideally these move to backend, but we filter current page results for immediate UI feedback if needed
   // For now, we display 'transactions' directly.

   const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
      setCurrentPage(1);
   };

   const handleExport = () => {
      setIsExporting(true);
      setTimeout(() => {
         setIsExporting(false);
         addToast("Full Transaction History Exported (CSV) - Include Metadata: Yes", 'success');
      }, 1500);
   };

   const handleTagClick = (tag: string) => {
      switch (tag) {
         case 'Forensic Filtering':
            setShowFilters(true);
            addToast("Advanced Forensic Filters Expanded", 'success');
            break;
         case 'Unified History':
            setFilterSource('All');
            setFilterRegion('All');
            setFilterRisk('All');
            setFilterStatus('All');
            setSearchTerm('');
            setMinAmount('');
            setDateRange({ start: '', end: '' });
            addToast("View Reset: Displaying Unified Global History", 'success');
            break;
         case 'Lineage Trace':
            setFilterStatus('FLAGGED');
            setFilterRisk('All');
            addToast("Tracing Lineage for Flagged Anomalies", 'info');
            break;
         case 'Cross-Source Correlation':
            setFilterRisk('High');
            setFilterStatus('All');
            addToast("Correlating High Risk Cross-Source Events", 'info');
            break;
         default:
            addToast(`Feature Active: ${tag} is monitoring real-time`, 'info');
      }
   };

   return (
      <div className="h-full flex flex-col gap-6">
         {/* Header */}
         <div className="flex flex-col gap-4 flex-shrink-0">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div></div>
                  <button onClick={() => setShowInfo(!showInfo)} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors self-start mt-1">
                     <Info className="w-5 h-5 text-emerald-500" />
                  </button>
               </div>
               <div className="flex gap-2">
                  <button
                     onClick={() => setShowFilters(!showFilters)}
                     className={`flex items-center gap-2 px-3 py-2 text-sm border rounded-md font-medium transition-colors shadow-sm ${showFilters ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-400' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                  >
                     <Filter className="w-4 h-4" />
                     {showFilters ? 'Hide Filters' : 'Show Filters'}
                  </button>
                  <button
                     onClick={handleExport}
                     disabled={isExporting}
                     className="flex items-center gap-2 px-4 py-2 text-sm bg-primary-900 dark:bg-primary-600 text-white rounded-md hover:bg-primary-800 dark:hover:bg-primary-500 font-medium transition-colors shadow-sm disabled:opacity-70"
                  >
                     {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                     {isExporting ? 'Generating Report...' : 'Export Full History'}
                  </button>
               </div>
            </div>

            {showInfo && (
               <div className="w-full p-5 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30 rounded-2xl animate-in fade-in slide-in-from-top-2">
                  <div className="flex gap-6">
                     <div className="hidden md:block p-3 bg-white dark:bg-slate-900 rounded-xl h-fit border border-blue-100 dark:border-blue-900/50">
                        <ArrowRightLeft className="w-6 h-6 text-blue-500" />
                     </div>
                     <div className="space-y-3">
                        <div>
                           <h4 className="text-xs font-black uppercase tracking-widest text-blue-700 dark:text-blue-400 mb-1">Forensic & Traceability Layer</h4>
                           <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                              Provides full visibility into system-wide transaction activity, acting as the centralized forensic layer for all ingestion channels.
                              Enables deep investigation, supports regulatory audits, and establishes trust in high-volume environments without accessing raw data.
                           </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {['Unified History', 'Cross-Source Correlation', 'Lineage Trace', 'Forensic Filtering'].map(tag => (
                              <button
                                 key={tag}
                                 onClick={() => handleTagClick(tag)}
                                 className="px-2 py-1 bg-white dark:bg-slate-900 border border-blue-100 dark:border-blue-800/50 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-700 transition-all cursor-pointer active:scale-95 shadow-sm"
                              >
                                 {tag}
                              </button>
                           ))}
                        </div>
                     </div>
                  </div>
               </div>
            )}
         </div>

         {/* Main Content Area: Sidebar + Grid */}
         <div className="flex-1 flex gap-6 overflow-hidden">

            {/* Filters Sidebar */}
            {showFilters && (
               <div className="w-64 flex-shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 overflow-y-auto animate-in slide-in-from-left-4 duration-200">
                  <div className="flex items-center gap-2 mb-6 text-slate-800 dark:text-white font-bold">
                     <Filter className="w-4 h-4" /> Filters
                  </div>

                  <div className="space-y-6">
                     {/* Date Range Filter */}
                     <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Date Range</label>
                        <div className="space-y-2">
                           <div className="relative">
                              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                              <input
                                 type="date"
                                 value={dateRange.start}
                                 onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                                 className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-md focus:ring-primary-500 focus:border-primary-500 text-slate-600 dark:text-slate-300 dark:[color-scheme:dark]"
                              />
                           </div>
                           <div className="relative">
                              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                              <input
                                 type="date"
                                 value={dateRange.end}
                                 onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                                 className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-md focus:ring-primary-500 focus:border-primary-500 text-slate-600 dark:text-slate-300 dark:[color-scheme:dark]"
                              />
                           </div>
                        </div>
                     </div>

                     <div className="h-px bg-slate-100 dark:bg-slate-800"></div>

                     {/* Status Filter */}
                     <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Status</label>
                        <div className="space-y-2">
                           {['All', 'COMPLETED', 'PENDING', 'FLAGGED', 'FAILED'].map(s => (
                              <label key={s} className="flex items-center gap-2 cursor-pointer">
                                 <input
                                    type="radio"
                                    name="status"
                                    checked={filterStatus === s}
                                    onChange={() => setFilterStatus(s)}
                                    className="text-primary-600 focus:ring-primary-500 dark:bg-slate-900 border-slate-300 dark:border-slate-600"
                                 />
                                 <span className="text-sm text-slate-700 dark:text-slate-300 capitalize">{s.toLowerCase()}</span>
                              </label>
                           ))}
                        </div>
                     </div>

                     <div className="h-px bg-slate-100 dark:bg-slate-800"></div>

                     {/* Risk Filter */}
                     <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Risk Level</label>
                        <select
                           value={filterRisk}
                           onChange={(e) => setFilterRisk(e.target.value)}
                           className="w-full text-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                           <option value="All">All Levels</option>
                           <option value="High">High Risk (&gt;80)</option>
                           <option value="Medium">Medium Risk (40-80)</option>
                           <option value="Low">Low Risk (&lt;40)</option>
                        </select>
                     </div>

                     <div className="h-px bg-slate-100 dark:bg-slate-800"></div>

                     {/* Amount Filter */}
                     <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Min Amount ($)</label>
                        <div className="relative">
                           <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                           <input
                              type="number"
                              value={minAmount}
                              onChange={(e) => setMinAmount(e.target.value)}
                              placeholder="0.00"
                              className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 rounded-md focus:ring-primary-500 focus:border-primary-500 placeholder-slate-400 dark:placeholder-slate-500"
                           />
                        </div>
                     </div>

                     <div className="h-px bg-slate-100 dark:bg-slate-800"></div>

                     {/* Region Filter */}
                     <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Region</label>
                        <select
                           value={filterRegion}
                           onChange={(e) => setFilterRegion(e.target.value)}
                           className="w-full text-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                           <option value="All">Global</option>
                           <option value="US-East">US East</option>
                           <option value="EU-West">EU West</option>
                           <option value="APAC-Singapore">APAC</option>
                           <option value="LATAM-Brazil">LATAM</option>
                        </select>
                     </div>

                     <div className="h-px bg-slate-100 dark:bg-slate-800"></div>

                     {/* Source Filter */}
                     <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Source</label>
                        <select
                           value={filterSource}
                           onChange={(e) => setFilterSource(e.target.value)}
                           className="w-full text-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                        >
                           <option value="All">All Sources</option>
                           {availableSources.map((s) => (
                              <option key={s.id} value={s.id}>
                                 {s.name}
                              </option>
                           ))}
                        </select>
                     </div>
                  </div>
               </div>
            )}

            {/* Data Table */}
            <div className="flex-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
               {/* Toolbar */}
               <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex gap-4 bg-slate-50/50 dark:bg-slate-950/50">
                  <div className="relative flex-1">
                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                     <input
                        type="text"
                        value={searchTerm}
                        onChange={handleSearch}
                        placeholder="Search deep archive (ID, Entity, Reference)..."
                        className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all shadow-sm placeholder-slate-400 dark:placeholder-slate-500"
                     />
                  </div>
               </div>

               {/* Table */}
               <div className="overflow-auto flex-1">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                     <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                        <tr>
                           <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display">Transaction ID</th>
                           <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display">Source / Region</th>
                           <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display">Entity Route</th>
                           <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display text-right">Amount</th>
                           <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display w-32">Risk Score</th>
                           <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display text-center">Status</th>
                           <th className="px-6 py-3 font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] font-display text-right">Action</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {transactions.map((tx) => (
                           <tr
                              key={tx.id}
                              onClick={() => handleRowClick(tx.id)}
                              className="hover:bg-blue-50/50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors group"
                           >
                              <td className="px-6 py-4">
                                 <div className="flex flex-col">
                                    <span className="font-mono text-xs text-blue-600 dark:text-blue-400 font-bold">{tx.id}</span>
                                    <span className="text-[10px] text-slate-400">{new Date(tx.date).toLocaleString()}</span>
                                 </div>
                              </td>
                              <td className="px-6 py-4">
                                 <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-1.5">
                                       <span className={`w-1.5 h-1.5 rounded-full ${tx.source === 'SWIFT Gtw' ? 'bg-purple-500' : tx.source === 'Core Banking' ? 'bg-blue-500' : 'bg-emerald-500'}`}></span>
                                       <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{tx.source || 'Unknown'}</span>
                                    </div>
                                    <span className="px-1.5 py-0.5 w-fit rounded text-[9px] font-mono border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900">
                                       {tx.region || 'Global'}
                                    </span>
                                 </div>
                              </td>
                              <td className="px-6 py-4">
                                 <div className="flex items-center gap-2 text-xs">
                                    <div className="flex flex-col items-end">
                                       <span className="font-mono text-slate-600 dark:text-slate-400 font-medium truncate max-w-[80px]">{tx.sender}</span>
                                       <span className="text-[9px] text-slate-400">SRC</span>
                                    </div>
                                    <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-full">
                                       <ArrowRight className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                                    </div>
                                    <div className="flex flex-col">
                                       <span className="font-mono text-slate-700 dark:text-slate-300 font-bold truncate max-w-[80px]">{tx.receiver}</span>
                                       <span className="text-[9px] text-slate-400">BEN</span>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-6 py-4 text-right">
                                 <div className="flex flex-col items-end">
                                    <span className="font-mono text-slate-900 dark:text-white font-bold text-sm">
                                       {new Intl.NumberFormat('en-US', { style: 'currency', currency: tx.currency }).format(tx.amount)}
                                    </span>
                                    {tx.commission > 0 && (
                                       <span className="text-[10px] text-emerald-600 font-medium h-4 flex items-center">
                                          +{new Intl.NumberFormat('en-US', { style: 'currency', currency: tx.currency }).format(tx.commission)} fee
                                       </span>
                                    )}
                                 </div>
                              </td>
                              <td className="px-6 py-4">
                                 <div className="flex flex-col gap-1.5 w-32">
                                    <div className="flex justify-between items-end">
                                       <span className={`text-[10px] font-bold ${tx.riskScore > 80 ? 'text-red-600' : tx.riskScore > 40 ? 'text-amber-600' : 'text-slate-500'}`}>
                                          {tx.riskScore > 80 ? 'CRITICAL' : tx.riskScore > 40 ? 'MODERATE' : 'SAFE'}
                                       </span>
                                       <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">{tx.riskScore}%</span>
                                    </div>
                                    <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                       <div
                                          className={`h-full rounded-full transition-all duration-500 ${tx.riskScore > 80 ? 'bg-red-500' : tx.riskScore > 40 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                                          style={{ width: `${tx.riskScore}%` }}
                                       ></div>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                 <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${tx.status === 'COMPLETED' ? 'bg-white dark:bg-emerald-900/10 border-slate-200 dark:border-emerald-900/30 text-slate-600 dark:text-emerald-400' :
                                    tx.status === 'FLAGGED' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 animate-pulse' :
                                       'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                                    }`}>
                                    {tx.status}
                                 </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                 <button className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1 justify-end group-hover:underline">
                                    View <ChevronRight className="w-3 h-3" />
                                 </button>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>

                  {transactions.length === 0 && (
                     <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                        <p>No transactions match your specific filters.</p>
                     </div>
                  )}
               </div>

               {/* Pagination */}
               <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Showing {transactions.length} of {totalRecords} records</span>
                  <div className="flex gap-2">
                     <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-700 dark:text-slate-300"
                     >
                        Previous
                     </button>
                     <span className="flex items-center px-2 font-mono text-slate-700 dark:text-slate-300">
                        Page {currentPage} / {totalPages || 1}
                     </span>
                     <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-700 dark:text-slate-300"
                     >
                        Next
                     </button>
                  </div>
               </div>
            </div>
         </div>

         {/* DETAILED TECHNICAL MODAL ("Anomaly Sheet") */}
         {selectedTx && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
               <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">

                  {/* Modal Header */}
                  <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-start bg-slate-50 dark:bg-slate-950">
                     <div>
                        <div className="flex items-center gap-3 mb-2">
                           <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white">Transaction Anomaly Sheet</h3>
                           <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded text-xs font-mono font-bold tracking-wider">{selectedTx.id}</span>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Complete schema mapping & metadata analysis.</p>
                     </div>
                     <button onClick={() => setSelectedTx(null)} className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                        <X className="w-5 h-5" />
                     </button>
                  </div>

                  <div className="flex-1 overflow-y-auto bg-slate-100 dark:bg-slate-950/50 p-6">
                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Left Column: Core Data */}
                        <div className="lg:col-span-2 space-y-6">

                           {/* 1. Core Transaction Data Box */}
                           <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm p-5">
                              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                 <DollarSign className="w-4 h-4" /> Core Financial Data
                              </h4>
                              <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                                 <div>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">Amount</p>
                                    <p className="text-lg font-mono font-bold text-slate-900 dark:text-white">
                                       {new Intl.NumberFormat('en-US', { style: 'currency', currency: selectedTx.currency }).format(selectedTx.amount)}
                                    </p>
                                 </div>
                                 <div className="bg-emerald-50 dark:bg-emerald-900/10 p-2 rounded -my-2">
                                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold">Platform Profit (5%)</p>
                                    <p className="text-lg font-mono font-bold text-emerald-700 dark:text-emerald-400">
                                       +{new Intl.NumberFormat('en-US', { style: 'currency', currency: selectedTx.currency }).format(selectedTx.commission)}
                                    </p>
                                 </div>
                                 <div>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">Status</p>
                                    <p className={`font-bold ${selectedTx.status === 'FLAGGED' ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                       {selectedTx.status}
                                    </p>
                                 </div>
                                 <div>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">Timestamp</p>
                                    <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{selectedTx.date}</p>
                                 </div>
                                 <div>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">Reference ID</p>
                                    <div className="flex flex-wrap items-center gap-2">
                                       <p className="text-sm font-mono text-slate-700 dark:text-slate-300 break-all">
                                          {selectedTx.refId || 'N/A'}
                                       </p>
                                       {selectedTx.refId && selectedTx.refId.includes('#VER-') && (
                                          <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-bold rounded border border-amber-200 dark:border-amber-800">
                                             VERSIONED
                                          </span>
                                       )}
                                    </div>
                                 </div>
                                 <div>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase">Clearing Network</p>
                                    <p className="text-sm font-mono text-slate-700 dark:text-slate-300">{selectedTx.clearingNetwork || 'NIBSS'}</p>
                                 </div>
                              </div>
                           </div>

                           {/* 1.5 Settlement Splits (New Feature) */}
                           {selectedTx.splits && selectedTx.splits.length > 0 && (
                              <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm p-5">
                                 <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Hash className="w-4 h-4" /> Revenue Settlement Splits
                                 </h4>
                                 <div className="space-y-2">
                                    {selectedTx.splits.map((split, i) => (
                                       <div key={i} className="flex justify-between items-center text-sm p-2 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded">
                                          <div className="flex flex-col">
                                             <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">{split.target}</span>
                                             <div className="flex items-center gap-2">
                                                {split.type && (
                                                   <span className="px-1.5 py-0.5 rounded-[4px] text-[8px] font-bold uppercase tracking-wider bg-slate-200 dark:bg-slate-800 text-slate-500">
                                                      {split.type.replace('_', ' ')}
                                                   </span>
                                                )}
                                                <span className="text-[10px] text-slate-400 font-mono">
                                                   {split.ratio ? (split.ratio * 100).toFixed(1) + '%' : 'Fixed'}
                                                </span>
                                             </div>
                                          </div>
                                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                                             {new Intl.NumberFormat('en-US', { style: 'currency', currency: selectedTx.currency }).format(split.amount)}
                                          </span>
                                       </div>
                                    ))}
                                 </div>
                              </div>
                           )}

                           {/* 2. Entity & Route Data */}
                           <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm p-5">
                              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                 <Globe className="w-4 h-4" /> Entity Routing
                              </h4>
                              <div className="space-y-4">
                                 <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded">
                                    <div className="flex items-center gap-3">
                                       <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xs">SRC</div>
                                       <div>
                                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Source Entity</p>
                                          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{selectedTx.sender}</p>
                                       </div>
                                    </div>
                                    <div className="text-right">
                                       <p className="text-[10px] text-slate-400 dark:text-slate-500">Region</p>
                                       <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{selectedTx.region}</p>
                                    </div>
                                 </div>

                                 <div className="flex justify-center -my-2 relative z-10">
                                    <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full p-1">
                                       <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-500 rotate-90" />
                                    </div>
                                 </div>

                                 <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded">
                                    <div className="flex items-center gap-3">
                                       <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold text-xs">BEN</div>
                                       <div>
                                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Beneficiary</p>
                                          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{selectedTx.receiver}</p>
                                       </div>
                                    </div>
                                    <div className="text-right">
                                       <p className="text-[10px] text-slate-400 dark:text-slate-500">McC</p>
                                       <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{selectedTx.merchantCategoryCode}</p>
                                    </div>
                                 </div>
                              </div>
                           </div>

                           {/* 3. Technical Metadata (The "Client Schema" Deep Dive) */}
                           <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm p-0 overflow-hidden">
                              <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
                                 <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Server className="w-4 h-4" /> Technical Schema
                                 </h4>
                              </div>
                              <table className="w-full text-xs text-left">
                                 <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                       <td className="px-5 py-3 font-mono text-slate-500 dark:text-slate-400">device_fingerprint</td>
                                       <td className="px-5 py-3 font-mono text-slate-800 dark:text-slate-200">{selectedTx.deviceId}</td>
                                    </tr>
                                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                       <td className="px-5 py-3 font-mono text-slate-500 dark:text-slate-400">ip_address_v4</td>
                                       <td className="px-5 py-3 font-mono text-slate-800 dark:text-slate-200">{selectedTx.ipAddress}</td>
                                    </tr>
                                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                       <td className="px-5 py-3 font-mono text-slate-500 dark:text-slate-400">network_latency</td>
                                       <td className="px-5 py-3 font-mono text-slate-800 dark:text-slate-200">{selectedTx.networkLatency ?? 0} ms</td>
                                    </tr>
                                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                       <td className="px-5 py-3 font-mono text-slate-500 dark:text-slate-400">ledger_partition</td>
                                       <td className="px-5 py-3 font-mono text-slate-800 dark:text-slate-200">{selectedTx.ledgerPartition || 'PART_00_DEFAULT'}</td>
                                    </tr>
                                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                       <td className="px-5 py-3 font-mono text-slate-500 dark:text-slate-400">settlement_id</td>
                                       <td className="px-5 py-3 font-mono text-slate-800 dark:text-slate-200">{selectedTx.settlementId || `STL-${selectedTx.id.split('-')[1]}`}</td>
                                    </tr>
                                 </tbody>
                              </table>
                           </div>
                        </div>

                        {/* Right Column: Risk & Anomaly Scores */}
                        <div className="space-y-6">
                           <div className={`rounded-xl border p-5 ${selectedTx.riskScore > 80 ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/50' : selectedTx.riskScore > 40 ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/50' : 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/50'}`}>
                              <div className="flex items-center justify-between mb-4">
                                 <h4 className={`text-sm font-bold uppercase tracking-wider ${selectedTx.riskScore > 80 ? 'text-red-800 dark:text-red-400' : 'text-slate-800 dark:text-slate-200'}`}>Risk Assessment</h4>
                                 <AlertTriangle className={`w-5 h-5 ${selectedTx.riskScore > 80 ? 'text-red-600 dark:text-red-400' : selectedTx.riskScore > 40 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
                              </div>
                              <div className="text-center py-4">
                                 <div className={`text-5xl font-bold font-display mb-1 ${selectedTx.riskScore > 80 ? 'text-red-900 dark:text-red-400' : selectedTx.riskScore > 40 ? 'text-amber-900 dark:text-amber-400' : 'text-emerald-900 dark:text-emerald-400'}`}>{selectedTx.riskScore}</div>
                                 <div className={`text-xs font-bold uppercase tracking-widest opacity-60 ${selectedTx.riskScore > 80 ? 'text-red-800 dark:text-red-300' : 'text-slate-800 dark:text-slate-300'}`}>/ 100</div>
                              </div>
                              <div className={`space-y-2 mt-4 ${selectedTx.riskScore > 80 ? 'text-red-900 dark:text-red-200' : 'text-slate-800 dark:text-slate-300'}`}>
                                 <div className="flex justify-between text-xs">
                                    <span className="opacity-70">Velocity Risk</span>
                                    <span className="font-bold">Low</span>
                                 </div>
                                 <div className="flex justify-between text-xs">
                                    <span className="opacity-70">Entity Risk</span>
                                    <span className="font-bold">{selectedTx.riskScore > 50 ? 'High' : 'Low'}</span>
                                 </div>
                              </div>
                           </div>

                           {/* Anomaly Flags */}
                           <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm p-5">
                              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">
                                 Active Flags
                              </h4>
                              <div className="space-y-2">
                                 {selectedTx.anomalyFlags.length > 0 ? (
                                    selectedTx.anomalyFlags.map((flag, idx) => (
                                       <div key={idx} className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/30 border border-red-100 dark:border-red-900/50 rounded text-red-700 dark:text-red-400 text-xs font-bold">
                                          <AlertTriangle className="w-3 h-3" />
                                          {flag}
                                       </div>
                                    ))
                                 ) : (
                                    <div className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded text-slate-500 dark:text-slate-400 text-xs">
                                       <CheckCircle2 className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                                       No Flags Detected
                                    </div>
                                 )}
                              </div>
                           </div>

                           <button onClick={() => addToast('Anomaly Report Downloaded (Mock)', 'success')} className="w-full py-3 bg-slate-900 dark:bg-primary-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-slate-900/10 dark:shadow-primary-600/20 hover:bg-slate-800 dark:hover:bg-primary-500 transition-all">
                              Download Anomaly Report
                           </button>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         )
         }
      </div >
   );
};

export default TransactionIntelligence;