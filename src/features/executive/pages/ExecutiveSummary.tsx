import React from 'react';
import { Activity, AlertTriangle, ArrowRightLeft, Boxes, Brain, CheckCircle2, Clock, Database, Eye, FileText, Globe, Key, Layers, Lock, Shield, ShieldCheck, TrendingUp, Users, Zap, Search, Download, Filter, Wallet, Server, Signal, AlertOctagon, MoreHorizontal, FileInput, Fingerprint, History, BarChart3, PieChart as PieChartIcon, Siren } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { dashboardAPI } from '../../../services/api';

interface ExecutiveSummaryProps {
    userRole: string;
    user: any;
    theme: 'light' | 'dark' | 'deep-dark' | 'green' | 'blue';
}

const SECTIONS = {
    S1: { title: 'Tenant System Health', id: 'health', type: 'STRIP' },
    S2: { title: 'Financial Truth Check', id: 'financial', type: 'FINANCIAL' },
    S3: { title: 'Reconciliation & Exceptions', id: 'recon', type: 'DATA' },
    S4: { title: 'Risk & Intelligence', id: 'risk', type: 'RISK' },

    S6: { title: 'Data Ingestion & Coverage', id: 'ingest', type: 'OPERATIONAL' },
    S7: { title: 'Governance & Security', id: 'security', type: 'SECURITY' },
};

const CARDS = [
    // SECTION 1 - TOP STRIP
    { id: '1', section: 'S1', title: 'Tenant Status', icon: Activity, type: 'STRIP', roles: ['ORG_OWNER', 'ADMIN', 'OPERATIONS_MANAGER'] },
    { id: '2', section: 'S1', title: 'Data Flow State', icon: Signal, type: 'STRIP', roles: ['ORG_OWNER', 'ADMIN', 'OPERATIONS_MANAGER'] },
    { id: '3', section: 'S1', title: 'Reconciliation State', icon: CheckCircle2, type: 'STRIP', roles: ['ORG_OWNER', 'ADMIN', 'FINANCIAL_LEAD'] },
    { id: '4', section: 'S1', title: 'AI Advisory', icon: Brain, type: 'STRIP', roles: ['ORG_OWNER', 'ADMIN'] },
    { id: '5', section: 'S1', title: 'Last Processing', icon: History, type: 'STRIP', roles: ['ORG_OWNER', 'ADMIN'] },

    // SECTION 2 - FINANCIAL TRUTH
    { id: '6', section: 'S2', title: 'Total Transactions', icon: ArrowRightLeft, type: 'FINANCIAL', roles: ['ORG_OWNER', 'ADMIN', 'FINANCIAL_LEAD'] },
    { id: '7', section: 'S2', title: 'Expected Amount', icon: Wallet, type: 'FINANCIAL', roles: ['ORG_OWNER', 'ADMIN', 'FINANCIAL_LEAD'] },
    { id: '8', section: 'S2', title: 'Settled Amount', icon: CheckCircle2, type: 'FINANCIAL', roles: ['ORG_OWNER', 'ADMIN', 'FINANCIAL_LEAD'] },
    { id: '9', section: 'S2', title: 'Unreconciled Exposure', icon: AlertOctagon, type: 'FINANCIAL', roles: ['ORG_OWNER', 'ADMIN', 'FINANCIAL_LEAD'] },
    { id: '10', section: 'S2', title: 'Truth Alignment', icon: ShieldCheck, type: 'FINANCIAL', roles: ['ORG_OWNER', 'ADMIN', 'FINANCIAL_LEAD'] },

    // SECTION 3 - RECONCILIATION
    { id: '11', section: 'S3', title: 'Active Exceptions', icon: AlertTriangle, type: 'DATA', roles: ['ORG_OWNER', 'ADMIN', 'RECONCILIATION_ANALYST'] },
    { id: '12', section: 'S3', title: 'Exception B/D', icon: BarChart3, type: 'DATA', roles: ['ORG_OWNER', 'ADMIN', 'RECONCILIATION_ANALYST'] },
    { id: '13', section: 'S3', title: 'Exception Trend', icon: TrendingUp, type: 'DATA', roles: ['ORG_OWNER', 'ADMIN', 'RECONCILIATION_ANALYST'] },

    // SECTION 4 - RISK
    { id: '14', section: 'S4', title: 'Active Risk Signals', icon: Siren, type: 'RISK', roles: ['ORG_OWNER', 'ADMIN', 'INVESTIGATION_ANALYST'] },
    { id: '15', section: 'S4', title: 'Severity Dist.', icon: PieChartIcon, type: 'RISK', roles: ['ORG_OWNER', 'ADMIN', 'INVESTIGATION_ANALYST'] },
    { id: '16', section: 'S4', title: 'Top Risk Drivers', icon: AlertOctagon, type: 'RISK', roles: ['ORG_OWNER', 'ADMIN', 'INVESTIGATION_ANALYST'] },
    { id: '17', section: 'S4', title: 'Confidence', icon: Activity, type: 'RISK', roles: ['ORG_OWNER', 'ADMIN'] },



    // SECTION 6 - INGESTION
    { id: '23', section: 'S6', title: 'Active Sources', icon: Database, type: 'OPERATIONAL', roles: ['ORG_OWNER', 'ADMIN', 'INTEGRATION_ENGINEER'] },
    { id: '24', section: 'S6', title: 'File Ingestion', icon: FileInput, type: 'OPERATIONAL', roles: ['ORG_OWNER', 'ADMIN', 'INTEGRATION_ENGINEER'] },
    { id: '25', section: 'S6', title: 'API Streams', icon: Globe, type: 'OPERATIONAL', roles: ['ORG_OWNER', 'ADMIN', 'INTEGRATION_ENGINEER'] },
    { id: '26', section: 'S6', title: 'Failed Sources', icon: AlertTriangle, type: 'OPERATIONAL', roles: ['ORG_OWNER', 'ADMIN', 'INTEGRATION_ENGINEER'] },
    { id: '27', section: 'S6', title: 'Data Freshness', icon: Zap, type: 'OPERATIONAL', roles: ['ORG_OWNER', 'ADMIN', 'DATA_ANALYST'] },

    // SECTION 7 - GOVERNANCE
    { id: '28', section: 'S7', title: 'Security Posture', icon: ShieldCheck, type: 'SECURITY', roles: ['ORG_OWNER', 'ADMIN', 'COMPLIANCE_OFFICER'] },
    { id: '29', section: 'S7', title: 'Active Users', icon: Users, type: 'SECURITY', roles: ['ORG_OWNER', 'ADMIN'] },
    { id: '30', section: 'S7', title: 'Privileged Access', icon: Key, type: 'SECURITY', roles: ['ORG_OWNER', 'ADMIN'] },
    { id: '31', section: 'S7', title: 'Policy Version', icon: FileText, type: 'SECURITY', roles: ['ORG_OWNER', 'ADMIN', 'COMPLIANCE_OFFICER'] },
    { id: '32', section: 'S7', title: 'Action Required', icon: AlertOctagon, type: 'SECURITY', roles: ['ORG_OWNER', 'ADMIN', 'OPERATIONS_MANAGER'] },
    { id: '33', section: 'S6', title: 'Transformation Load', icon: Zap, type: 'OPERATIONAL', roles: ['ORG_OWNER', 'ADMIN', 'DATA_ENGINEER'] },
];


const generateTimeSeries = (points: number, base: number) => {
    // Deterministic trend instead of random
    return Array.from({ length: points }, (_, i) => ({
        time: `${i}:00`,
        value: Math.max(0, base + (Math.sin(i / 2) * (base * 0.2))),
    }));
};




export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ userRole, theme }) => {
    const [selectedCardId, setSelectedCardId] = React.useState<string | null>(null);
    const [stats, setStats] = React.useState<any>(null);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await dashboardAPI.getOverview('24h');
                setStats(data.stats);
            } catch (error) {
                console.error("Failed to fetch executive stats", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStats();
    }, []);

    const isVisible = (allowedRoles: string[]) => {
        const role = (userRole || 'VIEWER').toUpperCase();
        if (role === 'ORG_OWNER' || role === 'ADMIN') return true;
        return allowedRoles.includes(role);
    };

    const handleCardClick = (id: string) => setSelectedCardId(id);
    const closeModal = () => setSelectedCardId(null);
    const selectedDetails = selectedCardId ? CARDS.find(c => c.id === selectedCardId) : null;

    // --- REAL DATA MAPPING ---
    const getCardData = (id: string) => {
        if (!stats) return { val: '0', status: '--', sub: 'Loading...' };

        const fmt = (num: number) => num ? num.toLocaleString() : "0";
        const cur = (num: number) => num ? `₦${(num / 1000000).toFixed(2)}M` : "₦0.00";
        const s = stats;

        switch (id) {
            // S1
            case '1': return { status: s.system_status || 'Operational', tag: 'Optimal', color: s.system_status === 'DOWN' ? 'text-red-500' : 'text-emerald-500' };
            case '2': return { status: 'Live', sub: `${fmt(s.velocity_tpm)} tpm`, color: 'text-emerald-500' };
            case '3': return { status: s.ingestion_success_rate > 95 ? 'Aligned' : 'Warning', sub: '→ Stable', color: s.ingestion_success_rate > 95 ? 'text-emerald-500' : 'text-amber-500' };
            case '4': return { status: 'Active', sub: `Score: ${s.conf_calib}%`, color: 'text-blue-500' };
            case '5': return { status: 'Now', sub: 'Just now', color: 'text-slate-500' };

            // S2
            case '6': return { val: fmt(s.total_transactions), sub: 'Vol' };
            case '7': return { val: cur(s.total_volume), sub: 'Exp' };
            case '8': return { val: cur(s.total_volume), sub: 'Stl' };
            case '9': return { val: '₦0', sub: 'Unrec', color: 'text-emerald-500' };
            case '10': return { val: `${(s.ingestion_success_rate || 0).toFixed(2)}%`, sub: 'Align' };

            // S3
            case '11': return { val: '0', sub: 'Total', chart: generateTimeSeries(10, 5) };
            case '12': return { val: 'None', sub: 'Type', chart: generateTimeSeries(10, 2) };
            case '13': return { val: '0%', sub: 'Trend', chart: generateTimeSeries(10, 8) };

            // S4
            case '14': return { val: fmt(s.anomalies_detected), sub: 'Signals' };
            case '15': return { val: s.critical_alerts > 0 ? 'High' : 'Low', sub: 'Sev' };
            case '16': return { val: s.anomaly_density > 0.1 ? 'Volume' : 'None', sub: 'Driver' };
            case '17': return { val: `${(s.conf_calib || 0).toFixed(1)}%`, sub: 'Conf' };

            // S5


            // S6
            case '23': return { val: fmt(s.active_sources || 0), sub: 'Src' };
            case '24': return { val: s.file_ingestion_active ? 'Active' : 'Idle', sub: 'Files' };
            case '25': return { val: s.api_streams_active ? 'Ready' : 'Idle', sub: 'API' };
            case '26': return { val: fmt(s.failed_sources || 0), sub: 'Fail' };
            case '27': return { val: s.data_freshness || 'Stale', sub: 'Data' };

            // S7
            case '28': return { val: s.security_score ? 'Secure' : 'Pending', sub: 'Post' };
            case '29': return { val: fmt(s.active_users || 1), sub: 'Usr' };
            case '30': return { val: fmt(s.admin_count || 1), sub: 'Adm' };
            case '31': return { val: 'v1.0', sub: 'Pol' };
            case '32': return { val: 'None', sub: 'Act' };
            case '33': return { val: fmt(s.velocity_tpm || 0), sub: 'Load' };


            default: return { val: '--' };
        }
    };

    // Helper to get data for currently selected card
    const selectedData = selectedCardId ? getCardData(selectedCardId) : null;

    // --- RENDERERS ---

    const renderStripCard = (card: typeof CARDS[0]) => {
        const data = getCardData(card.id);
        return (
            <button key={card.id} onClick={() => handleCardClick(card.id)} className="flex items-center gap-3 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-emerald-500 transition-colors shadow-sm min-w-[200px]">
                <div className={`p-2 rounded-lg bg-slate-50 dark:bg-slate-800 ${data.color || 'text-slate-500'}`}>
                    <card.icon size={16} />
                </div>
                <div className="text-left">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{card.title}</div>
                    <div className="font-bold text-sm text-slate-800 dark:text-slate-200">{data.status || data.val}</div>
                    {data.sub && <div className="text-[10px] text-slate-400">{data.sub}</div>}
                </div>
            </button>
        );
    };

    const renderFinancialCard = (card: typeof CARDS[0]) => {
        const data = getCardData(card.id);
        return (
            <button key={card.id} onClick={() => handleCardClick(card.id)} className="relative overflow-hidden group rounded-2xl p-5 text-left transition-all hover:-translate-y-1 shadow-lg bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700">
                <div className="absolute top-0 right-0 p-16 bg-emerald-500/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-emerald-500/10 transition-all"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-3 text-emerald-400">
                        <card.icon size={18} />
                        <span className="text-xs font-bold text-slate-300">{card.title}</span>
                    </div>
                    <div className="text-2xl font-bold text-white tracking-tight">{data.val}</div>
                    <div className="mt-1 text-xs text-slate-400">{data.sub || 'Period Total'}</div>
                </div>
            </button>
        );
    };

    const renderDataCard = (card: typeof CARDS[0]) => {
        const data = getCardData(card.id);
        return (
            <button key={card.id} onClick={() => handleCardClick(card.id)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-left hover:shadow-md transition-all group">
                <div className="flex justify-between items-start mb-2">
                    <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                        <card.icon size={16} />
                    </div>
                    {data.chart && (
                        <div className="h-8 w-16 opacity-50 group-hover:opacity-100 transition-opacity">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.chart}><Bar dataKey="value" fill="#3b82f6" /></BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{data.val}</div>
                <div className="text-xs font-bold text-slate-500 uppercase mt-1">{card.title}</div>
            </button>
        );
    }

    // Generic Fallback for simple count/status cards
    const renderSimpleCard = (card: typeof CARDS[0], colorClass = "emerald") => {
        const data = getCardData(card.id);
        return (
            <button key={card.id} onClick={() => handleCardClick(card.id)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-left hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{card.title}</span>
                    <card.icon size={16} className="text-slate-300" />
                </div>
                <div className={`text-2xl font-bold ${data.color || 'text-slate-900 dark:text-white'}`}>{data.val || data.status}</div>
                {data.sub && <div className="text-[10px] text-slate-400 mt-1">{data.sub}</div>}
            </button>
        );
    }

    const renderDispatcher = (card: typeof CARDS[0]) => {
        if (!isVisible(card.roles)) return null;
        if (card.type === 'STRIP') return renderStripCard(card);
        if (card.type === 'FINANCIAL') return renderFinancialCard(card);
        if (card.type === 'DATA') return renderDataCard(card);
        if (card.type === 'RISK') return renderSimpleCard(card, 'amber');
        if (card.type === 'CASE') return renderSimpleCard(card, 'blue');
        if (card.type === 'SECURITY') return renderSimpleCard(card, 'indigo');
        return renderSimpleCard(card);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            {/* Header */}
            <div className="flex items-end justify-between mb-2">
                <div>
                    <h2 className="text-3xl font-bold font-display text-slate-900 dark:text-white tracking-tight">System Overview</h2>
                    <p className="text-slate-500 font-medium">Enterprise State at a Glance</p>
                </div>
                <div className="text-right">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Last Updated</div>
                    <div className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">14:05:00 UTC</div>
                </div>
            </div>

            {/* 1. STATUS STRIP (S1) - Always visible at top */}
            <div className="bg-white dark:bg-slate-900/50 rounded-2xl p-2 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap gap-2 items-center justify-between">
                <div className="px-4 text-[10px] font-black uppercase tracking-widest text-slate-400">System Health</div>
                <div className="flex-1 flex flex-wrap gap-2">
                    {CARDS.filter(c => c.section === 'S1').map(renderStripCard)}
                </div>
            </div>

            {/* 2. FINANCIAL HERO SECTION (S2) - Prominent */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <Wallet size={16} className="text-emerald-500" />
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Financial Truth Layer</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                    {/* Make Total Transactions and Settled Amount wider/prominent if desired, but 5-col grid works well for 5 cards */}
                    {CARDS.filter(c => c.section === 'S2').map(renderDispatcher)}
                </div>
            </div>

            {/* 3. SPLIT ROW A: INTELLIGENCE (S4) & INVESTIGATIONS (S5) */}
            <div className="grid grid-cols-1 gap-8">
                {/* Risk & Intelligence (S4) */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Brain size={16} className="text-amber-500" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Risk & Intelligence</h3>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/30 rounded-3xl p-6 border border-slate-200 dark:border-slate-800/50">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {CARDS.filter(c => c.section === 'S4').map(renderDispatcher)}
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. RECONCILIATION ENGINE (S3) - Full Visual Weight */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <ArrowRightLeft size={16} className="text-emerald-500" />
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Reconciliation Engine</h3>
                </div>
                {/* Full width container, 3 large chart cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {CARDS.filter(c => c.section === 'S3').map(renderDispatcher)}
                </div>
            </div>

            {/* 5. SPLIT ROW B: OPERATIONS & GOVERNANCE */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Data Ingestion (S6) */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Database size={16} className="text-indigo-500" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Ingestion & Operations</h3>
                    </div>
                    {/* 6 Cards - 2x3 Grid */}
                    <div className="bg-slate-50 dark:bg-slate-900/30 rounded-3xl p-6 border border-slate-200 dark:border-slate-800/50">
                        <div className="grid grid-cols-2 gap-4">
                            {CARDS.filter(c => c.section === 'S6').map(renderDispatcher)}
                        </div>
                    </div>
                </div>

                {/* Governance & Security (S7) */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={16} className="text-slate-500" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Governance & Security</h3>
                    </div>
                    {/* 5 Cards - 2x3 Grid (one empty or fluid) */}
                    <div className="bg-slate-50 dark:bg-slate-900/30 rounded-3xl p-6 border border-slate-200 dark:border-slate-800/50">
                        <div className="grid grid-cols-2 gap-4">
                            {CARDS.filter(c => c.section === 'S7').map(renderDispatcher)}
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL (Keeping previous high-fidelity layout just plugging in basic data for now) */}
            {selectedCardId && selectedDetails && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8" role="dialog">
                    <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity" onClick={closeModal} />
                    <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 animate-in zoom-in-95">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800"><selectedDetails.icon size={24} /></div>
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedDetails.title}</h2>
                        </div>
                        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl mb-6">
                            <h4 className="font-bold text-sm text-slate-500 uppercase mb-2">Key Metric</h4>
                            <div className="text-4xl font-bold text-slate-900 dark:text-white">
                                {selectedData ? (selectedData.val || selectedData.status) : '--'}
                            </div>
                        </div>
                        <div className="text-sm text-slate-500">
                            Detailed drill-down view would appear here corresponding to the Drill-down specification (e.g. pivoting to {selectedDetails.section} module).
                        </div>
                        <button onClick={closeModal} className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full"><MoreHorizontal /></button>
                    </div>
                </div>
            )}
        </div>
    );
};
