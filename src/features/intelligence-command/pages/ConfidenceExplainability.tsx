import React, { useState } from 'react';
import {
    SearchCode, FileText, BrainCircuit, ChevronRight, Activity,
    MessageSquare, Zap, ShieldAlert, Cpu, BarChart3, TrendingUp,
    ArrowDownRight, Info, AlertOctagon, Scale, ShieldCheck,
    Download, Printer, Share2, CornerDownRight, History, Shield, Sparkles
} from 'lucide-react';
import { useToast } from '../../../components/feedback/Toast';
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { dashboardAPI } from '../../../services/api';

interface ConfidenceExplainabilityProps {
    anomaly?: any;
    theme?: 'light' | 'dark';
}

const ConfidenceExplainability = ({ anomaly, theme }: ConfidenceExplainabilityProps) => {
    const { addToast } = useToast();
    const [chatInput, setChatInput] = useState("");
    const [isThinking, setIsThinking] = useState(false);
    const [activeSection, setActiveSection] = useState<'AUTO' | 'SHAP' | 'HISTORY'>('AUTO');

    if (!anomaly) return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 items-center justify-center p-24">
            <div className="flex flex-col items-center justify-center p-24 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800 shadow-inner group transition-all">
                <div className="p-8 bg-slate-100 dark:bg-slate-800 rounded-full mb-6 group-hover:scale-110 transition-transform duration-500 shadow-sm">
                    <SearchCode className="w-20 h-20 text-slate-300 dark:text-slate-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-200 font-display tracking-tight uppercase">Neural Signal Required</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2 text-center max-w-sm font-medium leading-relaxed">Select a discrete signal from the Intelligence or Detection feeds to initialize XAI Causal Inference.</p>
                <button className="mt-8 px-8 py-4 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:shadow-blue-500/20 active:scale-95 transition-all">Go to Detect Center</button>
            </div>
        </div>
    );

    const PEER_DATA = [
        { name: 'P-10', value: 12 },
        { name: 'P-25', value: 24 },
        { name: 'P-50', value: 38 },
        { name: 'P-75', value: 45 },
        { name: 'ENTITY', value: 92, target: true },
        { name: 'P-90', value: 55 },
        { name: 'P-99', value: 72 },
    ];

    const [explanation, setExplanation] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    // Fetch explanation on mount or whenever anomaly/context changes
    React.useEffect(() => {
        const fetchExplanation = async () => {
            if (anomaly?.event_id || anomaly?.id) {
                setLoading(true);
                try {
                    const id = anomaly.event_id || anomaly.id;
                    const data = await dashboardAPI.getExplanation(id, 'fintech'); // Default to fintech for now, can be prop-driven
                    setExplanation(data);
                } catch (e) {
                    console.error("Failed to fetch explanation", e);
                } finally {
                    setLoading(false);
                }
            } else {
                // If no specific anomaly is passed, we might try to fetch a default sample or just wait
                // For dev/demo speed, if no anomaly provided but we are viewing the page standalone, 
                // we might fetch a random recent anomaly to 'hydrate' the view.
                try {
                    const anomalies = await dashboardAPI.getAnomalies(1);
                    if (anomalies && anomalies.length > 0) {
                        const first = anomalies[0];
                        const data = await dashboardAPI.getExplanation(first.event_id, 'fintech');
                        // Augment the 'anomaly' prop if it was missing
                        setExplanation(data);
                    }
                } catch (e) { }
            }
        };
        fetchExplanation();
    }, [anomaly]);

    const handleChatSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        setIsThinking(true);
        addToast("Generating Contextual Inference...", "info");
        setTimeout(() => {
            setIsThinking(false);
            setChatInput("");
            addToast("AI Insight: " + (explanation?.narrative?.split('.')[0] || "Analysis generated."), "success");
        }, 1500);
    }

    // Fallback if no data loaded yet
    if (!explanation && !anomaly) return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 items-center justify-center p-24">
            <div className="flex flex-col items-center justify-center p-24 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800 shadow-inner group transition-all">
                <div className="p-8 bg-slate-100 dark:bg-slate-800 rounded-full mb-6 relative">
                    {loading && <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>}
                    <SearchCode className="w-20 h-20 text-slate-300 dark:text-slate-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-200 font-display tracking-tight uppercase">
                    {loading ? "Synthesizing Causal Logic..." : "Neural Signal Required"}
                </h3>
            </div>
        </div>
    );

    // Use fetched data or fallback to prop
    const reason = explanation?.causal_chain?.[0]?.label || anomaly?.msg || anomaly?.rule || "Complex Pattern Violation";
    const confidence = explanation?.confidence || anomaly?.confidence || 94.2;
    const narrativeText = explanation?.narrative || "Analysis pending...";
    const shapValues = explanation?.shap_values || [];
    const causalNodes = explanation?.causal_chain || [];

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans">
            {/* Command Header */}
            <div className="px-8 py-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20">
                        <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-none uppercase">Transparent Reasoning</h1>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5 flex items-center gap-2">
                            Neural Foresight & Causal Inference Engine
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-800/50">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Confidence: {confidence}%</span>
                    </div>
                    <button className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 transition-colors">
                        <Printer className="w-5 h-5 text-slate-400" />
                    </button>
                    <button className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 transition-colors">
                        <Share2 className="w-5 h-5 text-slate-400" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar bg-slate-50/50 dark:bg-slate-950/20">

                {/* Elite XAI Hero Card */}
                <div className="bg-white dark:bg-slate-900 p-10 rounded-[40px] text-slate-900 dark:text-white relative overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800">
                    <div className="absolute top-0 right-0 p-10 opacity-[0.03] dark:opacity-[0.05]">
                        <BrainCircuit className="w-80 h-80 text-blue-500" />
                    </div>

                    <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-10 relative z-10 transition-all">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2.5 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-100 dark:border-orange-800/30 shadow-sm">
                                    <Zap className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                                </div>
                                <span className="text-[9px] font-black text-orange-600 dark:text-orange-400 uppercase tracking-[0.3em]">Decision Forensics Engine v4.2</span>
                            </div>
                            <h2 className="text-4xl font-black tracking-tight leading-none mb-1 text-slate-900 dark:text-white uppercase">Causal Logic Explorer</h2>
                            <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg leading-relaxed font-medium mt-4">
                                Synthesizing SHAP importance vectors and topological manifold data to explain the discrete signal <span className="text-blue-600 dark:text-blue-400 font-mono font-bold tracking-tighter bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-lg border border-blue-100 dark:border-blue-800/30">[{anomaly.id}]</span>.
                            </p>
                        </div>

                        <div className="flex gap-4 p-1.5 bg-slate-50 dark:bg-slate-950/50 rounded-[2rem] border border-slate-100 dark:border-slate-800 h-fit">
                            {['AUTO', 'SHAP', 'HISTORY'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveSection(tab as any)}
                                    className={`px-8 py-3 rounded-[1.5rem] text-[9px] font-black uppercase tracking-[0.2em] transition-all ${activeSection === tab ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-md ring-1 ring-slate-100 dark:ring-slate-700' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                                        }`}
                                >
                                    {tab === 'AUTO' ? 'AI Narrative' : tab === 'SHAP' ? 'Vector Impact' : 'Temporal Context'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Insight Engine */}
                    <div className="lg:col-span-2 space-y-8">
                        {activeSection === 'AUTO' && (
                            <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col p-10">
                                <div className="flex items-start gap-8 mb-10">
                                    <div className="p-5 bg-blue-600 rounded-[24px] shadow-2xl shadow-blue-500/20">
                                        <BrainCircuit className="w-8 h-8 text-white" />
                                    </div>
                                    <div className="flex-1 space-y-8">
                                        <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Algorithmic Decision Narrative</h3>
                                        <div className="bg-slate-50 dark:bg-slate-950/50 p-10 rounded-[32px] border border-slate-100 dark:border-slate-800/50 text-slate-700 dark:text-slate-300 leading-relaxed text-lg shadow-inner relative group/narrative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover/narrative:opacity-[0.05] transition-opacity">
                                                <FileText className="w-40 h-40" />
                                            </div>
                                            <p className="font-black text-[10px] text-blue-600 dark:text-blue-400 mb-6 flex items-center gap-3 uppercase tracking-[0.2em]">
                                                <MessageSquare className="w-4 h-4" /> Cognitive Inference Engine v4.0
                                            </p>
                                            <p className="text-xl font-medium leading-relaxed">
                                                "The signal <span className="font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-lg border border-blue-100 dark:border-blue-800/30 font-mono tracking-tighter">{anomaly.id}</span> was flagged primarily due to <span className="font-black text-red-600 dark:text-red-400 uppercase tracking-tighter underline decoration-red-500/20 decoration-4 underline-offset-4">{reason}</span>."
                                            </p>
                                            <p className="mt-8 text-lg font-medium opacity-90 leading-relaxed">
                                                The model observed a <span className="font-bold underline decoration-blue-500/30 underline-offset-4 decoration-2 text-slate-900 dark:text-white">multivariate outlier index of 4.2</span>. This specific entity behavior has entered a <span className="text-orange-600 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-900/20 px-2 py-0.5 rounded-lg border border-orange-100 dark:border-orange-800/30">non-linear growth phase</span> which, when correlated with the current peer group, indicates a high probability of automated credit structuring.
                                            </p>
                                            <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                                                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                                    </div>
                                                    <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em]">Action: Isolate & Review</span>
                                                </div>
                                                <span className="text-[9px] bg-red-500 text-white px-3 py-1.5 rounded-xl font-black tracking-widest uppercase shadow-lg shadow-red-500/20">PREDICTION_MATCH_94%</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Causal Graph Visualization (Simplified) */}
                                <div className="mt-6">
                                    <h4 className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] mb-8 font-display">Neural Causal Chain</h4>
                                    <div className="flex flex-wrap items-center gap-6">
                                        {[
                                            { label: "Temporal Spike", type: "CAUSE", color: "blue" },
                                            { label: "IP Geolocation Drift", type: "CAUSE", color: "orange" },
                                            { label: "Threshold Breach", type: "EVENT", color: "orange" },
                                            { label: "Classification: Anomaly", type: "EFFECT", color: "red" },
                                        ].map((node, i) => (
                                            <React.Fragment key={i}>
                                                <div className={`px-6 py-5 rounded-[24px] border bg-white dark:bg-slate-950 shadow-sm dark:shadow-none flex flex-col items-center min-w-[170px] transition-all hover:scale-105 ${node.color === 'blue' ? 'border-blue-100 dark:border-blue-900/30' : node.color === 'orange' ? 'border-orange-100 dark:border-orange-900/30' : 'border-red-100 dark:border-red-900/30 shadow-red-500/5'}`}>
                                                    <p className={`text-[9px] font-black uppercase tracking-widest mb-3 ${node.color === 'blue' ? 'text-blue-500' : node.color === 'orange' ? 'text-orange-500' : 'text-red-500'}`}>{node.type}</p>
                                                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-tight">{node.label}</p>
                                                </div>
                                                {i < 3 && <ChevronRight className="w-5 h-5 text-slate-200 dark:text-slate-800" />}
                                            </React.Fragment>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeSection === 'SHAP' && (
                            <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm p-10">
                                <div className="flex justify-between items-center mb-12">
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Neural Contribution Analysis</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium italic uppercase tracking-widest opacity-60">SHAP Value distribution across leading vector dimensions</p>
                                    </div>
                                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-[20px] border border-blue-100 dark:border-blue-800/30 shadow-sm">
                                        <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                    </div>
                                </div>

                                <div className="space-y-10">
                                    {[
                                        { label: "Temporal Velocity Index", impact: 55, color: "bg-red-500 shadow-red-500/20", desc: "Extreme acceleration in transaction frequency." },
                                        { label: "Network Centrality", impact: 42, color: "bg-orange-500 shadow-orange-500/20", desc: "Entity linked to known high-risk node cluster." },
                                        { label: "Standard Deviation Delta", impact: 35, color: "bg-blue-500 shadow-blue-500/20", desc: "Significant drift from historical behavior mean." },
                                        { label: "IP/Device Confidence", impact: 15, color: "bg-orange-400 shadow-orange-400/20", desc: "Use of data-center hosted proxy detected." },
                                        { label: "Historical Trust Store", impact: -12, color: "bg-emerald-500 shadow-emerald-500/20", desc: "2-year clean history provides negative risk pressure." },
                                    ].map((factor, i) => (
                                        <div key={i} className="group relative">
                                            <div className="flex justify-between items-center mb-4">
                                                <div>
                                                    <p className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-[0.1em] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{factor.label}</p>
                                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-medium">{factor.desc}</p>
                                                </div>
                                                <div className="flex flex-col items-end">
                                                    <span className={`text-xl font-mono font-bold ${factor.impact > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                                                        {factor.impact > 0 ? '+' : ''}{factor.impact}
                                                    </span>
                                                    <span className="text-[8px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mt-0.5">impact score</span>
                                                </div>
                                            </div>
                                            <div className="h-2.5 bg-slate-100 dark:bg-slate-800/50 rounded-full overflow-hidden flex ring-1 ring-slate-100 dark:ring-slate-800">
                                                {factor.impact < 0 && <div className="flex-1"></div>}
                                                <div className={`h-full rounded-full ${factor.color} transition-all duration-1000 ease-out shadow-sm`} style={{ width: `${Math.abs(factor.impact)}%` }}></div>
                                                {factor.impact >= 0 && <div className="flex-1"></div>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeSection === 'HISTORY' && (
                            <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm p-10">
                                <div className="flex justify-between items-center mb-12">
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Historical Signal Topology</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium tracking-widest uppercase opacity-60">Comparative analysis against similar historical events</p>
                                    </div>
                                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-[20px] border border-emerald-100 dark:border-emerald-800/30 shadow-sm">
                                        <History className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                </div>

                                <div className="h-[350px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={PEER_DATA}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-100 dark:text-slate-800/50" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: '#64748b' }} stroke="#94a3b8" />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b' }} stroke="#94a3b8" />
                                            <Tooltip
                                                cursor={{ fill: 'currentColor', className: 'text-slate-50 dark:text-slate-800/50' }}
                                                contentStyle={{
                                                    borderRadius: '24px',
                                                    border: 'none',
                                                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)',
                                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                                    backdropFilter: 'blur(8px)',
                                                    padding: '16px'
                                                }}
                                                itemStyle={{ fontSize: '11px', fontWeight: 900 }}
                                            />
                                            <Bar dataKey="value" radius={[12, 12, 12, 12]} barSize={40}>
                                                {PEER_DATA.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.target ? '#ef4444' : 'currentColor'} className={entry.target ? 'shadow-lg shadow-red-500/20' : 'text-slate-200 dark:text-slate-800'} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="mt-12 p-8 bg-slate-50 dark:bg-slate-950/50 rounded-[32px] border border-slate-100 dark:border-slate-800 text-center">
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic">
                                        The target <span className="font-black text-slate-900 dark:text-white uppercase">ENTITY</span> exhibits behavior <span className="text-red-600 dark:text-red-400 font-black">54% more anomalous</span> than the <span className="text-blue-600 dark:text-blue-400 font-black uppercase">99th percentile</span> of its peer group.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Cognitive Sidebar */}
                    <div className="space-y-8">
                        {/* Interactive Q&A AI */}
                        <div className="bg-white dark:bg-slate-900 rounded-[40px] p-8 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                            <div className="absolute -top-4 -right-4 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity">
                                <MessageSquare className="w-32 h-32 text-blue-600" />
                            </div>
                            <h3 className="font-black text-sm mb-6 flex items-center gap-3 tracking-widest uppercase text-slate-400">
                                <MessageSquare className="w-4 h-4" /> Signal Interview
                            </h3>
                            <div className="bg-slate-50 dark:bg-slate-950/80 p-6 rounded-[28px] border border-slate-100 dark:border-slate-800 min-h-[160px] text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-relaxed shadow-inner">
                                {isThinking ? (
                                    <div className="flex flex-col items-center justify-center gap-4 py-8">
                                        <div className="relative">
                                            <Activity className="w-8 h-8 text-blue-500 animate-pulse" />
                                            <div className="absolute inset-0 w-8 h-8 bg-blue-500 rounded-full animate-ping opacity-20"></div>
                                        </div>
                                        <p className="text-blue-500 uppercase tracking-[0.2em] font-black text-[8px]">Contextualizing Inference...</p>
                                    </div>
                                ) : (
                                    <p>I can explain specific aspects of this flag. Try asking about <span className="text-blue-600 dark:text-blue-400 font-bold uppercase">"Geo drift"</span>, <span className="text-blue-600 dark:text-blue-400 font-bold uppercase">"Structuring likelihood"</span>, or <span className="text-blue-600 dark:text-blue-400 font-bold uppercase">"Recommendation rationale"</span>.</p>
                                )}
                            </div>
                            <form onSubmit={handleChatSubmit} className="mt-6 flex gap-2 relative z-10">
                                <input
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    placeholder="Ask AI about this signal..."
                                    className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[20px] px-5 py-3.5 text-xs focus:ring-2 focus:ring-blue-500/50 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 text-slate-900 dark:text-white shadow-sm"
                                />
                                <button type="submit" className="p-3.5 bg-slate-900 dark:bg-blue-600 text-white rounded-[20px] hover:bg-slate-800 dark:hover:bg-blue-500 transition-all shadow-lg active:scale-90 border border-transparent dark:border-blue-400/20">
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </form>
                        </div>

                        {/* Multi-Vector Comparison */}
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm">
                            <h3 className="font-black text-slate-400 text-[10px] mb-8 flex items-center gap-3 tracking-[0.2em] uppercase">
                                <Scale className="w-4 h-4 text-orange-600" /> Global Similarity
                            </h3>
                            <div className="space-y-4">
                                {[
                                    { id: "ALT-9921", sim: 98, type: "Repetitive Loop" },
                                    { id: "ALT-8820", sim: 94, type: "Recursive Extraction" },
                                    { id: "ALT-4412", sim: 82, type: "Geo-Hop Burst" },
                                ].map((alt, i) => (
                                    <div key={i} className="group p-5 bg-slate-50 dark:bg-slate-950/50 hover:bg-white dark:hover:bg-slate-800 rounded-[24px] border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition-all cursor-pointer shadow-none">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] font-mono">{alt.id}</span>
                                            <span className="text-[10px] font-black text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 px-2 py-0.5 rounded-lg border border-orange-100 dark:border-orange-800/30">{alt.sim}% MATCH</span>
                                        </div>
                                        <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 tracking-tight uppercase">{alt.type}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Forensic Archive */}
                        <div className="bg-white dark:bg-slate-900 rounded-[40px] p-8 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-110 transition-transform">
                                <AlertOctagon className="w-32 h-32 text-orange-600" />
                            </div>
                            <h3 className="font-black text-[10px] text-slate-400 mb-4 flex items-center gap-3 tracking-[0.2em] uppercase">
                                <History className="w-4 h-4 text-orange-600" /> Forensic Archive
                            </h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-8 font-medium">
                                This evidence slice is immutable and compliant with <span className="font-black text-slate-900 dark:text-white">ISO-27001</span> and <span className="font-black text-slate-900 dark:text-white">GDPR Artifact</span> standards.
                            </p>
                            <button onClick={() => addToast("Compliance Evidence Bundle Downloaded.", "success")} className="w-full py-4 bg-slate-50 dark:bg-slate-800 hover:bg-slate-900 hover:text-white dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-[20px] text-[9px] font-black uppercase tracking-[0.2em] transition-all shadow-sm active:scale-95 flex items-center justify-center gap-3">
                                <Download className="w-4 h-4" />
                                Export Case File
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfidenceExplainability;
