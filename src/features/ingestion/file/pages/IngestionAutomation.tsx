import React, { useState, useEffect } from 'react';
import {
    Clock, Zap, Play, Save, CheckCircle2, AlertCircle,
    Calendar, FileInput, Settings, ArrowLeft, ChevronDown, Check,
    Database, ArrowRight, GitBranch, Scale, ShieldCheck, Activity,
    ToggleLeft, ToggleRight, Sparkles
} from 'lucide-react';
import { useToast } from '../../../../components/feedback/Toast';
import { datasetsAPI } from '../../../../services/api';

interface IngestionAutomationProps {
    datasetId: string;
    onBack?: () => void;
    onSave?: (config: any) => void;
}

export const IngestionAutomation: React.FC<IngestionAutomationProps> = ({ datasetId, onBack, onSave }) => {
    const { addToast } = useToast();
    const [isEnabled, setIsEnabled] = useState(false);
    const [triggerType, setTriggerType] = useState<'manual' | 'schedule' | 'event'>('manual');
    const [schedule, setSchedule] = useState({ frequency: 'daily', time: '00:00' });
    const [actions, setActions] = useState({
        clean: true,
        map: true,
        ingest: true,
        reconcile: false
    });

    // Dataset Selection State
    const [selectedDatasetId, setSelectedDatasetId] = useState(datasetId);
    const [datasets, setDatasets] = useState<any[]>([]);
    const [isSelectorOpen, setIsSelectorOpen] = useState(false);

    useEffect(() => {
        const loadDatasetsAndConfig = async () => {
            try {
                const data = await datasetsAPI.getDatasets();
                setDatasets(data);

                const activeId = datasetId || (data.length > 0 ? (data[0].dataset_id || data[0].id) : null);
                if (activeId) {
                    setSelectedDatasetId(activeId);

                    // Fetch existing config
                    const ds = await datasetsAPI.getDataset(activeId);
                    if (ds.automation_config) {
                        setIsEnabled(ds.automation_config.isEnabled || false);
                        setTriggerType(ds.automation_config.triggerType || 'manual');
                        if (ds.automation_config.schedule) setSchedule(ds.automation_config.schedule);
                        if (ds.automation_config.actions) setActions(ds.automation_config.actions);
                    }
                }
            } catch (e) {
                console.error("Failed to load datasets or config", e);
            }
        };
        loadDatasetsAndConfig();
    }, [datasetId]);

    useEffect(() => {
        if (datasetId) setSelectedDatasetId(datasetId);
    }, [datasetId]);

    const handleSave = async () => {
        if (!selectedDatasetId) {
            addToast("Please select a dataset to configure.", "error");
            return;
        }

        const config = { isEnabled, triggerType, schedule, actions };
        console.log("Saving Automation Config for", selectedDatasetId, config);

        try {
            await datasetsAPI.updateDataset(selectedDatasetId, { automation_config: config });
            if (onSave) {
                onSave({ datasetId: selectedDatasetId, ...config });
            }
            addToast("Automation configuration saved successfully.", "success");
        } catch (e) {
            console.error("Failed to save automation config", e);
            addToast("Failed to save automation configuration.", "error");
        }
    };

    const toggleAction = (key: keyof typeof actions) => {
        setActions(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const selectedDatasetName = datasets.find(d => (d.dataset_id || d.id) === selectedDatasetId)?.name || "Select Dataset";

    // Premium Node Component with SVG Connectors (Simulated via divs for now, but styled better)
    const Node = ({ icon: Icon, label, active, onClick, last = false }: any) => (
        <div className="flex items-center group/node relative">
            <button
                onClick={onClick}
                className={`relative z-10 flex flex-col items-center gap-3 transition-all duration-500 ${active ? 'opacity-100' : 'opacity-60 grayscale'}`}
            >
                <div className={`w-24 h-24 rounded-3xl flex items-center justify-center shadow-xl transition-all duration-500 relative overflow-hidden ${active
                    ? 'bg-gradient-to-br from-white to-indigo-50 dark:from-slate-800 dark:to-slate-900 text-indigo-600 ring-4 ring-indigo-500/20 shadow-indigo-500/30 scale-100 hover:scale-105 hover:-translate-y-1'
                    : 'bg-slate-100 dark:bg-slate-900/50 text-slate-400 border-2 border-slate-200 dark:border-slate-800 hover:border-slate-300 scale-95'}`}>

                    {active && <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 to-transparent pointer-events-none"></div>}
                    <Icon size={36} strokeWidth={1.5} className="relative z-10" />

                    {/* Visual Toggle Indicator inside the node */}
                    <div className={`absolute bottom-3 right-3 transition-all duration-300 ${active ? 'text-emerald-500 scale-100' : 'text-slate-300 scale-90'}`}>
                        {active ? <ToggleRight size={24} fill="currentColor" className="text-emerald-500/20" /> : <ToggleLeft size={24} />}
                    </div>
                </div>

                <div className="text-center">
                    <div className={`text-xs font-bold uppercase tracking-widest mb-1 transition-colors ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>{label}</div>
                    <div className={`text-[10px] font-medium px-2 py-0.5 rounded-full inline-block transition-colors ${active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'}`}>
                        {active ? 'Enabled' : 'Skipped'}
                    </div>
                </div>
            </button>

            {!last && (
                <div className="w-16 h-0.5 mx-4 relative">
                    {/* Background Line */}
                    <div className="absolute inset-x-0 inset-y-0 bg-slate-200 dark:bg-slate-800 h-1 rounded-full"></div>

                    {/* Active Progress Line */}
                    <div className={`absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 to-indigo-400 h-1 rounded-full transition-all duration-700 ease-in-out ${active ? 'w-full opacity-100 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'w-0 opacity-0'}`}></div>

                    {/* Flow Arrow */}
                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 z-10 transition-colors duration-500 ${active ? 'text-indigo-500 border-indigo-200 shadow-sm' : 'text-slate-300'}`}>
                        <ArrowRight size={12} />
                    </div>
                </div>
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
                            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                                <Zap className="text-amber-600 dark:text-amber-500" size={24} />
                            </div>
                            Ingestion Automation
                        </h1>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Design and schedule automated data pipelines</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {/* Main automation toggle with better visuals */}
                    <button
                        onClick={() => setIsEnabled(!isEnabled)}
                        className={`flex items-center gap-3 pl-4 pr-2 py-1.5 rounded-full border transition-all duration-300 ${isEnabled
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400 ring-2 ring-emerald-500/10'
                            : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-900 dark:border-slate-700'}`}
                    >
                        <span className="text-xs font-bold uppercase tracking-wider">{isEnabled ? 'Active' : 'Paused'}</span>
                        <div className={`w-10 h-6 rounded-full relative transition-colors duration-300 ${isEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                            <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-300 ${isEnabled ? 'translate-x-4' : 'translate-x-0'}`}></div>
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

                    {/* Dataset Target Card */}
                    <div className="flex justify-center">
                        <div className="relative group perspective-1000">
                            <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <button
                                onClick={() => setIsSelectorOpen(!isSelectorOpen)}
                                className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl py-4 px-8 flex items-center gap-4 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 w-96 justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg text-indigo-600">
                                        <Database size={20} />
                                    </div>
                                    <div className="text-left">
                                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Target Dataset</div>
                                        <div className="font-bold text-slate-800 dark:text-slate-100 truncate max-w-[180px]">{selectedDatasetName}</div>
                                    </div>
                                </div>
                                <ChevronDown size={20} className="text-slate-400" />
                            </button>
                            {/* Selector Dropdown */}
                            {isSelectorOpen && (
                                <div className="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-h-60 overflow-y-auto z-50 p-2 animate-in fade-in slide-in-from-top-4">
                                    {datasets.map((ds) => {
                                        const id = ds.dataset_id || ds.id;
                                        const isSelected = id === selectedDatasetId;
                                        return (
                                            <button
                                                key={id}
                                                onClick={() => {
                                                    setSelectedDatasetId(id);
                                                    setIsSelectorOpen(false);
                                                }}
                                                className={`w-full text-left px-4 py-3 rounded-xl flex items-center justify-between transition-colors ${isSelected ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                                            >
                                                <span className="font-medium text-sm">{ds.name}</span>
                                                {isSelected && <Check size={16} className="text-indigo-600" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 1. TRIGGER SECTION */}
                    <div className={`transition-all duration-700 ${isEnabled ? 'opacity-100 translate-y-0' : 'opacity-40 grayscale blur-[1px]'}`}>
                        <div className="flex items-center gap-4 mb-8">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-slate-500">1</div>
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">Execution Trigger</h3>
                            <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { id: 'manual', label: 'Manual Run', icon: Play, desc: 'Execute on demand.' },
                                { id: 'event', label: 'On File Upload', icon: FileInput, desc: 'Auto-start when data arrives.' },
                                { id: 'schedule', label: 'Scheduled', icon: Calendar, desc: 'Run at specific times.' }
                            ].map((opt) => (
                                <button
                                    key={opt.id}
                                    onClick={() => setTriggerType(opt.id as any)}
                                    className={`relative p-8 rounded-3xl border text-left transition-all duration-300 overflow-hidden group ${triggerType === opt.id
                                        ? 'bg-white dark:bg-slate-900 border-indigo-500 ring-4 ring-indigo-500/10 shadow-xl shadow-indigo-500/10 scale-[1.02]'
                                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                                        }`}
                                >
                                    {triggerType === opt.id && <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>}

                                    <opt.icon className={`mb-6 w-10 h-10 transition-colors duration-300 ${triggerType === opt.id ? 'text-indigo-600' : 'text-slate-300 group-hover:text-slate-400'}`} strokeWidth={1.5} />

                                    <h4 className={`text-lg font-bold mb-2 ${triggerType === opt.id ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>{opt.label}</h4>
                                    <p className="text-sm text-slate-400 font-medium">{opt.desc}</p>

                                    {triggerType === opt.id && <CheckCircle2 className="absolute top-6 right-6 text-indigo-500" size={24} />}
                                </button>
                            ))}
                        </div>

                        {/* Schedule Config */}
                        {triggerType === 'schedule' && (
                            <div className="mt-8 flex justify-center">
                                <div className="inline-flex items-center gap-4 bg-white dark:bg-slate-900 p-2 pr-6 rounded-full shadow-lg border border-slate-200 dark:border-slate-700 animate-in slide-in-from-top-4">
                                    <div className="p-3 bg-indigo-50 dark:bg-slate-800 rounded-full text-indigo-500">
                                        <Clock size={20} />
                                    </div>
                                    <div className="flex items-center gap-3 text-sm font-medium">
                                        <span className="text-slate-500">Run every</span>
                                        <select
                                            className="bg-transparent border-b-2 border-indigo-200 text-indigo-700 font-bold focus:outline-none focus:border-indigo-500 py-1"
                                            value={schedule.frequency}
                                            onChange={(e) => setSchedule({ ...schedule, frequency: e.target.value })}
                                        >
                                            <option value="hourly">Hour</option>
                                            <option value="daily">Day</option>
                                            <option value="weekly">Week</option>
                                        </select>
                                        <span className="text-slate-500">at</span>
                                        <input
                                            type="time"
                                            className="bg-transparent border-b-2 border-indigo-200 text-indigo-700 font-bold focus:outline-none focus:border-indigo-500 py-1 pl-1"
                                            value={schedule.time}
                                            onChange={(e) => setSchedule({ ...schedule, time: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 2. PIPELINE SECTION */}
                    <div className={`transition-all duration-700 delay-100 ${isEnabled ? 'opacity-100 translate-y-0' : 'opacity-40 grayscale blur-[1px]'}`}>
                        <div className="flex items-center gap-4 mb-10">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-slate-500">2</div>
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">Processing Flow</h3>
                            <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
                        </div>

                        <div className="relative bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-12">
                            {/* Decorative Background Mesh */}
                            <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] rounded-[2.5rem] pointer-events-none"></div>

                            <div className="flex items-center justify-center overflow-x-auto relative z-10 py-4 min-h-[180px]">
                                {/* Source Node (Static) */}
                                <Node icon={Database} label="Source" active={true} last={false} onClick={() => { }} />

                                {/* Dynamic Nodes */}
                                <Node icon={Zap} label="Clean" active={actions.clean} onClick={() => toggleAction('clean')} />
                                <Node icon={GitBranch} label="Map" active={actions.map} onClick={() => toggleAction('map')} />
                                <Node icon={ArrowRight} label="Ingest" active={actions.ingest} onClick={() => toggleAction('ingest')} />
                                <Node icon={Scale} label="Reconcile" active={actions.reconcile} last={true} onClick={() => toggleAction('reconcile')} />
                            </div>

                            <div className="text-center mt-6">
                                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-medium text-slate-500">
                                    <Sparkles size={12} className="text-amber-500" />
                                    Tap phases above to enable/disable
                                </span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};
