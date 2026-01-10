import React, { useState, useEffect } from 'react';
import {
    Activity, BrainCircuit, Network, GitBranch, Zap, Play,
    BarChart3, MoveRight, Layers, Fingerprint, RefreshCw, Smartphone, Globe, Clock, ShieldCheck,
    Cpu, PlayCircle, Users, CheckCircle2, TrendingUp, SearchCode, Database, Settings2, AlertCircle, Info, FastForward, RotateCcw, Gauge, X
} from 'lucide-react';
import { useToast } from '../../../components/feedback/Toast';
import { dashboardAPI } from '../../../services/api';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';

const SimulationModal: React.FC<{
    onClose: () => void;
    onRun: (params: any) => void;
    onCommit: (params: any) => void;
    isRunning: boolean;
    params: any;
    setParams: (params: any) => void;
}> = ({ onClose, onRun, onCommit, isRunning, params, setParams }) => {

    const handleChange = (key: string, value: number | string) => {
        setParams({ ...params, [key]: value });
    };

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 border dark:border-slate-800">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                    <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
                        <Activity className="w-5 h-5 text-orange-500" /> Hyperparameter Tuning
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-8 space-y-8">
                    {/* Learning Rate */}
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Learning Rate (Log)</label>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">{params.learning_rate.toFixed(4)}</span>
                        </div>
                        <input
                            type="range" min="-5" max="-1" step="0.1"
                            value={Math.log10(params.learning_rate)}
                            onChange={(e) => handleChange('learning_rate', Math.pow(10, parseFloat(e.target.value)))}
                            className="w-full accent-orange-500 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between mt-1 text-[9px] text-slate-400 font-bold uppercase">
                            <span>1e-5</span>
                            <span>Stable (1e-3)</span>
                            <span>1e-1</span>
                        </div>
                    </div>

                    {/* Batch Size */}
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Batch Size</label>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">{params.batch_size}</span>
                        </div>
                        <input
                            type="range" min="8" max="128" step="8"
                            value={params.batch_size}
                            onChange={(e) => handleChange('batch_size', parseInt(e.target.value))}
                            className="w-full accent-orange-500 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between mt-1 text-[9px] text-slate-400 font-bold uppercase">
                            <span>8</span>
                            <span>64</span>
                            <span>128</span>
                        </div>
                    </div>

                    {/* Epochs */}
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Epochs</label>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">{params.epochs}</span>
                        </div>
                        <input
                            type="range" min="5" max="50" step="5"
                            value={params.epochs}
                            onChange={(e) => handleChange('epochs', parseInt(e.target.value))}
                            className="w-full accent-orange-500 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>

                    {/* Dropout */}
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Dropout (Regularization)</label>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">{params.dropout.toFixed(2)}</span>
                        </div>
                        <input
                            type="range" min="010" max="0.8" step="0.1"
                            value={params.dropout}
                            onChange={(e) => handleChange('dropout', parseFloat(e.target.value))}
                            className="w-full accent-orange-500 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>

                    {/* Deployment Mode */}
                    <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase block">Deployment Target</span>
                            <span className={`text-sm font-bold ${params.deploy_mode === 'LIVE' ? 'text-emerald-600 dark:text-emerald-400' : 'text-purple-600 dark:text-purple-400'}`}>
                                {params.deploy_mode === 'LIVE' ? 'Production Cluster (Live)' : 'Shadow Mode (A/B Test)'}
                            </span>
                        </div>
                        <div className="flex bg-white dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
                            <button
                                onClick={() => handleChange('deploy_mode', 'LIVE')}
                                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${params.deploy_mode === 'LIVE' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                                    }`}
                            >
                                LIVE
                            </button>
                            <button
                                onClick={() => handleChange('deploy_mode', 'SHADOW')}
                                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${params.deploy_mode === 'SHADOW' ? 'bg-purple-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                                    }`}
                            >
                                SHADOW
                            </button>
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-5 py-3 font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors text-sm">
                        Cancel
                    </button>
                    <button
                        onClick={() => onRun(params)}
                        disabled={isRunning}
                        className="px-5 py-3 bg-white dark:bg-slate-800 border-2 border-orange-500 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 font-bold rounded-xl transition-all flex items-center gap-2 text-sm"
                    >
                        {isRunning ? <Activity className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                        Visualize
                    </button>
                    <button
                        onClick={() => onCommit(params)}
                        disabled={isRunning}
                        className="px-5 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg shadow-orange-500/30 transition-all flex items-center gap-2 text-sm"
                    >
                        {isRunning ? <Activity className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                        Commit & Train
                    </button>
                </div>
            </div>
        </div>
    );
};

export const NeuralIntelligence = ({ stats: propStats, theme }: { stats?: any, theme?: 'light' | 'dark' }) => {
    const { addToast } = useToast();
    const [stats, setStats] = useState<any>(propStats || {});
    const [loading, setLoading] = useState(true);
    const [healthStats, setHealthStats] = useState<any>(null);
    const [graphData, setGraphData] = useState<any>(null);

    // Tab State
    const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'GRAPH' | 'HEALTH'>('OVERVIEW');

    const [isRetraining, setIsRetraining] = useState(false);
    const [activeLayer, setActiveLayer] = useState<number | null>(null);

    // Simulation State
    const [showSimModal, setShowSimModal] = useState(false);
    const [isSimulating, setIsSimulating] = useState(false);
    const [simResults, setSimResults] = useState<any>(null);
    const [simParams, setSimParams] = useState({
        learning_rate: 0.001,
        batch_size: 32,
        epochs: 10,
        dropout: 0.2,
        deploy_mode: "LIVE"
    });

    const refreshStats = async () => {
        try {
            const data = await dashboardAPI.getLearnStats();
            setStats(data);

            if (activeTab === 'HEALTH') {
                try {
                    const hData = await dashboardAPI.getModelHealth();
                    setHealthStats(hData);
                } catch (e) {
                    console.error("Health fetch failed", e);
                }
            }
            if (activeTab === 'GRAPH') {
                try {
                    const gData = await dashboardAPI.getGraphIntelligence();
                    setGraphData(gData);
                } catch (e) {
                    console.error("Graph fetch failed", e);
                }
            }
        } catch (e) {
            console.error("Failed to fetch learn stats", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshStats();
    }, [activeTab]);

    useEffect(() => {
        refreshStats();
        const interval = setInterval(refreshStats, 30000); // Auto-refresh every 30s
        return () => clearInterval(interval);
    }, []);

    const handlePromoteModel = async () => {
        try {
            setIsRetraining(true);
            await dashboardAPI.promoteModel();
            await refreshStats();
            setActiveTab('OVERVIEW');
            alert("Shadow model promoted to production successfully!");
        } catch (err) {
            console.error("Promotion failed:", err);
            alert("Failed to promote model.");
        } finally {
            setIsRetraining(false);
        }
    };

    const handleRetrain = async () => {
        setIsRetraining(true);
        addToast("Initiating Neural Retraining: Model Engine v4.2.1", "info");
        try {
            await dashboardAPI.triggerRetrain();
            setTimeout(() => {
                setIsRetraining(false);
                addToast("Retraining Complete: Weights optimized and synced to production cluster.", "success");
                refreshStats();
            }, 3000); // Simulated delay for visual impact
        } catch (e) {
            setIsRetraining(false);
            addToast("Retraining Failed: Could not connect to training cluster.", "error");
        }
    };

    const handleCommitSimulation = async (params: any) => {
        setIsSimulating(true);
        try {
            await dashboardAPI.commitSimulation(params);
            setShowSimModal(false);
            setSimResults(null); // Clear simulation overlay to show real data
            addToast("Model Committed: New version deployed to production.", "success");

            // Short delay to allow backend to process commit
            setTimeout(() => {
                refreshStats();
            }, 1000);
        } catch (e) {
            addToast("Commit Failed: Could not update registry.", "error");
        } finally {
            setIsSimulating(false);
        }
    };

    const handleRunSimulation = async (params: any) => {
        setIsSimulating(true);
        try {
            const result = await dashboardAPI.triggerSimulation(params);
            setSimResults(result); // { projected_accuracy, projected_loss, convergence_data }
            setShowSimModal(false);
            addToast("Simulation Complete: Projected convergence data overlay applied.", "success");
        } catch (e) {
            addToast("Simulation Failed: Calculation engine unreachable.", "error");
        } finally {
            setIsSimulating(false);
        }
    }

    const entities = stats?.entitiesProfiled ?? 0;
    const baselines = stats?.baselinesActive ?? 0;
    const accuracy = stats?.modelAccuracy ?? "0.00%";
    const loss = stats?.trainingLoss ?? "0.000000";
    const features = stats?.featureImportance ?? [];
    const versions = stats?.versionHistory ?? [];
    const neuralThroughput = stats?.neuralThroughput ?? "0";

    // Merge real convergence data with simulated overlay if available
    let chartData = stats?.convergenceData ?? [];

    if (simResults && simResults.convergence_data) {
        chartData = simResults.convergence_data.map((simPoint: any) => {
            // Find matching real point if exists
            const realPoint = (stats?.convergenceData ?? []).find((p: any) => p.epoch === simPoint.epoch);
            return {
                epoch: simPoint.epoch,
                accuracy: realPoint ? realPoint.accuracy : null, // Show gap if real didn't reach this far
                loss: realPoint ? realPoint.loss : null,
                simulated_accuracy: simPoint.accuracy,
                simulated_loss: simPoint.loss
            };
        });
    }

    return (
        <div className="space-y-6">
            {showSimModal && (
                <SimulationModal
                    onClose={() => setShowSimModal(false)}
                    onRun={handleRunSimulation}
                    onCommit={handleCommitSimulation}
                    isRunning={isSimulating}
                    params={simParams}
                    setParams={setSimParams}
                />
            )}

            {/* Navigation Tabs */}
            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 mb-6">
                {['OVERVIEW', 'GRAPH', 'HEALTH'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`px-6 py-3 font-bold text-xs tracking-widest transition-all border-b-2 ${activeTab === tab
                            ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/10'
                            : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
                            }`}
                    >
                        {tab === 'OVERVIEW' && 'SYSTEM OVERVIEW'}
                        {tab === 'GRAPH' && 'GRAPH INTELLIGENCE'}
                        {tab === 'HEALTH' && 'MODEL HEALTH'}
                    </button>
                ))}
            </div>

            {/* --- GRAPH INTELLIGENCE VIEW --- */}
            {activeTab === 'GRAPH' && (
                <div className="animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-2xl overflow-hidden relative min-h-[600px] border border-slate-200 dark:border-slate-800 flex flex-col">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <Network className="w-96 h-96 text-emerald-500" />
                        </div>

                        <div className="flex justify-between items-start z-10 mb-8">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
                                    <Network className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                                    Money Mule Detection Graph
                                </h2>
                                <p className="text-slate-500 dark:text-slate-400 max-w-xl">
                                    Visualizing high-velocity transaction clusters. <span className="text-emerald-600 dark:text-emerald-400 font-bold">Pulsing nodes</span> indicate hubs with anomalous flow volume.
                                </p>
                            </div>
                            <div className="flex gap-4">
                                <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                    <span className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase block">Active Nodes</span>
                                    <span className="text-xl font-mono text-slate-900 dark:text-white font-bold">{graphData?.nodes?.length || 0}</span>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                    <span className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase block">Risk Links</span>
                                    <span className="text-xl font-mono text-slate-900 dark:text-white font-bold">{graphData?.links?.length || 0}</span>
                                </div>
                            </div>
                        </div>

                        {/* Graph Canvas */}
                        <div className="flex-1 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 relative overflow-hidden flex items-center justify-center p-4">
                            {!graphData ? (
                                <div className="flex flex-col items-center gap-4">
                                    <Activity className="w-8 h-8 text-emerald-500 animate-spin" />
                                    <span className="text-slate-400 font-mono text-sm">Tracing transaction flows...</span>
                                </div>
                            ) : (
                                <div className="grid grid-cols-4 gap-4 w-full h-full overflow-y-auto content-start">
                                    {/* Visualize Nodes as Cards for now (Simpler than D3) */}
                                    {graphData.nodes.map((node: any, i: number) => (
                                        <div key={i} className={`p-4 rounded-xl border transition-all hover:scale-105 cursor-pointer ${node.risk_score > 50
                                            ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/20'
                                            : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 shadow-sm'
                                            }`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${node.risk_score > 50 ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                                    }`}>
                                                    {node.type === 'hub' ? 'H' : 'E'}
                                                </div>
                                                <span className={`text-xs font-mono font-bold ${node.risk_score > 50 ? 'text-red-600 dark:text-red-400' : 'text-slate-400 dark:text-slate-500'}`}>
                                                    RISK: {node.risk_score}%
                                                </span>
                                            </div>
                                            <p className="font-mono text-xs text-slate-700 dark:text-slate-300 truncate mb-1" title={node.id}>{node.id}</p>
                                            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                                                <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, node.value * 5)}%` }}></div>
                                            </div>
                                            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">{node.value} Interactions</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODEL HEALTH VIEW --- */}
            {activeTab === 'HEALTH' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in zoom-in-95 duration-300">
                    {/* Drift Monitor */}
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-5">
                            <RotateCcw className="w-40 h-40 text-orange-500" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-orange-500" /> Data Drift Monitor
                        </h3>

                        <div className="flex flex-col items-center justify-center py-8">
                            <div className="relative">
                                <svg className="w-48 h-48 transform -rotate-90">
                                    <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100 dark:text-slate-800" />
                                    <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent"
                                        strokeDasharray={2 * Math.PI * 88}
                                        strokeDashoffset={2 * Math.PI * 88 * (1 - (healthStats?.drift_score || 0) / 100)}
                                        className={`${(healthStats?.drift_score || 0) > 30 ? 'text-red-500' : 'text-emerald-500'} transition-all duration-1000`}
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-4xl font-black text-slate-900 dark:text-white">{healthStats?.drift_score || 0}%</span>
                                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Drift</span>
                                </div>
                            </div>

                            <div className="mt-8 text-center">
                                <span className={`inline-block px-4 py-2 rounded-full font-bold text-sm ${(healthStats?.drift_score || 0) > 30
                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50'
                                    : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
                                    }`}>
                                    STATUS: {healthStats?.status || 'ANALYZING...'}
                                </span>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mt-4 max-w-xs mx-auto">
                                    Measures deviation between specific training profile baselines and live transaction volume distributions.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Shadow Model Card */}
                    <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 relative overflow-hidden">
                        <div className="absolute -bottom-10 -right-10 p-6 opacity-5">
                            <ShieldCheck className="w-64 h-64 text-purple-600" />
                        </div>

                        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-purple-600" /> Shadow Model (Challenger)
                        </h3>

                        {healthStats?.shadow_comparison ? (
                            <div className="space-y-6 relative z-10">
                                <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 backdrop-blur-sm shadow-inner">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Active Challenger</span>
                                        <span className="text-xs font-mono text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 px-2 py-1 rounded border border-purple-100 dark:border-purple-800">{healthStats.shadow_comparison.version}</span>
                                    </div>

                                    <div className="flex items-end gap-2 mb-2">
                                        <span className="text-4xl font-bold text-slate-900 dark:text-white">{healthStats.shadow_comparison.accuracy}%</span>
                                        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mb-1">+{healthStats.shadow_comparison.accuracy_delta}%</span>
                                    </div>
                                    <span className="text-xs text-slate-500 dark:text-slate-400">Projected Accuracy vs Live Model</span>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm">
                                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase block mb-1">FP Reduction</span>
                                        <span className="text-xl font-bold text-slate-900 dark:text-white">-{healthStats.shadow_comparison.false_positives_reduction}</span>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm">
                                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase block mb-1">Status</span>
                                        <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase bg-purple-50 dark:bg-purple-900/30 px-2 py-1 inline-block rounded border border-purple-100 dark:border-purple-800">Collecting Data</span>
                                    </div>
                                </div>

                                <button
                                    onClick={handlePromoteModel}
                                    className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2"
                                >
                                    <Zap className="w-4 h-4" /> Promote to Live
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 text-center">
                                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                                    <ShieldCheck className="w-8 h-8 text-slate-600" />
                                </div>
                                <h4 className="font-bold text-lg mb-2">No Shadow Model Active</h4>
                                <p className="text-slate-400 text-sm max-w-xs">
                                    Deploy a model to "Shadow Mode" via the Simulation Engine to compare performance against production safely.
                                </p>
                                <button
                                    onClick={() => { setActiveTab('OVERVIEW'); setShowSimModal(true); }}
                                    className="mt-6 text-purple-400 hover:text-purple-300 text-xs font-bold uppercase tracking-widest underline underline-offset-4"
                                >
                                    Start Simulation
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Advanced AI Header (OVERVIEW ONLY) */}
            {activeTab === 'OVERVIEW' && (
                <>
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl text-slate-900 dark:text-white relative overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 transition-all duration-300 hover:shadow-[0_20px_50px_-12px_rgba(16,185,129,0.2)] hover:border-emerald-500/50 hover:-translate-y-1">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <BrainCircuit className="w-80 h-80 text-emerald-500" />
                        </div>

                        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-8 relative z-10">
                            <div className="flex-1">
                                <div className="flex items-center gap-4 mb-3">
                                    <div className="p-2 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 backdrop-blur-md">
                                        <Cpu className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold font-display tracking-tight text-slate-900 dark:text-white">Neural Intelligence Command</h2>
                                        <p className="text-emerald-600 dark:text-emerald-400 font-mono text-[10px] uppercase tracking-widest font-bold">Autoflow Engine v4.2.1 High-Availability</p>
                                    </div>
                                </div>
                                <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-sm leading-relaxed">
                                    Continuous behavioral learning is establishing synthetic baselines across <span className="text-slate-900 dark:text-white font-bold">{entities.toLocaleString()}</span> entity profiles.
                                    The model is self-tuning weights via <span className="text-emerald-600 dark:text-emerald-400 underline underline-offset-4">Federated Gradient Descent</span>.
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={() => setShowSimModal(true)}
                                    className={`px-6 py-4 rounded-2xl font-bold flex items-center gap-3 transition-all border ${simResults ? 'bg-orange-600/10 border-orange-500/50 text-orange-600' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                                        }`}
                                >
                                    <Settings2 className="w-5 h-5" />
                                    {simResults ? 'Simulation Active' : 'Hyperparameter Sim'}
                                </button>
                                <button
                                    onClick={handleRetrain}
                                    disabled={isRetraining}
                                    className={`px-8 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-2xl transition-all active:scale-95 ${isRetraining
                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                        : 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-emerald-500/20 border border-emerald-400/20'
                                        }`}
                                >
                                    {isRetraining ? <Activity className="w-5 h-5 animate-spin" /> : <PlayCircle className="w-5 h-5" />}
                                    {isRetraining ? 'Retraining Weights...' : 'Trigger Neural Retrain'}
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mt-16 pt-10 border-t border-slate-200 dark:border-slate-800">
                            <div>
                                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em] mb-2 flex items-center gap-2">
                                    <Users className="w-4 h-4 text-emerald-500 dark:text-emerald-400" /> Profiling Entity Load
                                </p>
                                <p className="text-3xl font-mono font-bold tracking-tighter text-slate-900">{entities.toLocaleString()}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                    Establishing {baselines.toLocaleString()} dynamic baselines
                                </p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em] mb-2 flex items-center gap-2 border-l-2 border-emerald-500/30 pl-3">
                                    <ShieldCheck className="w-4 h-4 text-emerald-500 dark:text-emerald-400" /> System Precision
                                </p>
                                <div className="flex flex-col pl-3">
                                    <p className={`text-3xl font-mono font-bold tracking-tighter ${simResults ? 'text-orange-500' : 'text-emerald-600'}`}>
                                        {simResults ? `${simResults.projected_accuracy}%` : accuracy}
                                    </p>
                                    {simResults && (
                                        <p className="text-xs text-slate-400 line-through decoration-slate-300">
                                            Current: {accuracy}
                                        </p>
                                    )}
                                </div>
                                <div className="mt-3 flex items-center gap-2 pl-3">
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-lg border border-emerald-500/30 font-black">+1.2%</span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Confidence Delta</span>
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] mb-2 flex items-center gap-2 border-l-2 border-emerald-500/30 pl-3">
                                    <TrendingUp className="w-4 h-4 text-emerald-500" /> Logarithmic Loss
                                </p>
                                <div className="flex flex-col pl-3">
                                    <p className={`text-3xl font-mono font-bold tracking-tighter ${simResults ? 'text-orange-500' : 'text-emerald-600'}`}>
                                        {simResults ? simResults.projected_loss : loss}
                                    </p>
                                    {simResults && (
                                        <p className="text-xs text-slate-400 line-through decoration-slate-300">
                                            Current: {loss}
                                        </p>
                                    )}
                                </div>
                                <div className="mt-3 flex items-center gap-2 pl-3">
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-lg border border-emerald-500/30 font-black">-0.002</span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Entropy Reduction</span>
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] mb-2 flex items-center gap-2 border-l-2 border-emerald-500/30 pl-3">
                                    <Zap className="w-4 h-4 text-emerald-500" /> Neural Throughput
                                </p>
                                <div className="flex flex-col pl-3">
                                    <p className={`text-3xl font-mono font-bold tracking-tighter ${simResults ? 'text-orange-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                        {simResults ? simResults.projected_throughput : neuralThroughput} <span className="text-xs font-normal text-slate-400 dark:text-slate-500">tps</span>
                                    </p>
                                    {simResults && (
                                        <p className="text-xs text-slate-400 line-through decoration-slate-300">
                                            Current: {neuralThroughput} tps
                                        </p>
                                    )}
                                </div>
                                <div className="mt-3 flex items-center gap-2 pl-3">
                                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Inference Latency: <span className="text-slate-900 dark:text-white font-bold">12ms</span></span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Neural Architecture & Convergence Mapping */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl relative group overflow-hidden transition-all duration-300 hover:shadow-[0_20px_50px_-12px_rgba(16,185,129,0.2)] hover:border-emerald-500/50 hover:-translate-y-1">
                            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                                <BarChart3 className="w-32 h-32 text-emerald-500" />
                            </div>
                            <div className="flex justify-between items-center mb-10">
                                <h3 className="text-slate-900 dark:text-white font-bold text-xl flex items-center gap-3">
                                    <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> Gradient Convergence Flow
                                </h3>
                                <div className="flex gap-2">
                                    {simResults && <span className="text-[10px] font-black bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full border border-orange-500/20">SIMULATED FORECAST</span>}
                                    <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 dark:border-emerald-900/30">REAL-TIME</span>
                                </div>
                            </div>
                            <div className="h-[350px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="colorSim" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} vertical={false} />
                                        <XAxis dataKey="epoch" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: theme === 'dark' ? '1px solid #334155' : '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                            itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: theme === 'dark' ? '#f1f5f9' : '#0f172a' }}
                                        />
                                        <Area type="monotone" dataKey="accuracy" name="Actual Accuracy %" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorAcc)" />
                                        {simResults && (
                                            <>
                                                <Area type="monotone" dataKey="simulated_accuracy" name="Simulated Accuracy %" stroke="#f97316" strokeDasharray="5 5" strokeWidth={3} fillOpacity={1} fill="url(#colorSim)" />
                                            </>
                                        )}
                                        <Line type="monotone" dataKey="loss" name="Entropy Loss" stroke="#10b981" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex justify-center gap-10 mt-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-4 h-4 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                                    <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Training Accuracy</span>
                                </div>
                                {simResults && (
                                    <div className="flex items-center gap-3">
                                        <div className="w-4 h-4 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]"></div>
                                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Simulated</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-3">
                                    <div className="w-6 h-1 bg-emerald-500 border-t border-dashed"></div>
                                    <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Logarithmic Loss</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col relative overflow-hidden transition-all duration-300 hover:shadow-[0_20px_50px_-12px_rgba(16,185,129,0.2)] hover:border-emerald-500/50 hover:-translate-y-1">
                            <div className="absolute -bottom-4 -left-4 p-8 opacity-5">
                                <Network className="w-40 h-40 text-emerald-500" />
                            </div>
                            <div className="flex justify-between items-center mb-10">
                                <h3 className="font-bold text-slate-800 dark:text-white text-xl flex items-center gap-3">
                                    <Network className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> Neural Architecture Explorer
                                </h3>
                                <div className="flex items-center gap-2">
                                    {simResults && <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest animate-pulse">Simulated Weights</span>}
                                    {!simResults && <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Weights: SYNCED</span>}
                                    <div className={`w-2 h-2 rounded-full shadow-sm animate-pulse ${simResults ? 'bg-orange-500' : 'bg-emerald-500'}`}></div>
                                </div>
                            </div>

                            <div className="flex-1 flex items-center justify-center p-6 bg-slate-50/50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <div className="flex items-center gap-16">
                                    {/* Input Layer */}
                                    <div
                                        onMouseEnter={() => setActiveLayer(1)}
                                        onMouseLeave={() => setActiveLayer(null)}
                                        className={`space-y-4 transition-all duration-500 cursor-pointer ${activeLayer === 1 ? 'scale-125' : activeLayer !== null ? 'opacity-20 blur-[2px]' : ''}`}
                                    >
                                        {[1, 2, 3, 4, 5].map(n => <div key={n} className="w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 border border-slate-400 dark:border-slate-600 shadow-inner"></div>)}
                                        <p className="text-[9px] font-black text-slate-500 dark:text-slate-400 text-center uppercase tracking-tighter">Features</p>
                                    </div>

                                    {/* Hidden Layer 1 */}
                                    <div
                                        onMouseEnter={() => setActiveLayer(2)}
                                        onMouseLeave={() => setActiveLayer(null)}
                                        className={`space-y-3 transition-all duration-500 cursor-pointer ${activeLayer === 2 ? 'scale-125' : activeLayer !== null ? 'opacity-20 blur-[2px]' : ''}`}
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7].map(n => <div key={n} className={`w-4 h-4 rounded-full border shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-pulse ${simResults ? 'bg-orange-500 border-orange-600' : 'bg-emerald-500 dark:bg-emerald-400 border-emerald-600 dark:border-emerald-500'}`}></div>)}
                                        <p className={`text-[9px] font-black text-center uppercase tracking-tighter ${simResults ? 'text-orange-600' : 'text-emerald-600 dark:text-emerald-400'}`}>Embed</p>
                                    </div>

                                    {/* Hidden Layer 2 */}
                                    <div
                                        onMouseEnter={() => setActiveLayer(3)}
                                        onMouseLeave={() => setActiveLayer(null)}
                                        className={`space-y-3 transition-all duration-500 cursor-pointer ${activeLayer === 3 ? 'scale-125' : activeLayer !== null ? 'opacity-20 blur-[2px]' : ''}`}
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7].map(n => <div key={n} className={`w-4 h-4 rounded-full border shadow-[0_0_15px_rgba(16,185,129,0.3)] ${simResults ? 'bg-orange-500 border-orange-600' : 'bg-emerald-500 dark:bg-emerald-400 border-emerald-600 dark:border-emerald-500'}`}></div>)}
                                        <p className={`text-[9px] font-black text-center uppercase tracking-tighter ${simResults ? 'text-orange-600' : 'text-emerald-600 dark:text-emerald-400'}`}>Latent</p>
                                    </div>

                                    {/* Output Layer */}
                                    <div
                                        onMouseEnter={() => setActiveLayer(4)}
                                        onMouseLeave={() => setActiveLayer(null)}
                                        className={`space-y-5 transition-all duration-500 cursor-pointer ${activeLayer === 4 ? 'scale-125' : activeLayer !== null ? 'opacity-20 blur-[2px]' : ''}`}
                                    >
                                        {[1, 2].map(n => <div key={n} className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center text-[10px] font-black ${n === 1 ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-xl' : 'bg-red-50 dark:bg-red-900/30 border-red-500 text-red-600 dark:text-red-400'}`}>{n === 1 ? 'ACT' : 'DEN'}</div>)}
                                        <p className="text-[9px] font-black text-slate-500 dark:text-slate-400 text-center uppercase tracking-tighter">Output</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 p-6 bg-slate-50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-inner flex gap-4 items-start">
                                <div className="p-2 bg-emerald-500/10 rounded-lg">
                                    <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <p className="text-xs font-medium leading-relaxed text-slate-600 dark:text-slate-400">
                                    {activeLayer === 1 && "Feature Extraction Layer: Consuming 142 discrete telemetry vectors. Standardizing via Batch Normalization."}
                                    {activeLayer === 2 && "Behavioral Embedding: Generating 512-dimensional manifold projections from raw entity clusters."}
                                    {activeLayer === 3 && "Latent Transformer: Calculating cross-attention between entity history and global baseline centroids."}
                                    {activeLayer === 4 && "Decision Softmax: Generating probability distributions across Benign vs Anomalous classification classes."}
                                    {!activeLayer && "Neural Architecture Map: Interactive visualization of the current inference engine. Hover layers for tensor telemetry."}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Feature Importance Analysis */}
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="font-bold text-slate-800 dark:text-white text-lg">Feature Contribution (SHAP)</h3>
                            </div>
                            <div className="space-y-4">
                                {features.map((feature: any, i: number) => (
                                    <div key={i} className="mb-3">
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="font-medium text-slate-600 dark:text-slate-400">{feature.name}</span>
                                            <span className="font-bold text-emerald-600">{feature.importance}%</span>
                                        </div>
                                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${feature.importance}%` }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
