import React, { useState, useEffect } from 'react';
import {
    X, FileText, CheckCircle2, AlertOctagon, Activity, Server, Shield, Download,
    Settings, Zap, RotateCcw, Pause, Play, BarChart3, Gauge, Cpu, Database as DbIcon,
    RefreshCw, Filter, Layers, Layout, ChevronRight, AlertTriangle
} from 'lucide-react';
import { exportAPI, dashboardAPI, ingestAPI } from '../../../services/api';
import { downloadBlob } from '../../../services/downloadUtils';
import { useAI } from '../../../context/AIContext';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';


const PipelineStage = ({ label, status, icon: Icon, description, onClick }: { label: string, status: 'active' | 'idle' | 'warning', icon: any, description: string, onClick: () => void }) => (
    <div className="flex-1 min-w-[150px] relative cursor-pointer group" onClick={onClick}>
        <div className={`p-5 rounded-2xl border flex flex-col items-center text-center transition-all duration-300 group-hover:scale-105 ${status === 'active' ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800 shadow-sm group-hover:shadow-emerald-100 dark:group-hover:shadow-emerald-900/20' :
            status === 'warning' ? 'bg-orange-50/50 dark:bg-orange-900/10 border-orange-200 dark:border-orange-800 group-hover:shadow-orange-100 dark:group-hover:shadow-orange-900/20' : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800 group-hover:border-slate-200 dark:group-hover:border-slate-700'
            }`}>
            <div className={`p-3 rounded-xl mb-4 transition-all duration-300 group-hover:rotate-12 ${status === 'active' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 animate-pulse' :
                status === 'warning' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 group-hover:bg-slate-300 dark:group-hover:bg-slate-700'
                }`}>
                <Icon className="w-5 h-5" />
            </div>
            <h4 className="text-[10px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-[0.2em]">{label}</h4>
            <p className="text-[9px] text-slate-500 dark:text-slate-500 mt-2 leading-relaxed px-2">{description}</p>
        </div>
    </div>
);

const StageDetailModal: React.FC<{ stage: any; onClose: () => void }> = ({ stage, onClose }) => (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-200 dark:border-slate-800">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                        <stage.icon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-black font-display text-slate-900 dark:text-white uppercase tracking-tight">
                            {stage.label} State Proxy
                        </h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Pipeline Core v4.0</p>
                    </div>
                </div>
                <button onClick={onClose} className="p-2.5 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-all text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:shadow-sm border border-transparent hover:border-slate-100 dark:hover:border-slate-700">
                    <X className="w-5 h-5" />
                </button>
            </div>
            <div className="p-8 space-y-6">
                <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Modular Logic Summary</p>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{stage.description}</p>
                </div>
                <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Operational Status</p>
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${stage.status === 'active' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/30' :
                        stage.status === 'warning' ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border border-orange-100 dark:border-orange-800/30' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                        }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${stage.status === 'active' ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]' : stage.status === 'warning' ? 'bg-orange-500' : 'bg-slate-400'}`}></span>
                        {stage.status}
                    </span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-[1.5rem] border border-slate-100 dark:border-slate-800/50 text-[10px] font-mono font-bold text-slate-600 dark:text-slate-400 space-y-2 shadow-inner">
                    <div className="flex justify-between">
                        <span className="opacity-50">CONFIGURATION</span>
                        <span className="text-blue-600 dark:text-blue-400">config_{stage.label.toLowerCase()}.yaml</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="opacity-50">THREAD_POOL</span>
                        <span className="text-slate-900 dark:text-white">Active (4)</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="opacity-50">STACK_ALLOC</span>
                        <span className="text-slate-900 dark:text-white">256MB Reserved</span>
                    </div>
                </div>
            </div>
            <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end">
                <button onClick={onClose} className="px-6 py-3 bg-slate-900 dark:bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-800 dark:hover:bg-blue-500 transition-all shadow-lg active:scale-95">
                    Close Inspector
                </button>
            </div>
        </div>
    </div>
);

const BatchDetailModal: React.FC<{ batch: any; onClose: () => void }> = ({ batch, onClose }) => {
    const [mode, setMode] = useState<'RAW' | 'CLEANED'>('RAW');
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const details = await ingestAPI.getBatchDetails(batch.id);
                setData(details);
            } catch (err) {
                console.error("Failed to fetch batch details", err);
            } finally {
                setLoading(false);
            }
        };
        if (batch?.id) fetchDetails();
    }, [batch]);

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] w-full max-w-5xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]">
                <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-md">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="p-2 bg-emerald-500 text-white rounded-lg shadow-lg shadow-emerald-500/20">
                                <Activity className="w-4 h-4" />
                            </div>
                            <h3 className="text-xl font-black font-display text-slate-900 dark:text-white uppercase tracking-tight">Ingestion Vector Inspector</h3>
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            <span className="font-mono bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-lg text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700">{batch.id}</span>
                            <span className="opacity-30">|</span>
                            <span>{batch.time || batch.timestamp}</span>
                            <span className="opacity-30">|</span>
                            <span className="text-emerald-500">Node Sync Active</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white dark:hover:bg-slate-800 rounded-2xl transition-all text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shadow-sm border border-transparent hover:border-slate-100 dark:hover:border-slate-700">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950/50 flex justify-center">
                    <div className="bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl flex items-center shadow-inner border border-slate-200 dark:border-slate-800">
                        <button onClick={() => setMode('RAW')} className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 ${mode === 'RAW' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-lg ring-1 ring-slate-200 dark:ring-slate-700' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'}`}>
                            <FileText className="w-4 h-4" /> Raw Inflow
                        </button>
                        <button onClick={() => setMode('CLEANED')} className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 ${mode === 'CLEANED' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'}`}>
                            <CheckCircle2 className="w-4 h-4" /> Pattern Matched
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-auto p-0 bg-slate-50 dark:bg-slate-950">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-80 opacity-50">
                            <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-emerald-500 border-t-transparent mb-6"></div>
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Reconstructing Byte Stream</p>
                        </div>
                    ) : !data ? (
                        <div className="p-16 text-center text-slate-400 flex flex-col items-center">
                            <AlertTriangle className="w-12 h-12 mb-4 opacity-20" />
                            <p className="text-[10px] font-black uppercase tracking-widest leading-loose">No cached vector details available<br />The signal may have been purged or archived.</p>
                        </div>
                    ) : mode === 'RAW' ? (
                        <div className="p-8">
                            <div className="bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700/50 relative">
                                <div className="px-6 py-4 bg-slate-800/80 border-b border-slate-700/50 flex justify-between items-center backdrop-blur-md">
                                    <div className="flex items-center gap-3">
                                        <div className="h-2 w-2 rounded-full bg-orange-500"></div>
                                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">raw_stream_v4.log</span>
                                    </div>
                                    <span className="text-[9px] font-black text-white bg-slate-700 px-3 py-1 rounded-xl uppercase tracking-[0.2em]">UNSTR_BUFFER</span>
                                </div>
                                <div className="p-6 font-mono text-[11px] text-slate-300 leading-relaxed scrollbar-thin scrollbar-thumb-slate-700">
                                    {data.raw && data.raw.length > 0 ? data.raw.map((row: any, i: number) => (
                                        <div key={i} className="flex gap-6 group hover:bg-white/5 p-1 rounded-lg transition-colors">
                                            <span className="text-slate-600 select-none w-8 text-right font-bold italic">{i + 1}</span>
                                            <span className="text-emerald-400/90 break-all">{row.raw_line}</span>
                                        </div>
                                    )) : <div className="p-8 text-slate-500 italic text-center">No raw line data captured</div>}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-8">
                            <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                                <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
                                                {data.cleaned && data.cleaned.length > 0 && Object.keys(data.cleaned[0]).map((header) => (
                                                    <th key={header} className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{header}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                                            {data.cleaned && data.cleaned.length > 0 ? data.cleaned.map((row: any, i: number) => (
                                                <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all group">
                                                    {Object.values(row).map((val: any, j) => (
                                                        <td key={j} className="px-8 py-4 text-xs font-bold text-slate-700 dark:text-slate-300 group-hover:px-9 transition-all duration-300">{val}</td>
                                                    ))}
                                                </tr>
                                            )) : <tr><td colSpan={10} className="p-16 text-center text-slate-400 italic">No structured records available</td></tr>}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-end gap-3 relative z-10">
                    <button onClick={onClose} className="px-6 py-3 text-slate-500 dark:text-slate-400 font-black text-[10px] uppercase tracking-[0.2em] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-95">Discard View</button>
                    <button onClick={() => downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `batch-${batch.id}.json`)} className="px-8 py-3 bg-slate-900 dark:bg-emerald-600 text-white font-black text-[10px] uppercase tracking-[0.2em] hover:bg-slate-800 dark:hover:bg-emerald-500 rounded-xl transition-all flex items-center gap-3 shadow-xl active:scale-95">
                        <Download className="w-4 h-4" /> Export Vector Hub
                    </button>
                </div>
            </div>
        </div>
    );
};

const PipelineSimulationModal: React.FC<{
    onClose: () => void;
    onRun: (params: any) => void;
    isRunning: boolean;
    params: any;
    setParams: (params: any) => void;
    results: any;
}> = ({ onClose, onRun, isRunning, params, setParams, results }) => {

    const handleChange = (key: string, value: any) => {
        setParams({ ...params, [key]: value });
    };

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/70 dark:bg-black/90 backdrop-blur-xl animate-in fade-in duration-500">
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-[0_32px_128px_-12px_rgba(0,0,0,0.4)] w-full max-w-5xl overflow-hidden animate-in zoom-in-95 duration-500 flex flex-col max-h-[95vh] border border-slate-200 dark:border-slate-800">
                <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/80 backdrop-blur-md">
                    <div className="flex items-center gap-6">
                        <div className="p-4 bg-emerald-600 dark:bg-emerald-500 text-white rounded-[1.5rem] shadow-xl shadow-emerald-500/30">
                            <Activity className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black font-display text-slate-900 dark:text-white uppercase tracking-tight">
                                Stress Topology Simulator
                            </h3>
                            <p className="text-slate-500 dark:text-slate-400 text-[11px] font-black uppercase tracking-[0.2em] mt-1">Modeling ingestion volatility & sanitization trade-offs</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-4 hover:bg-white dark:hover:bg-slate-800 rounded-2xl transition-all text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shadow-sm border border-transparent hover:border-slate-100 dark:hover:border-slate-700 active:scale-95">
                        <X className="w-8 h-8" />
                    </button>
                </div>

                <div className="flex-1 overflow-auto flex flex-col lg:flex-row">
                    {/* Controls */}
                    <div className="w-full lg:w-[380px] p-10 bg-slate-50/50 dark:bg-slate-950/50 border-r border-slate-100 dark:border-slate-800/50 space-y-10">
                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Throughput Target</label>
                                <span className="font-mono font-black text-blue-600 dark:text-blue-400 text-sm">{params.throughput_target.toLocaleString()} TX/M</span>
                            </div>
                            <input
                                type="range" min="1000" max="100000" step="5000"
                                value={params.throughput_target}
                                onChange={(e) => handleChange('throughput_target', parseInt(e.target.value))}
                                className="w-full accent-blue-600 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full appearance-none cursor-pointer hover:accent-blue-500 transition-all"
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Sanitization Rigor</label>
                                <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">{(params.validation_strictness * 100).toFixed(0)}%</span>
                            </div>
                            <input
                                type="range" min="0" max="1" step="0.1"
                                value={params.validation_strictness}
                                onChange={(e) => handleChange('validation_strictness', parseFloat(e.target.value))}
                                className="w-full accent-emerald-600 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full appearance-none cursor-pointer hover:accent-emerald-500 transition-all"
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Worker Parallelism</label>
                                <span className="font-mono font-black text-orange-600 dark:text-orange-400 text-sm">{params.parallelism} CORE</span>
                            </div>
                            <input
                                type="range" min="1" max="16" step="1"
                                value={params.parallelism}
                                onChange={(e) => handleChange('parallelism', parseInt(e.target.value))}
                                className="w-full accent-orange-500 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full appearance-none cursor-pointer hover:accent-orange-400 transition-all"
                            />
                        </div>

                        <div className="pt-8 border-t border-slate-100 dark:border-slate-800 space-y-10">
                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Batch Aggr Size</label>
                                    <span className="font-mono font-black text-purple-600 dark:text-purple-400 text-sm">{params.batch_size.toLocaleString()} ROWS</span>
                                </div>
                                <input
                                    type="range" min="10" max="10000" step="50"
                                    value={params.batch_size}
                                    onChange={(e) => handleChange('batch_size', parseInt(e.target.value))}
                                    className="w-full accent-purple-600 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full appearance-none cursor-pointer hover:accent-purple-500 transition-all"
                                />
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Historical Migration</label>
                                    <span className="font-mono font-black text-slate-900 dark:text-white text-sm">{params.upload_volume}M VEC</span>
                                </div>
                                <input
                                    type="range" min="0" max="100" step="1"
                                    value={params.upload_volume}
                                    onChange={(e) => handleChange('upload_volume', parseInt(e.target.value))}
                                    className="w-full accent-slate-900 dark:accent-white h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full appearance-none cursor-pointer transition-all"
                                />
                                <p className="text-[9px] text-slate-400 dark:text-slate-500 italic mt-2 leading-relaxed">Modeling historical payload injection impact on real-time stream buffers.</p>
                            </div>
                        </div>

                        <button
                            onClick={() => onRun(params)}
                            disabled={isRunning}
                            className="w-full py-5 bg-slate-900 dark:bg-emerald-600 hover:bg-black dark:hover:bg-emerald-500 text-white text-[11px] font-black uppercase tracking-[0.3em] rounded-[1.5rem] transition-all shadow-2xl shadow-emerald-500/20 flex items-center justify-center gap-4 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group"
                        >
                            {isRunning ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                            Execute Load Test
                        </button>
                    </div>

                    {/* Results */}
                    <div className="flex-1 p-10 space-y-10 bg-white dark:bg-slate-900 relative">
                        {/* Static Decoration */}
                        <div className="absolute top-0 right-0 p-10 opacity-[0.02] dark:opacity-[0.05] pointer-events-none">
                            <Gauge className="w-96 h-96" />
                        </div>

                        {results ? (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-10 duration-700 h-full flex flex-col relative z-10">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="p-6 bg-slate-50 dark:bg-slate-950/50 rounded-[2rem] border border-slate-100 dark:border-slate-800/50 shadow-sm group hover:shadow-md transition-shadow">
                                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-3">Projected Latency</p>
                                        <p className="text-3xl font-black text-slate-900 dark:text-white font-mono">{results.projected_latency}</p>
                                    </div>
                                    <div className="p-6 bg-slate-50 dark:bg-slate-950/50 rounded-[2rem] border border-slate-100 dark:border-slate-800/50 shadow-sm">
                                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-3">CPU Node Saturation</p>
                                        <div className="flex items-center gap-4">
                                            <p className="text-3xl font-black text-slate-900 dark:text-white font-mono">{results.projected_cpu_load}</p>
                                            <div className="flex-1 h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]" style={{ width: results.projected_cpu_load }}></div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-6 bg-slate-50 dark:bg-slate-950/50 rounded-[2rem] border border-slate-100 dark:border-slate-800/50 shadow-sm">
                                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-3">Effective Throughput</p>
                                        <p className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono tracking-tight">{results.effective_throughput}</p>
                                    </div>
                                    <div className="p-6 bg-slate-50 dark:bg-slate-950/50 rounded-[2rem] border border-slate-100 dark:border-slate-800/50 shadow-sm">
                                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-3">Buffer Pressure</p>
                                        <div className="flex items-center gap-4">
                                            <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">{results.projected_memory_usage}</p>
                                            <div className="flex-1 h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.4)]" style={{ width: results.projected_memory_usage }}></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 p-10 bg-slate-50 dark:bg-slate-950/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 flex flex-col shadow-inner relative overflow-hidden group/chart">
                                    <div className="flex justify-between items-center mb-8">
                                        <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700">
                                                <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                            </div>
                                            Data Yield Distribution Map
                                        </h4>
                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${results.system_stability === 'STABLE' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-100 dark:border-red-800'}`}>
                                            {results.system_stability}
                                        </span>
                                    </div>

                                    <div className="flex-1 min-h-[250px] w-full relative">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={results.data_distribution}
                                                    innerRadius={80}
                                                    outerRadius={110}
                                                    paddingAngle={8}
                                                    dataKey="value"
                                                    animationDuration={1500}
                                                    animationBegin={200}
                                                >
                                                    {results.data_distribution.map((entry: any, index: number) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '20px', fontSize: '12px', fontWeight: '900', color: '#fff', backdropFilter: 'blur(8px)', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                                                    itemStyle={{ color: '#fff' }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aggregate</span>
                                            <span className="text-3xl font-black text-slate-900 dark:text-white">{(results.data_distribution?.reduce((acc: number, cur: any) => acc + cur.value, 0) / 1000).toFixed(1)}k</span>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vectors</span>
                                        </div>
                                    </div>

                                    <div className="mt-8 grid grid-cols-2 gap-4 lg:flex lg:justify-around lg:gap-8">
                                        {results.data_distribution.map((d: any) => (
                                            <div key={d.name} className="flex items-center gap-3 bg-white dark:bg-slate-900 px-5 py-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                                                <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: d.color, color: d.color }}></div>
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{d.name.split('/')[0]}</span>
                                                    <span className="text-xs font-black text-slate-900 dark:text-white">{d.value.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 gap-8 animate-pulse">
                                <div className="p-10 bg-slate-50 dark:bg-slate-950 rounded-[3rem] border border-slate-100 dark:border-slate-800 border-dashed border-2">
                                    <Cpu className="w-24 h-24 opacity-20" />
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-black uppercase tracking-[0.3em]">Simulation Vector Pending</p>
                                    <p className="text-xs font-medium text-slate-400 dark:text-slate-600 mt-2">Adjust parameters and execute load test to generate projections.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

interface IngestViewProps {
    sources?: any[];
    ingestions?: any[];
    stats?: any;
    timeSeries?: any[];
    systemHealth?: any[];
    onNavigate?: (tab: string, subTab?: string) => void;
    theme?: 'light' | 'dark';
}

const IngestView = ({ sources = [], ingestions = [], stats = {}, timeSeries = [], systemHealth = [], onNavigate, theme }: IngestViewProps) => {
    const { updateDashboardState } = useAI();
    const [selectedBatch, setSelectedBatch] = useState<any>(null);
    const [selectedStage, setSelectedStage] = useState<any>(null);
    const [isPaused, setIsPaused] = useState(false);

    // Sync with backend status on load
    useEffect(() => {
        if (stats?.system_status === 'PAUSED') {
            setIsPaused(true);
        }
    }, [stats]);

    // Simulation State
    const [showSimModal, setShowSimModal] = useState(false);
    const [isSimulating, setIsSimulating] = useState(false);
    const [simResults, setSimResults] = useState<any>(null);
    const [simParams, setSimParams] = useState({
        throughput_target: 15000,
        validation_strictness: 0.8,
        parallelism: 4,
        buffer_memory_mb: 512,
        batch_size: 500,
        upload_volume: 0
    });

    const handleRunSimulation = async (params: any) => {
        setIsSimulating(true);
        try {
            const results = await ingestAPI.triggerSimulation(params);
            setSimResults(results);
        } catch (e) {
            console.error("Simulation failed", e);
        } finally {
            setIsSimulating(false);
        }
    };

    const safeStats = stats || {};
    const totalIngested = safeStats.total_transactions || 0;
    const totalIssues = safeStats.anomalies_detected || 0;

    const cleanRate = totalIngested > 0 ? ((totalIngested - totalIssues) / totalIngested * 100).toFixed(1) : "0.0";
    // Calculate Throughput from recent Time Series (Last Hour) for responsiveness
    const lastHourVolume = timeSeries && timeSeries.length > 0 ? timeSeries[timeSeries.length - 1].inflow : 0;
    // Show tx/min based on last hour activity (Volume / 60)
    const throughput = lastHourVolume > 0 ? (lastHourVolume / 60).toFixed(1) : "0";

    // Dynamic Pipeline Status
    const throughputVal = parseFloat(throughput) || 0;
    const extractionStatus = throughputVal > 0 ? 'active' : 'idle';
    const extractionDesc = throughputVal > 0 ? `Extracting ${throughputVal} batches/min` : 'Waiting for source signal';

    const transformStatus = throughputVal > 0 ? 'active' : 'idle';
    const transformDesc = throughputVal > 0 ? "Normalizing schema V4.2" : "Schema validators ready";

    const sanitizeStatus = totalIssues > 0 ? 'warning' : (throughputVal > 0 ? 'active' : 'idle');
    const sanitizeDesc = totalIssues > 0 ? `Detected ${totalIssues} anomalies` : "0% malformed payloads";

    const enrichStatus = throughputVal > 0 ? 'active' : 'idle';
    const enrichDesc = throughputVal > 0 ? "Appending Geo-Hash & Risk Score" : "Enrichment services standby";

    const loadStatus = throughputVal > 0 ? 'active' : 'idle';
    const loadDesc = throughputVal > 0 ? "Syncing to Vector DB" : "Database connection stable";

    // Latency and Buffer Health from System Health (Real-time)
    const streamNode = systemHealth?.find((c: any) => c.component === 'Stream Processor');
    const gatewayNode = systemHealth?.find((c: any) => c.component === 'API Gateway');

    const latency = streamNode?.latency || gatewayNode?.latency || "Unknown";
    const healthPercent = streamNode?.buffer_health;
    const buffersHealthy = healthPercent || (systemHealth?.every((c: any) => c.status === 'operational') ? "99.9%" : "Warning");

    const chartData = timeSeries && timeSeries.length > 0 ? timeSeries.slice(-20).map(ts => ({
        time: ts.timestamp,
        inflow: ts.inflow,
        outflow: ts.outflow
    })) : [];

    // AI Context Synchronization
    useEffect(() => {
        updateDashboardState({
            type: 'dashboard',
            activeTab: 'Data Ingestion',
            metrics: {
                sourcesCount: sources.length,
                ingestionsCount: ingestions.length,
                throughput: throughput + ' tx/m',
                cleanRate: cleanRate + '%',
                latency: latency,
                systemStatus: isPaused ? 'PAUSED' : 'OPERATIONAL',
                bufferHealth: buffersHealthy
            }
        });
    }, [sources, ingestions, stats, isPaused, throughput, cleanRate, latency, buffersHealthy]);

    return (
        <div className="space-y-6">
            {selectedBatch && <BatchDetailModal batch={selectedBatch} onClose={() => setSelectedBatch(null)} />}
            {selectedStage && <StageDetailModal stage={selectedStage} onClose={() => setSelectedStage(null)} />}
            {showSimModal && (
                <PipelineSimulationModal
                    onClose={() => setShowSimModal(false)}
                    onRun={handleRunSimulation}
                    isRunning={isSimulating}
                    params={simParams}
                    setParams={setSimParams}
                    results={simResults}
                />
            )}

            {/* Header with Advanced Controls */}
            <div className={`p-10 rounded-[2.5rem] relative overflow-hidden shadow-2xl border transition-all duration-500 group hover:border-emerald-500/30 ${theme === 'light' ? 'bg-white text-slate-900 border-slate-200' : 'bg-slate-900 text-white border-slate-800'}`}>
                <div className="absolute top-0 right-0 p-12 opacity-[0.03] dark:opacity-[0.07] transition-all duration-1000 group-hover:scale-110 group-hover:rotate-6 pointer-events-none">
                    <Activity className="w-96 h-96" />
                </div>

                <div className="flex flex-col xl:flex-row justify-between xl:items-center gap-8 relative z-10">
                    <div className="flex-1">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-2xl border border-emerald-500/20 backdrop-blur-sm">
                                <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <h2 className={`text-3xl font-black font-display tracking-tight uppercase ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Ingestion Core Proxy</h2>
                        </div>
                        <p className={`text-sm max-w-2xl leading-relaxed font-medium ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                            Orchestrating <span className={`font-mono font-black italic ${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`}>{sources.length} discrete throughput channels</span> with automated sanitization, multi-vector schema enforcement, and real-time neural enrichment protocols.
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                if (window.confirm(isPaused ? "Resume ingestion pipelines?" : "Are you sure you want to PAUSE ingestion? This will stop all data flow.")) {
                                    setIsPaused(!isPaused);
                                    ingestAPI.toggleSystem(!isPaused);
                                }
                            }}
                            className={`px-8 py-4 rounded-[1.25rem] font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-3 transition-all ${isPaused ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-500/20' : 'bg-slate-900 dark:bg-orange-600 hover:bg-slate-800 dark:hover:bg-orange-500 text-white shadow-xl shadow-orange-500/20'
                                } active:scale-95`}
                            aria-label={isPaused ? "Resume Pipelines" : "Pause Pipelines"}
                        >
                            {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5 shadow-[0_0_12px_rgba(255,255,255,0.3)] rounded-full" />}
                            {isPaused ? 'Resume Sync' : 'System Intercept'}
                        </button>
                        <button
                            onClick={() => setShowSimModal(true)}
                            className={`px-8 py-4 rounded-[1.25rem] font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-3 transition-all ${simResults ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/50'}`}
                        >
                            <BarChart3 className="w-5 h-5" />
                            {simResults ? 'Topology Active' : 'Simulator Proxy'}
                        </button>
                        <button
                            onClick={() => onNavigate && onNavigate('settings', 'integration_config')}
                            className="p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-[1.25rem] border border-slate-200 dark:border-slate-800 transition-all shadow-sm active:scale-95"
                            aria-label="Ingestion Settings"
                        >
                            <Settings className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mt-16 pt-10 border-t border-slate-100 dark:border-slate-800/80">
                    <div className="group/stat">
                        <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] mb-3 flex items-center gap-2">
                            <Zap className="w-3.5 h-3.5 text-blue-500 group-hover:scale-110 transition-transform" /> Real-time Inflow
                        </p>
                        <p className="text-4xl font-mono font-black text-slate-900 dark:text-white tracking-tighter group-hover:translate-x-1 transition-transform">{throughput} <span className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 opacity-50">tx/m</span></p>
                    </div>
                    <div className="group/stat">
                        <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] mb-3 flex items-center gap-2">
                            <RefreshCw className="w-3.5 h-3.5 text-emerald-500 group-hover:rotate-180 transition-transform duration-700" /> Pattern Yield
                        </p>
                        <p className="text-4xl font-mono font-black text-emerald-600 dark:text-emerald-400 tracking-tighter group-hover:translate-x-1 transition-transform">{cleanRate}%</p>
                    </div>
                    <div className="group/stat">
                        <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] mb-3 flex items-center gap-2">
                            <RotateCcw className="w-3.5 h-3.5 text-emerald-500" /> Transmit Jitter
                        </p>
                        <p className="text-4xl font-mono font-black text-emerald-600 dark:text-emerald-400 tracking-tighter group-hover:translate-x-1 transition-transform">{latency}</p>
                    </div>
                    <div className="group/stat">
                        <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] mb-3 flex items-center gap-2">
                            <DbIcon className="w-3.5 h-3.5 text-orange-500" /> Buffer Health
                        </p>
                        <p className="text-4xl font-mono font-black text-orange-600 dark:text-orange-400 tracking-tighter group-hover:translate-x-1 transition-transform">{buffersHealthy}</p>
                    </div>
                </div>
            </div>

            {/* Pipeline Health Map */}
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden group/flow">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-10">
                    <div>
                        <h3 className="text-lg font-black font-display text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-3">
                            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl group-hover/flow:rotate-6 transition-transform">
                                <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            Ingestion Pipeline Topology
                        </h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1 ml-11">Discrete Logic Flow v4.2</p>
                    </div>
                    <div className="flex items-center gap-8 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-inner">
                        <div className="flex items-center gap-2.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                            <span className="text-[9px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-[0.15em]">Core Sync</span>
                        </div>
                        <div className="flex items-center gap-2.5 opacity-40">
                            <div className="w-2.5 h-2.5 rounded-full bg-slate-400"></div>
                            <span className="text-[9px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-[0.15em]">Terminal Idle</span>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap lg:flex-nowrap items-center gap-5 relative">
                    {/* Background Progress Line */}
                    <div className="absolute top-1/2 left-10 right-10 h-0.5 bg-slate-100 dark:bg-slate-800 hidden lg:block -translate-y-1/2 -z-0"></div>

                    <PipelineStage label="Extraction" status={extractionStatus} icon={Download} description={extractionDesc} onClick={() => setSelectedStage({ label: 'Extraction', status: extractionStatus, icon: Download, description: extractionDesc })} />
                    <ChevronRight className="w-10 h-10 text-slate-200 dark:text-slate-800 hidden lg:block relative z-10 p-2" />
                    <PipelineStage label="Transform" status={transformStatus} icon={RotateCcw} description={transformDesc} onClick={() => setSelectedStage({ label: 'Transform', status: transformStatus, icon: RotateCcw, description: transformDesc })} />
                    <ChevronRight className="w-10 h-10 text-slate-200 dark:text-slate-800 hidden lg:block relative z-10 p-2" />
                    <PipelineStage label="Sanitize" status={sanitizeStatus} icon={Shield} description={sanitizeDesc} onClick={() => setSelectedStage({ label: 'Sanitize', status: sanitizeStatus, icon: Shield, description: sanitizeDesc })} />
                    <ChevronRight className="w-10 h-10 text-slate-200 dark:text-slate-800 hidden lg:block relative z-10 p-2" />
                    <PipelineStage label="Enrich" status={enrichStatus} icon={Zap} description={enrichDesc} onClick={() => setSelectedStage({ label: 'Enrich', status: enrichStatus, icon: Zap, description: enrichDesc })} />
                    <ChevronRight className="w-10 h-10 text-slate-200 dark:text-slate-800 hidden lg:block relative z-10 p-2" />
                    <PipelineStage label="Load" status={loadStatus} icon={DbIcon} description={loadDesc} onClick={() => setSelectedStage({ label: 'Load', status: loadStatus, icon: DbIcon, description: loadDesc })} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Active Sources with Detail */}
                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col group/nodes">
                    <div className="flex justify-between items-center mb-8 px-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl group-hover/nodes:rotate-12 transition-transform">
                                <Server className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                            </div>
                            <h3 className="text-lg font-black font-display text-slate-900 dark:text-white uppercase tracking-tight">Global Edge Nodes</h3>
                        </div>
                        <button className="text-[9px] bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl font-black text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 uppercase tracking-widest border border-slate-200 dark:border-slate-700/50 shadow-sm transition-all active:scale-95">All Hubs</button>
                    </div>
                    <div className="space-y-4 flex-1 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
                        {sources.map((source: any, i: number) => (
                            <div key={i} className="group p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/80 hover:border-emerald-500/30 hover:bg-white dark:hover:bg-slate-900 hover:shadow-2xl hover:shadow-emerald-500/5 transition-all duration-300 cursor-pointer">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${source.status === 'Active' || source.status === 'active' ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-300 dark:bg-slate-700'}`} />
                                        <p className="text-[11px] font-black text-slate-900 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors uppercase tracking-[0.05em]">{source.source_name || source.name}</p>
                                    </div>
                                    <span className="text-[8px] font-mono font-black text-slate-400 dark:text-slate-600 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-100 dark:border-slate-700">0x{source.id?.slice(0, 4)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2 py-1 bg-white dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 shadow-sm">{source.source_type}</span>
                                    <div className="flex items-center gap-5">
                                        <div className="flex flex-col items-end">
                                            <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest opacity-60">HEARTBEAT</p>
                                            <p className="text-[10px] font-mono font-black text-emerald-600 dark:text-emerald-400">{source.latency || '8ms'}</p>
                                        </div>
                                        <div className="flex flex-col items-end border-l border-slate-100 dark:border-slate-800 pl-5">
                                            <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest opacity-60">UPTIME</p>
                                            <p className="text-[10px] font-mono font-black text-emerald-600 dark:text-emerald-400">{source.uptime || '99.9%'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Resource & Error Analysis */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Worker Througput Visualization */}
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-xl group/chart">
                            <div className="flex justify-between items-center mb-8 px-2">
                                <h3 className="text-lg font-black font-display text-slate-900 dark:text-white flex items-center gap-3 uppercase tracking-tight">
                                    <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl group-hover/chart:rotate-12 transition-transform">
                                        <Cpu className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    Inflow Vector History
                                </h3>
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                            </div>
                            <div className="h-[200px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" opacity={0.3} />
                                        <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '16px', fontSize: '10px', fontWeight: '900', color: '#fff', backdropFilter: 'blur(8px)', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Area type="monotone" dataKey="inflow" name="Records/Min" stroke="#10b981" fillOpacity={1} fill="url(#colorInflow)" strokeWidth={3} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex justify-center gap-4 mt-6">
                                <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700/50">
                                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                    <span className="text-[9px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-[0.2em]">Live Telemetry</span>
                                </div>
                            </div>
                        </div>

                        {/* Error Breakdown */}
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col group/rej">
                            <h3 className="text-lg font-black font-display text-slate-900 dark:text-white mb-8 px-2 flex items-center gap-3 uppercase tracking-tight">
                                <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl group-hover/rej:scale-110 transition-transform">
                                    <AlertOctagon className="w-5 h-5 text-red-500" />
                                </div>
                                Sanitization Rejection Matrix
                            </h3>
                            <div className="flex-1 flex flex-col md:flex-row items-center gap-8 px-4">
                                <div className="h-[180px] w-full relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'Validated', value: totalIngested - totalIssues, color: '#10b981' },
                                                    { name: 'Anomalous', value: totalIssues, color: '#f87171' }
                                                ]}
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={8}
                                                dataKey="value"
                                                animationDuration={1500}
                                            >
                                                {[
                                                    { name: 'Validated', value: totalIngested - totalIssues, color: '#10b981' },
                                                    { name: 'Anomalous', value: totalIssues, color: '#f87171' }
                                                ].map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '16px', fontSize: '10px', fontWeight: '900', color: '#fff', backdropFilter: 'blur(8px)' }}
                                                itemStyle={{ color: '#fff' }}
                                            />
                                            <Legend verticalAlign="bottom" height={36} formatter={(value) => <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-2">{value}</span>} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none -translate-y-4">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Yield</span>
                                        <span className="text-2xl font-black text-slate-900 dark:text-white mt-1">{cleanRate}%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stream Volume with Sophisticated Chart */}
                    <div className={`p-8 rounded-[2.5rem] border shadow-xl group/hist ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-8 px-2">
                            <h3 className={`text-lg font-black font-display flex items-center gap-3 uppercase tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                                <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl group-hover/hist:translate-x-1 transition-transform">
                                    <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                Ingestion Throughput Velocity
                            </h3>
                            <div className="flex items-center gap-3 px-5 py-2 bg-blue-50/50 dark:bg-blue-900/10 text-blue-600 dark:text-blue-400 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] border border-blue-100/50 dark:border-blue-800/30 backdrop-blur-sm">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.4)]"></div>
                                NODE_SYNC_LIVE
                            </div>
                        </div>
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" opacity={0.3} />
                                    <XAxis dataKey="time" axisLine={false} tickLine={false} hide />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }} />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(241, 245, 249, 0.1)' }}
                                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '16px', fontSize: '10px', color: '#fff', backdropFilter: 'blur(10px)', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)' }}
                                        itemStyle={{ color: '#fff', padding: '4px 0' }}
                                    />
                                    <Bar dataKey="inflow" name="Vectors/Sec" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={24} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* Batch Ingestion Log with Actions */}
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden group/registry">
                <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-md flex flex-col md:flex-row justify-between md:items-center gap-6">
                    <div>
                        <h3 className="text-xl font-black font-display text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-3">
                            <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover/registry:rotate-3 transition-transform">
                                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            Edge Ingestion Registry
                        </h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2 ml-11">Forensic log of discrete payload batches processed across global nodes.</p>
                    </div>
                    <div className="flex gap-4">
                        <button className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm group/filter active:scale-95">
                            <Filter className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover/filter:text-blue-500 transition-colors" />
                        </button>
                        <button className="flex items-center gap-3 px-8 py-3 bg-slate-900 dark:bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-800 dark:hover:bg-emerald-500 transition-all shadow-xl active:scale-95">
                            <Download className="w-4 h-4 shadow-[0_0_8px_rgba(255,255,255,0.4)]" /> Export Hub Log
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 dark:border-slate-800/80 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] bg-slate-50/30 dark:bg-slate-900/40">
                                <th className="px-10 py-6">Status & Logic ID</th>
                                <th className="px-10 py-6 text-center">Protocol Source</th>
                                <th className="px-10 py-6 text-center">Timestamp (UTC)</th>
                                <th className="px-10 py-6 text-center">Vector Payload</th>
                                <th className="px-10 py-6 text-right pr-12">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                            {ingestions.length === 0 ? (
                                <tr><td colSpan={5} className="p-24 text-center text-slate-300 dark:text-slate-700 italic font-medium">No heartbeat signals detected from ingestion nodes.</td></tr>
                            ) : ingestions.map((batch: any, i: number) => (
                                <tr key={i} onClick={() => setSelectedBatch(batch)} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 group transition-all cursor-pointer">
                                    <td className="px-10 py-5">
                                        <div className="flex items-center gap-6">
                                            <div className={`w-1 h-10 rounded-full shadow-[0_0_12px_currentColor] ${batch.status === 'COMPLETED' || batch.status === 'Completed' ? 'bg-emerald-500 text-emerald-500' :
                                                batch.status === 'PROCESSING' ? 'bg-blue-500 text-blue-500 animate-pulse' : 'bg-red-500 text-red-500'
                                                }`} />
                                            <div>
                                                <p className="font-mono text-blue-600 dark:text-blue-400 font-black tracking-tighter truncate w-[200px] text-xs">VEC_{batch.id?.slice(-12).toUpperCase()}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${batch.status === 'COMPLETED' || batch.status === 'Completed' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/50' : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800/50'}`}>
                                                        {batch.status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-5 text-center">
                                        <span className="px-3 py-1 bg-white dark:bg-slate-800/50 rounded-xl text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest ring-1 ring-slate-100 dark:ring-slate-700/50 shadow-sm">
                                            {batch.source || 'GLOBAL_EDGE'}
                                        </span>
                                    </td>
                                    <td className="px-10 py-5 text-center text-slate-500 dark:text-slate-400 font-mono text-xs font-bold">
                                        {new Date(batch.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </td>
                                    <td className="px-10 py-5 text-center">
                                        <div className="inline-flex flex-col items-center">
                                            <p className="text-sm font-black text-slate-900 dark:text-white group-hover:scale-110 transition-transform tracking-tight">{(batch.records || 0).toLocaleString()}</p>
                                            <p className="text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.2em] mt-0.5">Records</p>
                                        </div>
                                    </td>
                                    <td className="px-10 py-5 text-right pr-12">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedBatch(batch);
                                            }}
                                            className="px-6 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-900 dark:hover:bg-blue-600 hover:text-white dark:hover:text-white hover:shadow-xl transition-all active:scale-95"
                                        >
                                            Inspect
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-8 bg-slate-50/50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-6">
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest italic opacity-60">Displaying last 50 transactions from distributed edge buffers.</p>
                    <div className="flex gap-3">
                        <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-300 dark:text-slate-600 cursor-not-allowed">Previous</button>
                        <button className="px-6 py-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-700 transition-all shadow-sm hover:shadow-md active:scale-95">Next Segment</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IngestView;
