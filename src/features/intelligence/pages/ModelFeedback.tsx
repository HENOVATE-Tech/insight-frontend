import React, { useState, useEffect } from 'react';
import {
    CheckCircle, MessageSquare, ThumbsUp, ThumbsDown,
    Filter, Search, Brain, Zap, Clock, ShieldCheck,
    ChevronRight, AlertTriangle, ArrowUpRight, Save,
    RotateCcw, Github, Sparkles, BarChart3, Users,
    Activity, Globe, Fingerprint, Network, Info,
    Loader2
} from 'lucide-react';
import { intelligenceAPI, dashboardAPI } from '../../../services/api';
import { toast } from 'sonner';

interface FeedbackItem {
    id: string;
    trace_id: string;
    type: string;
    description: string;
    flagged_at: string;
    confidence: number;
    status: 'PENDING' | 'LEARNED' | 'DISMISSED';
    model_version: string;
    entity_id: string;
    features: { name: string; impact: number }[];
    ensemble_scores: { model: string; score: number }[];
}

export const ModelFeedback = () => {
    const [items, setItems] = useState<FeedbackItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [filter, setFilter] = useState<'PENDING' | 'LEARNED' | 'ALL'>('PENDING');
    const [notes, setNotes] = useState('');
    const [pendingLabel, setPendingLabel] = useState<'TRUE_POSITIVE' | 'FALSE_POSITIVE' | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [health, setHealth] = useState<any>(null);
    const [learnStats, setLearnStats] = useState<any>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [queueData, healthData, statsData] = await Promise.all([
                intelligenceAPI.getFeedbackQueue(filter === 'ALL' ? 'PENDING' : filter),
                dashboardAPI.getModelHealth(),
                dashboardAPI.getLearnStats()
            ]);

            const mappedData: FeedbackItem[] = queueData.map((item: any) => ({
                id: item.event_id,
                trace_id: item.trace_id || item.event_id.substring(0, 8),
                type: item.anomaly_type,
                description: item.human_explanation,
                flagged_at: new Date(item.created_at).toLocaleTimeString(),
                confidence: item.confidence_score,
                status: item.status,
                model_version: item.model_version,
                entity_id: item.entity_id,
                features: item.features.map((f: any) => ({ name: f.name, impact: f.impact })),
                ensemble_scores: item.ensemble_scores.map((e: any) => ({ model: e.model, score: e.score }))
            }));

            setItems(mappedData);
            setHealth(healthData);
            setLearnStats(statsData);

            if (mappedData.length > 0 && !selectedId) {
                setSelectedId(mappedData[0].id);
            }
        } catch (error) {
            console.error('Failed to fetch neural data', error);
            toast.error('Failed to load neural data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [filter]);

    const handleFeedback = async (id: string, action: 'TRUE_POSITIVE' | 'FALSE_POSITIVE') => {
        setIsSubmitting(true);
        try {
            await intelligenceAPI.submitFeedback(id, {
                human_label: action,
                internal_notes: notes,
                status: 'LEARNED'
            });
            toast.success('Feedback recorded. Brain updated.');
            setNotes('');
            setPendingLabel(null);

            // Update local list & select next
            setItems(prev => {
                const filtered = prev.filter(item => item.id !== id);
                if (filtered.length > 0) {
                    setSelectedId(filtered[0].id);
                } else {
                    setSelectedId(null);
                }
                return filtered;
            });

        } catch (error) {
            console.error('Feedback submission failed', error);
            toast.error('Nexus connection lost. Failed to save ground truth.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const selectedItem = items.find(i => i.id === selectedId);

    const stats = {
        reviewedToday: 124, // Hardcoded for now as we don't have a specific endpoint for 'reviewed today'
        accuracyImprovement: learnStats?.modelAccuracy || '0.0%',
        activeModels: learnStats?.activeModels || 1,
        pendingReview: items.filter(i => i.status === 'PENDING').length,
        drift: health?.drift_score || 0
    };


    return (
        <div className="p-6 space-y-6 min-h-screen animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <CheckCircle className="w-6 h-6 text-indigo-500" />
                        Neural Feedback Loop
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Help the system learn by providing ground truth on flagged anomalies.
                    </p>
                </div>
                <div className="flex gap-4 mt-4 md:mt-0">
                    <div className="text-center px-4 border-r border-slate-100 dark:border-slate-700">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-[10px]">Prediction Drift</p>
                        <p className={`text-lg font-black ${stats.drift > 30 ? 'text-rose-500' : 'text-emerald-500'}`}>{stats.drift}%</p>
                    </div>
                    <div className="text-center px-4 border-r border-slate-100 dark:border-slate-700">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-[10px]">Queue Depth</p>
                        <p className="text-lg font-black text-indigo-500">{stats.pendingReview}</p>
                    </div>
                    <button
                        onClick={async () => {
                            try {
                                const res = await dashboardAPI.triggerRetrain();
                                toast.success(res.message || 'Neural retraining sequence initiated across all nodes.');
                                // Refresh stats to show active retraining
                                setTimeout(fetchData, 1000);
                            } catch (e) {
                                toast.error('Failed to trigger retraining.');
                            }
                        }}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/25 transition-all active:scale-95"
                    >
                        <RotateCcw className="w-4 h-4" /> Trigger Retraining
                    </button>
                    <button
                        onClick={() => fetchData()}
                        disabled={loading}
                        className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-indigo-500 rounded-xl transition-all active:rotate-180"
                        title="Refresh Pipeline"
                    >
                        <RotateCcw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Main Workspace Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[780px]">
                {/* Left List: Flagged Items */}
                <div className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/20">
                        <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg">
                            <button
                                onClick={() => setFilter('PENDING')}
                                className={`flex-1 py-1.5 rounded-md text-[10px] font-black uppercase tracking-wider transition-all ${filter === 'PENDING' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                            >
                                Queue ({items.filter(i => i.status === 'PENDING').length})
                            </button>
                            <button
                                onClick={() => setFilter('LEARNED')}
                                className={`flex-1 py-1.5 rounded-md text-[10px] font-black uppercase tracking-wider transition-all ${filter === 'LEARNED' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                            >
                                History
                            </button>
                        </div>
                    </div>
                    <div className="overflow-y-auto flex-1 p-3 space-y-2">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-64 space-y-4">
                                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Syncing Neural Context...</p>
                            </div>
                        ) : items.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-64 text-center p-6">
                                <Brain className="w-8 h-8 text-slate-200 mb-2" />
                                <p className="text-xs font-bold text-slate-400">Queue Empty</p>
                            </div>
                        ) : items.filter(item => filter === 'ALL' || item.status === filter).map(item => (
                            <button
                                key={item.id}
                                onClick={() => setSelectedId(item.id)}
                                className={`w-full text-left p-4 rounded-xl border transition-all relative group ${selectedId === item.id
                                    ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 shadow-sm'
                                    : 'bg-white dark:bg-slate-800 border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50'
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-1.5">
                                    <span className="text-[10px] font-mono font-bold text-slate-400 group-hover:text-indigo-400 transition-colors uppercase tracking-tighter">{item.trace_id}</span>
                                    <div className={`px-1.5 py-0.5 rounded-md flex items-center gap-1 ${item.confidence > 0.9 ? 'bg-red-50 text-red-600 dark:bg-red-900/20' : 'bg-amber-50 text-amber-600 dark:bg-amber-900/20'
                                        }`}>
                                        <ShieldCheck className="w-3 h-3" />
                                        <span className="text-[10px] font-black">{(item.confidence * 100).toFixed(0)}%</span>
                                    </div>
                                </div>
                                <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1 leading-tight">{item.type}</h4>
                                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{item.description}</p>
                                <div className="mt-3 flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                                        <Clock className="w-3 h-3" /> {item.flagged_at}
                                    </div>
                                    <ChevronRight className={`w-4 h-4 text-slate-300 transition-transform ${selectedId === item.id ? 'translate-x-1 text-indigo-400' : ''}`} />
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Right Panel: Deep Insights Workspace */}
                <div className="lg:col-span-9 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col relative">
                    {selectedItem ? (
                        <>
                            {/* Toolbar Header */}
                            <div className="p-5 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-500">
                                        <Fingerprint className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Validation Node {selectedItem.id}</h2>
                                            <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-200 dark:border-slate-600">
                                                {selectedItem.model_version}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                            Tracing entity <span className="font-mono text-indigo-500 font-bold underline cursor-pointer">{selectedItem.entity_id}</span>
                                            <span className="mx-1">•</span>
                                            Resolution status: <span className="text-amber-500 font-bold">Unconfirmed</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="hidden md:flex items-center gap-2">
                                    <div className="flex -space-x-2">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-800 bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                                <Users className="w-4 h-4 text-slate-400" />
                                            </div>
                                        ))}
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-400 ml-2 uppercase">Awaiting Concurrence</span>
                                </div>
                            </div>

                            {/* Triple Column Workspace Area */}
                            <div className="p-6 flex-1 overflow-y-auto grid grid-cols-1 xl:grid-cols-3 gap-6">

                                {/* Column 1: Feature Attribution & Explanation */}
                                <div className="space-y-6">
                                    <section className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                            <BarChart3 className="w-3.5 h-3.5" /> Feature Attribution
                                        </h3>
                                        <div className="space-y-4">
                                            {selectedItem.features.map((feat, i) => (
                                                <div key={i} className="space-y-1.5">
                                                    <div className="flex justify-between items-center text-[11px]">
                                                        <span className="font-bold text-slate-600 dark:text-slate-300">{feat.name}</span>
                                                        <span className="font-mono text-indigo-500 font-bold">{(feat.impact * 100).toFixed(0)}% Impact</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-slate-50 dark:bg-slate-900 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full"
                                                            style={{ width: `${feat.impact * 100}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-6 p-4 bg-indigo-50/30 dark:bg-indigo-900/10 rounded-xl border border-indigo-100/50 dark:border-indigo-900/30">
                                            <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 italic">
                                                "Neural weights suggest {selectedItem.features[0].name.toLowerCase()} contributed significantly to the outlier score. Recurrent patterns detected in sub-nodes."
                                            </p>
                                        </div>
                                    </section>

                                    <section className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                            <Network className="w-3.5 h-3.5" /> Ensemble Verdicts
                                        </h3>
                                        <div className="grid grid-cols-1 gap-2">
                                            {selectedItem.ensemble_scores.map((ens, i) => (
                                                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                                                    <div className="flex items-center gap-2">
                                                        <Zap className="w-3 h-3 text-amber-500" />
                                                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{ens.model}</span>
                                                    </div>
                                                    <span className={`text-[10px] font-black ${ens.score > 0.8 ? 'text-red-500' : 'text-amber-500'}`}>
                                                        {ens.score.toFixed(2)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                </div>

                                {/* Column 2: Entity Profile & Graph Context */}
                                <div className="space-y-6">
                                    <section className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                            <Users className="w-3.5 h-3.5" /> Entity Context
                                        </h3>
                                        <div className="flex items-center gap-4 mb-6">
                                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
                                                <Globe className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 dark:text-white">{selectedItem.entity_id}</p>
                                                <p className="text-xs text-slate-400">Merchant Category 4211</p>
                                                <div className="flex gap-1 mt-1">
                                                    {[1, 2, 3, 4, 5].map(i => (
                                                        <div key={i} className={`w-3 h-1 rounded-full ${i < 4 ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                                                    ))}
                                                    <span className="text-[9px] font-bold text-emerald-500 ml-1 uppercase tracking-tighter self-center">High Trust</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 p-3 rounded-xl">
                                                <div className="flex items-center gap-2">
                                                    <Activity className="w-3.5 h-3.5 text-indigo-400" />
                                                    <span className="text-[11px] text-slate-500">30D Avg Amount</span>
                                                </div>
                                                <span className="text-xs font-bold font-mono">₦412,500.00</span>
                                            </div>
                                            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 p-3 rounded-xl">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                                                    <span className="text-[11px] text-slate-500">Account Age</span>
                                                </div>
                                                <span className="text-xs font-bold">1,245 Days</span>
                                            </div>
                                        </div>
                                    </section>

                                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30">
                                        <div className="flex gap-3 items-start">
                                            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                                            <p className="text-[11px] text-amber-700 dark:text-amber-500 leading-relaxed font-bold italic uppercase tracking-tighter">
                                                Caution: Toggling feedback will trigger instant back-propagation on node 0xA4F.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="p-5 rounded-2xl border-2 border-dashed border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center opacity-60">
                                        <Network className="w-8 h-8 text-slate-300 mb-2" />
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Interactive Cluster Map</p>
                                        <p className="text-[9px] text-slate-400 mt-1">Expanding graphical context... (v2.1 Feature)</p>
                                    </div>
                                </div>

                                {/* Column 3: Submission & Workspace Action */}
                                <div className="space-y-6">
                                    <section className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-lg relative h-full flex flex-col">
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                            <Save className="w-3.5 h-3.5" /> Ground Truth Submission
                                        </h3>

                                        <div className="grid grid-cols-1 gap-4 mb-8">
                                            <button
                                                onClick={() => setPendingLabel('TRUE_POSITIVE')}
                                                className={`group relative flex items-center justify-between p-5 rounded-2xl transition-all text-left overflow-hidden active:scale-95 border-2 ${pendingLabel === 'TRUE_POSITIVE'
                                                    ? 'bg-emerald-50 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                                                    : 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30 hover:border-emerald-500'}`}
                                            >
                                                <div className="z-10">
                                                    <span className={`block text-sm font-black uppercase tracking-tight ${pendingLabel === 'TRUE_POSITIVE' ? 'text-emerald-700' : 'text-emerald-600'}`}>Confirm Anomaly</span>
                                                    <span className="block text-[10px] text-emerald-600/70 mt-0.5 italic">True Positive (Model Retains Weight)</span>
                                                </div>
                                                <ThumbsUp className={`w-8 h-8 transition-all ${pendingLabel === 'TRUE_POSITIVE' ? 'text-emerald-500 scale-110 opacity-100' : 'text-emerald-500/20 group-hover:text-emerald-500'}`} />
                                                <div className={`absolute right-0 top-0 h-full w-1.5 bg-emerald-500 transform transition-transform ${pendingLabel === 'TRUE_POSITIVE' ? 'translate-x-0' : 'translate-x-1 group-hover:translate-x-0'}`} />
                                            </button>

                                            <button
                                                onClick={() => setPendingLabel('FALSE_POSITIVE')}
                                                className={`group relative flex items-center justify-between p-5 rounded-2xl transition-all text-left overflow-hidden active:scale-95 border-2 ${pendingLabel === 'FALSE_POSITIVE'
                                                    ? 'bg-rose-50 border-rose-500 shadow-md ring-2 ring-rose-500/20'
                                                    : 'bg-rose-50/50 dark:bg-rose-900/10 border-rose-100 dark:border-rose-900/30 hover:border-rose-500'}`}
                                            >
                                                <div className="z-10">
                                                    <span className={`block text-sm font-black uppercase tracking-tight ${pendingLabel === 'FALSE_POSITIVE' ? 'text-rose-700' : 'text-rose-600'}`}>False Positive</span>
                                                    <span className="block text-[10px] text-rose-600/70 mt-0.5 italic">Incorrect Flag (Reduce Gradient)</span>
                                                </div>
                                                <ThumbsDown className={`w-8 h-8 transition-all ${pendingLabel === 'FALSE_POSITIVE' ? 'text-rose-500 scale-110 opacity-100' : 'text-rose-500/20 group-hover:text-rose-500'}`} />
                                                <div className={`absolute right-0 top-0 h-full w-1.5 bg-rose-500 transform transition-transform ${pendingLabel === 'FALSE_POSITIVE' ? 'translate-x-0' : 'translate-x-1 group-hover:translate-x-0'}`} />
                                            </button>
                                        </div>

                                        <div className="flex-1 space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                    <MessageSquare className="w-3 h-3 text-indigo-400" /> Collaborative Notes
                                                </label>
                                                <textarea
                                                    value={notes}
                                                    onChange={(e) => setNotes(e.target.value)}
                                                    placeholder="Detail the justification for this feedback..."
                                                    className="w-full h-32 p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none shadow-inner"
                                                />
                                            </div>

                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => pendingLabel && handleFeedback(selectedItem.id, pendingLabel)}
                                                    disabled={isSubmitting || !selectedId || !pendingLabel}
                                                    className="flex-[2] px-4 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-lg active:scale-95 disabled:opacity-50"
                                                >
                                                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUpRight className="w-4 h-4" />}
                                                    Finalize Selection
                                                </button>
                                                <button className="flex-1 px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2 active:scale-95">
                                                    <Info className="w-4 h-4 text-indigo-400" /> Details
                                                </button>
                                            </div>
                                        </div>
                                    </section>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-white dark:bg-slate-800">
                            <div className="w-24 h-24 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mb-8 relative">
                                <Brain className="w-12 h-12 text-indigo-500 animate-pulse" />
                                <Sparkles className="absolute -top-1 -right-1 w-6 h-6 text-amber-400 animate-bounce" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2 uppercase tracking-tight text-center">Neural Sync Achieved</h3>
                            <p className="text-sm text-slate-400 max-w-sm mb-10 font-medium leading-relaxed">
                                No pending items in the feedback pipeline. Sub-models have reached a steady state for the current evaluation window.
                            </p>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setFilter('LEARNED')}
                                    className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-xl shadow-indigo-500/30 hover:bg-indigo-500 transition-all flex items-center gap-2 active:scale-95"
                                >
                                    <Clock className="w-4 h-4" /> View Model History
                                </button>
                                <button
                                    onClick={() => fetchData()}
                                    className="px-8 py-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-white rounded-xl font-bold hover:bg-slate-50 transition-all active:scale-95"
                                >
                                    Refresh Pipeline
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Training Convergence', value: learnStats?.modelAccuracy || '0.0%', icon: Brain, color: 'text-indigo-500', trend: 'STABLE' },
                    { label: 'Labeling Efficiency', value: learnStats?.labelingEfficiency || '0%', icon: CheckCircle, color: 'text-emerald-500', trend: '+4.2%' },
                    { label: 'Model Maturity', value: learnStats?.activeModels > 2 ? 'L3 Advanced' : 'L2 Growth', icon: ShieldCheck, color: 'text-blue-500', trend: 'EVOLVING' },
                    { label: 'Neural Resolution', value: health?.neural_resolution || 'Instant', icon: Zap, color: 'text-amber-500', trend: health?.status || 'STABLE' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow group">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-900 group-hover:scale-110 transition-transform ${stat.color}`}>
                                <stat.icon className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">{stat.value}</p>
                            </div>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-md ${stat.trend.includes('+') || stat.trend === 'STABLE' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20' : 'bg-slate-100 text-slate-500 dark:bg-slate-700'}`}>
                            {stat.trend}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};
