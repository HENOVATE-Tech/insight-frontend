import React, { useState, useEffect } from 'react';
import {
    LayoutGrid, List, Plus, Search, Filter,
    Settings2, ArrowRight, Shield, CheckCircle2,
    AlertTriangle, FileText, Database, Layers,
    ChevronDown, ChevronRight, RefreshCw, Trash2,
    ArrowLeft, X, Save, Zap, GitBranch, UploadCloud, Play, Globe
} from 'lucide-react';
import { reconAPI, sourcesAPI, ingestAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';
import { useAI } from '../../../context/AIContext';

export const ReconciliationRules = () => {
    const { updateDashboardState } = useAI();
    const { addToast } = useToast();
    const [viewMode, setViewMode] = useState<'API' | 'FILE'>('API');
    const [ruleSets, setRuleSets] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Drill-down State
    const [selectedSet, setSelectedSet] = useState<any | null>(null);
    const [activeRules, setActiveRules] = useState<any[]>([]);

    // Create Set Form
    const [newSetName, setNewSetName] = useState('');
    const [newSetDesc, setNewSetDesc] = useState('');
    const [newGroupingKeys, setNewGroupingKeys] = useState<string[]>(['transaction_ref']);
    const [newFuzzyWindow, setNewFuzzyWindow] = useState(2);
    const [newCrossSectorTarget, setNewCrossSectorTarget] = useState('');

    // Add Rule Form
    const [showRuleModal, setShowRuleModal] = useState(false);
    const [newRuleType, setNewRuleType] = useState('EXACT_MATCH');
    const [newRulePriority, setNewRulePriority] = useState(1);
    const [sourceGateway, setSourceGateway] = useState('MONNIFY');
    const [sources, setSources] = useState<any[]>([]);

    // Group sources by category for the UI
    const sourceGroups = sources.reduce((acc: any, s: any) => {
        const cat = s.category || 'UNASSIGNED';
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(s);
        return acc;
    }, {});

    // Rule Builder State (Advanced Multi-Condition)
    const [conditions, setConditions] = useState<any[]>([
        { id: '1', field: 'amount', operator: 'EQUALS', value: '', transform: 'NONE' }
    ]);
    const [activePresetTab, setActivePresetTab] = useState('GovTech / Revenue');

    // Upload & Run State
    const [showRunModal, setShowRunModal] = useState(false);
    const [selectedReconSet, setSelectedReconSet] = useState<any>(null);
    const [availableDatasets, setAvailableDatasets] = useState<any[]>([]);
    const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');
    const [isRunning, setIsRunning] = useState(false);

    const addCondition = () => {
        setConditions([...conditions, { id: Date.now().toString(), field: 'amount', operator: 'EQUALS', value: '', transform: 'NONE' }]);
    };

    const removeCondition = (id: string) => {
        if (conditions.length > 1) {
            setConditions(conditions.filter(c => c.id !== id));
        }
    };

    const CATEGORIZED_PRESETS = {
        'Financial Core': [
            { name: 'Standard Ledger', desc: 'Amt + Ref Match', icon: '💰', mode: 'EXACT_MATCH', logic: [{ id: '1', field: 'amount', operator: 'EQUALS', value: '{target_amount}', transform: 'NONE' }, { id: '2', field: 'transaction_ref', operator: 'EQUALS', value: '{target_ref}', transform: 'NONE' }] },
            { name: 'Bulk Batch', desc: 'ID + Total', icon: '📦', mode: 'EXACT_MATCH', logic: [{ id: '1', field: 'batch_id', operator: 'EQUALS', value: '{batch}', transform: 'NONE' }, { id: '2', field: 'amount', operator: 'EQUALS', value: '', transform: 'NONE' }] },
            { name: 'Date Range', desc: 'Amt + Time Window', icon: '⏳', mode: 'FUZZY_MATCH', logic: [{ id: '1', field: 'amount', operator: 'EQUALS', value: '{amount}', transform: 'NONE' }, { id: '2', field: 'transaction_date', operator: 'EQUALS', value: '{today}', transform: 'NONE' }] },
            { name: 'Marketplace', desc: 'Comm + Merchant', icon: '🤝', mode: 'ONE_TO_MANY', logic: [{ id: '1', field: 'order_id', operator: 'EQUALS', value: '', transform: 'NONE' }], defaultSplits: [{ type: 'COMMISSION', destinations: [{ target: 'PLATFORM_REVENUE', percentage: '10' }] }, { type: 'MERCHANT_PAYOUT', destinations: [{ target: 'SELLER_WALLET', percentage: '90' }] }] },
        ],
        'GovTech / Revenue': [
            { name: 'VAT Apportion', desc: 'Tax Office Split', icon: '⚖️', mode: 'ONE_TO_MANY', logic: [{ id: '1', field: 'amount', operator: 'EQUALS', value: '', transform: 'NONE' }], defaultSplits: [{ type: 'VAT_7.5%', destinations: [{ target: 'FIRS_TAX_ACCOUNT', percentage: '7.5' }] }, { type: 'NET_REVENUE', destinations: [{ target: 'AGENCY_ACCOUNT', percentage: '92.5' }] }] },
            { name: 'Stamp Duty', desc: 'Flat Fee Partition', icon: '📜', mode: 'ONE_TO_MANY', logic: [{ id: '1', field: 'amount', operator: 'GREATER_THAN', value: '10000', transform: 'NONE' }], defaultSplits: [{ type: 'STAMP_DUTY', destinations: [{ target: 'CBN_DUTY_COLL', percentage: '0.05' }] }] },
            { name: 'TIN Match', desc: 'Ref Cleaning', icon: '🆔', mode: 'FUZZY_MATCH', logic: [{ id: '1', field: 'reference', operator: 'CONTAINS', value: '', transform: 'STRIP_NON_ALNUM' }] },
            { name: 'License Fee', desc: 'Apportionment', icon: '🏛️', mode: 'ONE_TO_MANY', logic: [{ id: '1', field: 'license_cat', operator: 'EQUALS', value: 'PERMIT', transform: 'NONE' }], defaultSplits: [{ type: 'STATE_GOV', destinations: [{ target: 'TREASURY', percentage: '60' }] }, { type: 'LOCAL_GOV', destinations: [{ target: 'LGA_REV', percentage: '40' }] }] },
        ],
        'Channels / POS': [
            { name: 'POS Terminal', desc: 'TID + Serial', icon: '📠', mode: 'EXACT_MATCH', logic: [{ id: '1', field: 'terminal_id', operator: 'EQUALS', value: '{tid}', transform: 'NONE' }, { id: '2', field: 'rrn', operator: 'EQUALS', value: '', transform: 'NONE' }] },
            { name: 'Web Gateway', desc: 'Transaction ID', icon: '🌐', mode: 'EXACT_MATCH', logic: [{ id: '1', field: 'payment_ref', operator: 'EQUALS', value: '', transform: 'NONE' }] },
            { name: 'Mobile Money', desc: 'Phone + Amount', icon: '📱', mode: 'FUZZY_MATCH', logic: [{ id: '1', field: 'customer_id', operator: 'CONTAINS', value: '234', transform: 'NONE' }, { id: '2', field: 'amount', operator: 'EQUALS', value: '', transform: 'NONE' }] },
            { name: 'Card Scheme', desc: 'MDR Split', icon: '💳', mode: 'ONE_TO_MANY', logic: [{ id: '1', field: 'card_type', operator: 'CONTAINS', value: 'VISA', transform: 'NONE' }], defaultSplits: [{ type: 'ACQUIRING_BANK', destinations: [{ target: 'BANK_REV', percentage: '0.5' }] }, { type: 'VISA_FEE', destinations: [{ target: 'VISA_CORP', percentage: '0.1' }] }] },
        ],
        'Industry Spec': [
            { name: 'Utilities', desc: 'Water/Power Partition', icon: '⚡', mode: 'ONE_TO_MANY', logic: [{ id: '1', field: 'meter_id', operator: 'EQUALS', value: '', transform: 'NONE' }], defaultSplits: [{ type: 'GENCO_PAYOUT', destinations: [{ target: 'GENCO_ACC', percentage: '70' }] }, { type: 'DISCO_COMM', destinations: [{ target: 'DISCO_ACC', percentage: '30' }] }] },
            { name: 'Edu Payout', desc: 'Tuition vs Levies', icon: '🏫', mode: 'ONE_TO_MANY', logic: [{ id: '1', field: 'student_id', operator: 'EQUALS', value: '', transform: 'NONE' }], defaultSplits: [{ type: 'TUITION', destinations: [{ target: 'SCHOOL_FEES', percentage: '80' }] }, { type: 'EXAM_BODY', destinations: [{ target: 'WAEC_NECO', percentage: '20' }] }] },
            { name: 'Logistics/Gig', desc: 'Driver vs App', icon: '🚛', mode: 'ONE_TO_MANY', logic: [{ id: '1', field: 'trip_id', operator: 'EQUALS', value: '', transform: 'NONE' }], defaultSplits: [{ type: 'DRIVER_EARNING', destinations: [{ target: 'DRIVER_WALLET', percentage: '85' }] }, { type: 'SERVICE_FEE', destinations: [{ target: 'APP_REVENUE', percentage: '15' }] }] },
            { name: 'Pharmacy', desc: 'Claims Sync', icon: '🏥', mode: 'EXACT_MATCH', logic: [{ id: '1', field: 'policy_id', operator: 'EQUALS', value: '', transform: 'NONE' }, { id: '2', field: 'drug_code', operator: 'EQUALS', value: '', transform: 'NONE' }] },
        ]
    };

    const applyPreset = (preset: any) => {
        if (preset.mode) setNewRuleType(preset.mode);
        setConditions(preset.logic.map((l: any, idx: number) => ({ ...l, id: `pre-${idx}-${Date.now()}` })));

        // Populate default splits if they exist
        if (preset.defaultSplits) {
            setGroupedSplits(preset.defaultSplits.map((s: any, idx: number) => ({
                id: `pst-sp-${idx}-${Date.now()}`,
                type: s.type,
                destinations: s.destinations.map((d: any, dIdx: number) => ({
                    id: `pst-dest-${idx}-${dIdx}`,
                    target: d.target,
                    percentage: d.percentage
                }))
            })));
        } else {
            setGroupedSplits([]);
        }

        addToast(`Applied ${preset.name} template`, 'success');
    };

    const updateCondition = (id: string, updates: any) => {
        setConditions(conditions.map(c => c.id === id ? { ...c, ...updates } : c));
    };

    const [groupedSplits, setGroupedSplits] = useState<any[]>([]);

    const addPaymentType = () => {
        setGroupedSplits([...groupedSplits, {
            id: Date.now().toString(),
            type: 'NEW_PAYMENT',
            destinations: [{ id: Date.now().toString() + '-0', target: '', percentage: '100' }]
        }]);
    };

    const removePaymentType = (id: string) => setGroupedSplits(groupedSplits.filter(g => g.id !== id));

    const addDestination = (groupId: string) => {
        setGroupedSplits(groupedSplits.map(g => {
            if (g.id !== groupId) return g;
            return {
                ...g,
                destinations: [...g.destinations, { id: Date.now().toString(), target: '', percentage: '0' }]
            };
        }));
    };

    const updateGroup = (id: string, updates: any) => {
        setGroupedSplits(groupedSplits.map(g => g.id === id ? { ...g, ...updates } : g));
    };

    const updateDestination = (groupId: string, destId: string, updates: any) => {
        setGroupedSplits(groupedSplits.map(g => {
            if (g.id !== groupId) return g;
            return {
                ...g,
                destinations: g.destinations.map((d: any) => d.id === destId ? { ...d, ...updates } : d)
            };
        }));
    };

    const fetchSources = async () => {
        try {
            const data = await sourcesAPI.getSources();
            setSources(data || []);
        } catch (e) {
            console.error("Failed to fetch sources", e);
        }
    };

    const fetchRuleSets = async () => {
        setIsLoading(true);
        try {
            const data = await reconAPI.getRuleSets(viewMode);
            setRuleSets(data);
        } catch (e: any) {
            console.error("Failed to fetch rule sets", e);
            const msg = e.response?.data?.detail || e.message || 'Failed to load rules';
            addToast(`Error: ${msg}`, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchRulesForSet = async (setId: string) => {
        try {
            const data = await reconAPI.getRuleSetDetails(setId);
            setActiveRules(data.rules || []);
            setSelectedSet(data);
        } catch (e) {
            addToast('Failed to load rule details', 'error');
        }
    };

    useEffect(() => {
        fetchRuleSets();
        fetchSources();
    }, [viewMode]);

    // AI Context Synchronization
    useEffect(() => {
        if (ruleSets.length > 0) {
            updateDashboardState({
                type: 'dashboard',
                activeTab: 'Reconciliation Rules',
                metrics: {
                    activeRulesets: ruleSets.length,
                    activeRules: ruleSets.reduce((sum, rs) => sum + (rs.rules_count || 0), 0),
                    successRate: (ruleSets.reduce((sum, rs) => sum + (rs.successRate || 0), 0) / ruleSets.length).toFixed(1) + '%',
                    lastRun: ruleSets[0]?.lastRun || 'Just now',
                    topRuleset: ruleSets[0]?.name || 'N/A'
                }
            });
        }
    }, [ruleSets]);

    const handleCreateSet = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("RECON RULES UI: handleCreateSet triggered");
        try {
            const payload = {
                name: newSetName,
                description: newSetDesc,
                recon_type: viewMode,
                tolerance_amount: 0.0,
                tolerance_percent: 0.0,
                grouping_keys: newGroupingKeys,
                fuzzy_date_window: newFuzzyWindow,
                cross_sector_target: newCrossSectorTarget || null
            };
            console.log("RECON RULES UI: Calling reconAPI.createRuleSet with payload:", payload);
            const result = await reconAPI.createRuleSet(payload);
            console.log("RECON RULES UI: createRuleSet result:", result);

            addToast('Rule Set Created', 'success');
            setShowCreateModal(false);
            setNewSetName('');
            setNewSetDesc('');
            setNewGroupingKeys(['transaction_ref']);
            setNewFuzzyWindow(2);
            setNewCrossSectorTarget('');
            fetchRuleSets();
        } catch (e: any) {
            console.error("RECON RULES UI: Create Set Error:", e);
            let msg = 'Failed to create rule set';
            if (e.response?.data?.detail) {
                if (typeof e.response.data.detail === 'string') {
                    msg = e.response.data.detail;
                } else {
                    msg = JSON.stringify(e.response.data.detail);
                }
            } else if (e.message) {
                msg = e.message;
            }
            addToast(`Error: ${msg}`, 'error');
        }
    };

    const [editingRuleId, setEditingRuleId] = useState<string | null>(null);

    const openEditRuleModal = (rule: any) => {
        setEditingRuleId(rule.rule_id);
        setNewRulePriority(rule.priority);
        setNewRuleType(rule.rule_type);

        // Populate Visual Builder from logic_expression
        const logic = rule.logic_expression || {};

        if (logic.conditions && Array.isArray(logic.conditions)) {
            setConditions(logic.conditions.map((c: any, idx: number) => ({ ...c, id: idx.toString() })));
        } else {
            // Legacy/Single compatibility
            setConditions([{
                id: '1',
                field: logic.field || 'amount',
                operator: logic.operator || 'EQUALS',
                value: logic.value_target || '',
                transform: logic.transform || 'NONE'
            }]);
        }

        if (logic.splits && Array.isArray(logic.splits)) {
            // Group splits by label (payment type)
            const groups: any = {};
            logic.splits.forEach((s: any, idx: number) => {
                const label = s.label || 'UNCATEGORIZED';
                if (!groups[label]) {
                    groups[label] = { id: `gr-${idx}`, type: label, destinations: [] };
                }

                // Extract percentage from formula if possible (e.g. "{amount} * 0.70")
                let pct = '0';
                if (s.formula && s.formula.includes('*')) {
                    const factor = parseFloat(s.formula.split('*')[1].trim());
                    pct = (factor * 100).toFixed(0);
                }

                groups[label].destinations.push({
                    id: `dest-${idx}`,
                    target: s.target,
                    percentage: pct
                });
            });
            setGroupedSplits(Object.values(groups));
        } else {
            setGroupedSplits([]);
        }

        setSourceGateway(logic.gateway || 'MONNIFY');
        setShowRuleModal(true);
    };

    const handleAddRule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSet) return;

        try {
            // Flatten grouped splits back to logic_expression format
            const flatSplits = groupedSplits.flatMap(group =>
                group.destinations.map((dest: any) => ({
                    label: group.type,
                    target: dest.target,
                    formula: `{amount} * ${(parseFloat(dest.percentage) / 100).toFixed(2)}`
                }))
            );

            const logic = {
                conjunction: 'AND',
                conditions: conditions.map(({ field, operator, value, transform }) => ({
                    field,
                    operator,
                    value_target: value,
                    transform
                })),
                splits: flatSplits,
                gateway: sourceGateway
            };

            const payload = {
                priority: newRulePriority,
                rule_type: newRuleType,
                logic_expression: logic
            };

            if (editingRuleId) {
                await reconAPI.updateRule(editingRuleId, payload);
                addToast('Rule Updated', 'success');
            } else {
                await reconAPI.addRule(selectedSet.rule_set_id, payload);
                addToast('Rule Added', 'success');
            }

            setShowRuleModal(false);
            setEditingRuleId(null);

            // Reset Form
            setConditions([{ id: '1', field: 'amount', operator: 'EQUALS', value: '', transform: 'NONE' }]);
            setNewRulePriority(activeRules.length + 1);
            setNewRuleType('EXACT_MATCH');

            fetchRulesForSet(selectedSet.rule_set_id);
        } catch (e: any) {
            console.error("Save Rule Error:", e);
            const msg = e.response?.data?.detail || e.message || 'Failed to save rule';
            addToast(`Error: ${msg}`, 'error');
        }
    };

    const handleDeleteRule = async (ruleId: string) => {
        try {
            await reconAPI.deleteRule(ruleId);
            addToast('Rule Deleted', 'success');
            if (selectedSet) fetchRulesForSet(selectedSet.rule_set_id);
        } catch (e) {
            addToast('Failed to delete rule', 'error');
        }
    };

    const handleDeleteRuleSet = async (setId: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        if (!confirm("Are you sure you want to delete this Entire Rule Set? All associated rules will be permanently removed.")) return;

        try {
            await reconAPI.deleteRuleSet(setId);
            addToast('Rule Set Deleted', 'success');
            if (selectedSet?.rule_set_id === setId) setSelectedSet(null);
            fetchRuleSets();
        } catch (e) {
            addToast('Failed to delete rule set', 'error');
        }
    };

    const [showEditModal, setShowEditModal] = useState(false);
    const [editName, setEditName] = useState('');
    const [editDesc, setEditDesc] = useState('');
    const [editTolAmt, setEditTolAmt] = useState(0);
    const [editFuzzyWindow, setEditFuzzyWindow] = useState(2);
    const [editKeys, setEditKeys] = useState<string[]>([]);
    const [editCrossSectorTarget, setEditCrossSectorTarget] = useState('');

    const openEditModal = (rs: any, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setEditName(rs.name);
        setEditDesc(rs.description || '');
        setEditTolAmt(rs.tolerance_amount || 0);
        setEditFuzzyWindow(rs.fuzzy_date_window || 2);
        setEditKeys(rs.grouping_keys || []);
        setEditCrossSectorTarget(rs.cross_sector_target || '');
        setShowEditModal(true);
    };

    const handleUpdateRuleSet = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSet && !showEditModal) return;
        const setId = selectedSet?.rule_set_id;
        if (!setId) return;

        try {
            await reconAPI.updateRuleSet(setId, {
                name: editName,
                description: editDesc,
                recon_type: selectedSet.recon_type,
                tolerance_amount: editTolAmt,
                tolerance_percent: 0.0,
                fuzzy_date_window: editFuzzyWindow,
                grouping_keys: editKeys,
                cross_sector_target: editCrossSectorTarget || null
            });
            addToast('Configuration Updated', 'success');
            setShowEditModal(false);
            fetchRulesForSet(setId);
            fetchRuleSets();
        } catch (e: any) {
            addToast('Failed to update configuration', 'error');
        }
    };



    const fetchDatasets = async () => {
        try {
            const data = await ingestAPI.getDatasets();
            // Filter for processed DATASET GROUPS (as per user requirement)
            setAvailableDatasets(data.filter((d: any) => d.status === 'Processed' && d.type === 'GROUP') || []);
        } catch (e) {
            console.error(e);
            addToast('Failed to load dataset groups', 'error');
        }
    };

    const handleRunRecon = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedDatasetId || !selectedReconSet) return;

        setIsRunning(true);
        try {
            await reconAPI.runReconOnDataset(selectedReconSet.rule_set_id, selectedDatasetId);

            addToast(`Reconciliation job started for ${selectedReconSet.name}`, 'success');
            setShowRunModal(false);
            setSelectedDatasetId('');
            setSelectedReconSet(null);
        } catch (err: any) {
            console.error(err);
            addToast('Failed to start reconciliation', 'error');
        } finally {
            setIsRunning(false);
        }
    };

    // Helper to format JSON logic to readable text
    const formatRuleLogic = (logic: any) => {
        if (!logic) return "No logic defined";
        try {
            return (
                <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-1">
                        {logic.conditions.map((c: any, i: number) => (
                            <div key={i} className="flex items-center gap-1.5">
                                {i > 0 && <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1 rounded font-bold text-slate-400">AND</span>}
                                <span className="text-slate-700 dark:text-slate-300">
                                    {c.transform !== 'NONE' && <span className="text-[10px] text-indigo-500 font-mono mr-1 italic">[{c.transform.toLowerCase().replace('_', ' ')}]</span>}
                                    <span className="font-medium">{(c.field || 'Field').replace('_', ' ').toUpperCase()}</span>
                                    {' '}{c.operator.toLowerCase().replace('_', ' ')}{' '}
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{c.value_target || 'Target'}</span>
                                </span>
                            </div>
                        ))}
                    </div>

                    {logic.gateway && (
                        <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Channel</span>
                            <span className="text-[10px] px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded font-medium">
                                {logic.gateway.replace('CATEGORY:', 'GRP: ')}
                            </span>
                        </div>
                    )}

                    {logic.splits && logic.splits.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                            {logic.splits.map((s: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-1.5 px-2 py-1 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/50 rounded-lg">
                                    <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">{s.label || 'All'}</span>
                                    <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">{s.formula}</span>
                                    <span className="text-[9px] text-slate-400">→</span>
                                    <span className="text-[10px] font-medium text-slate-700 dark:text-slate-300">
                                        {s.target}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            );
            // Fallback for single legacy
            const field = (logic.field || 'Field').replace('_', ' ').toUpperCase();
            const operator = logic.operator || 'IS';
            const val = logic.value_target ? `"${logic.value_target}"` : 'Target';
            return `Match where ${field} ${operator} ${val}`;
        } catch {
            return JSON.stringify(logic);
        }
    };

    // --- RENDER: Detail View ---
    if (selectedSet) {
        return (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                {/* Header */}
                <div className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
                    <button
                        onClick={() => setSelectedSet(null)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-slate-500" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                                {selectedSet.name}
                            </h1>
                            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded">
                                {selectedSet.recon_type}
                            </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">{selectedSet.description}</p>
                    </div>
                    <div className="ml-auto flex gap-3">
                        <button
                            onClick={() => openEditModal(selectedSet)}
                            className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2"
                        >
                            <Settings2 className="w-4 h-4" /> Edit Config
                        </button>
                        <button
                            onClick={() => handleDeleteRuleSet(selectedSet.rule_set_id)}
                            className="p-2 border border-red-100 dark:border-red-900/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                            title="Delete Rule Set"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => {
                                setEditingRuleId(null);
                                setShowRuleModal(true);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95"
                        >
                            <Plus className="w-4 h-4" /> Add Logic Rule
                        </button>
                    </div>
                </div>

                {/* Configuration Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Matching Tolerance</h3>
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white">{selectedSet.tolerance_amount.toFixed(2)}</span>
                            <span className="text-xs font-bold text-slate-400">ABS</span>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Grouping Keys</h3>
                        <div className="flex flex-wrap gap-1">
                            {selectedSet.grouping_keys?.map((k: string) => (
                                <span key={k} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs rounded font-medium border border-slate-200 dark:border-slate-700">
                                    {k}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Status</h3>
                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-5 h-5" />
                            <span className="text-sm font-bold">Active</span>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Total Rules</h3>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">
                            {activeRules.length}
                        </div>
                    </div>
                </div>

                {/* Rules List */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/50">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Layers className="w-4 h-4 text-indigo-500" /> Execution Pipeline
                        </h3>
                        <span className="text-xs text-slate-500">Processing Order: Priority 1 → N</span>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {activeRules.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Layers className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                                </div>
                                <p className="text-slate-900 dark:text-white font-medium">No rules defined</p>
                                <p className="text-slate-500 text-sm mt-1 max-w-xs mx-auto">Add rules to define how {selectedSet.recon_type} transactions should be matched.</p>
                                <button onClick={() => setShowRuleModal(true)} className="mt-4 text-indigo-600 font-bold text-sm hover:underline">Add First Rule</button>
                            </div>
                        ) : (
                            activeRules.map((rule: any) => (
                                <div key={rule.rule_id} className="p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                    {/* Priority Badge */}
                                    <div className="shrink-0 flex flex-col items-center gap-1">
                                        <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-bold text-lg flex items-center justify-center border border-indigo-100 dark:border-indigo-800">
                                            {rule.priority}
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase">Priority</span>
                                    </div>

                                    {/* Description/Main Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wide ${rule.rule_type === 'EXACT_MATCH'
                                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400'
                                                : 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400'
                                                }`}>
                                                {rule.rule_type.replace('_', ' ')}
                                            </span>
                                            <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">ID: {rule.rule_id.substring(0, 8)}</span>
                                        </div>

                                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                                            {formatRuleLogic(rule.logic_expression)}
                                        </p>

                                        {/* Raw Logic Tooltip/Subtext */}
                                        <code className="text-[10px] text-slate-400 mt-1 block truncate font-mono opacity-60">
                                            {JSON.stringify(rule.logic_expression)}
                                        </code>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => openEditRuleModal(rule)}
                                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                                        >
                                            <Settings2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteRule(rule.rule_id)}
                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Add Rule Modal - Visual Builder */}
                {showRuleModal && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
                        <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col md:flex-row min-h-[600px]">

                            {/* Left Panel: Context & Templates */}
                            <div className="w-full md:w-80 bg-slate-50 dark:bg-slate-950/50 border-r border-slate-100 dark:border-slate-800 p-8 flex flex-col">
                                <div className="mb-8">
                                    <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-4">
                                        <Zap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                                        {editingRuleId ? 'Modify Strategy' : 'Match Strategy'}
                                    </h2>
                                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                                        Select a pre-built template or build a custom multi-step matching pipeline.
                                    </p>
                                </div>

                                <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-4">Smart Templates</span>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNewRuleType("EXACT_MATCH");
                                            setConditions([{ id: '1', field: 'amount', operator: 'EQUALS', value: '0', transform: 'NONE' }]);
                                            setGroupedSplits([]);
                                        }}
                                        className="w-full p-4 text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl hover:border-indigo-500 hover:ring-4 hover:ring-indigo-500/10 transition-all group lg:animate-in lg:fade-in lg:slide-in-from-left-4 lg:duration-300"
                                    >
                                        <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600">Perfect Match</p>
                                        <p className="text-[10px] text-slate-500 mt-1">1:1 Exact amount sync.</p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNewRuleType("FUZZY_MATCH");
                                            setConditions([
                                                { id: '1', field: 'amount', operator: 'EQUALS', value: '0.05', transform: 'NONE' },
                                                { id: '2', field: 'description', operator: 'CONTAINS', value: '{internal_id}', transform: 'STRIP_NON_ALNUM' }
                                            ]);
                                            setGroupedSplits([]);
                                        }}
                                        className="w-full p-4 text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl hover:border-indigo-500 hover:ring-4 hover:ring-indigo-500/10 transition-all group lg:animate-in lg:fade-in lg:slide-in-from-left-4 lg:duration-400"
                                    >
                                        <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600">Fuzzy Reference</p>
                                        <p className="text-[10px] text-slate-500 mt-1">Tolerance + Partial text match.</p>
                                    </button>
                                </div>

                                <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                                    <button onClick={() => setShowRuleModal(false)} className="w-full py-3 text-sm font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">Discard Changes</button>
                                </div>
                            </div>

                            {/* Right Panel: Manual Configuration */}
                            <div className="flex-1 p-8 overflow-y-auto max-h-[85vh]">
                                <form onSubmit={handleAddRule} className="space-y-8">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Builder Canvas</h3>
                                        <button onClick={() => setShowRuleModal(false)} className="md:hidden p-2 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6 p-6 bg-slate-50 dark:bg-slate-950/30 rounded-3xl border border-slate-100 dark:border-slate-800/50">
                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Engine Mode</label>
                                            <div className="relative">
                                                <select
                                                    className="w-full px-4 py-3 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-bold focus:border-indigo-500 appearance-none transition-all outline-none"
                                                    value={newRuleType}
                                                    onChange={e => setNewRuleType(e.target.value)}
                                                >
                                                    <option value="EXACT_MATCH">Exact Search</option>
                                                    <option value="FUZZY_MATCH">Heuristic / Fuzzy</option>
                                                    <option value="ONE_TO_MANY">Aggregation Loop</option>
                                                </select>
                                                <ChevronDown className="bg-transparent pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Settlement Channel / Gateway</label>
                                            <div className="relative">
                                                <select
                                                    className="w-full px-4 py-3 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-bold focus:border-indigo-500 appearance-none transition-all outline-none"
                                                    value={sourceGateway}
                                                    onChange={e => setSourceGateway(e.target.value)}
                                                >
                                                    <option value="">Select Category Group</option>
                                                    {Object.keys(sourceGroups).map(cat => (
                                                        <option key={cat} value={cat}>{cat.replace(/_/g, ' ')} ({sourceGroups[cat].length} APIs)</option>
                                                    ))}
                                                    <optgroup label="Direct API Lookup">
                                                        {sources.map(s => (
                                                            <option key={s.id} value={s.id}>{s.name} (Direct)</option>
                                                        ))}
                                                    </optgroup>
                                                </select>
                                                <ChevronDown className="bg-transparent pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Priority Slot</label>
                                            <input
                                                type="number"
                                                className="w-full px-4 py-3 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-bold focus:border-indigo-500 transition-all outline-none"
                                                value={newRulePriority}
                                                onChange={e => setNewRulePriority(parseInt(e.target.value))}
                                            />
                                        </div>
                                    </div>

                                    {/* Settlement Split Logic - Visible only in ONE_TO_MANY mode */}
                                    {newRuleType === 'ONE_TO_MANY' && (
                                        <div className="p-6 bg-emerald-50/10 dark:bg-emerald-900/5 border-2 border-emerald-100/30 dark:border-emerald-900/10 rounded-3xl space-y-6 animate-in fade-in zoom-in-95 duration-500">
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg flex items-center justify-center">
                                                        <GitBranch className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-tight">Settlement Disbursement Board</h4>
                                                        <p className="text-[10px] text-emerald-600/70 dark:text-emerald-500/60">Logic: One Transaction Type → Many Account Destinations.</p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={addPaymentType}
                                                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-md shadow-emerald-500/20"
                                                >
                                                    + New Payment Type
                                                </button>
                                            </div>

                                            <div className="space-y-4">
                                                {groupedSplits.length === 0 && (
                                                    <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400">
                                                        <Zap className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                                        <p className="text-xs font-bold uppercase tracking-widest">No Disbursement Rules</p>
                                                        <p className="text-[10px]">Add a payment type to define its routing destinations.</p>
                                                    </div>
                                                )}

                                                {groupedSplits.map((group) => (
                                                    <div key={group.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                                        {/* Group Header */}
                                                        <div className="bg-slate-50 dark:bg-slate-950/50 px-4 py-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                                                            <div className="flex items-center gap-3 flex-1">
                                                                <label className="text-[9px] font-black text-slate-400 uppercase">Identifying Payment Type</label>
                                                                <input
                                                                    className="bg-transparent border-b border-slate-200 dark:border-slate-800 text-sm font-black text-slate-800 dark:text-white focus:border-indigo-500 focus:outline-none px-1"
                                                                    value={group.type}
                                                                    placeholder="e.g. VAT, CIT..."
                                                                    onChange={(e) => updateGroup(group.id, { type: e.target.value })}
                                                                />
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full font-bold text-slate-500">
                                                                    {group.destinations.reduce((sum: number, d: any) => sum + (parseFloat(d.percentage) || 0), 0)}% Allocated
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removePaymentType(group.id)}
                                                                    className="p-1.5 text-slate-300 hover:text-red-500 transition-colors"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {/* Destination Rows */}
                                                        <div className="p-3 space-y-2">
                                                            {group.destinations.map((dest: any) => (
                                                                <div key={dest.id} className="grid grid-cols-12 gap-3 items-center group/row">
                                                                    <div className="col-span-1 flex justify-center">
                                                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                                                                    </div>
                                                                    <div className="col-span-6">
                                                                        <input
                                                                            className="w-full text-xs font-bold text-slate-700 dark:text-slate-300 bg-transparent border-b border-transparent focus:border-emerald-500 focus:outline-none py-1"
                                                                            placeholder="Settlement Destination Code"
                                                                            value={dest.target}
                                                                            onChange={(e) => updateDestination(group.id, dest.id, { target: e.target.value })}
                                                                        />
                                                                    </div>
                                                                    <div className="col-span-3 flex items-center gap-2">
                                                                        <input
                                                                            type="number"
                                                                            className="w-full text-right text-xs font-black text-emerald-600 dark:text-emerald-400 bg-transparent py-1 focus:outline-none"
                                                                            value={dest.percentage}
                                                                            placeholder="0"
                                                                            onChange={(e) => updateDestination(group.id, dest.id, { percentage: e.target.value })}
                                                                        />
                                                                        <span className="text-[10px] font-bold text-slate-400">%</span>
                                                                    </div>
                                                                    <div className="col-span-2 flex justify-end opacity-0 group-hover/row:opacity-100 transition-opacity">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                const newDests = group.destinations.filter((d: any) => d.id !== dest.id);
                                                                                updateGroup(group.id, { destinations: newDests });
                                                                            }}
                                                                            className="p-1 px-2 text-[10px] font-bold text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 rounded"
                                                                        >
                                                                            Delete
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ))}

                                                            <button
                                                                type="button"
                                                                onClick={() => addDestination(group.id)}
                                                                className="w-full py-2 border border-dashed border-slate-100 dark:border-slate-800 rounded-xl text-[9px] font-black uppercase text-slate-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/5 hover:text-emerald-600 transition-all flex items-center justify-center gap-2"
                                                            >
                                                                <Plus className="w-3 h-3" />
                                                                Add Another Destination
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                                                <Layers className="w-4 h-4 text-indigo-500" />
                                                Logic Pipeline (AND-Sequential)
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={addCondition}
                                                className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all"
                                            >
                                                + New Step
                                            </button>
                                        </div>

                                        {/* Industry Template Library */}
                                        <div className="bg-indigo-50/20 dark:bg-indigo-900/5 p-6 rounded-[2.5rem] border border-indigo-100/50 dark:border-indigo-900/20 space-y-5">
                                            <div className="flex items-center justify-between border-b border-indigo-100/30 dark:border-indigo-900/20 pb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl">
                                                        <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                                                    </div>
                                                    <div>
                                                        <span className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Industry Template Library</span>
                                                        <p className="text-[10px] text-indigo-400 font-medium italic">Select a pre-built logic pattern to populate the canvas.</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Tabs */}
                                            <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                                                {Object.keys(CATEGORIZED_PRESETS).map(tab => (
                                                    <button
                                                        key={tab}
                                                        type="button"
                                                        onClick={() => setActivePresetTab(tab)}
                                                        className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${activePresetTab === tab
                                                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                                            : 'bg-white dark:bg-slate-900 text-slate-400 hover:text-indigo-500 border border-slate-100 dark:border-slate-800'
                                                            }`}
                                                    >
                                                        {tab}
                                                    </button>
                                                ))}
                                            </div>

                                            {/* Grid */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in zoom-in-95 duration-300">
                                                {(CATEGORIZED_PRESETS as any)[activePresetTab].map((p: any, idx: number) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => applyPreset(p)}
                                                        className="bg-white dark:bg-slate-900 p-4 rounded-3xl border-2 border-slate-50 dark:border-slate-800 hover:border-indigo-500 hover:shadow-xl hover:-translate-y-1 transition-all text-left group relative overflow-hidden"
                                                    >
                                                        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-150 transition-transform text-2xl">
                                                            {p.icon}
                                                        </div>
                                                        <div className="relative z-10">
                                                            <span className="text-xl mb-3 block">{p.icon}</span>
                                                            <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase group-hover:text-indigo-600">{p.name}</h4>
                                                            <p className="text-[9px] text-slate-400 mt-1 leading-tight">{p.desc}</p>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            {conditions.map((condition, idx) => (
                                                <div key={condition.id} className="group/row animate-in slide-in-from-top-2 duration-300">
                                                    <div className="flex items-center gap-4 mb-2">
                                                        <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                                            {idx + 1}
                                                        </div>
                                                        <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeCondition(condition.id)}
                                                            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-300 hover:text-red-500 rounded-lg transition-all"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>

                                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-5 bg-white dark:bg-slate-950 border-2 border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm hover:border-indigo-100 dark:hover:border-indigo-900/50 transition-all">
                                                        <div className="space-y-1">
                                                            <label className="text-[9px] font-bold text-slate-400 uppercase">Input</label>
                                                            <select
                                                                className="w-full bg-transparent text-xs font-black focus:outline-none"
                                                                value={condition.field}
                                                                onChange={(e) => updateCondition(condition.id, { field: e.target.value })}
                                                            >
                                                                <option value="amount">Amount (Gross)</option>
                                                                <option value="reference_id">UTR / Ref</option>
                                                                <option value="revenue_head">Revenue Head</option>
                                                                <option value="channel">Channel (POS/Web)</option>
                                                                <option value="value_date">Value Date</option>
                                                                <option value="currency">Currency</option>
                                                                <option value="counterparty">Payer ID</option>
                                                            </select>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <label className="text-[9px] font-bold text-slate-400 uppercase">Pipe</label>
                                                            <select
                                                                className="w-full bg-transparent text-xs font-black text-indigo-500 focus:outline-none"
                                                                value={condition.transform}
                                                                onChange={(e) => updateCondition(condition.id, { transform: e.target.value })}
                                                            >
                                                                <option value="NONE">Raw</option>
                                                                <option value="STRIP_NON_ALNUM">Clean</option>
                                                                <option value="ABS">Abs</option>
                                                                <option value="UPPER">Upper</option>
                                                                <option value="DATE_ONLY">YMD</option>
                                                            </select>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <label className="text-[9px] font-bold text-slate-400 uppercase">Compare</label>
                                                            <select
                                                                className="w-full bg-transparent text-xs font-black focus:outline-none"
                                                                value={condition.operator}
                                                                onChange={(e) => updateCondition(condition.id, { operator: e.target.value })}
                                                            >
                                                                <option value="EQUALS">=</option>
                                                                <option value="CONTAINS">In</option>
                                                                <option value="WITHIN_RANGE">+/-</option>
                                                                <option value="REGEX">Pattern</option>
                                                            </select>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <label className="text-[9px] font-bold text-slate-400 uppercase">Target</label>
                                                            <input
                                                                className="w-full bg-transparent text-xs font-black placeholder:text-slate-300 focus:outline-none"
                                                                placeholder="Value or {ref}"
                                                                value={condition.value}
                                                                onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-2 text-[10px] text-slate-400 italic">
                                            <Shield className="w-3.5 h-3.5" />
                                            Changes are validated before persistence.
                                        </div>
                                        <button
                                            type="submit"
                                            className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-sm shadow-xl shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-3"
                                        >
                                            <Save className="w-4 h-4" />
                                            {editingRuleId ? 'Commit Strategy' : 'Initialize Rule'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // --- RENDER: Main List View ---
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header & Toggle */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300">
                        Reconciliation Rules
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        Configure matching logic for disparate data sources
                    </p>
                </div>

                {/* Main View Toggle */}
                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg flex gap-1 border border-slate-200 dark:border-slate-700">
                    <button
                        onClick={() => setViewMode('API')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'API'
                            ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                    >
                        <Database className="w-4 h-4" />
                        API Data
                    </button>
                    <button
                        onClick={() => setViewMode('FILE')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'FILE'
                            ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                    >
                        <FileText className="w-4 h-4" />
                        File Uploads
                    </button>
                </div>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-between">
                <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search rule sets..."
                        className="pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 w-64 shadow-sm"
                    />
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-indigo-500/20"
                >
                    <Plus className="w-4 h-4" />
                    New Rule Set
                </button>
            </div>

            {/* Rule Sets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                    <div className="col-span-full flex justify-center py-20">
                        <RefreshCw className="w-6 h-6 animate-spin text-slate-400" />
                    </div>
                ) : ruleSets.length === 0 ? (
                    <div className="col-span-full text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/50">
                        <Layers className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-4" />
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No Rule Sets Configured</h3>
                        <p className="text-slate-500 text-sm mt-2">Create a new set to define matching logic for {viewMode === 'API' ? 'API Connectors' : 'File Uploads'}.</p>
                    </div>
                ) : (
                    ruleSets.map((rs: any) => (
                        <div
                            key={rs.rule_set_id}
                            onClick={() => fetchRulesForSet(rs.rule_set_id)}
                            className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/10 transition-all cursor-pointer relative overflow-hidden flex flex-col h-full"
                        >
                            <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex gap-2">
                                <button onClick={(e) => handleDeleteRuleSet(rs.rule_set_id, e)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 rounded transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                                <button onClick={(e) => openEditModal(rs, e)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-500 rounded transition-colors">
                                    <Settings2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="flex items-start gap-4 mb-4">
                                <div className={`shrink-0 p-3 rounded-xl ${viewMode === 'API' ? 'bg-cyan-50 dark:bg-cyan-900/20 text-cyan-600' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600'}`}>
                                    {viewMode === 'API' ? <Database className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 dark:text-white text-lg group-hover:text-indigo-600 transition-colors">
                                        {rs.name}
                                    </h3>
                                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 min-h-[2.5em]">
                                        {rs.description || "No description provided."}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-slate-50 dark:bg-slate-950/50 rounded-lg p-3 text-xs space-y-2 border border-slate-100 dark:border-slate-800 mb-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-500 font-medium">Active Rules</span>
                                    <span className="font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">{rs.rules?.length || 0}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-500 font-medium">Tolerance</span>
                                    <div className="flex items-center gap-1">
                                        <span className="font-mono text-slate-700 dark:text-slate-300 font-bold">{rs.tolerance_amount.toFixed(2)}</span>
                                        <span className="text-[9px] bg-slate-200 dark:bg-slate-800 px-1 rounded font-bold text-slate-500">ABS</span>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-500 font-medium">Success Rate</span>
                                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{rs.successRate || 95}%</span>
                                </div>
                            </div>



                            <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between text-xs">
                                <div className="flex items-center gap-1.5 text-slate-400">
                                    <div className={`w-2 h-2 rounded-full ${rs.active !== false ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-slate-400'}`}></div>
                                    <span className="font-medium">Active (v{rs.version})</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    {viewMode === 'FILE' && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedReconSet(rs);
                                                setShowRunModal(true);
                                                fetchDatasets();
                                            }}
                                            className="px-2 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded hover:bg-emerald-100 dark:hover:bg-emerald-900/40 font-bold flex items-center gap-1 transition-colors"
                                        >
                                            <Play className="w-3 h-3" /> Run
                                        </button>
                                    )}
                                    <span className="text-indigo-600 dark:text-indigo-400 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                        Configure <ArrowRight className="w-3 h-3" />
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Run Recon Modal */}
            {showRunModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Run Reconciliation</h2>
                                <p className="text-xs text-slate-500">Select an existing <strong>Data Group</strong> to check against <strong>{selectedReconSet?.name}</strong></p>
                            </div>
                            <button onClick={() => setShowRunModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
                        </div>

                        <form onSubmit={handleRunRecon} className="p-6 space-y-6">

                            <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar p-1">
                                {availableDatasets.length === 0 ? (
                                    <div className="text-center py-8 text-slate-400">
                                        <Database className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                        <p className="text-sm">No processed data groups found.</p>
                                        <p className="text-xs">Create a multi-file upload (Group) in Data Prep first.</p>
                                    </div>
                                ) : (
                                    availableDatasets.map((ds) => (
                                        <label
                                            key={ds.dataset_id}
                                            className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedDatasetId === ds.dataset_id
                                                ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 ring-1 ring-indigo-500'
                                                : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="dataset"
                                                value={ds.dataset_id}
                                                checked={selectedDatasetId === ds.dataset_id}
                                                onChange={() => setSelectedDatasetId(ds.dataset_id)}
                                                className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                                            />
                                            <div className="flex-1">
                                                <div className="flex justify-between items-center">
                                                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">{ds.name}</span>
                                                    <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">Processed</span>
                                                </div>
                                                <div className="flex justify-between items-center mt-1">
                                                    <span className="text-xs text-slate-500">{new Date(ds.created_at).toLocaleDateString()}</span>
                                                    <span className="text-xs text-slate-400 font-mono">{(ds.files || []).length} files</span>
                                                </div>
                                            </div>
                                        </label>
                                    ))
                                )}
                            </div>

                            <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowRunModal(false)}
                                    className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!selectedDatasetId || isRunning}
                                    className="flex-1 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                                    {isRunning ? 'Queueing...' : 'Run Reconciliation'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Create Modal - Kept same as before but simplified for this replacement block */}
            {
                showCreateModal && (
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Create Reconciliation Set</h2>
                                <p className="text-xs text-slate-500 mt-1">Define high-level grouping logic for {viewMode === 'API' ? 'API Streams' : 'File Batches'}.</p>
                            </div>

                            <form onSubmit={handleCreateSet} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Set Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-indigo-500 text-sm"
                                        placeholder="e.g. Standard Wire Recon"
                                        value={newSetName}
                                        onChange={e => setNewSetName(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                                    <textarea
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-indigo-500 h-24 resize-none text-sm"
                                        placeholder="Explain the purpose of this rule set..."
                                        value={newSetDesc}
                                        onChange={e => setNewSetDesc(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                                        <Globe className="w-3 h-3 text-indigo-500" />
                                        Cross-Sector Target (Optional)
                                    </label>
                                    <select
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                                        value={newCrossSectorTarget}
                                        onChange={e => setNewCrossSectorTarget(e.target.value)}
                                    >
                                        <option value="">Default (Based on Sector)</option>
                                        <option value="canonical_transactions">Canonical Transactions</option>
                                        <option value="government_transactions">Government Transactions</option>
                                        <option value="fintech_transactions">Fintech Transactions</option>
                                        <option value="bank_transactions">Banking Core Table</option>
                                    </select>
                                    <p className="text-[10px] text-slate-500 mt-1 italic">Use this to reconcile across different business domains (e.g. Wallet vs Bank).</p>
                                </div>

                                <div className="bg-indigo-50 dark:bg-indigo-950/30 rounded-lg p-3 flex gap-3 items-start">
                                    <AlertTriangle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                                    <div className="text-xs text-indigo-900 dark:text-indigo-200">
                                        You are creating a rule set for <strong>{viewMode}</strong> data. Rules created here will only apply to {viewMode === 'API' ? 'real-time API transactions' : 'uploaded batch files'}.
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateModal(false)}
                                        className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg shadow-indigo-500/20"
                                    >
                                        Create Set
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* Edit Set Modal */}
            {
                showEditModal && (
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Edit Configuration</h2>
                                    <p className="text-xs text-slate-500">Update high-level matching parameters.</p>
                                </div>
                                <button onClick={() => setShowEditModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
                            </div>

                            <form onSubmit={handleUpdateRuleSet} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Set Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                                        value={editName}
                                        onChange={e => setEditName(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                                    <textarea
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-indigo-500 h-20 resize-none text-sm font-medium"
                                        value={editDesc}
                                        onChange={e => setEditDesc(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Tolerance (Amount)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                                            value={editTolAmt}
                                            onChange={e => setEditTolAmt(Number(e.target.value))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Date Window (Days)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="30"
                                            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                                            value={editFuzzyWindow}
                                            onChange={e => setEditFuzzyWindow(Number(e.target.value))}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Grouping Keys</label>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {(editKeys || []).map(k => (
                                            <span key={k} className="flex items-center gap-1.5 px-2 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-xs rounded border border-indigo-100 dark:border-indigo-800 font-bold">
                                                {k}
                                                <X onClick={() => setEditKeys(prev => prev.filter(x => x !== k))} className="w-3 h-3 cursor-pointer hover:text-red-500" />
                                            </span>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-indigo-500 text-sm"
                                            placeholder="Add key (e.g. ref_id)"
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    const val = (e.target as HTMLInputElement).value.trim();
                                                    if (val && !editKeys.includes(val)) {
                                                        setEditKeys([...(editKeys || []), val]);
                                                        (e.target as HTMLInputElement).value = '';
                                                    }
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                                        <Globe className="w-3 h-3 text-indigo-500" />
                                        Cross-Sector Target
                                    </label>
                                    <select
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                                        value={editCrossSectorTarget}
                                        onChange={e => setEditCrossSectorTarget(e.target.value)}
                                    >
                                        <option value="">Default (Based on Sector)</option>
                                        <option value="canonical_transactions">Canonical Transactions</option>
                                        <option value="government_transactions">Government Transactions</option>
                                        <option value="fintech_transactions">Fintech Transactions</option>
                                        <option value="bank_transactions">Banking Core Table</option>
                                    </select>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowEditModal(false)}
                                        className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2"
                                    >
                                        <Save className="w-4 h-4" /> Save Changes
                                    </button>
                                </div>
                            </form>
                        </div >
                    </div >
                )
            }
        </div >
    );
};
