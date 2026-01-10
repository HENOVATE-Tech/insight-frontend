import React, { useState } from 'react';
import {
    X, Book, Zap, Database, GitBranch,
    ShieldCheck, Brain, Server, UploadCloud,
    HelpCircle, ChevronRight, Search, FileText,
    MessageSquare, Activity, Globe, Layers, Settings,
    Layout, Cpu, MousePointer2, UserCheck,
    Lock, BarChart4, Filter, RefreshCw, Terminal,
    CreditCard, Landmark, HardDrive, Bell, ArrowLeft,
    ChevronDown, Info, AlertTriangle, Lightbulb, Play
} from 'lucide-react';

interface UserManualModalProps {
    isOpen: boolean;
    onClose: () => void;
    theme: 'light' | 'dark' | 'deep-dark' | 'green' | 'blue';
}

interface DetailView {
    id: string;
    title: string;
    description: string;
    bullets: string[];
    technical?: string;
}

const UserManualModal: React.FC<UserManualModalProps> = ({ isOpen, onClose, theme }) => {
    const [activeSection, setActiveSection] = useState('getting-started');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDetail, setSelectedDetail] = useState<DetailView | null>(null);

    if (!isOpen) return null;

    const renderCard = (title: string, icon: React.ReactNode, description: string, detail: DetailView) => (
        <button
            onClick={() => setSelectedDetail(detail)}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl text-left hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all group relative overflow-hidden active:scale-[0.98]"
        >
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-20 transition-opacity">
                <ChevronRight className="w-8 h-8 text-indigo-600" />
            </div>
            <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-4 group-hover:bg-indigo-600 transition-colors">
                <div className="group-hover:text-white transition-colors">
                    {icon}
                </div>
            </div>
            <h4 className="font-black text-xs mb-2 uppercase tracking-widest text-slate-800 dark:text-white group-hover:text-indigo-600 transition-colors">{title}</h4>
            <p className="text-[11px] text-slate-500 leading-normal">{description}</p>
            <div className="mt-3 flex items-center gap-1.5 text-[9px] font-black uppercase text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <span>View Full Detail</span>
                <ChevronRight className="w-3 h-3" />
            </div>
        </button>
    );

    const SECTIONS = [
        {
            id: 'getting-started',
            title: '01. System Overview',
            icon: <Zap className="w-4 h-4" />,
            content: (
                <div className="space-y-8">
                    <div className="p-8 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-[2.5rem] border border-indigo-100 dark:border-indigo-800 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Cpu className="w-24 h-24 text-indigo-600" />
                        </div>
                        <h3 className="text-xl font-black text-indigo-900 dark:text-indigo-300 mb-4 tracking-tighter">The Henovate Insight Core</h3>
                        <p className="text-sm text-indigo-700/80 dark:text-indigo-400/80 leading-relaxed max-w-2xl">
                            Click any card below to explore exact technical and operational details for each component.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {renderCard("Interface Logic", <MousePointer2 className="w-5 h-5" />, "Responsive layout with persistent sidebar, adaptive command header, and overlays.", {
                            id: 'ui-logic',
                            title: 'Interface Logic & Design System',
                            description: 'A modular UI built for high-density financial intelligence.',
                            bullets: [
                                'Reactive Scaling: Interface adapts to 4K monitors down to mobile screens.',
                                'Dynamic Theming: 5 color profiles with real-time CSS injection.',
                                'Glassmorphism: High-performance backdrop blurs for depth layering.',
                                'Optimistic State: Instant UI feedback before server confirmation.',
                                'Micro-animations: Hardware-accelerated transitions for 60fps smoothness.'
                            ],
                            technical: 'Built with React 18, TailwindCSS 3.4, and Framer Motion.'
                        })}
                        {renderCard("Zero-Trust Auth", <ShieldCheck className="w-5 h-5" />, "MFA-backed entry with ID-based login and RBAC provisioning.", {
                            id: 'auth-detail',
                            title: 'Security & Authentication Architecture',
                            description: 'Enterprise-grade identity management across the entire platform.',
                            bullets: [
                                'Custom ID Protocol: Secure assignment (e.g. analyst_001) linked to tenant UUIDs.',
                                'MFA Enforcement: OTP/TOTP requirements for administrative actions.',
                                'JWT Rotation: Short-lived access tokens with secure refresh cycles.',
                                'Audit Trails: Every login attempt and session change is immutably logged.',
                                'Role Matrices: Granular permissions for Org Owner, Financial Lead, and Analysts.'
                            ],
                            technical: 'FastAPI Depends + Supabase GoTrue authentication layer.'
                        })}
                        {renderCard("Real-time Sync", <RefreshCw className="w-5 h-5" />, "WebSocket-driven state updates ensures 100% metric accuracy.", {
                            id: 'sync-detail',
                            title: 'Live Event Stream & Synchronization',
                            description: 'Eliminating manual refreshes with bi-directional data flow.',
                            bullets: [
                                'WebSocket Clusters: Scalable real-time message broadcasting.',
                                'Event Normalization: Unified event schema for all UI components.',
                                'Deltas Only: Minimum data transfer by sending only changed state.',
                                'Reconnection Logic: Automatic back-off and state resync on dropout.',
                                'Latency Benchmarking: Real-time monitoring of sync speed.'
                            ],
                            technical: 'Redis Pub/Sub backbone using SocketIO integration.'
                        })}
                    </div>
                </div>
            )
        },
        {
            id: 'dashboards',
            title: '02. Dashboard IQ',
            icon: <BarChart4 className="w-4 h-4" />,
            content: (
                <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        {renderCard("Executive Summary", <BarChart4 className="w-5 h-5" />, "Aggregated KPIs for C-level and Operational oversight.", {
                            id: 'exec-sum',
                            title: 'Executive KPI Management',
                            description: 'The pulse of your financial ecosystem in one view.',
                            bullets: [
                                'Net Volume: Gross volume minus processing and split fees.',
                                'Settlement Delta: Real-time gap analysis between IN and OUT funds.',
                                'Anomaly Rates: Percentage of transactions requiring manual attention.',
                                'Source Mix: Distribution of incoming data by connector type.',
                                'Goal Tracking: Progress against daily/monthly revenue targets.'
                            ]
                        })}
                        {renderCard("Sectoral Analysis", <Landmark className="w-5 h-5" />, "Revenue distribution across industries and segments.", {
                            id: 'sector-analysis',
                            title: 'Industry & Sectoral Intelligence',
                            description: 'Deep-dive into industry-specific performance and trends.',
                            bullets: [
                                'Industry Grouping: GovTech, Utilities, Banking, and Retail segments.',
                                'Growth Velocity: Trend lines for each industrial category.',
                                'Risk Profiling: Sector-based anomaly detection sensitivity.',
                                'Merchant Insights: Identifying top-performing sub-entities in a sector.',
                                'Compliance Guardrails: Industry-specific rule enforcement.'
                            ]
                        })}
                    </div>
                </div>
            )
        },
        {
            id: 'reconciliation',
            title: '03. Recon Lab',
            icon: <GitBranch className="w-4 h-4" />,
            content: (
                <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        {renderCard("Logic Pipelines", <GitBranch className="w-5 h-5" />, "Build matching chains using drag-and-drop conditions.", {
                            id: 'logic-pipeline',
                            title: 'Logic Pipeline Builder v2.0',
                            description: 'Transforming complex banking narrations into clean reconciled data.',
                            bullets: [
                                'Condition Gates: AND/OR logic for complex transaction filtering.',
                                'String Transforms: Upper/Lower case, Trim, and Custom Regex extraction.',
                                'Fuzzy Logic: 80-90% match thresholds for imperfect reference numbers.',
                                'Rule Versioning: Create, Test, and Revert logic configurations.',
                                'Sample Testing: Dry-run rules against historical data sets.'
                            ],
                            technical: 'Abstract Syntax Tree (AST) generation for server-side evaluation.'
                        })}
                        {renderCard("Disbursement Board", <Layers className="w-5 h-5" />, "Configure complex fund splits and revenue routing.", {
                            id: 'disbursement-board',
                            title: 'Automated Fund Splitting & Routing',
                            description: 'Defining "One-to-Many" settlement flows with zero latency.',
                            bullets: [
                                'Percentage Splits: Fixed % distributions (e.g. 7.5% Tax).',
                                'Flat-Fee Buffers: Deduct service fees before secondary splits.',
                                'Destination Aliasing: Route funds to Virtual Accounts or Wallets.',
                                'Settlement Windows: Define T+0, T+1, or Batch-based timing.',
                                'Conditional Routing: Route based on transaction source or amount.'
                            ]
                        })}
                    </div>
                </div>
            )
        },
        {
            id: 'intelligence',
            title: '04. Neural Intelligence',
            icon: <Brain className="w-4 h-4" />,
            content: (
                <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        {renderCard("Anomaly Detection", <Zap className="w-5 h-5" />, "AI-driven identification of suspicious transaction patterns.", {
                            id: 'anomaly-det',
                            title: 'AI Anomaly Detection Engine',
                            description: 'Beyond rules: spotting the invisible irregularities.',
                            bullets: [
                                'Drift Analysis: Detects sudden changes in transaction frequency.',
                                'Amount Outliers: Flags values outside 3 standard deviations of norm.',
                                'Velocity Checks: Detects high-speed repetitive "smurfing" patterns.',
                                'Geographic Irregularity: Identifies source IP / Region mismatches.',
                                'Self-Healing: Model learns from your "Ignore" decisions to reduce bias.'
                            ],
                            technical: 'Isolation Forest + DBSCAN clustering for anomaly scores.'
                        })}
                        {renderCard("Neural Training", <Cpu className="w-5 h-5" />, "Monitor and trigger manual model retraining sessions.", {
                            id: 'model-train',
                            title: 'Neural Model Maintenance',
                            description: 'Ensuring your AI stays sharp against evolving fraud/errors.',
                            bullets: [
                                'Training Logs: Detailed history of model versions and accuracy.',
                                'Manual Overrides: Force-retrain on specific historical date ranges.',
                                'Feature Importance: Visualizing which data fields affect AI decisions most.',
                                'Dataset Pruning: Cleaning the training set of "noise" transactions.',
                                'Inference Monitoring: Tracking AI response time in milliseconds.'
                            ]
                        })}
                    </div>
                </div>
            )
        }
    ];

    const currentSection = SECTIONS.find(s => s.id === activeSection) || SECTIONS[0];

    const filteredSections = SECTIONS.filter(s =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12 bg-slate-950/60 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-950 w-full max-w-6xl h-full max-h-[92vh] rounded-[4rem] shadow-2xl border border-white/20 dark:border-slate-800/50 overflow-hidden flex flex-col relative">

                {/* Detail Overlay (Drill Down) */}
                {selectedDetail && (
                    <div className="absolute inset-0 z-[110] bg-white dark:bg-slate-950 animate-in slide-in-from-bottom-10 duration-500 flex flex-col">
                        <div className="px-10 py-8 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between shrink-0">
                            <button
                                onClick={() => setSelectedDetail(null)}
                                className="flex items-center gap-3 px-6 py-3 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 transition-all active:scale-95"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span>Back to Library</span>
                            </button>
                            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-500">Master Level Detail</h4>
                            <button
                                onClick={onClose}
                                className="p-3 hover:bg-red-50 dark:hover:bg-red-900/10 text-slate-400 hover:text-red-500 rounded-xl transition-all"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-12 md:p-20 custom-scrollbar">
                            <div className="max-w-3xl mx-auto space-y-12">
                                <div className="space-y-4 text-center">
                                    <h2 className="text-4xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">{selectedDetail.title}</h2>
                                    <p className="text-lg text-slate-400 font-medium">{selectedDetail.description}</p>
                                </div>

                                <div className="p-10 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-[3rem] border border-indigo-100 dark:border-indigo-800 space-y-8">
                                    <div className="flex items-center gap-3">
                                        <Info className="w-6 h-6 text-indigo-600" />
                                        <h4 className="text-sm font-black uppercase tracking-widest text-indigo-900 dark:text-indigo-300">Operational Specifications</h4>
                                    </div>
                                    <ul className="space-y-6">
                                        {selectedDetail.bullets.map((bullet, idx) => (
                                            <li key={idx} className="flex gap-4 items-start group">
                                                <div className="shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-black group-hover:scale-110 transition-transform">
                                                    {idx + 1}
                                                </div>
                                                <p className="text-sm text-indigo-800/80 dark:text-indigo-400/80 leading-relaxed pt-1.5">{bullet}</p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {selectedDetail.technical && (
                                    <div className="p-8 bg-slate-900 rounded-[2.5rem] border border-slate-800">
                                        <div className="flex items-center gap-3 mb-4">
                                            <Terminal className="w-5 h-5 text-emerald-500" />
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Backend Logic Stack</h4>
                                        </div>
                                        <p className="text-xs text-slate-400 font-mono italic leading-relaxed bg-black/30 p-4 rounded-xl">
                                            {selectedDetail.technical}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-10 border-t border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/50 flex items-center justify-center gap-6">
                            <button className="flex items-center gap-3 px-10 py-4 bg-indigo-600 text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-2xl shadow-indigo-500/30 transition-all active:scale-95">
                                <Play className="w-4 h-4" /> Start Feature Simulation
                            </button>
                            <button className="flex items-center gap-2 text-[11px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-all">
                                <MessageSquare className="w-4 h-4" /> Live Engineer Support
                            </button>
                        </div>
                    </div>
                )}

                {/* Main Sidebar */}
                <div className="flex-1 flex overflow-hidden">
                    <div className="w-72 border-r border-slate-100 dark:border-slate-900 p-8 space-y-3 shrink-0 overflow-y-auto bg-slate-50/50 dark:bg-slate-950/50">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/20">
                                <Book className="w-6 h-6 text-white" />
                            </div>
                            <h2 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none">Insight<br />Docs</h2>
                        </div>

                        {(searchQuery ? filteredSections : SECTIONS).map(section => (
                            <button
                                key={section.id}
                                onClick={() => setActiveSection(section.id)}
                                className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-tighter transition-all ${activeSection === section.id
                                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/40 -translate-y-1'
                                    : 'text-slate-500 hover:bg-white dark:hover:bg-slate-900 shadow-sm'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    {section.icon}
                                    {section.title}
                                </div>
                                {activeSection === section.id && (
                                    <ChevronDown className="w-4 h-4" />
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 flex flex-col">
                        <div className="px-10 py-6 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between">
                            <div className="relative group flex-1 max-w-lg">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search Master Technical Documentation..."
                                    className="w-full pl-12 pr-6 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] text-[11px] font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <button onClick={onClose} className="p-3 text-slate-400 hover:text-red-500 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-12 custom-scrollbar bg-slate-50/30 dark:bg-slate-950/30">
                            <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-right-10 duration-700">
                                <div className="space-y-2">
                                    <h1 className="text-4xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">
                                        {currentSection.title.split('. ')[1]}
                                    </h1>
                                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em]">Module Operation Manual</p>
                                </div>
                                <div>{currentSection.content}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export { UserManualModal };
