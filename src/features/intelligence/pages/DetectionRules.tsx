import React, { useState } from 'react';
import {
    Settings, Plus, Search, Filter, AlertTriangle, CheckCircle,
    XCircle, Clock, Save, Trash2, Edit2, Play, Pause, Zap,
    Shield, Code, Database, ChevronRight, Activity, ArrowRight, BrainCircuit,
    ChevronLeft, Check
} from 'lucide-react';

interface Rule {
    id: string;
    name: string;
    description: string;
    type: 'THRESHOLD' | 'ML_MODEL' | 'SEQUENCE' | 'VELOCITY';
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    status: 'ACTIVE' | 'INACTIVE' | 'STAGING';
    condition: string;
    lastTriggered?: string;
    triggerCount: number;
}

const MOCK_RULES: Rule[] = [
    // --- AML & Compliance ---
    {
        id: 'SYS-AML-001',
        name: 'Structuring (Smurfing) Pattern',
        description: 'Detects multiple transactions just below the $10,000 reporting threshold within 24 hours.',
        type: 'SEQUENCE',
        severity: 'CRITICAL',
        status: 'ACTIVE',
        condition: 'count(tx) > 3 AND amount BETWEEN 9000 AND 9999 AND time_window < 24h',
        triggerCount: 45,
        lastTriggered: '10 mins ago'
    },
    {
        id: 'SYS-AML-002',
        name: 'High-Risk Jurisdiction Transfer',
        description: 'Flags transactions > $1,000 involving countries on the FATF grey/black list.',
        type: 'THRESHOLD',
        severity: 'HIGH',
        status: 'ACTIVE',
        condition: 'amount > 1000 AND beneficiary_country IN ["PRK", "IRN", "MMR"]',
        triggerCount: 2,
        lastTriggered: '3 days ago'
    },
    {
        id: 'SYS-AML-003',
        name: 'Rapid Movement of Funds (Layering)',
        description: 'Inbound funds immediately transferred out (pass-through account behavior).',
        type: 'SEQUENCE',
        severity: 'HIGH',
        status: 'ACTIVE',
        condition: 'inbound_tx AND outbound_tx > 0.9 * inbound_amt AND time_diff < 1h',
        triggerCount: 12,
        lastTriggered: '6 hours ago'
    },

    // --- Fraud Detection ---
    {
        id: 'SYS-FRD-001',
        name: 'Velocity Spike (High Volume)',
        description: 'Sudden burst of transaction volume (> 10x historical average) from a single entity.',
        type: 'VELOCITY',
        severity: 'CRITICAL',
        status: 'ACTIVE',
        condition: 'volume_1h > 10 * avg_volume_30d',
        triggerCount: 8,
        lastTriggered: '1 hour ago'
    },
    {
        id: 'SYS-FRD-002',
        name: 'New Device / Geo-Hopping',
        description: 'High value transaction from a previously unseen device or impossible location change.',
        type: 'ML_MODEL',
        severity: 'HIGH',
        status: 'ACTIVE',
        condition: 'device_is_new == TRUE AND risk_score > 0.85',
        triggerCount: 24,
        lastTriggered: 'Just now'
    },
    {
        id: 'SYS-FRD-003',
        name: 'Dormant Account Reactivation',
        description: 'Sudden high-value activity on an account inactive for > 180 days.',
        type: 'THRESHOLD',
        severity: 'MEDIUM',
        status: 'INACTIVE',
        condition: 'days_since_last_activity > 180 AND amount > 500',
        triggerCount: 0,
        lastTriggered: 'Never'
    },

    // --- Operational Risks ---
    {
        id: 'SYS-OPS-001',
        name: 'Round Number Anomaly',
        description: 'Unusually high frequency of large round-number transactions (often indicative of manipulation).',
        type: 'ML_MODEL',
        severity: 'MEDIUM',
        status: 'STAGING',
        condition: 'amount % 1000 == 0 AND model_confidence > 0.7',
        triggerCount: 5,
        lastTriggered: '2 days ago'
    },
    {
        id: 'SYS-OPS-002',
        name: 'Integration Health Check',
        description: 'Detects if any payment gateway shows > 50% failure rate in 5 minutes.',
        type: 'VELOCITY',
        severity: 'CRITICAL',
        status: 'ACTIVE',
        condition: 'failure_rate > 0.5 AND total_tx > 20 within 5 min',
        triggerCount: 1,
        lastTriggered: 'Last week'
    },
    {
        id: 'SYS-OPS-003',
        name: 'Duplicate Transaction Check',
        description: 'Identical amount and beneficiary within < 5 seconds.',
        type: 'SEQUENCE',
        severity: 'LOW',
        status: 'ACTIVE',
        condition: 'amount == prev_amount AND beneficiary == prev_beneficiary AND time_diff < 5s',
        triggerCount: 156,
        lastTriggered: '1 min ago'
    }
];

export const DetectionRules = () => {
    const [rules, setRules] = useState<Rule[]>(MOCK_RULES);
    const [showWizard, setShowWizard] = useState(false);
    const [filterStatus, setFilterStatus] = useState('ALL');

    // Wizard State
    const [currentStep, setCurrentStep] = useState(1);
    const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
    const [showGlobalSettings, setShowGlobalSettings] = useState(false);
    const [globalSettings, setGlobalSettings] = useState({
        autoQuarantine: true,
        notificationChannel: 'EMAIL',
        driftSensitivity: 'MEDIUM',
        retentionDays: 90
    });

    const [formData, setFormData] = useState<Partial<Rule>>({
        name: '',
        description: '',
        type: 'THRESHOLD',
        severity: 'MEDIUM',
        condition: '',
        status: 'ACTIVE',
        triggerCount: 0
    });

    const getSeverityColor = (sev: string) => {
        switch (sev) {
            case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900';
            case 'HIGH': return 'text-orange-600 bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-900';
            case 'MEDIUM': return 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-900';
            default: return 'text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'ML_MODEL': return <BrainCircuit className="w-4 h-4" />;
            case 'VELOCITY': return <Activity className="w-4 h-4" />;
            case 'SEQUENCE': return <Clock className="w-4 h-4" />;
            default: return <Code className="w-4 h-4" />;
        }
    };

    const handleEditRule = (rule: Rule) => {
        setEditingRuleId(rule.id);
        setFormData(rule);
        setCurrentStep(1);
        setShowWizard(true);
    };

    const handleToggleStatus = (id: string, currentStatus: string) => {
        setRules(rules.map(rule => {
            if (rule.id === id) {
                // Determine new status
                const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
                return { ...rule, status: newStatus as any };
            }
            return rule;
        }));
    };

    const handleCreateOrUpdateRule = () => {
        if (editingRuleId) {
            setRules(rules.map(r => r.id === editingRuleId ? { ...r, ...formData } as Rule : r));
        } else {
            const newRule: Rule = {
                id: `R-${Math.floor(Math.random() * 1000)}`,
                name: formData.name || 'New Rule',
                description: formData.description || 'No description provided',
                type: (formData.type as any) || 'THRESHOLD',
                severity: (formData.severity as any) || 'MEDIUM',
                status: 'ACTIVE',
                condition: formData.condition || 'true',
                triggerCount: 0,
                lastTriggered: 'Just now'
            };
            setRules([newRule, ...rules]);
        }
        setShowWizard(false);
        setEditingRuleId(null);
        setCurrentStep(1);
        setFormData({ name: '', description: '', type: 'THRESHOLD', severity: 'MEDIUM', condition: '' });
    };

    // Render Steps
    const renderStep1 = () => (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Rule Name</label>
                <input
                    type="text"
                    placeholder="e.g. High Value Withdrawal"
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-800"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
            </div>
            <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                    placeholder="Explain what this rule detects..."
                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-800 h-24 resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Severity</label>
                    <select
                        className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-800"
                        value={formData.severity}
                        onChange={(e) => setFormData({ ...formData, severity: e.target.value as any })}
                    >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Rule Type</label>
                    <select
                        className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-800"
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    >
                        <option value="THRESHOLD">Simple Threshold</option>
                        <option value="VELOCITY">Velocity / Frequency</option>
                        <option value="SEQUENCE">Sequence / Pattern</option>
                        <option value="ML_MODEL">ML Model Score</option>
                    </select>
                </div>
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2 mb-2">
                    <Code className="w-4 h-4 text-indigo-500" />
                    <span className="text-sm font-bold text-slate-700 dark:text-white">Logic Builder</span>
                </div>
                <p className="text-xs text-slate-500 mb-4">
                    Construct the condition using SQL-like syntax. Use standard operators like {'>'}, {'<'}, ==, AND, OR.
                </p>
                <textarea
                    placeholder={
                        formData.type === 'THRESHOLD' ? 'amount > 10000 AND currency == "USD"' :
                            formData.type === 'VELOCITY' ? 'count(transactions) > 10 within 1 minute' :
                                'Condition Logic...'
                    }
                    className="w-full px-4 py-3 font-mono text-sm border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-300 h-32 resize-none"
                    value={formData.condition}
                    onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                />
            </div>

            <div className="flex flex-wrap gap-2">
                {['amount', 'currency', 'merchant_category', 'country', 'ip_address', 'device_id'].map(field => (
                    <button
                        key={field}
                        onClick={() => setFormData({ ...formData, condition: (formData.condition || '') + field + ' ' })}
                        className="px-2 py-1 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded hover:bg-slate-50 text-slate-600 dark:text-slate-400 font-mono"
                    >
                        {field}
                    </button>
                ))}
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 text-center">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <Check className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Ready to Deploy</h3>
            <p className="text-slate-500 max-w-sm mx-auto">
                Review your rule configuration before activating it. It will immediately begin monitoring monitoring traffic.
            </p>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-left max-w-sm mx-auto">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-bold text-slate-700 dark:text-white">{formData.name || 'Untitled Rule'}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getSeverityColor(formData.severity as string || 'MEDIUM')}`}>
                        {formData.severity}
                    </span>
                </div>
                <div className="text-xs text-slate-500 font-mono bg-white dark:bg-slate-900 p-2 rounded border border-slate-100 dark:border-slate-800 break-words">
                    {formData.condition || 'No condition specified'}
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-6 space-y-6 min-h-screen animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 justify-between items-center relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                        <Shield className="w-6 h-6 text-indigo-500" />
                        Detection Rules Engine
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 max-w-xl text-sm">
                        Configure the logic that powers the anomaly detection system.
                        Combine static thresholds with ML models and velocity checks.
                    </p>
                </div>
                <div className="relative z-10 flex gap-3">
                    <button
                        onClick={() => setShowGlobalSettings(true)}
                        className="px-4 py-2 bg-white dark:bg-slate-700 text-slate-700 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-2"
                    >
                        <Settings className="w-4 h-4" /> Global Settings
                    </button>
                    <button
                        onClick={() => {
                            setEditingRuleId(null);
                            setFormData({ name: '', description: '', type: 'THRESHOLD', severity: 'MEDIUM', condition: '' });
                            setShowWizard(true);
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-bold shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
                    >
                        <Plus className="w-4 h-4" /> Create New Rule
                    </button>
                </div>

                {/* Decoration */}
                <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-indigo-50/50 to-transparent dark:from-indigo-900/10 pointer-events-none"></div>
            </div>

            {/* Filters & Toolbar */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search rules, tags, or conditions..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                    />
                </div>
                <div className="flex gap-2 bg-slate-100 dark:bg-slate-800/50 p-1 rounded-lg">
                    {['ALL', 'ACTIVE', 'INACTIVE', 'STAGING'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${filterStatus === status
                                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm'
                                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Rules Grid */}
            <div className="grid grid-cols-1 gap-4">
                {rules.filter(r => filterStatus === 'ALL' || r.status === filterStatus).length === 0 && (
                    <div className="bg-white dark:bg-slate-800 p-12 rounded-xl border border-slate-200 dark:border-slate-700 text-center flex flex-col items-center">
                        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
                            <Filter className="w-6 h-6 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No rules found</h3>
                        <p className="text-slate-500 max-w-sm mt-1">
                            No detection rules match the current status filter: <span className="font-bold">{filterStatus}</span>.
                        </p>
                    </div>
                )}
                {rules.filter(r => filterStatus === 'ALL' || r.status === filterStatus).map(rule => (
                    <div key={rule.id} className="group bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 hover:shadow-md transition-all relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <div className="flex gap-4">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${rule.type === 'ML_MODEL' ? 'bg-purple-100 text-purple-600' :
                                    rule.type === 'VELOCITY' ? 'bg-orange-100 text-orange-600' :
                                        'bg-blue-100 text-blue-600'
                                    }`}>
                                    {/* Icon logic repeated or simplified */}
                                    {rule.type === 'ML_MODEL' ? <Zap className="w-5 h-5" /> :
                                        rule.type === 'VELOCITY' ? <Activity className="w-5 h-5" /> :
                                            <Code className="w-5 h-5" />}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-slate-900 dark:text-white text-base">{rule.name}</h3>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getSeverityColor(rule.severity)}`}>
                                            {rule.severity}
                                        </span>
                                        {rule.status === 'STAGING' && (
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase border border-slate-200 bg-slate-100 text-slate-500">
                                                STAGING
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{rule.description}</p>

                                    <div className="flex items-center gap-4 text-xs font-mono text-slate-400 bg-slate-50 dark:bg-slate-900/50 px-3 py-1.5 rounded-md border border-slate-100 dark:border-slate-800 w-fit">
                                        <Database className="w-3 h-3" />
                                        {rule.condition}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col items-end gap-3">
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleEditRule(rule)}
                                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                        title="Edit Rule"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleToggleStatus(rule.id, rule.status)}
                                        className={`p-2 rounded-lg transition-colors ${rule.status === 'ACTIVE'
                                            ? 'text-emerald-500 hover:bg-emerald-50'
                                            : 'text-slate-400 hover:text-emerald-500 hover:bg-emerald-50'
                                            }`}
                                        title={rule.status === 'ACTIVE' ? "Pause Rule" : "Activate Rule"}
                                    >
                                        {rule.status === 'ACTIVE' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                    </button>
                                </div>
                                <div className="text-xs text-slate-400 text-right">
                                    <p>Last triggered: {rule.lastTriggered || 'Never'}</p>
                                    <p className="font-bold text-slate-600 dark:text-slate-300">{rule.triggerCount} hits</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Wizard Modal */}
            {showWizard && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Modal Header */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                    {editingRuleId ? 'Edit Detection Rule' : 'Create Detection Rule'}
                                </h2>
                                <div className="flex items-center gap-2 mt-2">
                                    {[1, 2, 3].map(step => (
                                        <div key={step} className="flex items-center gap-2">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${currentStep >= step ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'
                                                }`}>
                                                {step}
                                            </div>
                                            {step < 3 && <div className={`w-8 h-0.5 ${currentStep > step ? 'bg-indigo-600' : 'bg-slate-200'}`}></div>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <button onClick={() => setShowWizard(false)} className="text-slate-400 hover:text-slate-600">
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-8 overflow-y-auto flex-1">
                            {currentStep === 1 && renderStep1()}
                            {currentStep === 2 && renderStep2()}
                            {currentStep === 3 && renderStep3()}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex justify-between">
                            <button
                                onClick={() => currentStep > 1 ? setCurrentStep(currentStep - 1) : setShowWizard(false)}
                                className="px-4 py-2 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2"
                            >
                                {currentStep === 1 ? 'Cancel' : <><ChevronLeft className="w-4 h-4" /> Back</>}
                            </button>
                            <button
                                onClick={() => currentStep < 3 ? setCurrentStep(currentStep + 1) : handleCreateOrUpdateRule()}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                            >
                                {currentStep === 3 ? <><Save className="w-4 h-4" /> {editingRuleId ? 'Update Rule' : 'Create Rule'}</> : <><span className="mr-1">Next</span> <ArrowRight className="w-4 h-4" /></>}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Global Settings Modal */}
            {showGlobalSettings && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Global Rules Settings</h2>
                            <button onClick={() => setShowGlobalSettings(false)} className="text-slate-400 hover:text-slate-600">
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-bold text-slate-700 dark:text-white">Auto-Quarantine</p>
                                    <p className="text-xs text-slate-500">Automatically isolate suspicious payments</p>
                                </div>
                                <button
                                    onClick={() => setGlobalSettings({ ...globalSettings, autoQuarantine: !globalSettings.autoQuarantine })}
                                    className={`w-12 h-6 rounded-full transition-colors relative ${globalSettings.autoQuarantine ? 'bg-indigo-600' : 'bg-slate-200'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${globalSettings.autoQuarantine ? 'left-7' : 'left-1'}`}></div>
                                </button>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-white mb-2">Notification Channel</label>
                                <select
                                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                                    value={globalSettings.notificationChannel}
                                    onChange={(e) => setGlobalSettings({ ...globalSettings, notificationChannel: e.target.value })}
                                >
                                    <option value="EMAIL">Email Alerts</option>
                                    <option value="WEBHOOK">Webhook (JSON Payload)</option>
                                    <option value="SLACK">Slack Channel</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-white mb-2">Drift Sensitivity</label>
                                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                                    {(['LOW', 'MEDIUM', 'HIGH'] as const).map(sens => (
                                        <button
                                            key={sens}
                                            onClick={() => setGlobalSettings({ ...globalSettings, driftSensitivity: sens })}
                                            className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all ${globalSettings.driftSensitivity === sens ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
                                        >
                                            {sens}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex justify-end">
                            <button
                                onClick={() => setShowGlobalSettings(false)}
                                className="px-6 py-2 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-lg font-bold hover:opacity-90 transition-opacity"
                            >
                                Save Settings
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
