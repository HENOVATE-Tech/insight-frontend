import React, { useState, useEffect } from 'react';
import {
    Key, CheckCircle2, AlertCircle, RefreshCw, Server, Shield,
    Globe, Activity, Terminal, ChevronDown, ChevronRight, Eye,
    EyeOff, Plug, Search, Filter, X, Zap, Plus, ArrowRight,
    LucideIcon
} from 'lucide-react';
import { sourcesAPI } from '../../services/api';
import { useToast } from '../feedback/Toast';
import { AVAILABLE_CONNECTORS } from '../../config/connectors';

interface ConnectAPIPanelProps {
    onClose?: () => void;
    theme?: 'light' | 'dark' | 'green' | 'blue' | 'deep-dark';
    currentTheme?: any;
    user?: any;
}

export const ConnectAPIPanel: React.FC<ConnectAPIPanelProps> = ({
    onClose,
    theme = 'light',
    currentTheme,
    user
}) => {
    const { addToast } = useToast();
    const isLight = theme === 'light';

    // Theme-derived classes
    const textColor = currentTheme?.textColor || (isLight ? 'text-slate-900' : 'text-white');
    const subTextColor = currentTheme?.subTextColor || (isLight ? 'text-slate-500' : 'text-slate-400');
    const cardBg = currentTheme?.cardBg || (isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800');
    const inputBg = isLight ? 'bg-slate-50 border-slate-200 focus:bg-white' : 'bg-slate-950 border-slate-800 focus:bg-slate-900';
    const borderColor = currentTheme?.borderColor || (isLight ? 'border-slate-200' : 'border-slate-800');

    // State
    const [sources, setSources] = useState<any[]>([]);
    const [gatewayMetrics, setGatewayMetrics] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [view, setView] = useState<'list' | 'marketplace' | 'configure' | 'webhook'>('list');
    const [selectedConnector, setSelectedConnector] = useState<any>(null);
    const [editingSource, setEditingSource] = useState<any>(null);
    const [showKey, setShowKey] = useState(false);
    const [selectedSourceForWebhook, setSelectedSourceForWebhook] = useState<any>(null);

    // Form State (for connect/edit)
    const [configData, setConfigData] = useState<any>({
        name: '',
        schema_type: 'RELATIONAL',
        source_type: 'TRANSACTION',
        automation_strategy: 'WEBHOOK',
        pipeline_stages: {
            reception: true,
            cleaning: true,
            validation: true,
            gatekeeper: true,
            persistence: true
        },
        connection_config: {}
    });

    const getConnectorStyle = (type: string) => {
        const lowerType = type?.toLowerCase();
        const connector = AVAILABLE_CONNECTORS.find(c => c.id === lowerType);
        return connector || { icon: '?', color: 'bg-slate-500', name: type };
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        addToast('URL copied to clipboard', 'success');
    };

    const getWebhookUrl = (sourceId: string) => {
        const baseUrl = window.location.origin;
        // Using the common pattern /v1/wh/{tenant_id}/{source_id} or just v1/hooks/{source_id}
        return `${baseUrl}/v1/hooks/${sourceId}`;
    };

    // Load Data
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [sourcesData, metricsData] = await Promise.all([
                sourcesAPI.getSources(),
                sourcesAPI.getGatewayMetrics().catch(() => null)
            ]);
            setSources(sourcesData);
            setGatewayMetrics(metricsData);
        } catch (err) {
            console.error('Failed to load API data:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSync = async (id: string, name: string) => {
        try {
            await sourcesAPI.toggleSource(id);
            addToast(`Sync triggered for ${name}`, 'success');
            loadData();
        } catch (err) {
            addToast('Failed to trigger sync', 'error');
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to disconnect ${name}?`)) return;
        try {
            await sourcesAPI.deleteSource(id);
            addToast(`${name} disconnected`, 'success');
            loadData();
        } catch (err) {
            addToast('Failed to delete source', 'error');
        }
    };

    const enterEdit = (source: any) => {
        const connector = AVAILABLE_CONNECTORS.find(c => c.id === source.type.toLowerCase()) || AVAILABLE_CONNECTORS[0];
        setSelectedConnector(connector);
        setEditingSource(source);
        setConfigData({
            name: source.name,
            schema_type: source.schema_type || 'RELATIONAL',
            source_type: source.source_type || 'TRANSACTION',
            automation_strategy: source.automation_config?.strategy || 'WEBHOOK',
            pipeline_stages: source.pipeline_config?.stages || {
                reception: true, cleaning: true, validation: true, gatekeeper: true, persistence: true
            },
            connection_config: source.config || {}
        });
        setView('configure');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsLoading(true);
            const payload = {
                name: configData.name,
                type: selectedConnector.id.toUpperCase(), // Backend expects Uppercase type
                config: configData.connection_config,
                schema_type: configData.schema_type,
                source_type: configData.source_type,
                field_mapping: {}, // Default empty
                automation_config: { strategy: configData.automation_strategy, schedule: null },
                pipeline_config: { stages: configData.pipeline_stages }
            };

            if (editingSource) {
                await sourcesAPI.updateSource(
                    editingSource.id,
                    payload.name,
                    payload.type,
                    payload.config,
                    payload.schema_type,
                    payload.source_type,
                    {},
                    payload.automation_config,
                    payload.pipeline_config
                );
                addToast(`${configData.name} updated successfully`, 'success');
            } else {
                await sourcesAPI.createSource(
                    payload.name,
                    payload.type,
                    payload.config,
                    payload.schema_type,
                    payload.source_type,
                    {},
                    payload.automation_config,
                    payload.pipeline_config
                );
                addToast(`${configData.name} connected successfully`, 'success');
            }
            loadData();
            setView('list');
        } catch (err) {
            addToast(`Failed to ${editingSource ? 'update' : 'connect'} integration`, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    // Filter Logic
    const filteredMarketplace = AVAILABLE_CONNECTORS.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'All' || c.category === filterCategory;
        return matchesSearch && matchesCategory;
    });

    const activeSources = sources.filter(s => s.status !== 'ARCHIVED');

    return (
        <div className="h-full flex flex-col overflow-hidden">
            {/* Header */}
            <div className={`p-4 border-b ${borderColor} flex items-center justify-between`}>
                <div>
                    <h3 className={`font-bold text-sm ${textColor} flex items-center gap-2`}>
                        <Plug size={16} className="text-emerald-500" />
                        {view === 'list' ? 'Active Integrations' :
                            view === 'marketplace' ? 'Connector Gallery' :
                                view === 'webhook' ? 'Webhook Endpoint' :
                                    editingSource ? 'Edit Integration' : 'Configure Integration'}
                    </h3>
                    <p className={`text-[10px] ${subTextColor}`}>
                        {view === 'list' ? `${activeSources.length} connections active` :
                            view === 'webhook' ? 'Use this URL to push data' :
                                'Set up your data pipeline'}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {view !== 'list' && (
                        <button
                            onClick={() => setView('list')}
                            className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ${subTextColor}`}
                            title="Back"
                        >
                            <ChevronRight className="rotate-180" size={14} />
                        </button>
                    )}
                    <button onClick={onClose} className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ${subTextColor}`}>
                        <X size={14} />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {view === 'list' && (
                    <div className="p-4 space-y-4">
                        {/* Summary Card */}
                        <div className={`p-3 rounded-xl border ${cardBg} shadow-sm`}>
                            <div className="flex items-center gap-3 mb-3">
                                <div className={`p-2 rounded-lg ${isLight ? 'bg-emerald-100 text-emerald-600' : 'bg-emerald-900/30 text-emerald-400'}`}>
                                    <Activity size={14} />
                                </div>
                                <div className="flex-1">
                                    <div className={`text-[11px] font-bold ${textColor}`}>Gateway Status</div>
                                    <div className={`text-[9px] ${subTextColor}`}>
                                        {gatewayMetrics?.metrics?.availability || 'N/A'}% Availability • {gatewayMetrics?.metrics?.avg_latency || 'N/A'}ms Latency
                                    </div>
                                </div>
                                <button onClick={loadData} className={subTextColor} title="Refresh">
                                    <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className={`p-2 rounded border text-center ${isLight ? 'bg-slate-50 border-slate-100' : 'bg-slate-950 border-slate-800'}`}>
                                    <div className={`text-[9px] font-bold ${subTextColor}`}>VOLUME (24H)</div>
                                    <div className={`text-xs font-bold ${textColor} mt-0.5`}>{gatewayMetrics?.metrics?.total_requests_24h || '0'}</div>
                                </div>
                                <div className={`p-2 rounded border text-center ${isLight ? 'bg-slate-50 border-slate-100' : 'bg-slate-950 border-slate-800'}`}>
                                    <div className={`text-[9px] font-bold ${subTextColor}`}>SECURITY</div>
                                    <div className={`text-xs font-bold text-emerald-500 mt-0.5`}>{gatewayMetrics?.metrics?.threats_blocked || '0'} Blocked</div>
                                </div>
                            </div>
                        </div>

                        {/* Active Sources */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center mb-2">
                                <h4 className={`text-[10px] font-bold uppercase tracking-wider ${subTextColor}`}>Active Connections</h4>
                                <button
                                    onClick={() => { setEditingSource(null); setView('marketplace'); }}
                                    className="text-[10px] font-bold text-emerald-600 dark:text-emerald-500 flex items-center gap-1 hover:underline"
                                >
                                    <Plus size={10} /> Add New
                                </button>
                            </div>

                            {activeSources.length === 0 && !isLoading && (
                                <div className={`p-8 text-center rounded-xl border border-dashed ${borderColor} ${subTextColor}`}>
                                    <Globe size={24} className="mx-auto mb-2 opacity-20" />
                                    <p className="text-[10px]">No active integrations found.</p>
                                </div>
                            )}

                            {activeSources.map(source => {
                                const style = getConnectorStyle(source.type);
                                return (
                                    <div key={source.id} className={`p-3 rounded-xl border group transition-all hover:shadow-md ${cardBg}`}>
                                        <div className="flex items-center justify-between mb-2">
                                            <div
                                                className="flex items-center gap-2 cursor-pointer flex-1"
                                                onClick={() => enterEdit(source)}
                                            >
                                                <div className={`w-8 h-8 rounded-lg ${style.color} text-white flex items-center justify-center text-[10px] font-bold shadow-sm`}>
                                                    {style.icon}
                                                </div>
                                                <div>
                                                    <div className={`text-xs font-bold ${textColor}`}>{source.name}</div>
                                                    <div className={`text-[9px] ${subTextColor}`}>{source.source_type || 'Transaction'} • {style.name}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="flex flex-col items-end mr-1">
                                                    <div className={`text-[8px] font-bold ${source.status === 'ACTIVE' ? 'text-emerald-500' : 'text-slate-400'}`}>
                                                        {source.status}
                                                    </div>
                                                    <div className={`text-[7px] ${subTextColor}`}>Uptime: {source.uptime || '100%'}</div>
                                                </div>
                                                <div className={`w-1.5 h-1.5 rounded-full ${source.status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></div>
                                            </div>
                                        </div>

                                        <div className={`pt-2 border-t mt-2 flex justify-between items-center ${borderColor}`}>
                                            <span className={`text-[9px] ${subTextColor}`}>
                                                Sync: {source.lastSync ? new Date(source.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Never'}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => { setSelectedSourceForWebhook(source); setView('webhook'); }}
                                                    className={`p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded ${subTextColor} hover:text-indigo-500`}
                                                    title="Webhook Detail"
                                                >
                                                    <Terminal size={12} />
                                                </button>
                                                <button
                                                    onClick={() => handleSync(source.id, source.name)}
                                                    className={`p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded ${subTextColor} hover:text-emerald-500`}
                                                    title="Sync Now"
                                                >
                                                    <RefreshCw size={12} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(source.id, source.name)}
                                                    className={`p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded ${subTextColor} hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity`}
                                                    title="Delete"
                                                >
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {view === 'marketplace' && (
                    <div className="p-4 space-y-4">
                        {/* Search & Filter */}
                        <div className="space-y-3">
                            <div className="relative">
                                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${subTextColor}`} size={14} />
                                <input
                                    type="text"
                                    placeholder="Search connectors..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className={`w-full pl-9 pr-3 py-2 rounded-lg border text-[11px] outline-none focus:ring-1 focus:ring-emerald-500 ${inputBg} ${textColor}`}
                                />
                            </div>
                            <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
                                {['All', 'Payments', 'Accounting', 'ERP', 'Database'].map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setFilterCategory(cat)}
                                        className={`px-3 py-1 rounded-full text-[9px] font-bold whitespace-nowrap transition-all ${filterCategory === cat
                                            ? 'bg-emerald-500 text-white shadow-sm'
                                            : `bg-slate-100 dark:bg-slate-800 ${subTextColor} hover:bg-slate-200 dark:hover:bg-slate-700`
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Gallery Grid */}
                        <div className="grid grid-cols-2 gap-3">
                            {filteredMarketplace.map(connector => (
                                <button
                                    key={connector.id}
                                    onClick={() => {
                                        setSelectedConnector(connector);
                                        setEditingSource(null);
                                        setConfigData({
                                            ...configData,
                                            name: `${connector.name} Hub`
                                        });
                                        setView('configure');
                                    }}
                                    className={`p-4 rounded-xl border text-center transition-all hover:shadow-md hover:border-emerald-500/50 group ${cardBg}`}
                                >
                                    <div className={`w-10 h-10 rounded-lg ${connector.color} text-white flex items-center justify-center text-sm font-bold mx-auto mb-3 shadow-sm group-hover:scale-110 transition-transform`}>
                                        {connector.icon}
                                    </div>
                                    <div className={`text-[10px] font-bold ${textColor} truncate`}>{connector.name}</div>
                                    <div className={`text-[8px] ${subTextColor} uppercase tracking-wider mt-1`}>{connector.category}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {view === 'configure' && selectedConnector && (
                    <div className="p-4 space-y-6">
                        <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-xl ${selectedConnector.color} text-white flex items-center justify-center text-lg font-bold`}>
                                {selectedConnector.icon}
                            </div>
                            <div>
                                <h4 className={`text-sm font-bold ${textColor}`}>{selectedConnector.name}</h4>
                                <p className={`text-[10px] ${subTextColor}`}>{selectedConnector.category} Integration</p>
                            </div>
                        </div>

                        <form className="space-y-4" onSubmit={handleSubmit}>
                            {/* Base Options */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={`text-[9px] font-bold ${subTextColor} mb-1 block`}>TREAT DATA AS</label>
                                    <select
                                        value={configData.source_type}
                                        onChange={(e) => setConfigData({ ...configData, source_type: e.target.value })}
                                        className={`w-full p-2 rounded-lg border text-[10px] font-medium outline-none ${inputBg} ${textColor}`}
                                    >
                                        <option value="TRANSACTION">Transactions</option>
                                        <option value="MARKETING">Marketing Events</option>
                                        <option value="PRODUCT">Product Analytics</option>
                                        <option value="SYSTEM">System Logs</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={`text-[9px] font-bold ${subTextColor} mb-1 block`}>SCHEMA TYPE</label>
                                    <select
                                        value={configData.schema_type}
                                        onChange={(e) => setConfigData({ ...configData, schema_type: e.target.value })}
                                        className={`w-full p-2 rounded-lg border text-[10px] font-medium outline-none ${inputBg} ${textColor}`}
                                    >
                                        <option value="RELATIONAL">Relational / SQL</option>
                                        <option value="DOCUMENT">Document / JSON</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className={`text-[9px] font-bold ${subTextColor} mb-1 block`}>INTEGRATION NAME</label>
                                <input
                                    type="text"
                                    value={configData.name}
                                    onChange={(e) => setConfigData({ ...configData, name: e.target.value })}
                                    className={`w-full px-3 py-2 rounded-lg border text-xs outline-none focus:ring-1 focus:ring-emerald-500 ${inputBg} ${textColor}`}
                                />
                            </div>

                            {/* Credentials */}
                            <div>
                                <label className={`text-[9px] font-bold ${subTextColor} mb-1 block`}>ACCESS KEY / TOKEN</label>
                                <div className="relative">
                                    <Key size={12} className={`absolute left-3 top-1/2 -translate-y-1/2 ${subTextColor}`} />
                                    <input
                                        type={showKey ? "text" : "password"}
                                        placeholder="sk_live_..."
                                        className={`w-full pl-8 pr-8 py-2 rounded-lg border text-xs outline-none focus:ring-1 focus:ring-emerald-500 ${inputBg} ${textColor}`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowKey(!showKey)}
                                        className={`absolute right-3 top-1/2 -translate-y-1/2 ${subTextColor} hover:${textColor}`}
                                    >
                                        {showKey ? <EyeOff size={12} /> : <Eye size={12} />}
                                    </button>
                                </div>
                            </div>

                            {/* Pipeline Toggles */}
                            <div className={`p-3 rounded-lg border ${borderColor}`}>
                                <h5 className={`text-[9px] font-bold ${subTextColor} uppercase mb-2 flex items-center gap-1`}>
                                    <Zap size={10} className="text-emerald-500" /> Pipeline Stages
                                </h5>
                                <div className="grid grid-cols-2 gap-y-2">
                                    {(Object.keys(configData.pipeline_stages) as Array<keyof typeof configData.pipeline_stages>).map(stage => (
                                        <label key={String(stage)} className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={configData.pipeline_stages[stage]}
                                                onChange={(e) => setConfigData({
                                                    ...configData,
                                                    pipeline_stages: {
                                                        ...configData.pipeline_stages,
                                                        [stage]: e.target.checked
                                                    }
                                                })}
                                                className="w-3 h-3 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                            />
                                            <span className={`text-[10px] capitalize ${textColor} group-hover:text-emerald-500 transition-colors`}>{String(stage)}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-2 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setView('marketplace')}
                                    className={`flex-1 py-2 rounded-lg text-[10px] font-bold border ${borderColor} ${textColor} hover:bg-slate-50 dark:hover:bg-slate-800 transition-all`}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {isLoading ? <RefreshCw size={12} className="animate-spin" /> : editingSource ? 'Update Source' : 'Connect Now'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {view === 'webhook' && selectedSourceForWebhook && (
                    <div className="p-6 space-y-6 flex flex-col items-center text-center">
                        <div className={`p-4 rounded-3xl ${getConnectorStyle(selectedSourceForWebhook.type).color} text-white shadow-xl mb-2`}>
                            <Terminal size={32} />
                        </div>
                        <div>
                            <h4 className={`text-lg font-bold ${textColor}`}>{selectedSourceForWebhook.name}</h4>
                            <p className={`text-xs ${subTextColor} mt-1`}>Real-time Ingestion Endpoint</p>
                        </div>

                        <div className={`w-full p-4 rounded-xl border ${cardBg} text-left space-y-4 shadow-sm`}>
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <label className={`text-[10px] font-bold ${subTextColor} uppercase`}>Endpoint URL</label>
                                    {user?.tenant_id && (
                                        <span className={`text-[8px] px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-100 dark:border-indigo-800`}>
                                            CLIENT: {user.tenant_id.split('-')[0].toUpperCase()}
                                        </span>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <code className={`flex-1 p-2 rounded border text-[10px] break-all ${inputBg} ${textColor} font-mono shadow-inner`}>
                                        {getWebhookUrl(selectedSourceForWebhook.id)}
                                    </code>
                                    <button
                                        onClick={() => copyToClipboard(getWebhookUrl(selectedSourceForWebhook.id))}
                                        className="p-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors shadow-sm"
                                    >
                                        <ArrowRight size={14} />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                                <label className={`text-[10px] font-bold ${subTextColor} uppercase block`}>Usage Instructions</label>
                                <p className={`text-[10px] ${subTextColor} leading-relaxed`}>
                                    Send a <strong>POST</strong> request with a JSON body. This endpoint is secured for <strong>{user?.name || 'Authorized Client'}</strong>.
                                    Data will be automatically routed through the active pipeline stages and attributed to <strong>{selectedSourceForWebhook.name}</strong>.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => setView('list')}
                            className={`w-full py-3 rounded-xl border ${borderColor} ${textColor} font-bold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-all`}
                        >
                            Return to List
                        </button>
                    </div>
                )}
            </div>

            {/* Footer */}
            {view === 'list' && (
                <div className={`p-4 border-t ${borderColor}`}>
                    <button
                        onClick={() => {
                            if (activeSources.length > 0) {
                                setSelectedSourceForWebhook(activeSources[0]);
                                setView('webhook');
                            } else {
                                addToast('Connect a source first to view its endpoint', 'info');
                            }
                        }}
                        className={`w-full py-2 rounded-lg border border-dashed ${borderColor} text-[10px] font-bold ${subTextColor} hover:${textColor} flex items-center justify-center gap-2 transition-all hover:bg-slate-50 dark:hover:bg-slate-800`}
                    >
                        <Terminal size={12} />
                        View Webhook Endpoint
                    </button>
                </div>
            )}
        </div>
    );
};
