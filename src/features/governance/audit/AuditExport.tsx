import React, { useState } from 'react';
import { useToast } from '../../../components/feedback/Toast';
import { Download, FileText, Clock, Plus, Loader2, X, Filter, Calendar, Mail, FileSpreadsheet, FileJson, CheckCircle2 } from 'lucide-react';
import { ExportRecord } from '../../../types/domain';
import { exportsAPI } from '../../../services/api';

const INITIAL_EXPORTS: ExportRecord[] = [];

type ExportConfig = {
   dataType: string;
   dateRange: 'today' | 'week' | 'month' | 'custom';
   startDate: string;
   endDate: string;
   format: 'CSV' | 'EXCEL' | 'JSON';
   delivery: 'DOWNLOAD' | 'EMAIL';
   emails: string;
   filters: {
      status: string;
      minAmount: string;
      maxAmount: string;
   };
};

export const AuditExport: React.FC = () => {
   const { addToast } = useToast();
   const [exports, setExports] = useState<ExportRecord[]>([]);
   const [showModal, setShowModal] = useState(false);
   const [isProcessing, setIsProcessing] = useState(false);
   const [refreshTrigger, setRefreshTrigger] = useState(0);

   const [config, setConfig] = useState<ExportConfig>({
      dataType: 'TRANSACTIONS',
      dateRange: 'week',
      startDate: '',
      endDate: '',
      format: 'CSV',
      delivery: 'DOWNLOAD',
      emails: '',
      filters: {
         status: 'ALL',
         minAmount: '',
         maxAmount: ''
      }
   });

   React.useEffect(() => {
      exportsAPI.getJobs().then(data => {
         const mapped = data.map((j: any) => ({
            id: j.job_id,
            date: new Date(j.created_at).toLocaleDateString(),
            type: 'Transaction Export (CSV)',
            status: j.status,
            requestedBy: j.user_id || 'System'
         }));
         setExports(mapped);
      }).catch(console.error);
   }, [refreshTrigger]);

   const handleCreateExport = async () => {
      setIsProcessing(true);
      try {
         await exportsAPI.createExport(config);
         addToast("Export started successfully", "success");
         setShowModal(false);
         setRefreshTrigger(p => p + 1);
      } catch (e) {
         addToast("Failed to start export", "error");
      } finally {
         setIsProcessing(false);
      }
   };

   const handleDownload = (id: string) => {
      addToast(`Downloading export ${id}...`, 'info');
   };

   return (
      <div className="h-full p-8 animate-in fade-in duration-500 overflow-y-auto">
         <div className="flex justify-between items-end mb-8">
            <div>
               <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Data Exports</h1>
               <p className="text-slate-500 mt-2 text-lg">Generate detailed reports and export system data.</p>
            </div>
            <button
               onClick={() => setShowModal(true)}
               className="px-6 py-3 bg-primary-900 text-white rounded-lg text-sm font-bold hover:bg-primary-800 transition-all shadow-md flex items-center gap-2 hover:shadow-lg transform hover:-translate-y-0.5"
            >
               <Plus className="w-5 h-5" />
               New Export
            </button>
         </div>

         {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
               <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                     <div>
                        <h3 className="text-xl font-bold text-slate-900">Configure Export</h3>
                        <p className="text-sm text-slate-500">Select data filters and output format.</p>
                     </div>
                     <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                     </button>
                  </div>

                  <div className="p-8 max-h-[70vh] overflow-y-auto space-y-8">
                     {/* Data Source */}
                     <div className="space-y-4">
                        <label className="text-sm font-bold text-slate-900 uppercase flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 1. Data Source</label>
                        <div className="grid grid-cols-2 gap-4">
                           {['TRANSACTIONS', 'AUDIT_LOGS', 'INGESTION_HISTORY', 'ANOMALIES', 'USERS'].map((type) => (
                              <button
                                 key={type}
                                 onClick={() => setConfig({ ...config, dataType: type })}
                                 className={`p-4 border rounded-xl text-left transition-all ${config.dataType === type ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                              >
                                 <span className="block font-bold text-slate-900 text-sm mb-1">{type.replace('_', ' ')}</span>
                                 <span className="block text-xs text-slate-500">Export all records from {type.toLowerCase()}.</span>
                              </button>
                           ))}
                        </div>
                     </div>

                     {/* Filters */}
                     <div className="space-y-4 pt-4 border-t border-slate-100">
                        <label className="text-sm font-bold text-slate-900 uppercase flex items-center gap-2"><Filter className="w-4 h-4 text-blue-500" /> 2. Filters & Range</label>
                        <div className="grid grid-cols-2 gap-6">
                           <div className="col-span-2">
                              <label className="block text-xs font-bold text-slate-500 mb-1.5">Date Range</label>
                              <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
                                 {['today', 'week', 'month', 'custom'].map((r) => (
                                    <button
                                       key={r}
                                       onClick={() => setConfig({ ...config, dateRange: r as any })}
                                       className={`px-4 py-1.5 text-xs font-bold rounded-md capitalize transition-all ${config.dateRange === r ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                       {r}
                                    </button>
                                 ))}
                              </div>
                           </div>
                           {config.dateRange === 'custom' && (
                              <div className="col-span-2 grid grid-cols-2 gap-4 animate-in fade-in">
                                 <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Start Date</label>
                                    <input type="date" className="w-full p-2 text-sm border border-slate-300 rounded-lg" value={config.startDate} onChange={e => setConfig({ ...config, startDate: e.target.value })} />
                                 </div>
                                 <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">End Date</label>
                                    <input type="date" className="w-full p-2 text-sm border border-slate-300 rounded-lg" value={config.endDate} onChange={e => setConfig({ ...config, endDate: e.target.value })} />
                                 </div>
                              </div>
                           )}
                           <div>
                              <label className="block text-xs font-bold text-slate-500 mb-1.5">Status</label>
                              <select
                                 className="w-full p-2.5 text-sm border border-slate-300 rounded-lg bg-white appearance-none"
                                 value={config.filters.status}
                                 onChange={e => setConfig({ ...config, filters: { ...config.filters, status: e.target.value } })}
                              >
                                 <option value="ALL">All Statuses</option>
                                 <option value="SUCCESS">Success / Clear</option>
                                 <option value="FAILED">Failed / Flagged</option>
                                 <option value="PENDING">Pending</option>
                              </select>
                           </div>
                           <div>
                              <label className="block text-xs font-bold text-slate-500 mb-1.5">Min Amount ($)</label>
                              <input
                                 type="number"
                                 placeholder="0.00"
                                 className="w-full p-2.5 text-sm border border-slate-300 rounded-lg"
                                 value={config.filters.minAmount}
                                 onChange={e => setConfig({ ...config, filters: { ...config.filters, minAmount: e.target.value } })}
                              />
                           </div>
                        </div>
                     </div>

                     {/* Format & Delivery */}
                     <div className="space-y-4 pt-4 border-t border-slate-100">
                        <label className="text-sm font-bold text-slate-900 uppercase flex items-center gap-2"><Download className="w-4 h-4 text-purple-500" /> 3. Format & Delivery</label>
                        <div className="grid grid-cols-3 gap-4">
                           <div className="col-span-3 grid grid-cols-3 gap-4">
                              {[
                                 { id: 'CSV', icon: FileText, label: 'CSV' },
                                 { id: 'EXCEL', icon: FileSpreadsheet, label: 'Excel' },
                                 { id: 'JSON', icon: FileJson, label: 'JSON' }
                              ].map((fmt) => (
                                 <button
                                    key={fmt.id}
                                    onClick={() => setConfig({ ...config, format: fmt.id as any })}
                                    className={`p-3 border rounded-lg flex flex-col items-center justify-center gap-2 transition-all ${config.format === fmt.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}
                                 >
                                    <fmt.icon className="w-5 h-5" />
                                    <span className="text-xs font-bold">{fmt.label}</span>
                                 </button>
                              ))}
                           </div>

                           <div className="col-span-3 mt-4 space-y-4">
                              <div className="flex items-center gap-4">
                                 <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                       type="radio"
                                       name="delivery"
                                       checked={config.delivery === 'DOWNLOAD'}
                                       onChange={() => setConfig({ ...config, delivery: 'DOWNLOAD' })}
                                       className="w-4 h-4 text-primary-600"
                                    />
                                    <span className="text-sm font-medium text-slate-700">Direct Download</span>
                                 </label>
                                 <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                       type="radio"
                                       name="delivery"
                                       checked={config.delivery === 'EMAIL'}
                                       onChange={() => setConfig({ ...config, delivery: 'EMAIL' })}
                                       className="w-4 h-4 text-primary-600"
                                    />
                                    <span className="text-sm font-medium text-slate-700">Send via Email</span>
                                 </label>
                              </div>

                              {config.delivery === 'EMAIL' && (
                                 <div className="animate-in slide-in-from-top-2">
                                    <label className="block text-xs font-bold text-slate-500 mb-1.5 flex items-center gap-2">
                                       <Mail className="w-3 h-3" /> Recipient Emails (Comma separated)
                                    </label>
                                    <input
                                       type="text"
                                       placeholder="alex@henovate.com, sarah@henovate.com"
                                       className="w-full p-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                                       value={config.emails}
                                       onChange={e => setConfig({ ...config, emails: e.target.value })}
                                    />
                                    <p className="text-xs text-slate-400 mt-1">We'll send a secure download link to all recipients.</p>
                                 </div>
                              )}
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="px-8 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                     <button
                        onClick={() => setShowModal(false)}
                        className="px-4 py-2 bg-white border border-slate-300 text-slate-700 font-bold rounded-lg text-sm hover:bg-slate-50"
                     >
                        Cancel
                     </button>
                     <button
                        onClick={handleCreateExport}
                        disabled={isProcessing}
                        className="px-6 py-2 bg-primary-900 text-white font-bold rounded-lg text-sm hover:bg-primary-800 disabled:opacity-70 flex items-center gap-2"
                     >
                        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                        {config.delivery === 'EMAIL' ? 'Send Report' : 'Generate Export'}
                     </button>
                  </div>
               </div>
            </div>
         )}

         <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
               <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wide">Recent Exports</h3>
               </div>
               <button className="text-xs text-primary-600 font-bold hover:underline">View Full History</button>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                     <tr>
                        <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Report Name</th>
                        <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Date Requested</th>
                        <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Requested By</th>
                        <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Status</th>
                        <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs text-right">Action</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                     {exports.map(exp => (
                        <tr key={exp.id} className="hover:bg-slate-50 transition-colors">
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="p-2 bg-slate-100 rounded text-slate-500">
                                    {exp.type.includes('CSV') ? <FileText className="w-4 h-4" /> : exp.type.includes('JSON') ? <FileJson className="w-4 h-4" /> : <FileSpreadsheet className="w-4 h-4" />}
                                 </div>
                                 <span className="font-bold text-slate-900">{exp.type}</span>
                              </div>
                           </td>
                           <td className="px-6 py-4 text-slate-500">{exp.date}</td>
                           <td className="px-6 py-4 text-slate-500">
                              <span className="px-2 py-0.5 bg-slate-100 rounded text-xs font-semibold text-slate-600">{exp.requestedBy}</span>
                           </td>
                           <td className="px-6 py-4">
                              {exp.status === 'READY' ? (
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                                    READY
                                 </span>
                              ) : (
                                 <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200 flex gap-1 w-fit">
                                    <Loader2 className="w-3 h-3 animate-spin" /> PROCESSING
                                 </span>
                              )}
                           </td>
                           <td className="px-6 py-4 text-right">
                              <button
                                 onClick={() => handleDownload(exp.id)}
                                 disabled={exp.status !== 'READY'}
                                 className="text-primary-600 font-bold hover:text-primary-800 disabled:opacity-50 disabled:cursor-not-allowed text-xs uppercase tracking-wide border border-primary-200 px-3 py-1.5 rounded hover:bg-primary-50 transition-all"
                              >
                                 Download
                              </button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
   );
};