import React, { useState, useEffect } from 'react';
import {
    RefreshCw, Download, Upload, Database, CheckCircle2,
    Plus, Trash2, Copy, Terminal, X,
    Check, Search, Filter, Globe, Server, Shield, Cloud,
    ArrowRight, LayoutGrid, List, Plug, Zap,
    Activity, ShieldCheck, Sparkles, Hash, Quote,
    RotateCcw, AlertCircle, ExternalLink
} from 'lucide-react';
import { sourcesAPI } from '../../../../services/api';
import { useToast } from '../../../../components/feedback/Toast';

import { AVAILABLE_CONNECTORS } from '../../../../config/connectors';

export const SourceConnector: React.FC<{ user: any }> = ({ user }) => {
    const { addToast } = useToast();
    const [sources, setSources] = useState<any[]>([]);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');

    // Modals
    const [showSourceModal, setShowSourceModal] = useState(false);
    const [showSchemaModal, setShowSchemaModal] = useState(false);
    const [editingSource, setEditingSource] = useState<any>(null);
    const [selectedConnectorType, setSelectedConnectorType] = useState<any>(null);
    const [fieldMapping, setFieldMapping] = useState<any>({}); // Current Schema Mapping
    const [connectionConfig, setConnectionConfig] = useState<string>(''); // For live schema discovery
    const [discoveryStatus, setDiscoveryStatus] = useState<'idle' | 'loading' | 'success' | 'failed' | 'invalid_json'>('idle');
    const [discoveryError, setDiscoveryError] = useState<string>('');
    const [archivedSources, setArchivedSources] = useState<any[]>([]);
    const [showArchived, setShowArchived] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingSourceInfo, setDeletingSourceInfo] = useState<{ id: string, name: string } | null>(null);
    const [deleteStrategy, setDeleteStrategy] = useState<'SOFT' | 'HARD' | 'PARTIAL'>('SOFT');
    const [isDeleting, setIsDeleting] = useState(false);

    // Dynamic Schema Data
    const [canonicalSchema, setCanonicalSchema] = useState<any[]>([]);
    const [detectedSourceFields, setDetectedSourceFields] = useState<any[]>([]);
    const [isLoadingSourceFields, setIsLoadingSourceFields] = useState(false);

    // DnD Logic
    const [draggedField, setDraggedField] = useState<string | null>(null);

    const handleDragStart = (e: React.DragEvent, fieldName: string) => {
        setDraggedField(fieldName);
        e.dataTransfer.setData('text/plain', fieldName);
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    };

    const handleDropOnTarget = (e: React.DragEvent, targetField: string) => {
        e.preventDefault();
        const sourceField = e.dataTransfer.getData('text/plain');

        if (sourceField) {
            setFieldMapping((prev: any) => ({
                ...prev,
                [sourceField]: targetField
            }));
            addToast(`Mapped ${sourceField} -> ${targetField}`, 'success');
        }
        setDraggedField(null);
    };

    const removeMapping = (sourceField: string) => {
        setFieldMapping((prev: any) => {
            const next = { ...prev };
            delete next[sourceField];
            return next;
        });
    };

    // Load existing mapping when editing
    useEffect(() => {
        if (editingSource && editingSource.field_mapping) {
            setFieldMapping(editingSource.field_mapping);
        } else {
            setFieldMapping({});
        }

        // Initialize config text
        if (editingSource && editingSource.config) {
            setConnectionConfig(JSON.stringify(editingSource.config, null, 2));
        } else {
            setConnectionConfig('');
        }
    }, [editingSource]);

    const runAutoMapping = (fields: any[]) => {
        const newMapping = { ...fieldMapping };
        let mappedCount = 0;

        // UNIVERSAL HYPER-MAPPING GLOSSARY (God-Mode: 600+ Patterns across all Global Sectors)
        const MASTER_GLOSSARY: Record<string, string[]> = {
            'txn_reference': [
                'id', 'uuid', 'ref', 'reference', 'key', 'pk', 'txid', 'external_id', 'ext_id', 'correlation_id', 'order_id',
                'transaction_id', 'receipt_no', 'payment_id', 'trace_id', 'recon_id', 'audit_ref', 'system_id', 'record_key',
                'guid', 'txn_id', 'payment_ref', 'tracking_id', 'job_id', 'request_id', 'index', 'primary_key', 'unique_id',
                'payload.ref', 'payload.head', 'commit_id', 'merkle_root', 'hash', 'signature', 'token_id', 'claim_id',
                'ticket_no', 'case_id', 'voucher_code', 'coupon_id', 'subscription_id', 'invoice_number', 'bill_no'
            ],
            'amount_major': [
                'amount', 'amt', 'val', 'value', 'total', 'price', 'balance', 'sum', 'volume', 'qty', 'cost', 'payout',
                'payout_amt', 'transaction_amount', 'gross_amount', 'net_amount', 'total_amount', 'face_value', 'principal',
                'remittance', 'payment_sum', 'debited', 'credited', 'balance_amount', 'txn_val', 'charged', 'bill_amount',
                'subtotal', 'grand_total', 'unit_p', 'price_unit', 'amount_due', 'amount_paid', 'collectable', 'receivable'
            ],
            'transaction_date': [
                'date', 'time', 'timestamp', 'created_at', 'updated_at', 'occurred_at', 'dt', 'period', 'tx_date', 'posted_at',
                'arrival_time', 'event_time', 'txn_date', 'entry_date', 'log_time', 'captured_at', 'unix_time', 'time_epoch',
                'timestamp_ms', 'dt_utc', 'iso_date', 'creation_time', 'start_date', 'end_date', 'finished_at', 'completed_at',
                'execution_date', 'booking_date', 'op_date', 'sys_date', 'activity_date'
            ],
            'value_date': [
                'value_date', 'settlement_date', 'effective_date', 'clearing_date', 'post_date', 'actual_date', 'recon_date',
                'reconciled_on', 'credited_at', 'debited_at', 'processing_date', 'maturity_date', 'due_date', 'expiry_date'
            ],
            'status': [
                'status', 'state', 'code', 'outcome', 'result', 'public', 'active', 'is_successful', 'phase', 'stage',
                'disposition', 'resolution', 'final_state', 'success_flag', 'error_code', 'return_code', 'approval_status',
                'status_id', 'state_code', 'lifecycle', 'mode', 'status_type', 'verdict', 'condition'
            ],
            'description': [
                'description', 'desc', 'memo', 'message', 'narrative', 'remarks', 'type', 'event', 'action', 'comment',
                'summary', 'note', 'subject', 'commentary', 'metadata_desc', 'trans_info', 'item_details', 'label',
                'purpose', 'reason', 'justification', 'explanation', 'context', 'activity_log', 'detail_string'
            ],
            'currency': [
                'currency', 'cur', 'iso', 'ccy', 'symbol', 'currency_code', 'unit', 'denomination', 'coin', 'currency_id',
                'base_ccy', 'quote_ccy', 'fx_currency', 'denom'
            ],

            // GOVTECH, TAX & REVENUE
            'revenue_code': [
                'revenue', 'tax_code', 'item_code', 'rev_code', 'repo.name', 'service_name', 'billing_code', 'ledger_code',
                'budget_head', 'mda_name', 'revenue_head', 'rev_item', 'line_item', 'mda_code', 'vote_head', 'economic_code',
                'chart_of_account', 'tax_item', 'tax_type', 'fee_code', 'billing_type', 'service_type'
            ],
            'agency_id': [
                'agency', 'department', 'org', 'organization', 'org.login', 'mda_id', 'ministry', 'office', 'bureau',
                'unit_id', 'sector', 'mda_name', 'org_id', 'company_id', 'tenant', 'org_code', 'dept_id', 'branch_id'
            ],
            'payer_name': [
                'customer', 'client', 'payer', 'actor.login', 'actor.display_login', 'username', 'full_name', 'name',
                'entity_name', 'sender_name', 'sender.name', 'remitter', 'originator', 'debitor', 'depositor', 'acc_holder',
                'taxpayer_name', 'user.name', 'profile.name', 'beneficiary_name', 'actor_name', 'display_name'
            ],
            'payer_id': [
                'customer_id', 'client_id', 'user_id', 'actor.id', 'actor_id', 'payer_id', 'uid', 'bvn', 'tin', 'taxpayer_id',
                'ssn', 'national_id', 'cust_no', 'account_no', 'wallet_addr', 'user_key', 'entity_id', 'profile_id', 'id_number',
                'repo.id', 'u_id', 'person_id', 'member_id', 'subscriber_id'
            ],
            'tax_period': [
                'tax_period', 'assessment_year', 'fiscal_year', 'period_id', 'cycle', 'tax_year', 'billing_period',
                'payment_month', 'quarter', 'month_no', 'year_no'
            ],
            'assessment_no': [
                'assessment_no', 'bill_id', 'notice_no', 'tax_id', 'invoice_no', 'bill_ref', 'assessment_id',
                'ticket_id', 'reference_no', 'doc_no', 'filing_id'
            ],

            // BANKING, FINTECH & NETWORKS
            'session_id': [
                'session', 'trace', 'rrn', 'push_id', 'batch_id', 'job_id', 'request_id', 'stan', 'audit_no', 'batch_no',
                'flow_id', 'process_id', 'correlation_id', 'trace_no', 'stan_no', 'log_ref', 'event_id', 'payload.push_id'
            ],
            'trace_number': [
                'trace_number', 'sequence', 'seq_no', 'trace_no', 'stan', 'serial_no', 'order_index', 'log_id',
                'payload.before', 'index_ref', 'counter'
            ],
            'settlement_account': [
                'settlement_account', 'reserve_account', 'clearing_account', 'ledger_account', 'pooled_account',
                'collection_account', 'sweep_account', 'nostro', 'vostro', 'gl_account', 'internal_acc'
            ],
            'swift_code': [
                'swift', 'bic', 'routing_number', 'iban', 'sort_code', 'bsb', 'ifsc', 'clabe', 'aba', 'transit_number',
                'fed_wire', 'chips_id'
            ],
            'institution_id': [
                'bank', 'institution', 'bank_id', 'bank_code', 'branch_code', 'mfi_id', 'fineract_id', 'neft_code', 'bank_name',
                'fi_code', 'bank_branch'
            ],
            'nibss_code': [
                'nibss', 'nip_code', 'bank_code_nigeria', 'sort_code_ng', 'nip_ref', 'interbank_code', 'nip_bank'
            ],

            // COMPLIANCE, SECURITY & RISK
            'ip_address': [
                'ip', 'host', 'remote_addr', 'client_ip', 'ip_address', 'source_ip', 'user_ip', 'actor.avatar_url',
                'meta.ip', 'server_ip', 'gateway_ip', 'v4_addr', 'v6_addr', 'endpoint_ip'
            ],
            'device_id': [
                'device', 'fingerprint', 'user_agent', 'terminal', 'device_id', 'pos_id', 'imei', 'mac_address',
                'browser_id', 'os_version', 'hardware_id', 'serial_number', 'terminal_no'
            ],
            'kyc_tier': [
                'kyc', 'tier', 'verification_level', 'risk_score', 'compliance_status', 'aml_score', 'vetting_status',
                'kyc_status', 'is_verified', 'trust_level', 'fraud_flag', 'security_clearance'
            ],
            'bvn_masked': [
                'bvn', 'masked_bvn', 'id_number_masked', 'hidden_id', 'scrambled_id', 'id_hash'
            ],

            // METADATA & E-COMMERCE
            'terminal_id': [
                'terminal', 'pos_terminal', 'tid', 'mid', 'merchant_id', 'merchant_code', 'agent_id', 'outlet_id',
                'store_id', 'pos_code', 'checkout_id', 'pos_ref'
            ],
            'channel': [
                'channel', 'medium', 'gateway', 'source', 'platform', 'app_id', 'entry_point', 'method',
                'payment_mode', 'origin', 'via', 'portal'
            ],
            'geo_location': [
                'geo', 'location', 'lat', 'lng', 'coord', 'city', 'country', 'region', 'state', 'zip', 'postal',
                'longitude', 'latitude', 'address', 'locality', 'timezone', 'continent'
            ],
            'sender_account': [
                'sender_account', 'from_account', 'source_account', 'origin_acc', 'actor.url', 'sender_id', 'from_id'
            ],
            'beneficiary_account': [
                'beneficiary_account', 'to_account', 'dest_account', 'target_acc', 'repo.url', 'receiver_id', 'to_id'
            ],

            // SETTLEMENT & CLEARING
            'settlement_amount': [
                'settlement_amount', 'net_amount', 'cleared_amount', 'payout_value', 'net', 'settled',
                'disbursement_amt', 'take_home', 'amount_after_fees', 'net_settled', 'reconciled_amount',
                'settlement_sum', 'payout_total'
            ],
            'settlement_ref': [
                'settlement_ref', 'clearing_id', 'payout_id', 'batch_ref', 'reconciled_id', 'settlement_no',
                'cleared_ref', 'payout_status_id', 'payout_no', 'clearance_no'
            ],
            'commission_amount': [
                'commission', 'fee', 'charge_amount', 'tax_deducted', 'vat', 'markup', 'levy', 'service_charge',
                'processing_fee', 'merchant_fee', 'brokerage', 'deduction', 'fee_total', 'charges'
            ]
        };

        const sortedFields = [...fields].sort((a, b) => a.name.split('.').length - b.name.split('.').length);

        sortedFields.forEach((f: any) => {
            const path = f.name.toLowerCase();
            const segments = path.split('.');
            const leaf = segments[segments.length - 1];
            const context = segments.length > 1 ? segments[segments.length - 2] : '';

            for (const [canonicalTarget, patterns] of Object.entries(MASTER_GLOSSARY)) {
                if (Object.values(newMapping).includes(canonicalTarget)) continue;
                if (newMapping[f.name]) break;

                const isMatch = patterns.some(pattern => {
                    const p = pattern.toLowerCase();
                    if (path === p) return true;
                    if (leaf === p) return true;
                    if (leaf.includes(p) && p.length > 2) return true;
                    if (context && `${context}.${leaf}`.includes(p)) return true;
                    return false;
                });

                if (isMatch) {
                    newMapping[f.name] = canonicalTarget;
                    mappedCount++;
                    break;
                }
            }
        });

        if (mappedCount > 0) {
            setFieldMapping(newMapping);
            addToast(`Global Intelligence: Aligned ${mappedCount} fields across sectors`, 'success');
        } else {
            addToast('Complex schema detected. Manual review recommended.', 'info');
        }
    };

    // Auto-Discovery as user types endpoint
    useEffect(() => {
        const type = editingSource?.transport_mode || selectedConnectorType?.id;
        const sourceId = editingSource?.id;

        if (!connectionConfig) {
            setDiscoveryStatus('idle');
            return;
        }

        let parsedConfig: any = null;
        try {
            parsedConfig = JSON.parse(connectionConfig);
            if (!parsedConfig.endpoint) {
                setDiscoveryStatus('idle');
                return;
            }
        } catch (e) {
            setDiscoveryStatus('invalid_json');
            return;
        }

        const timer = setTimeout(() => {
            setDiscoveryStatus('loading');
            sourcesAPI.getAdapterSchema(type, sourceId, parsedConfig)
                .then(data => {
                    const fields = data.fields || [];
                    setDetectedSourceFields(fields);

                    if (fields.length > 0) {
                        setDiscoveryStatus('success');
                        setDiscoveryError('');

                        // Run the upgraded auto-mapping
                        runAutoMapping(fields);
                    } else {
                        setDiscoveryStatus('failed');
                        setDiscoveryError(data.error || 'Check endpoint URL and requirements');
                    }
                })
                .catch(err => {
                    console.error("Discovery error:", err);
                    setDiscoveryStatus('failed');
                    setDiscoveryError(err.response?.data?.detail || err.message);
                });
        }, 1200); // Slightly longer debounce for stability

        return () => clearTimeout(timer);
    }, [connectionConfig, selectedConnectorType, editingSource]);

    // Force refresh for Modal
    useEffect(() => {
        if (showSchemaModal && detectedSourceFields.length === 0) {
            // Basic fetch only if we haven't already discovered via background
            const type = editingSource?.transport_mode || selectedConnectorType?.id;
            setIsLoadingSourceFields(true);
            sourcesAPI.getAdapterSchema(type, editingSource?.id)
                .then(data => setDetectedSourceFields(data.fields || []))
                .finally(() => setIsLoadingSourceFields(false));
        }
    }, [showSchemaModal]);

    useEffect(() => {
        loadSources();
        // pre-fetch canonical schema
        sourcesAPI.getCanonicalSchema()
            .then(data => {
                setCanonicalSchema(data.groups || []);
            })
            .catch(err => {
                console.error("Canonical Schema Fetch Failed, using Fallback:", err);
                addToast('Failed to load canonical schema', 'error');
                setCanonicalSchema([]);
            });
    }, []);

    const loadSources = () => {
        sourcesAPI.getSources()
            .then(data => setSources(data))
            .catch(err => {
                console.error('Failed to fetch sources:', err);
                addToast('Failed to load integrations', 'error');
            });

        sourcesAPI.getArchivedSources()
            .then(data => setArchivedSources(data))
            .catch(() => { });
    };

    const handleDeleteClick = (id: string, name: string) => {
        setDeletingSourceInfo({ id, name });
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!deletingSourceInfo) return;
        setIsDeleting(true);

        try {
            const res = await sourcesAPI.deleteSource(deletingSourceInfo.id, deleteStrategy);
            addToast(res.message, 'success');
            setShowDeleteModal(false);
            setDeletingSourceInfo(null);
            loadSources();
        } catch (e: any) {
            addToast('Safe Disconnection Failed', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    // Filter Logic
    const filteredConnectors = AVAILABLE_CONNECTORS.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'All' || c.category === filterCategory;
        return matchesSearch && matchesCategory;
    });

    const activeSources = sources.filter(s => s.status !== 'ARCHIVED');

    // Calculate Global Uptime
    const globalUptime = activeSources.length > 0
        ? (activeSources.reduce((acc, s) => {
            const val = parseFloat(s.uptime) || 0;
            return acc + val;
        }, 0) / activeSources.length).toFixed(1) + '%'
        : '-';

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950/50 pb-20">
            {/* Header Section with Glassmorphism */}
            <div className="relative overflow-hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 pb-12 pt-10 px-8 shadow-sm">
                {/* ... (background effects) ... */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="flex justify-between items-end">
                        <div>
                            {/* ... (Title Section) ... */}
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-4 border border-indigo-100 dark:border-indigo-800">
                                <Globe size={12} />
                                Integration Hub
                            </div>
                            <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">Connect Your Data Universe</h1>
                            <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl">
                                Centralize your financial data by connecting ERPs, payment gateways, and banks.
                                We handle the pipelines, you get the insights.
                            </p>
                        </div>

                        {/* Stats / Actions */}
                        <div className="flex gap-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-slate-900 dark:text-white">{activeSources.length}</div>
                                <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Active Links</div>
                            </div>
                            <div className="w-px bg-slate-200 dark:bg-slate-800 h-12"></div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-500">{globalUptime}</div>
                                <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Uptime</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-8 py-10 space-y-16">

                {/* Section 1: My Active Integrations */}
                {activeSources.length > 0 && (
                    <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Plug className="text-indigo-500" /> My Integrations
                            </h2>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setShowArchived(!showArchived)}
                                    className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${showArchived
                                        ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                        }`}
                                >
                                    <Copy size={16} /> {showArchived ? 'Active Connectors' : `Legacy Data (${archivedSources.length})`}
                                </button>
                                {/* Webhook Info Mini-Card */}
                                <div className="flex items-center gap-3 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-sm">
                                    <span className="text-xs font-bold text-slate-500 uppercase">Webhook URL:</span>
                                    <code className="text-xs font-mono text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-0.5 rounded">
                                        .../v1/wh/{user?.tenant_id?.split('-')[0] || 'tenant'}
                                    </code>
                                    <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors" title="Copy">
                                        <Copy size={12} className="text-slate-400" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {activeSources.map(source => (
                                <div key={source.id} className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl font-bold text-slate-600 dark:text-slate-300">
                                            {source.name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${source.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900/30' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                                            {source.status === 'ACTIVE' ? 'Online' : 'Paused'}
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 group-hover:text-indigo-600 transition-colors">{source.name}</h3>
                                    <p className="text-sm text-slate-500 mb-6">{source.type} Connector</p>

                                    <div className="flex items-center gap-4 text-xs text-slate-400 font-medium border-t border-slate-100 dark:border-slate-800 pt-4">
                                        <span className="flex items-center gap-1.5">
                                            <RefreshCw size={12} />
                                            {source.lastSync ? new Date(source.lastSync).toLocaleTimeString() : 'Syncing...'}
                                        </span>
                                        <div className="w-px h-4 bg-slate-200 dark:bg-slate-800"></div>
                                        <span className="flex items-center gap-1.5" title="Latency">
                                            <Activity size={12} className={source.latency && source.latency !== '-' && parseInt(source.latency) > 500 ? "text-amber-500" : "text-emerald-500"} />
                                            {source.latency || '-'}
                                        </span>
                                        <div className="w-px h-4 bg-slate-200 dark:bg-slate-800"></div>
                                        <span className="flex items-center gap-1.5" title="Uptime">
                                            <ShieldCheck size={12} className="text-emerald-500" />
                                            {source.uptime || '-'}
                                        </span>
                                        <div className="flex-1"></div>
                                        <button
                                            onClick={() => { setEditingSource(source); setShowSourceModal(true); }}
                                            className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 font-bold"
                                        >
                                            Configure
                                        </button>
                                        <button
                                            onClick={() => handleDeleteClick(source.id, source.name)}
                                            className="text-red-500 hover:text-red-600"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>

                                    {/* Active Pulse */}
                                    {
                                        source.status === 'ACTIVE' && (
                                            <span className="absolute top-6 right-6 flex h-3 w-3">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                                            </span>
                                        )
                                    }
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Section 2: Marketplace / Gallery */}
                {!showArchived && (
                    <section className="animate-in fade-in duration-500">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Plug size={20} className="text-indigo-600" /> Available Connectors
                            </h2>
                            <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5">
                                <Filter size={14} className="text-slate-400" />
                                <select
                                    value={filterCategory}
                                    onChange={(e) => setFilterCategory(e.target.value)}
                                    className="bg-transparent text-sm font-medium text-slate-600 dark:text-slate-300 focus:outline-none pr-2 cursor-pointer"
                                >
                                    <option value="All">All Categories</option>
                                    <option value="Payments">Payments</option>
                                    <option value="ERP">ERP Systems</option>
                                    <option value="Database">Databases</option>
                                    <option value="API">API / Webhooks</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {filteredConnectors.map((connector) => (
                                <button
                                    key={connector.id}
                                    onClick={() => {
                                        setEditingSource(null);
                                        setSelectedConnectorType(connector);
                                        setShowSourceModal(true);
                                    }}
                                    className="group flex flex-col items-center text-center bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] transition-all duration-300 relative overflow-hidden"
                                >
                                    <div className={`w-16 h-16 rounded-2xl ${connector.color} text-white flex items-center justify-center text-2xl font-bold mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                        {connector.icon}
                                    </div>

                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{connector.name}</h3>
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">{connector.category}</div>
                                    <p className="text-xs text-slate-500 leading-relaxed mb-6 px-2">{connector.description}</p>

                                    <div className="mt-auto opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                                        <span className="text-indigo-600 dark:text-indigo-400 text-sm font-bold flex items-center gap-1">
                                            Configure <ArrowRight size={14} />
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {filteredConnectors.length === 0 && (
                            <div className="text-center py-20">
                                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                                    <Search size={24} />
                                </div>
                                <h3 className="text-slate-900 dark:text-white font-bold">No connectors found</h3>
                                <p className="text-slate-500 text-sm">Try adjusting your search or filters.</p>
                            </div>
                        )}
                    </section>
                )}

                {showArchived && (
                    <section className="animate-in slide-in-from-right-10 duration-500">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                                    <Activity size={24} className="text-amber-500" /> Legacy Data Connectors
                                </h2>
                                <p className="text-slate-500 text-sm mt-1">Historically ingested data from disconnected integrations.</p>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-xl text-amber-700 dark:text-amber-400 text-xs font-bold uppercase">
                                <ShieldCheck size={14} /> Compliance Archive
                            </div>
                        </div>

                        {archivedSources.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {archivedSources.map(s => (
                                    <div key={s.id} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-4">
                                            <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-bold rounded uppercase">Disconnected</span>
                                        </div>
                                        <div className="flex items-start gap-4 mb-6">
                                            <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400">
                                                <Database size={24} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-900 dark:text-white">{s.name}</h4>
                                                <div className="text-[10px] text-slate-500 font-mono mt-0.5">{s.id.slice(0, 8)}...</div>
                                            </div>
                                        </div>
                                        <div className="space-y-3 mb-6">
                                            <div className="flex justify-between text-xs">
                                                <span className="text-slate-500">Category</span>
                                                <span className="font-bold text-slate-700 dark:text-slate-300">{s.category}</span>
                                            </div>
                                            <div className="flex justify-between text-xs">
                                                <span className="text-slate-500">Status</span>
                                                <span className="font-bold text-amber-600">ARCHIVED</span>
                                            </div>
                                        </div>
                                        <button className="w-full py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 text-slate-600 dark:text-slate-300 hover:text-indigo-600 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-200 transition-all flex items-center justify-center gap-2">
                                            Access Historical Data <ArrowRight size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-32 bg-slate-50 dark:bg-slate-800/20 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400">
                                    <Trash2 size={32} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Clean Slate</h3>
                                <p className="text-slate-500 text-sm max-w-xs mx-auto">You haven't archived any connectors yet. Disconnected items with 'Partial' strategy appear here.</p>
                            </div>
                        )}
                    </section>
                )}
            </div >

            {/* Config Modal */}
            {
                showSourceModal && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full p-8 border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-center mb-8">
                                <div className="flex items-center gap-4">
                                    {selectedConnectorType && (
                                        <div className={`w-12 h-12 rounded-xl ${selectedConnectorType.color} text-white flex items-center justify-center text-xl font-bold shadow-md`}>
                                            {selectedConnectorType.icon}
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                                            {editingSource ? `Edit ${editingSource.name}` : `Connect ${selectedConnectorType?.name || 'Integration'}`}
                                        </h3>
                                        <p className="text-sm text-slate-500">Configure connection details and authentication.</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => { setShowSourceModal(false); setEditingSource(null); }}
                                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                const formData = new FormData(e.currentTarget);
                                const name = formData.get('name') as string;
                                const type = formData.get('type') as string;
                                const category = formData.get('category') as string;
                                const sourceType = formData.get('source_type') as string; // Treat As
                                const configText = formData.get('config') as string;

                                // Automation Config
                                const pollInterval = parseInt(formData.get('poll_interval') as string) || 0;
                                const fetchStrategy = formData.get('fetch_strategy') as string;
                                const automationConfig = {
                                    strategy: fetchStrategy,
                                    schedule: null,
                                    poll_interval: pollInterval
                                };

                                // Transformation Config (New)
                                const transformationConfig = {
                                    fuzzy_discovery: formData.get('trans_fuzzy') === 'on',
                                    unpack_complex: formData.get('trans_unpack') === 'on',
                                    quality_threshold: parseFloat(formData.get('trans_threshold') as string) || 0.4
                                };

                                // Pipeline Config
                                const pipelineConfig = {
                                    stages: {
                                        reception: formData.get('stage_reception') === 'on',
                                        cleaning: formData.get('stage_cleaning') === 'on',
                                        validation: formData.get('stage_validation') === 'on',
                                        gatekeeper: true, // MANDATORY (Hidden from UI)
                                        persistence: formData.get('stage_persistence') === 'on',
                                        reconciliation: formData.get('stage_reconciliation') === 'on',
                                        anomaly: formData.get('stage_anomaly') === 'on',
                                        investigation: formData.get('stage_investigation') === 'on'
                                    },
                                    transformations: transformationConfig // Nesting it here
                                };

                                let config = {};
                                try {
                                    config = configText ? JSON.parse(configText) : {};
                                } catch (err) {
                                    addToast('Invalid JSON configuration', 'error');
                                    return;
                                }

                                try {
                                    if (editingSource) {
                                        await sourcesAPI.updateSource(
                                            editingSource.id,
                                            name,
                                            type,
                                            config,
                                            'RELATIONAL',
                                            sourceType,
                                            fieldMapping || {}, // Use state 
                                            automationConfig,
                                            pipelineConfig,
                                            editingSource.is_active,
                                            category // New category field
                                        );

                                        addToast('Integration updated successfully', 'success');
                                    } else {
                                        await sourcesAPI.createSource(
                                            name,
                                            type,
                                            config,
                                            'RELATIONAL',
                                            sourceType,
                                            fieldMapping || {}, // Use state
                                            automationConfig,
                                            pipelineConfig,
                                            category // New category field
                                        );
                                        addToast('Integration connected successfully', 'success');
                                    }
                                    loadSources();
                                    setShowSourceModal(false);
                                    setEditingSource(null);
                                } catch (e: any) {
                                    addToast('Failed to save integration: ' + (e.response?.data?.detail || e.message), 'error');
                                }
                            }} className="space-y-6">

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Integration Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            defaultValue={editingSource?.name || `${selectedConnectorType?.name || 'New'} Integration`}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                                            required
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Financial Category</label>
                                        <select
                                            name="category"
                                            defaultValue={editingSource?.category || ''}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                                        >
                                            <option value="PAYMENT_GATEWAY">Payment Gateway</option>
                                            <option value="COMMERCIAL_BANK">Commercial Bank</option>
                                            <option value="MICROFINANCE_BANK">Microfinance Bank</option>
                                            <option value="CENTRAL_BANK">Central Bank</option>
                                            <option value="TREASURY">Government Treasury</option>
                                            <option value="INTERNAL_LEDGER">Internal Ledger</option>
                                            <option value="WALLET_PROVIDER">Wallet Provider</option>
                                            <option value="OTHER">Other Institution</option>
                                        </select>
                                    </div>
                                    <div className="hidden">
                                        <input name="type" value={editingSource?.type || 'PUSH'} readOnly />
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Connection Configuration</label>
                                        <div className="flex items-center gap-2">
                                            {discoveryStatus === 'loading' && <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded animate-pulse"><RotateCcw size={10} className="animate-spin" /> VALIDATING...</span>}
                                            {discoveryStatus === 'success' && <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded"><CheckCircle2 size={10} /> APPROVED & DISCOVERED ({detectedSourceFields.length} FIELDS)</span>}
                                            {discoveryStatus === 'failed' && <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded" title={discoveryError}><AlertCircle size={10} /> {discoveryError.length > 60 ? discoveryError.slice(0, 60) + '...' : discoveryError}</span>}
                                            {discoveryStatus === 'invalid_json' && <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase">Invalid JSON</span>}
                                            <span className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">JSON Required</span>
                                        </div>
                                    </div>
                                    <div className="relative">
                                        <textarea
                                            name="config"
                                            value={connectionConfig}
                                            onChange={(e) => setConnectionConfig(e.target.value)}
                                            placeholder={'{\n  "api_key": "optional_if_public",\n  "endpoint": "https://api.github.com/events",\n  "sync_interval": "1h",\n  "method": "GET"\n}'}
                                            rows={8}
                                            className={`w-full px-4 py-3 bg-slate-950 text-emerald-400 font-mono text-sm border-2 rounded-xl outline-none focus:ring-0 transition-all custom-scrollbar ${discoveryStatus === 'success' ? 'border-emerald-500/30' :
                                                discoveryStatus === 'failed' ? 'border-red-500/30' :
                                                    discoveryStatus === 'invalid_json' ? 'border-amber-500/30' : 'border-slate-800'
                                                }`}
                                        />
                                        <div className="absolute top-3 right-3 opacity-50"><Terminal size={14} className="text-white" /></div>
                                    </div>

                                    {/* Preview Detected Fields immediately */}
                                    {detectedSourceFields.length > 0 && (
                                        <div className="mt-3 p-4 bg-slate-900 border border-slate-800 rounded-xl animate-in slide-in-from-top-2 duration-300">
                                            <div className="flex justify-between items-center mb-3">
                                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                                    <LayoutGrid size={12} className="text-indigo-500" /> Endpoint Schema Columns
                                                </div>
                                                <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Discovery Active</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {detectedSourceFields.slice(0, 20).map(f => {
                                                    const isMapped = fieldMapping.hasOwnProperty(f.name);
                                                    return (
                                                        <div key={f.name} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-mono transition-all
                                                            ${isMapped
                                                                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                                                                : 'bg-slate-800 border-slate-700 text-slate-400'
                                                            }`}
                                                        >
                                                            {f.type === 'integer' || f.type === 'float' ? <Hash size={10} className="opacity-50" /> : <Quote size={10} className="opacity-50" />}
                                                            {f.name}
                                                            {isMapped && <Check size={10} className="text-indigo-400" />}
                                                        </div>
                                                    );
                                                })}
                                                {detectedSourceFields.length > 20 && (
                                                    <div className="px-2.5 py-1.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-[10px] text-slate-500 italic">
                                                        +{detectedSourceFields.length - 20} more columns detected
                                                    </div>
                                                )}
                                            </div>
                                            <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between items-center">
                                                <div className="text-[9px] text-slate-500 italic">Columns are marked in indigo if auto-mapped to canonical targets.</div>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowSchemaModal(true)}
                                                    className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                                                >
                                                    View Detailed Mapper <ExternalLink size={10} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* New: Expanded Treat As */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Treat Data As</label>
                                    <select
                                        name="source_type"
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                                    >
                                        <option value="TRANSACTION">Transaction Log</option>
                                        <option value="SETTLEMENT">Settlement / Payout Report</option>
                                        <option value="BANK_STATEMENT">Bank Statement</option>
                                        <option value="INVOICE">Invoices / Receivables</option>
                                        <option value="TAX_ASSESSMENT">Tax Assessment (Bill)</option>
                                        <option value="REVENUE_RETURN">Revenue Return (Bank Report)</option>
                                        <option value="INTERBANK_REPORT">Interbank Settlement (NIP/RTGS)</option>
                                        <option value="SWIFT_MT940">SWIFT MT940 (International)</option>
                                        <option value="CROSS_BORDER_REMITTANCE">Cross-Border Remittance</option>
                                        <option value="WALLET">Wallet Balance / Ledger</option>
                                        <option value="GL">General Ledger Entry</option>
                                        <option value="PAYROLL">Payroll Run</option>
                                        <option value="BENEFICIARY_LIST">Beneficiary / Counterparty List</option>
                                        <option value="CHARGEBACK">Chargeback / Dispute Report</option>
                                        <option value="FX_RATES">Exchange Rates</option>
                                        <option value="KYC_DATA">KYC / Identity Data</option>
                                        <option value="AUDIT_LOG">System Audit Log</option>
                                    </select>
                                    <p className="text-[10px] text-slate-500 mt-1">Defines how the Reconciliation Engine interprets this source.</p>
                                </div>

                                {/* Automation & Scheduling */}
                                <div className="grid grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                                    <div className="col-span-2">
                                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                                            <Zap size={16} className="text-amber-500" /> Automation Strategy
                                        </h4>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 mb-1">Poll Frequency (Seconds)</label>
                                        <input
                                            type="number"
                                            name="poll_interval"
                                            defaultValue={editingSource?.poll_interval_seconds || 0}
                                            className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                                            placeholder="0 (Push Only)"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 mb-1">Fetch Strategy</label>
                                        <select
                                            name="fetch_strategy"
                                            defaultValue={editingSource?.automation_config?.strategy || 'WEBHOOK'}
                                            className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                                        >
                                            <option value="WEBHOOK">Push / Webhook</option>
                                            <option value="POLL">Periodic Polling</option>
                                            <option value="SCHEDULED">Scheduled Batch</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Granular Pipeline Control */}
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                                        <Filter size={16} className="text-indigo-500" /> Pipeline Stage Control
                                    </h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" name="stage_reception" defaultChecked={editingSource?.pipeline_config?.stages?.reception ?? true} className="w-4 h-4 text-indigo-600 rounded" />
                                            <span className="text-sm text-slate-700 dark:text-slate-300">Connect</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" name="stage_cleaning" defaultChecked={editingSource?.pipeline_config?.stages?.cleaning ?? true} className="w-4 h-4 text-indigo-600 rounded" />
                                            <span className="text-sm text-slate-700 dark:text-slate-300">Cleaning</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" name="stage_validation" defaultChecked={editingSource?.pipeline_config?.stages?.validation ?? true} className="w-4 h-4 text-indigo-600 rounded" />
                                            <span className="text-sm text-slate-700 dark:text-slate-300">Validation</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer" title="Mandatory Security Stage">
                                            <input type="checkbox" disabled checked className="w-4 h-4 text-indigo-400 opacity-50 rounded" />
                                            <span className="text-sm text-slate-400">Gatekeeper</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" name="stage_persistence" defaultChecked={editingSource?.pipeline_config?.stages?.persistence ?? true} className="w-4 h-4 text-indigo-600 rounded" />
                                            <span className="text-sm text-slate-700 dark:text-slate-300">Persistence</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" name="stage_reconciliation" defaultChecked={editingSource?.pipeline_config?.stages?.reconciliation ?? false} className="w-4 h-4 text-indigo-600 rounded" />
                                            <span className="text-sm text-slate-700 dark:text-slate-300">Reconciliation</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" name="stage_anomaly" defaultChecked={editingSource?.pipeline_config?.stages?.anomaly ?? false} className="w-4 h-4 text-indigo-600 rounded" />
                                            <span className="text-sm text-slate-700 dark:text-slate-300">Anomaly</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" name="stage_investigation" defaultChecked={editingSource?.pipeline_config?.stages?.investigation ?? false} className="w-4 h-4 text-indigo-600 rounded" />
                                            <span className="text-sm text-slate-700 dark:text-slate-300">Investigation</span>
                                        </label>

                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-3 border-t border-slate-200 dark:border-slate-700 pt-2">
                                        Unchecked stages will be BYPASSED during ingestion for this specific source.
                                    </p>
                                </div>

                                {/* Advanced Transformations (Integrated from separate screen) */}
                                <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
                                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                                        <Sparkles size={16} className="text-indigo-500" /> Advanced Transformations
                                    </h4>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Intelligent Fuzzy Discovery</div>
                                                <div className="text-[10px] text-slate-500">Auto-detect fields if mapping is missing</div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" name="trans_fuzzy" defaultChecked={editingSource?.pipeline_config?.transformations?.fuzzy_discovery ?? true} className="sr-only peer" />
                                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                                            </label>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Complex Column Unpacking</div>
                                                <div className="text-[10px] text-slate-500">Split JSON strings into separate columns</div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" name="trans_unpack" defaultChecked={editingSource?.pipeline_config?.transformations?.unpack_complex ?? true} className="sr-only peer" />
                                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                                            </label>
                                        </div>

                                        <div>
                                            <div className="flex justify-between items-center mb-1">
                                                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Quality Scoring Threshold</div>
                                                <span className="text-[10px] font-mono text-indigo-600 font-bold">0.40</span>
                                            </div>
                                            <input
                                                type="range"
                                                name="trans_threshold"
                                                min="0.1"
                                                max="0.9"
                                                step="0.05"
                                                defaultValue={editingSource?.pipeline_config?.transformations?.quality_threshold || 0.4}
                                                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                            />
                                            <div className="flex justify-between text-[8px] text-slate-400 mt-1 uppercase font-bold">
                                                <span>Loose</span>
                                                <span>Balanced</span>
                                                <span>Strict</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                                    <button
                                        type="button"
                                        onClick={() => { setShowSourceModal(false); setEditingSource(null); }}
                                        className="px-4 py-2 rounded-lg font-medium text-sm bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                                    >
                                        Cancel
                                    </button>

                                    <div className="flex-1"></div>

                                    <button
                                        type="button"
                                        onClick={() => setShowSchemaModal(true)}
                                        className="px-4 py-2 rounded-lg font-medium text-sm bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200 transition-colors flex items-center gap-2"
                                    >
                                        <Database size={14} /> Update Schema Map
                                    </button>

                                    <button
                                        type="submit"
                                        className="px-5 py-2 rounded-lg font-bold text-sm bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20"
                                    >
                                        {editingSource ? 'Save Changes' : 'Connect Integration'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }

            {/* Schema Mapping Modal */}
            {
                showSchemaModal && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4 animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-4xl w-full h-[80vh] flex flex-col border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
                            {/* Header */}
                            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <Database size={20} className="text-indigo-500" />
                                        Schema Mapper
                                    </h3>
                                    <p className="text-sm text-slate-500">Map {selectedConnectorType?.name || 'Source'} fields to the Canonical Standard.</p>
                                </div>
                                <button onClick={() => setShowSchemaModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400">
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Mapper Body */}
                            <div className="flex-1 overflow-hidden flex">
                                {/* Source Fields (Left) */}
                                <div className="w-1/3 bg-slate-50 dark:bg-slate-950 p-6 overflow-y-auto border-r border-slate-200 dark:border-slate-800">
                                    <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-4 text-xs uppercase tracking-wide">Detected Source Fields</h4>
                                    <div className="space-y-2">
                                        {isLoadingSourceFields ? (
                                            <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                                                <RefreshCw className="animate-spin mb-2" size={20} />
                                                <span className="text-xs">Fetching Schema...</span>
                                            </div>
                                        ) : (
                                            <>
                                                {detectedSourceFields.length === 0 && (
                                                    <div className="text-sm text-slate-400 italic p-3">No fields detected. Connect API first.</div>
                                                )}
                                                {detectedSourceFields.map((field: any) => {
                                                    const isMapped = Object.keys(fieldMapping).includes(field.name);
                                                    return (
                                                        <div
                                                            key={field.name}
                                                            draggable={!isMapped}
                                                            onDragStart={(e) => handleDragStart(e, field.name)}
                                                            className={`p-3 border rounded-lg text-sm cursor-grab active:cursor-grabbing group transition-all
                                                            ${isMapped
                                                                    ? 'bg-slate-100 dark:bg-slate-900 border-slate-200 text-slate-400 opacity-50 cursor-not-allowed'
                                                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-400 hover:shadow-sm'
                                                                }
                                                        `}
                                                        >
                                                            <div className="flex justify-between items-center">
                                                                <span className="font-mono font-medium">{field.name}</span>
                                                                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 uppercase tracking-wider">{field.type}</span>
                                                            </div>
                                                            {field.description && <div className="text-[10px] text-slate-400 mt-1">{field.description}</div>}
                                                        </div>
                                                    );
                                                })}
                                            </>
                                        )}
                                    </div>
                                </div>


                                {/* Mapping Canvas (Center) */}
                                <div className="flex-1 p-6 overflow-y-auto bg-white dark:bg-slate-900 flex flex-col">
                                    <div className="flex items-center justify-between mb-4">
                                        <h4 className="font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wide">Active Mappings</h4>
                                        <button
                                            onClick={() => runAutoMapping(detectedSourceFields)}
                                            className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold rounded-lg border border-indigo-100 dark:border-indigo-800/30 hover:bg-indigo-100 transition-colors flex items-center gap-1.5"
                                        >
                                            <Sparkles size={12} /> AI Auto-Map
                                        </button>
                                    </div>

                                    <div className="space-y-3 flex-1">
                                        {Object.keys(fieldMapping).length === 0 && (
                                            <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                                                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full mb-4">
                                                    <ArrowRight className="text-slate-400" size={24} />
                                                </div>
                                                <p className="text-slate-500 font-medium">No Valid Mappings</p>
                                                <p className="text-slate-400 text-sm mt-1 max-w-[200px]">Drag a Source Field (Left) to a Canonical Target (Right) to link them.</p>
                                            </div>
                                        )}

                                        {Object.entries(fieldMapping).map(([source, target]) => (
                                            <div key={source} className="flex items-center gap-3 p-3 bg-indigo-50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100 dark:border-indigo-800/30 animate-in fade-in slide-in-from-left-2 duration-300">
                                                <div className="flex-1 text-right font-mono text-sm text-slate-600 dark:text-slate-400">{source}</div>
                                                <ArrowRight size={14} className="text-indigo-400" />
                                                <div className="flex-1 font-mono text-sm font-bold text-indigo-700 dark:text-indigo-400">{String(target)}</div>
                                                <button
                                                    onClick={() => removeMapping(source)}
                                                    className="text-slate-400 hover:text-red-500 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Canonical Fields (Right) */}
                                <div className="w-1/3 bg-slate-50 dark:bg-slate-950 p-6 overflow-y-auto border-l border-slate-200 dark:border-slate-800">
                                    <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-4 text-xs uppercase tracking-wide">Canonical Targets (Required)</h4>
                                    <div className="space-y-6">
                                        {canonicalSchema.map((group, gIdx) => (
                                            <div key={gIdx}>
                                                <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">{group.name}</div>
                                                <div className="space-y-2">
                                                    {group.fields.map((field: string) => {
                                                        const isMapped = Object.values(fieldMapping).includes(field);
                                                        return (
                                                            <div
                                                                key={field}
                                                                onDragOver={handleDragOver}
                                                                onDrop={(e) => handleDropOnTarget(e, field)}
                                                                className={`p-3 border rounded-lg text-sm font-mono transition-all duration-200
                                                                ${isMapped
                                                                        ? 'bg-indigo-100 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-700 text-indigo-800 dark:text-indigo-300'
                                                                        : 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-400 hover:bg-white dark:hover:bg-slate-900 group-hover:scale-[1.02]'
                                                                    }
                                                            `}
                                                            >
                                                                <div className="flex justify-between items-center">
                                                                    <span>{field}</span>
                                                                    {isMapped && <CheckCircle2 size={12} className="text-indigo-600 dark:text-indigo-400" />}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div >

                            {/* Footer */}
                            < div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3" >
                                <button
                                    onClick={() => setShowSchemaModal(false)}
                                    className="px-6 py-2.5 rounded-lg border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        // The state is already updated via handleDropOnTarget
                                        addToast('Mapping Saved Locally', 'success');
                                        setShowSchemaModal(false);
                                    }}
                                    className="px-6 py-2.5 rounded-lg bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-500/20"
                                >
                                    Confirm Mapping
                                </button>
                            </div >
                        </div >
                    </div >
                )
            }
            {/* Deletion Strategy Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-300">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-14 h-14 bg-red-100 dark:bg-red-950/30 rounded-2xl flex items-center justify-center text-red-600">
                                <Trash2 size={28} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Disconnect {deletingSourceInfo?.name}</h3>
                                <p className="text-sm text-slate-500">Choose how to handle existing historical data.</p>
                            </div>
                        </div>

                        <div className="space-y-4 mb-8">
                            <button
                                onClick={() => setDeleteStrategy('SOFT')}
                                className={`w-full text-left p-4 rounded-2xl border-2 transition-all group ${deleteStrategy === 'SOFT' ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20' : 'border-slate-100 dark:border-slate-800 hover:border-slate-300'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${deleteStrategy === 'SOFT' ? 'bg-indigo-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-200'}`}>
                                        <Database size={20} />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-900 dark:text-white">Partial (Retain Operational)</div>
                                        <div className="text-[10px] text-slate-500">Keep records in dashboard for analysis, delete connector only.</div>
                                    </div>
                                    {deleteStrategy === 'SOFT' && <Check className="ml-auto text-indigo-500" size={20} />}
                                </div>
                            </button>

                            <button
                                onClick={() => setDeleteStrategy('PARTIAL')}
                                className={`w-full text-left p-4 rounded-2xl border-2 transition-all group ${deleteStrategy === 'PARTIAL' ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20' : 'border-slate-100 dark:border-slate-800 hover:border-slate-300'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${deleteStrategy === 'PARTIAL' ? 'bg-amber-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-200'}`}>
                                        <Copy size={20} />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-900 dark:text-white">Archive to Legacy</div>
                                        <div className="text-[10px] text-slate-500">Hide from active dashboard, keep in 'Legacy Connectors' section.</div>
                                    </div>
                                    {deleteStrategy === 'PARTIAL' && <Check className="ml-auto text-amber-500" size={20} />}
                                </div>
                            </button>

                            <button
                                onClick={() => setDeleteStrategy('HARD')}
                                className={`w-full text-left p-4 rounded-2xl border-2 transition-all group ${deleteStrategy === 'HARD' ? 'border-red-500 bg-red-50/50 dark:bg-red-950/20' : 'border-slate-100 dark:border-slate-800 hover:border-slate-300'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${deleteStrategy === 'HARD' ? 'bg-red-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-200'}`}>
                                        <Trash2 size={20} />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-900 dark:text-white">Hard Delete (Full Purge)</div>
                                        <div className="text-[10px] text-slate-500 text-red-500 font-medium">Permanently wipe connector AND all associated data logs.</div>
                                    </div>
                                    {deleteStrategy === 'HARD' && <Check className="ml-auto text-red-500" size={20} />}
                                </div>
                            </button>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={() => { setShowDeleteModal(false); setDeletingSourceInfo(null); }}
                                className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                disabled={isDeleting}
                                className={`flex-1 py-3 text-white font-bold rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 ${deleteStrategy === 'HARD' ? 'bg-red-600 shadow-red-500/20 hover:bg-red-700' : 'bg-indigo-600 shadow-indigo-500/20 hover:bg-indigo-700'
                                    }`}
                            >
                                {isDeleting ? <RotateCcw size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                                {isDeleting ? 'Processing...' : 'Confirm Action'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
