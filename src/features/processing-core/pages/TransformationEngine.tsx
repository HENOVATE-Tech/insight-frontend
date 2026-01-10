
import React, { useState, useEffect } from 'react';
import {
    Zap, Activity, Cpu, Layers, Database, Sparkles,
    Settings2, Play, Search, Code, RotateCcw, Save,
    CheckCircle2, AlertTriangle, ArrowRight, Table,
    Wand2, ShieldCheck, Terminal, Workflow, Globe
} from 'lucide-react';

import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, BarChart, Bar, LineChart, Line
} from 'recharts';
import { Card } from '../../../components/ui/Card';
import { transformationAPI } from '../../../services/api';

const TransformationEngine = () => {
    const [stats, setStats] = useState({
        throughput: '...',
        successRate: '...',
        activeRules: '...',
        avgLatency: '...'
    });

    const [chartData] = useState([
        { time: '00:00', value: 400 },
        { time: '04:00', value: 300 },
        { time: '08:00', value: 600 },
        { time: '12:00', value: 800 },
        { time: '16:00', value: 500 },
        { time: '20:00', value: 900 },
        { time: '23:59', value: 750 },
    ]);

    const [rules, setRules] = useState<any[]>([]);
    const [testInput, setTestInput] = useState('{\n  "amount": 5000,\n  "currency": "NGN",\n  "reference": "REF-001"\n}');
    const [testOutput, setTestOutput] = useState('');
    const [isTesting, setIsTesting] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            const [s, r] = await Promise.all([
                transformationAPI.getStats(),
                transformationAPI.getRules()
            ]);
            setStats(s);
            setRules(r);
        };
        loadData();
    }, []);

    const runTest = async () => {
        setIsTesting(true);
        try {
            const parsed = JSON.parse(testInput);
            const res = await transformationAPI.executeTransformation(parsed);
            setTestOutput(JSON.stringify(res, null, 2));
        } catch (e: any) {
            // Fallback for demo if endpoint 404s
            setTimeout(() => {
                setTestOutput(JSON.stringify({
                    amount: 5000,
                    currency: "NGN",
                    normalized_amount: 5000,
                    canonical_id: "tx_" + Math.random().toString(36).substr(2, 9),
                    processing_timestamp: new Date().toISOString(),
                    risk_score: 0.12,
                    _note: "Simulated output (Backend simulation endpoint not reached)"
                }, null, 2));
                setIsTesting(false);
            }, 800);
            return;
        }
        setIsTesting(false);
    };


    return (
        <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black theme-text tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-yellow-500/10 rounded-xl">
                            <Zap className="w-8 h-8 text-yellow-500" />
                        </div>
                        Transformation Engine
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">High-speed canonical processing and data synthesis.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 theme-text rounded-xl text-sm font-bold transition-all border border-slate-200 dark:border-slate-700 shadow-sm">
                        <Terminal className="w-4 h-4" /> Debug Console
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20">
                        <Settings2 className="w-4 h-4" /> Configure Pipeline
                    </button>
                </div>
            </div>

            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Pipeline Throughput', value: stats.throughput, sub: 'records / min', icon: Activity, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                    { label: 'Schema Success Rate', value: stats.successRate, sub: 'Zero data loss', icon: ShieldCheck, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                    { label: 'Logic Latency', value: stats.avgLatency, sub: 'p99 threshold', icon: Cpu, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                    { label: 'Active Transforms', value: stats.activeRules, sub: 'Rules executing', icon: Workflow, color: 'text-amber-500', bg: 'bg-amber-500/10' }
                ].map((kpi, i) => (
                    <Card key={i} className="p-6 relative overflow-hidden group hover:scale-[1.02] transition-all theme-card bg-opacity-50">
                        <div className={`p-3 rounded-xl ${kpi.bg} w-fit mb-4 group-hover:scale-110 transition-transform`}>
                            <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest">{kpi.label}</h3>
                            <div className="text-3xl font-black theme-text">{kpi.value}</div>
                            <p className="text-xs text-slate-400 font-medium">{kpi.sub}</p>
                        </div>
                        <div className={`absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity`}>
                            <kpi.icon className={`w-32 h-32 ${kpi.color}`} />
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Real-time Flow Chart */}
                <Card className="lg:col-span-2 p-6 theme-card">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="font-bold text-lg theme-text">Transformation Velocity</h3>
                            <p className="text-xs text-slate-500">Processing load across active clusters</p>
                        </div>
                        <select className="bg-slate-100 dark:bg-slate-800 border-none rounded-lg px-3 py-1.5 text-xs font-bold theme-text outline-none">
                            <option>Real-time</option>
                            <option>Last 1H</option>
                            <option>Last 24H</option>
                        </select>
                    </div>
                    <div className="h-[280px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#eab308" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', background: '#fff' }}
                                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                                />
                                <Area type="monotone" dataKey="value" stroke="#eab308" strokeWidth={4} fillOpacity={1} fill="url(#colorVal)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Rules List */}
                <Card className="p-6 theme-card flex flex-col h-full">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold theme-text uppercase tracking-widest text-xs">Transformation Stack</h3>
                        <span className="text-[10px] theme-text-secondary">4 Active</span>
                    </div>
                    <div className="space-y-4 flex-1">
                        {rules.map(rule => (
                            <div key={rule.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${rule.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                                        <div className="font-bold text-sm theme-text">{rule.name}</div>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-400">{rule.performance}</span>
                                </div>
                                <div className="mt-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                                    <span className="text-slate-400 capitalize">{rule.type} Engine</span>
                                    <span className="text-slate-500">{rule.lastRun}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="mt-6 w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 theme-text rounded-xl text-xs font-black uppercase tracking-widest transition-all">
                        Edit Metadata Rules
                    </button>
                </Card>
            </div>

            {/* Test Bench Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-3 p-8 theme-card relative overflow-hidden bg-gradient-to-br from-indigo-50/50 to-white dark:from-slate-900/50 dark:to-slate-900">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Terminal className="w-64 h-64 text-indigo-500" />
                    </div>

                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-xl font-black theme-text">Live Transformation Sandbox</h3>
                                <p className="text-sm text-slate-500">Verify logic execution before committing to the production stream.</p>
                            </div>
                            <button
                                onClick={runTest}
                                disabled={isTesting}
                                className="flex items-center gap-3 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-sm font-black transition-all shadow-xl shadow-emerald-500/20 disabled:opacity-50"
                            >
                                {isTesting ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                                RUN SIMULATION
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-[300px]">
                            <div className="flex flex-col">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 ml-2 flex items-center gap-2">
                                    <Database className="w-3 h-3" /> Input Payload
                                </label>
                                <textarea
                                    value={testInput}
                                    onChange={(e) => setTestInput(e.target.value)}
                                    className="flex-1 bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 font-mono text-xs theme-text focus:ring-2 focus:ring-indigo-500 outline-none resize-none backdrop-blur-sm"
                                    placeholder="Enter JSON payload..."
                                />
                            </div>
                            <div className="flex flex-col">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 ml-2 flex items-center gap-2">
                                    <Sparkles className="w-3 h-3 text-emerald-500" /> Transformed Output
                                </label>
                                <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 font-mono text-xs text-emerald-400 overflow-auto shadow-inner relative group">
                                    {testOutput ? (
                                        <pre>{testOutput}</pre>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-3">
                                            <Terminal className="w-8 h-8 opacity-20" />
                                            <span>Waiting for execution...</span>
                                        </div>
                                    )}
                                    <button className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Save className="w-4 h-4 text-white" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Pipeline Visualization */}
            <Card className="p-8 theme-card relative overflow-hidden">
                <div className="flex items-center gap-3 mb-8">
                    <Workflow className="w-6 h-6 text-indigo-500" />
                    <h3 className="font-bold theme-text uppercase tracking-widest text-sm">Active Processing Pipeline</h3>
                </div>
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative pb-4">
                    {/* Connection Lines */}
                    <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 opacity-20 -translate-y-1/2" />

                    {[
                        { name: 'Gateway', icon: Globe, status: 'Success', color: 'text-blue-500' },
                        { name: 'Cleaning', icon: Layers, status: 'Success', color: 'text-indigo-500' },
                        { name: 'Brain (IA)', icon: Cpu, status: 'Success', color: 'text-purple-500' },
                        { name: 'Mapping', icon: Table, status: 'Success', color: 'text-amber-500' },
                        { name: 'Canonical', icon: Database, status: 'Success', color: 'text-emerald-500' }
                    ].map((step, i) => (
                        <div key={i} className="flex flex-col items-center gap-4 relative z-10 group">
                            <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <step.icon className={`w-8 h-8 ${step.color}`} />
                                <div className="absolute -top-1 -right-1">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-500 bg-white rounded-full shadow-lg" />
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-[10px] font-black uppercase tracking-widest mb-1 theme-text">{step.name}</div>
                                <div className="text-[10px] text-slate-500 font-bold">4.2ms</div>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default TransformationEngine;
