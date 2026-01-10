import React, { useState } from 'react';
import {
    Database,
    Layers,
    Settings,
    Play,
    CheckCircle,
    BarChart3,
    AlertTriangle,
    Info,
    ArrowRight,
    Cpu,
    GitBranch,
    Shield
} from 'lucide-react';

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm ${className}`}>
        {children}
    </div>
);

export const DataScienceCenter = () => {
    const [trainingState, setTrainingState] = useState<'idle' | 'training' | 'complete'>('idle');

    // Mock Client Data - Specific to ONE Tenant
    const datasets = [
        { id: 1, name: 'My_Transactions_Q3_2024', rows: '1.2M', status: 'ready' },
        { id: 2, name: 'Verified_Fraud_Labels_Oct', rows: '450', status: 'ready' },
    ];

    const features = [
        { id: 'f1', name: 'Velocity (1h Window)', category: 'Behavioral', active: true },
        { id: 'f2', name: 'Device Fingerprint Similarity', category: 'Identity', active: true },
        { id: 'f3', name: 'Geo-Distance from Home', category: 'Spatial', active: true },
        { id: 'f4', name: 'MCC Risk Score', category: 'Contextual', active: false },
    ];

    const startTraining = () => {
        setTrainingState('training');
        setTimeout(() => setTrainingState('complete'), 3000);
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Custom Model Lab</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                        Train specialized AI models on your organization's unique data patterns.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-sm font-bold">
                        View History
                    </button>
                    <button className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-purple-500/20 flex items-center gap-2">
                        <Play size={16} /> New Training Job
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Configuration Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Step 1: Data Selection */}
                    <Card className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center font-bold">1</div>
                            <h3 className="font-bold text-lg text-slate-800 dark:text-white">Select Your Training Data</h3>
                        </div>
                        <div className="space-y-3">
                            {datasets.map(ds => (
                                <div key={ds.id} className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 cursor-pointer transition-colors bg-slate-50 dark:bg-slate-900/50">
                                    <div className="flex items-center gap-4">
                                        <Database className="text-slate-400" size={20} />
                                        <div>
                                            <div className="font-bold text-slate-700 dark:text-slate-200">{ds.name}</div>
                                            <div className="text-xs text-slate-500">{ds.rows} records • Verified Ownership</div>
                                        </div>
                                    </div>
                                    <CheckCircle size={20} className="text-blue-500" />
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Step 2: Feature Configuration */}
                    <Card className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center font-bold">2</div>
                            <h3 className="font-bold text-lg text-slate-800 dark:text-white">Configure Model Inputs</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {features.map(feat => (
                                <div key={feat.id} className={`p-4 border rounded-lg flex items-center justify-between ${feat.active ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' : 'border-slate-200 dark:border-slate-800'}`}>
                                    <div className="flex items-center gap-3">
                                        <Layers size={18} className={feat.active ? 'text-blue-500' : 'text-slate-400'} />
                                        <div>
                                            <div className="font-bold text-sm text-slate-700 dark:text-slate-200">{feat.name}</div>
                                            <div className="text-xs text-slate-500">{feat.category}</div>
                                        </div>
                                    </div>
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${feat.active ? 'bg-blue-500 border-blue-500' : 'border-slate-300'}`}>
                                        {feat.active && <CheckCircle size={14} className="text-white" />}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Step 3: Action */}
                    <div className="flex justify-end">
                        <button
                            onClick={startTraining}
                            disabled={trainingState === 'training'}
                            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white rounded-xl font-bold text-lg shadow-xl shadow-purple-500/20 flex items-center gap-2 transition-all transform hover:scale-105"
                        >
                            {trainingState === 'training' ? (
                                <><span className="animate-spin">⟳</span> Retraining Model...</>
                            ) : trainingState === 'complete' ? (
                                <><CheckCircle /> Training Complete</>
                            ) : (
                                <><Cpu /> Train Custom Model</>
                            )}
                        </button>
                    </div>
                </div>

                {/* Results / Insight Column */}
                <div className="space-y-6">
                    <Card className="p-6 border-l-4 border-l-amber-500">
                        <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-2">
                            <AlertTriangle size={18} className="text-amber-500" /> Improvement Opportunity
                        </h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            Your current model misses <strong>12%</strong> of fraud patterns related to "Card Testing".
                            Training on the <strong>Q3_2024</strong> dataset is recommended to fix this drift.
                        </p>
                    </Card>

                    {trainingState === 'complete' && (
                        <Card className="p-6 animate-in slide-in-from-bottom-5">
                            <h4 className="font-bold text-green-600 flex items-center gap-2 mb-4">
                                <CheckCircle size={20} /> New Model Ready
                            </h4>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-slate-500">Accuracy</span>
                                        <span className="font-bold text-slate-800 dark:text-white">96.4% <span className="text-green-500 text-xs">(+2.1%)</span></span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-green-500 w-[96%]"></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-slate-500">False Positives</span>
                                        <span className="font-bold text-slate-800 dark:text-white">0.4% <span className="text-green-500 text-xs">(-0.1%)</span></span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 w-[4%]"></div>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
                                    <button className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-sm shadow-lg shadow-green-500/20">
                                        Deploy to Production
                                    </button>
                                </div>
                            </div>
                        </Card>
                    )}

                    <Card className="p-6">
                        <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                            <Shield size={18} className="text-purple-500" /> Privacy & Safety
                        </h4>
                        <ul className="space-y-3">
                            <li className="flex gap-3 text-xs text-slate-600 dark:text-slate-400">
                                <CheckCircle size={14} className="text-green-500 shrink-0" />
                                <span>Training occurs in your isolated tenant.</span>
                            </li>
                            <li className="flex gap-3 text-xs text-slate-600 dark:text-slate-400">
                                <CheckCircle size={14} className="text-green-500 shrink-0" />
                                <span>No data is shared with the base model.</span>
                            </li>
                            <li className="flex gap-3 text-xs text-slate-600 dark:text-slate-400">
                                <CheckCircle size={14} className="text-green-500 shrink-0" />
                                <span>Model artifacts are encrypted at rest.</span>
                            </li>
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    );
};
