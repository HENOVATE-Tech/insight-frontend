import React, { useState, useEffect } from 'react';
import {
    Clock, Zap, Play, Save, CheckCircle2, AlertCircle,
    Calendar, Globe, Settings, ArrowLeft, ChevronDown, Check,
    Database, ArrowRight, GitBranch, Scale, ShieldCheck, Activity,
    ToggleLeft, ToggleRight, Sparkles, Network, Terminal, RefreshCw,
    Webhook, Search, Split, Lock, AlertTriangle
} from 'lucide-react';
import { useToast } from '../../../../components/feedback/Toast';
import { sourcesAPI } from '../../../../services/api';

interface ApiAutomationProps {
    onBack?: () => void;
}

export const ApiAutomation: React.FC<ApiAutomationProps> = ({ onBack }) => {
    const { addToast } = useToast();
    const [isEnabled, setIsEnabled] = useState(false);
    const [triggerType, setTriggerType] = useState<'poll' | 'webhook'>('poll');
    const [pollSchedule, setPollSchedule] = useState({ frequency: '5min', custom: '' });
    const [actions, setActions] = useState({
        reception: true,
        cleaning: true,
        validation: true,
        persistence: true,
        reconciliation: true, // Default to true for visibility
        anomaly: true,
        investigation: true
    });

    // Source Selection State
    const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
    const [activeSources, setActiveSources] = useState<any[]>([]);
    const [isSelectorOpen, setIsSelectorOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [stageHealth, setStageHealth] = useState<Record<string, string>>({});


    useEffect(() => {
        const loadSources = async () => {
            try {
                // Fetch active sources
                const data = await sourcesAPI.getSources();
                if (data) {
                    setActiveSources(data);
                    if (data.length > 0 && !selectedSourceId) {
                        setSelectedSourceId(data[0].id);
                    }
                }
            } catch (e) {
                console.error("Failed to load sources for automation selector", e);
            } finally {
                setLoading(false);
            }
        };
        loadSources();
    }, []);

    // Effect to hydrate state when source changes
    useEffect(() => {
        if (selectedSourceId && activeSources.length > 0) {
            const source = activeSources.find(s => s.id === selectedSourceId);

            // Try new pipeline_config first
            const pipelineConfig = source?.pipeline_config?.stages;
            const autoConfig = source?.automation_config;

            if (pipelineConfig) {
                setActions({
                    reception: pipelineConfig?.reception ?? true,
                    cleaning: pipelineConfig?.cleaning ?? true,
                    validation: pipelineConfig?.validation ?? true,
                    persistence: pipelineConfig?.persistence ?? true,
                    reconciliation: pipelineConfig?.reconciliation ?? false,
                    anomaly: pipelineConfig?.anomaly ?? false,
                    investigation: pipelineConfig?.investigation ?? false
                });
            }

            if (autoConfig) {
                setTriggerType(autoConfig.triggerType ?? 'poll');
                if (autoConfig.pollSchedule) setPollSchedule(autoConfig.pollSchedule);
            } else {
                // Defaults
                setTriggerType('poll');
                setPollSchedule({ frequency: '5min', custom: '' });
            }

            // Sync Header Toggle with Master Active Status
            setIsEnabled(source?.is_active ?? false);
        }
    }, [selectedSourceId, activeSources]);

    // Polling for health
    useEffect(() => {
        if (!selectedSourceId || !isEnabled) {
            setStageHealth({});
            return;
        }

        const fetchHealth = async () => {
            try {
                const health = await sourcesAPI.getSourceHealth(selectedSourceId);
                if (health && health.stages) {
                    setStageHealth(health.stages);
                }
            } catch (e) {
                console.error("Failed to fetch source health", e);
            }
        };

        fetchHealth();
        const interval = setInterval(fetchHealth, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, [selectedSourceId, isEnabled]);

    const handleSave = async () => {
        if (!selectedSourceId) {
            addToast("Please select a source to configure.", "error");
            return;
        }

        const source = activeSources.find(s => s.id === selectedSourceId);
        if (!source) return;

        // Preserve existing config while adding automation settings
        const currentConfig = source.config || {};
        // Construct Automation Config
        const automationConfig = {
            isEnabled,
            triggerType,
            pollSchedule
        };

        // Construct Pipeline Config (Backend Aligned)
        const pipelineConfig = {
            stages: {
                reception: actions.reception,
                cleaning: actions.cleaning,
                validation: actions.validation,
                gatekeeper: true, // MANDATORY
                persistence: actions.persistence,
                reconciliation: actions.reconciliation,
                anomaly: actions.anomaly,
                investigation: actions.investigation
            }
        };

        try {
            await sourcesAPI.updateSource(
                selectedSourceId,
                source.name,
                source.type,
                source.config, // Keep existing generic config
                source.schema_type,
                source.source_type,
                source.field_mapping,
                automationConfig,
                pipelineConfig,
                isEnabled // PASS MASTER TOGGLE TO BACKEND
            );

            addToast("API Automation configuration saved successfully.", "success");
        } catch (error) {
            console.error("Failed to save automation config", error);
            addToast("Failed to save configuration.", "error");
        }
    };

    const toggleAction = (key: keyof typeof actions) => {
        setActions(prev => {
            const newState = { ...prev, [key]: !prev[key] };

            // Cascade Logic: If Reception (Connect) is turned off, turn off everything
            if (key === 'reception' && !newState.reception) {
                return {
                    reception: false,
                    cleaning: false,
                    validation: false,
                    persistence: false,
                    reconciliation: false,
                    anomaly: false,
                    investigation: false
                };
            }

            // Reverse Cascade: If any other stage is turned on, force Reception on
            if (key !== 'reception' && newState[key]) {
                newState.reception = true;
            }

            return newState;
        });
    };

    const selectedSourceName = activeSources.find(s => s.id === selectedSourceId)?.name || "Select API Source";

    // Node Component (Reused style)
    const Node = ({ icon: Icon, label, active, onClick, last = false, locked = false, faulty = false }: any) => (
        <div className={`flex flex-col items-center group/node relative transform-style-3d transition-all duration-500 hover:-translate-y-2 ${faulty ? 'cursor-not-allowed' : ''}`}>
            <button
                onClick={!faulty ? onClick : undefined}
                className={`relative z-10 flex flex-col items-center transition-all duration-500 transform-style-3d 
                ${active ? 'opacity-100 scale-100 translate-z-10' : 'opacity-40 scale-90 translate-z-0 grayscale hover:grayscale-0 hover:opacity-100'} 
                ${faulty ? 'animate-pulse' : ''}
                `}
            >
                {/* 3D Cube-like container */}
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-500 relative overflow-hidden transform-style-3d 
                    ${faulty
                        ? 'bg-red-50 dark:bg-red-900/30 text-red-600 border-2 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.6)] ring-4 ring-red-500/20'
                        : active
                            ? 'bg-gradient-to-br from-white to-indigo-50 dark:from-slate-800 dark:to-slate-900 text-indigo-600 ring-4 ring-indigo-500 shadow-[0_20px_50px_-12px_rgba(79,70,229,0.5)]'
                            : 'bg-slate-100 dark:bg-slate-900/50 text-slate-400 border-2 border-slate-200 dark:border-slate-800'
                    } 
                `}>
                    {active && !faulty && <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-transparent pointer-events-none animate-pulse"></div>}

                    {/* Icon */}
                    <Icon size={32} strokeWidth={active ? 2 : 1.5} className={`relative z-10 transform-style-3d translate-z-4 ${faulty ? 'text-red-500 drop-shadow-[0_2px_4px_rgba(239,68,68,0.5)]' : ''}`} />

                    {/* Status Indicator */}
                    <div className={`absolute bottom-2 right-2 transition-all duration-300 translate-z-2 ${faulty ? 'text-red-500' : (active ? 'text-emerald-500' : 'text-slate-300')} `}>
                        {faulty ? <AlertTriangle size={18} fill="currentColor" className="text-red-500" /> : (locked ? <Lock size={14} className="text-slate-400" /> : (active ? <ToggleRight size={20} fill="currentColor" className="text-emerald-500/20" /> : <ToggleLeft size={20} />))}
                    </div>
                </div>

                {/* Floating Shadow for Active/Faulty Nodes */}
                {active && <div className={`absolute -bottom-8 left-1/2 -translate-x-1/2 w-16 h-4 blur-xl rounded-full translate-z-[-20px] ${faulty ? 'bg-red-500/50' : 'bg-indigo-500/30'}`}></div>}

                <div className="text-center mt-3 transform translate-z-8">
                    <div className={`text-[10px] font-bold uppercase tracking-widest mb-1 transition-colors ${faulty ? 'text-red-500 font-black animate-pulse' : (active ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400')} `}>{label}</div>
                    <div className={`text-[9px] font-medium px-2 py-0.5 rounded-full inline-block transition-colors ${faulty ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : (active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500')} `}>
                        {faulty ? 'FAULT' : (active ? 'Processing' : 'Skipped')}
                    </div>
                </div>
            </button>

            {/* Connection to Track (Vertical Stem) if active */}
            {active && (
                <div className={`absolute top-20 w-1 h-8 bg-gradient-to-b -z-10 opacity-50 ${faulty ? 'from-red-500' : 'from-indigo-500'} to-transparent`}></div>
            )}
        </div>
    );

    return (
        <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950/50">
            {/* Header */}
            <div className="px-10 py-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center shrink-0 shadow-sm z-20">
                <div className="flex items-center gap-6">
                    {onBack && (
                        <button
                            onClick={onBack}
                            className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-500 transition-colors"
                        >
                            <ArrowLeft size={20} />
                        </button>
                    )}
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                                <Network className="text-indigo-600 dark:text-indigo-500" size={24} />
                            </div>
                            API Ingestion Automation
                        </h1>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Configure polling & real-time webhook pipelines</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setIsEnabled(!isEnabled)}
                        className={`flex items-center gap-3 pl-4 pr-2 py-1.5 rounded-full border transition-all duration-300 ${isEnabled
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400 ring-2 ring-emerald-500/10'
                            : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-900 dark:border-slate-700'
                            } `}
                    >
                        <span className="text-xs font-bold uppercase tracking-wider">{isEnabled ? 'Active' : 'Paused'}</span>
                        <div className={`w-10 h-6 rounded-full relative transition-colors duration-300 ${isEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'} `}>
                            <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-300 ${isEnabled ? 'translate-x-4' : 'translate-x-0'} `}></div>
                        </div>
                    </button>

                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:-translate-y-0.5"
                    >
                        <Save size={18} />
                        Save Flow
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 relative bg-dot-pattern">
                <div className="max-w-6xl mx-auto space-y-16 relative z-10">

                    {/* Source Selector */}
                    <div className="flex justify-center">
                        <div className="relative group perspective-1000">
                            <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <button
                                onClick={() => setIsSelectorOpen(!isSelectorOpen)}
                                className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 px-8 flex items-center gap-4 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 w-96 justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg text-indigo-600">
                                        <Globe size={20} />
                                    </div>
                                    <div className="text-left">
                                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Selected Source</div>
                                        <div className="font-bold text-slate-800 dark:text-slate-100 truncate max-w-[180px]">{selectedSourceName}</div>
                                    </div>
                                </div>
                                <ChevronDown size={20} className="text-slate-400" />
                            </button>

                            {isSelectorOpen && (
                                <div className="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-h-60 overflow-y-auto z-50 p-2 animate-in fade-in slide-in-from-top-4">
                                    {activeSources.length === 0 ? (
                                        <div className="p-4 text-center text-slate-500 text-sm">No active sources found.</div>
                                    ) : (
                                        activeSources.map((src) => {
                                            const isSelected = src.id === selectedSourceId;
                                            return (
                                                <button
                                                    key={src.id}
                                                    onClick={() => {
                                                        setSelectedSourceId(src.id);
                                                        setIsSelectorOpen(false);
                                                    }}
                                                    className={`w-full text-left px-4 py-3 rounded-xl flex items-center justify-between transition-colors ${isSelected ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'} `}
                                                >
                                                    <span className="font-medium text-sm">{src.name}</span>
                                                    {isSelected && <Check size={16} className="text-indigo-600" />}
                                                </button>
                                            );
                                        })
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 1. TRIGGER SECTION */}
                    <div className={`transition - all duration - 700 ${isEnabled ? 'opacity-100 translate-y-0' : 'opacity-40 grayscale blur-[1px]'} `}>
                        <div className="flex items-center gap-4 mb-8">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-slate-500">1</div>
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">Data Fetching Strategy</h3>
                            <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                            {[
                                { id: 'poll', label: 'Scheduled Polling', icon: RefreshCw, desc: 'Pull data at regular intervals from source API.', sub: 'Best for REST APIs' },
                                { id: 'webhook', label: 'Webhook Listener', icon: Terminal, desc: 'Receive real-time events pushed by source.', sub: 'Best for Async Events' }
                            ].map((opt) => (
                                <button
                                    key={opt.id}
                                    onClick={() => setTriggerType(opt.id as any)}
                                    className={`relative p-8 rounded-3xl border text-left transition-all duration-300 overflow-hidden group ${triggerType === opt.id
                                        ? 'bg-white dark:bg-slate-900 border-indigo-500 ring-4 ring-indigo-500/10 shadow-xl shadow-indigo-500/10 scale-[1.02]'
                                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                                        } `}
                                >
                                    {triggerType === opt.id && <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>}

                                    <div className="flex justify-between items-start mb-6">
                                        <opt.icon className={`w-10 h-10 transition-colors duration-300 ${triggerType === opt.id ? 'text-indigo-600' : 'text-slate-300 group-hover:text-slate-400'} `} strokeWidth={1.5} />
                                        {triggerType === opt.id && <CheckCircle2 className="text-indigo-500" size={24} />}
                                    </div>

                                    <h4 className={`text-lg font-bold mb-1 ${triggerType === opt.id ? 'text-slate-900 dark:text-white' : 'text-slate-500'} `}>{opt.label}</h4>
                                    <p className="text-sm text-slate-400 font-medium mb-3">{opt.desc}</p>
                                    <span className="inline-block px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-bold uppercase tracking-wider text-slate-500">{opt.sub}</span>
                                </button>
                            ))}
                        </div>

                        {/* Polling Config */}
                        {triggerType === 'poll' && (
                            <div className="mt-8 flex justify-center animate-in slide-in-from-top-4">
                                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 flex items-center gap-6">
                                    <div className="p-3 bg-indigo-50 dark:bg-slate-800 rounded-full text-indigo-500">
                                        <Clock size={20} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Poll Frequency</label>
                                        <div className="flex gap-2">
                                            {['1min', '5min', '15min', '1hr', '6hr', '24hr'].map(freq => (
                                                <button
                                                    key={freq}
                                                    onClick={() => setPollSchedule({ ...pollSchedule, frequency: freq })}
                                                    className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${pollSchedule.frequency === freq
                                                        ? 'bg-indigo-600 text-white shadow-sm'
                                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                                                        } `}
                                                >
                                                    {freq}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Webhook Config */}
                        {triggerType === 'webhook' && (
                            <div className="mt-8 flex justify-center animate-in slide-in-from-top-4">
                                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 w-full max-w-2xl">
                                    <label className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2 block">Webhook Endpoint URL</label>
                                    <div className="flex gap-2">
                                        <code className="flex-1 bg-slate-100 dark:bg-slate-800 p-3 rounded-xl font-mono text-sm text-slate-600 dark:text-slate-300 break-all border border-slate-200 dark:border-slate-700">
                                            https://api.insight.io/v1/hooks/{selectedSourceId ? selectedSourceId.toLowerCase().replace(/\s/g, '-') : 'source-id'}
                                        </code>
                                        <button
                                            onClick={() => addToast("Endpoint URL copied to clipboard", "success")}
                                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-sm transition-colors"
                                        >
                                            Copy
                                        </button>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                                        <ShieldCheck size={12} />
                                        Endpoint is secured with standard HMAC verification.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 2. PIPELINE SECTION */}
                    <div className={`transition-all duration-700 delay-100 ${isEnabled ? 'opacity-100 translate-y-0' : 'opacity-40 grayscale blur-[1px]'}`}>
                        <div className="flex items-center gap-4 mb-10">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-slate-500">2</div>
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">Ingestion Pipeline</h3>
                            <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
                        </div>

                        <div className="relative perspective-1000 group/pipeline p-10">
                            {/* 3D Container */}
                            <div className="relative transform-style-3d rotate-x-12 transition-transform duration-700 ease-out group-hover/pipeline:rotate-x-6">

                                {/* The Main Data Track (Continuous Bus) */}
                                <div className="absolute top-1/2 left-0 right-0 h-3 -translate-y-1/2 bg-slate-200 dark:bg-slate-800/80 rounded-full overflow-hidden shadow-inner ring-1 ring-slate-900/5 z-0">
                                    {/* Moving Data Stream (The "Motion") */}
                                    <div className="absolute inset-0 w-[200%] animate-h-stream bg-[linear-gradient(90deg,transparent,rgba(99,102,241,0.8),rgba(236,72,153,0.8),rgba(99,102,241,0.8),transparent)] opacity-100"></div>

                                    {/* Grid Lines for Speed Perception */}
                                    <div className="absolute inset-0 w-[200%] animate-h-stream bg-[repeating-linear-gradient(90deg,transparent,transparent_49px,rgba(255,255,255,0.3)_50px)] blur-[1px]"></div>
                                </div>

                                {/* Nodes Layer */}
                                <div className="relative flex items-center justify-between z-10 px-4">
                                    {/* Source Node (Static) */}
                                    <Node icon={Network} label="Connect" active={actions.reception} faulty={stageHealth.reception === 'faulty'} onClick={() => toggleAction('reception')} />

                                    {/* Dynamic Nodes */}
                                    <Node icon={Sparkles} label="Cleaning" active={actions.cleaning} faulty={stageHealth.cleaning === 'faulty'} onClick={() => toggleAction('cleaning')} />
                                    <Node icon={CheckCircle2} label="Validation" active={actions.validation} faulty={stageHealth.validation === 'faulty'} onClick={() => toggleAction('validation')} />
                                    {/* Gatekeeper Removed per User Request */}
                                    {/* <Node icon={ShieldCheck} label="Gatekeeper" active={true} locked={true} onClick={() => addToast("Security Gatekeeper is mandatory.", "info")} /> */}
                                    <Node icon={Database} label="Persistence" active={actions.persistence} faulty={stageHealth.persistence === 'faulty'} onClick={() => toggleAction('persistence')} />
                                    <Node icon={Scale} label="Reconciliation" active={actions.reconciliation} faulty={stageHealth.reconciliation === 'faulty'} onClick={() => toggleAction('reconciliation')} />
                                    <Node icon={Activity} label="Anomaly" active={actions.anomaly} faulty={stageHealth.anomaly === 'faulty'} onClick={() => toggleAction('anomaly')} />
                                    <Node icon={Search} label="Investigation" active={actions.investigation} last={true} faulty={stageHealth.investigation === 'faulty'} onClick={() => toggleAction('investigation')} />
                                </div>
                            </div>

                            {/* Reflection/Ground Plane */}
                            <div className="absolute -bottom-12 left-10 right-10 h-10 bg-gradient-to-b from-slate-200/50 to-transparent blur-xl dark:from-indigo-900/20 transform perspective-1000 rotate-x-60 opacity-50 scale-90"></div>

                            <div className="text-center mt-12">
                                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-medium text-slate-500">
                                    <Sparkles size={12} className="text-amber-500" />
                                    Data flows continuously. Click nodes to enable/disable processing stages.
                                </span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ApiAutomation;
