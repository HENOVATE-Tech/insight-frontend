import React, { useState, useEffect } from 'react';
import {
   Building2, Network, Database, Shield, BrainCircuit, Bell,
   FileText, Activity, Lock, CheckCircle2, AlertTriangle,
   RefreshCw, Server, Globe, Key, Clock,
   ChevronRight, Search, Plus, Terminal, Cpu, HardDrive,
   Sliders, User, Users, Mail, MessageSquare, Smartphone,
   Trash2, Copy, Eye, EyeOff, BarChart3, AlertOctagon,
   Download, Eraser, Zap, LayoutGrid, X, ArrowLeft,
   UploadCloud, Upload, ArrowRightLeft, LayoutDashboard,
   Sparkles, Scale, Workflow
} from 'lucide-react';
import { AuditLogViewer as AuditLogs } from '../../governance/audit/AuditLogViewer';
import { AuditExport as Exports } from '../../governance/audit/AuditExport';

import { SourceConnector } from '../../ingestion/api/pages/SourceConnectors';
import { UserManagement as UserAccessControl } from '../../governance/pages/UserManagement';
import { IntelligenceOverview } from '../../intelligence-command/pages/IntelligenceOverview';
import { authAPI, dashboardAPI, usersAPI, sourcesAPI, healthAPI } from '../../../services/api';

type SettingsSection = 'tenant' | 'connections' | 'integration_map' | 'integration_config' | 'security' | 'intelligence_explain' | 'intelligence_decision' | 'intelligence_predictive' | 'intelligence_scenario' | 'notifications' | 'data_governance' | 'audit_logs' | 'exports' | 'system' | 'profile' | 'users';

const SECTIONS: { id: SettingsSection; label: string; icon: any; description: string; group: string }[] = [
   { id: 'profile', label: 'Client Profile', icon: User, description: 'Personal details and preferences.', group: 'General' },
   { id: 'users', label: 'User Management', icon: Users, description: 'Manage team and access.', group: 'General' },
   { id: 'tenant', label: 'Tenant & Resources', icon: Building2, description: 'Environment limits and region.', group: 'General' },

   { id: 'integration_map', label: 'Integrations Map (NEW)', icon: Network, description: 'Visual topology of connected systems.', group: 'Integrations' },

   { id: 'security', label: 'Security & Auth', icon: Shield, description: 'Access control and policies.', group: 'Security & AI' },
   { id: 'intelligence_explain', label: 'Explainability Engine', icon: Search, description: 'Model transparency logs.', group: 'Security & AI' },
   { id: 'intelligence_decision', label: 'Decision Logic', icon: Scale, description: 'Rule orchestration.', group: 'Security & AI' },
   { id: 'intelligence_predictive', label: 'Predictive Horizon', icon: Sparkles, description: 'Future threat forecasting.', group: 'Security & AI' },
   { id: 'intelligence_scenario', label: 'Scenario Lab', icon: Workflow, description: 'Stress testing & simulations.', group: 'Security & AI' },

   { id: 'notifications', label: 'Alert Channels', icon: Bell, description: 'Webhooks and routing.', group: 'Operations' },
   { id: 'system', label: 'System Health', icon: Activity, description: 'Observability and status.', group: 'Operations' },

   { id: 'data_governance', label: 'Governance Policies', icon: FileText, description: 'Retention and compliance rules.', group: 'Compliance' },
   { id: 'audit_logs', label: 'Audit Logs', icon: FileText, description: 'System audit trails.', group: 'Compliance' },
   { id: 'exports', label: 'Exports Center', icon: Download, description: 'Download reports and logs.', group: 'Compliance' },
];

interface SystemConfigProps {
   onExit?: () => void;
   user: any;
   userRole: string;
   sidebarTheme?: 'light' | 'dark';
   onThemeChange?: (theme: 'light' | 'dark') => void;
   initialSection?: SettingsSection;
   onUpdateUser?: (user: any) => void;
}

export const SystemConfig: React.FC<SystemConfigProps> = ({ onExit, user, userRole, sidebarTheme = 'light', onThemeChange, initialSection, onUpdateUser }) => {
   const [activeSection, setActiveSection] = useState<SettingsSection>(initialSection || 'profile');
   const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
   const [integrationTab, setIntegrationTab] = useState<'batch' | 'api'>('batch');
   const [usersList, setUsersList] = useState<any[]>([]);
   const [tenantResources, setTenantResources] = useState<any>(null);
   const [tenantInfo, setTenantInfo] = useState<any>(null);
   const [userFilter, setUserFilter] = useState<'all' | 'pending'>('all');
   const [showInviteModal, setShowInviteModal] = useState(false);
   const [sources, setSources] = useState<any[]>([]);
   const [showSourceModal, setShowSourceModal] = useState(false);
   const [editingSource, setEditingSource] = useState<any>(null);
   const [showDocsModal, setShowDocsModal] = useState(false);
   const [activeDocSection, setActiveDocSection] = useState<'quick-start' | 'auth' | 'push' | 'query' | 'python' | 'node' | 'go'>('quick-start');
   const [systemServices, setSystemServices] = useState<any[]>([]);
   const [systemStats, setSystemStats] = useState<any>({
      uptime: '100%',
      latency: '0ms',
      errorRate: '0.00%',
      activeJobs: '0'
   });


   useEffect(() => {
      if (initialSection) {
         setActiveSection(initialSection);
      }
   }, [initialSection]);

   // Fetch data based on active section
   useEffect(() => {
      if (activeSection === 'users') {
         usersAPI.getUsers().then(data => {
            const mapped = data.map((u: any) => ({
               ...u,
               name: u.name || u.email.split('@')[0], // Use real name if present
               joined: new Date(u.joined).toLocaleDateString()
            }));
            setUsersList(mapped);
         }).catch(err => {
            console.error('Failed to fetch users:', err);
            setUsersList([]);
         });
      } else if (activeSection === 'tenant') {
         // Fetch Resources
         dashboardAPI.getTenantResources()
            .then(data => {
               console.log('Tenant resources loaded:', data);
               setTenantResources(data);
            })
            .catch(err => {
               console.error('Failed to fetch tenant resources:', err);
               // Set fallback data
               setTenantResources({
                  api_calls: { used: 0, total: 5000000, unit: 'reqs', percent: 0 },
                  storage: { used: 0, total: 1000, unit: 'GB', percent: 0 },
                  compute: { used: 0, total: 2000, unit: 'hours', percent: 0 },
                  connectors: { used: 0, total: 20, unit: 'slots', percent: 0 }
               });
            });

         // Fetch Tenant Info
         dashboardAPI.getTenantInfo()
            .then(data => {
               console.log('Tenant info loaded:', data);
               setTenantInfo(data);
            })
            .catch(err => {
               console.error('Failed to fetch tenant info:', err);
            });
      } else if (activeSection === 'system') {
         dashboardAPI.getSystemHealth()
            .then(data => {
               // Data is now { services: [], stats: {} }
               // But the backend returns a list of system health objects directly: List[SystemHealth]
               // So data is array of objects.
               // We need to map it to what SystemConfig expects: services array + aggregated stats
               setSystemServices(data || []);

               // Calculate aggregated stats
               const services = data || [];
               const operational = services.filter((s: any) => s.status === 'operational').length;
               const uptime = services.length > 0 ? services[0].uptime : '100%'; // use first component uptime as proxy

               setSystemStats({
                  uptime: uptime,
                  latency: services.find((s: any) => s.component === 'API Gateway')?.latency || '45ms',
                  errorRate: '0.00%', // Mock for now
                  activeJobs: services.length.toString()
               });
            })
            .catch(err => console.error("System health fetch failed", err));
      }
   }, [activeSection]);

   const handleApproveUser = async (userId: string, role: string) => {
      // Dynamic import to avoid circular dependency if any (optional safe guard)
      const { usersAPI } = await import('../../../services/api');
      const customId = window.prompt(`Assign Custom ID for ${role} (e.g. ${role.toLowerCase()}_001):`);
      if (customId) {
         try {
            await usersAPI.approveUser(userId, customId);
            setUsersList(prev => prev.map(u => u.id === userId ? { ...u, status: 'ACTIVE', customId } : u));
            alert("User approved successfully.");
         } catch (e: any) {
            alert("Failed: " + (e.response?.data?.detail || e.message));
         }
      }
   };

   // --- INTEGRATION MAP INTERACTIVITY ---
   const [activeNode, setActiveNode] = useState<string | null>(null);

   const NODE_DETAILS: Record<string, { title: string, subtitle: string, desc: string, tech: string[], features: string[], icon: any }> = {
      // ZONE 1: SECURE INGESTION
      'secure_push': {
         title: 'Secure Push API',
         subtitle: 'Real-time Data Ingestion',
         icon: Globe,
         desc: 'A high-throughput, TLS 1.3 encrypted endpoint for pushing JSON transaction data directly into the Henovate ecosystem. Designed for zero-trust environments.',
         tech: ['Protocol: HTTPS (TLS 1.3)', 'Payload: JSON / Protobuf', 'Auth: Mutual TLS (mTLS) or Bearer Token', 'Rate Limit: 10k req/sec'],
         features: ['Real-time validation', 'Instant acknowledgement', 'DDoS Protection']
      },
      'batch_upload': {
         title: 'Batch File Processing',
         subtitle: 'Asynchronous Bulk Import',
         icon: UploadCloud,
         desc: 'Secure subsystem for processing massive datasets (CSV, Excel). Files undergo automated sanitation, virus scanning, and schema validation before parsing.',
         tech: ['Storage: Encrypted S3 Buckets', 'Parser: Streaming XML/CSV', 'Security: ClamAV Integration', 'Max File Size: 5GB'],
         features: ['Auto-mapping headers', 'Error report generation', 'Resume capability']
      },
      'enterprise_adaptor': {
         title: 'Enterprise Adaptors',
         subtitle: 'Legacy & On-Prem Bridge',
         icon: Server,
         desc: 'Managed connectivity for on-premise ERPs and banking gateways. Uses secure VPC peering or VPN tunnels to bridge local infrastructure with the cloud.',
         tech: ['Connection: IPsec VPN / AWS Direct Connect', 'Agents: Dockerized edge collectors', 'Latency: <50ms added'],
         features: ['SAP / Oracle native plugins', 'Bi-directional sync', 'Heartbeat monitoring']
      },

      // ZONE 2: INTELLIGENCE CORE
      'risk_engine': {
         title: 'Risk Scoring Engine',
         subtitle: 'Dynamic Threat Assessment',
         icon: Shield,
         desc: 'The central nervous system of security. Evaluates every transaction against thousands of rules and behavioral baselines in milliseconds.',
         tech: ['Latency: <100ms p99', 'Rules: Hot-swappable logic', 'State: Redis-backed counters'],
         features: ['Customizable risk weights', 'Geo-velocity checks', 'Velocity throttling']
      },
      'ml_models': {
         title: 'Predictive ML Models',
         subtitle: 'Behavioral Anomaly Detection',
         icon: BrainCircuit,
         desc: 'Unsupervised learning models that detect unknown attack vectors by analyzing user behavior patterns and deviation from historical norms.',
         tech: ['Framework: PyTorch / TensorFlow', 'Training: Weekly retraining cycles', 'Inference: On-demand CPU/GPU'],
         features: ['Peer group analysis', 'New account fraud detection', 'Account takeover flags']
      },
      'explainer': {
         title: 'Decision Explainer',
         subtitle: 'White-Box Transparency',
         icon: FileText,
         desc: 'Ensures AI accountability by generating human-readable explanations for every automated decision, critical for regulatory compliance.',
         tech: ['Method: SHAP / LIME values', 'Storage: Immutable audit trail', 'Format: JSON-LD compatible'],
         features: ['Regulatory report generation', 'Reason codes', 'Bias detection']
      },

      // ZONE 3: DELIVERY
      'dashboard': {
         title: 'Insight Dashboard',
         subtitle: 'Real-time Command Center',
         icon: LayoutDashboard,
         desc: 'The primary interface for analysts and admins. Provides a live, websocket-connected view of system health, transaction flows, and risk alerts.',
         tech: ['Update: Real-time WebSockets', 'Frontend: React + Recharts', 'Access: RBAC Controlled'],
         features: ['Drag-and-drop widgets', 'Dark mode optimization', 'Drill-down analytics']
      },
      'alerting': {
         title: 'Smart Alerting',
         subtitle: 'Automated Response Routing',
         icon: Bell,
         desc: 'Event-driven notification system that routes critical alerts to the right team members via their preferred channels (Slack, Email, PagerDuty).',
         tech: ['Queue: RabbitMQ / SQ/S', 'Retry Logic: Exponential backoff', 'Throughput: 1M+ msg/hour'],
         features: ['Shift-aware routing', 'Escalation policies', 'Deduplication']
      },
      'compliance': {
         title: 'Compliance Audits',
         subtitle: 'Immutable Ledger',
         icon: CheckCircle2,
         desc: 'A write-once, read-many (WORM) storage system for all activity logs, ensuring that data cannot be tampered with for legal and forensic audits.',
         tech: ['Storage: Object Lock', 'Retention: Configurable (up to 7 years)', 'hashing: SHA-256 chains'],
         features: ['One-click export', 'Forensic search', 'Chain of custody proof']
      }
   };




   // --- PROFILE STATE ---
   const [profile, setProfile] = useState({
      name: user?.name || '',
      email: user?.email || '',
      role: user?.role || '',
      phone: user?.phone || '',
      job_title: user?.job_title || '',
      department: user?.department || '',
      timezone: 'UTC-5 (Eastern Time)'
   });

   useEffect(() => {
      if (user) {
         setProfile(prev => ({
            ...prev,
            name: user.name || prev.name,
            email: user.email || prev.email,
            role: user.role || prev.role,
            phone: user.phone || prev.phone,
            job_title: user.job_title || prev.job_title,
            department: user.department || prev.department
         }));
      }
   }, [user]);
   const [showKey, setShowKey] = useState(false);

   // --- NOTIFICATION STATE ---
   const [alertRules, setAlertRules] = useState<any[]>([]);
   const [destinations, setDestinations] = useState<any[]>([]);
   const [signingSecret, setSigningSecret] = useState('');

   // --- COMPLIANCE STATE ---
   const [scrubId, setScrubId] = useState('');

   // --- INTELLIGENCE STATE ---
   // --- INTELLIGENCE STATE ---
   const [sensitivity, setSensitivity] = useState(0);
   const [structuringConfidence, setStructuringConfidence] = useState(0);
   const [learningWindow, setLearningWindow] = useState('');

   // --- SECURITY STATE ---
   const [ipWhitelist, setIpWhitelist] = useState('');
   const [mfaEnabled, setMfaEnabled] = useState(user?.mfa_enabled || false);
   const [ssoEnabled, setSsoEnabled] = useState(false);

   // --- MODAL STATE ---
   const [showPasswordModal, setShowPasswordModal] = useState(false);
   const [showMfaModal, setShowMfaModal] = useState(false);
   const [showProfilePreview, setShowProfilePreview] = useState(false);
   const [showStatusModal, setShowStatusModal] = useState(false);

   // MFA Flow State
   const [mfaSecret, setMfaSecret] = useState('');
   const [mfaUri, setMfaUri] = useState('');
   const [mfaCode, setMfaCode] = useState('');
   const [mfaStep, setMfaStep] = useState<'init' | 'verify'>('init');

   // Status State
   const [userStatus, setUserStatus] = useState('Online');




   /* --- HANDLERS --- */

   const handleSave = async () => {
      setSaveStatus('saving');
      try {
         // Only update if we are in profile section or just generally save profile?
         // Since profile is state, we save it.
         const updatedUser = await authAPI.updateProfile({
            name: profile.name,
            phone: profile.phone,
            job_title: profile.job_title,
            department: profile.department
         });

         if (onUpdateUser) {
            onUpdateUser(updatedUser);
         }

         setSaveStatus('saved');
         setTimeout(() => setSaveStatus('idle'), 2000);
      } catch (error: any) {
         console.error("Failed to update profile", error);
         alert("Failed to save changes: " + (error.response?.data?.detail || error.message));
         setSaveStatus('idle');
      }
   };

   // Notification Handlers
   const handleToggleRule = (id: number) => {
      setAlertRules(prev => prev.map(r => r.id === id ? { ...r, status: r.status === 'active' ? 'inactive' : 'active' } : r));
   };
   const handleAddRule = () => {
      const newId = alertRules.length + 1;
      setAlertRules([...alertRules, { id: newId, name: 'New Custom Rule', threshold: 'Default Threshold', channels: ['Email'], status: 'active' }]);
   };
   const handleAddDestination = () => {
      setDestinations([...destinations, { name: 'New Destination', icon: Globe, user: 'configuration pending...', status: 'Pending' }]);
   };
   const handleRollSecret = () => {
      if (confirm("Rolling the signing secret will invalidate all current webhook signatures. Are you sure?")) {
         setSigningSecret('whsec_' + Math.random().toString(36).substring(2, 15));
      }
   };

   // Compliance Handlers
   const handleScrub = () => {
      if (!scrubId) {
         alert("Please enter an Entity ID to scrub.");
         return;
      }
      setSaveStatus('saving');
      setTimeout(() => {
         alert(`Entity ${scrubId} has been queued for deletion per GDPR/CCPA guidelines.`);
         setScrubId('');
         setSaveStatus('idle');
      }, 800);
   };

   // Profile Handlers
   const handleChangeAvatar = () => alert("Simulating file upload dialog for new avatar...");

   const handleUpdatePassword = async () => {
      if (confirm(`Send password reset link to ${profile.email}?`)) {
         try {
            await authAPI.forgotPassword(profile.email);
            alert("Password reset link sent to your email.");
         } catch (e: any) {
            alert("Failed to send reset link: " + e.message);
         }
      }
   };

   const handleConfigure2FA = async () => {
      if (mfaEnabled) {
         alert("MFA is already enabled."); // simplified for now
         return;
      }
      setShowMfaModal(true);
      setMfaStep('init');
      // Fetch setup code
      try {
         const data = await authAPI.getMFASetup();
         setMfaSecret(data.secret);
         setMfaUri(data.provisioning_uri);
      } catch (e: any) {
         alert("Failed to initialize MFA setup: " + e.message);
         setShowMfaModal(false);
      }
   };

   const handleVerifyMFA = async () => {
      try {
         await authAPI.enableMFA(mfaCode);
         setMfaEnabled(true);
         setMfaStep('verify'); // or 'done'
         alert("MFA Enabled Successfully!");
         setShowMfaModal(false);
      } catch (e: any) {
         alert("Verification failed: " + (e.response?.data?.detail || e.message));
      }
   };

   const handleTrashKey = () => confirm("Are you sure?") && alert("Key deleted.");

   /* --- SHARED COMPONENTS --- */

   const SectionHeader = ({ title, description, action }: { title: string, description: string, action?: React.ReactNode }) => (
      <div className="flex justify-between items-start mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
         <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">{title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{description}</p>
         </div>
         <div className="flex gap-3">
            {action}
            <button
               onClick={handleSave}
               disabled={saveStatus === 'saving'}
               className="px-4 py-2 bg-primary-900 dark:bg-primary-600 text-white font-bold rounded-lg text-xs shadow-sm hover:bg-primary-800 dark:hover:bg-primary-500 disabled:opacity-75 flex items-center gap-2 transition-all"
            >
               {saveStatus === 'saving' ? <RefreshCw className="w-3 h-3 animate-spin" /> : saveStatus === 'saved' ? <CheckCircle2 className="w-3 h-3" /> : null}
               {saveStatus === 'saved' ? 'Saved' : 'Save Changes'}
            </button>
         </div>
      </div>
   );

   /* --- RENDERERS --- */



   const renderProfile = () => (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
         <SectionHeader title="Client Profile" description="Manage your personal account settings and preferences." />

         <div className="flex gap-8">
            {/* Left Column-Avatar & Quick Actions */}
            <div className="w-1/3 space-y-6">
               <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/30 dark:to-blue-900/30"></div>
                  <div className="w-28 h-28 bg-white dark:bg-slate-900 p-1 rounded-full relative z-10 -mt-12 mb-4">
                     <div className="w-full h-full bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold text-4xl select-none relative group cursor-pointer overflow-hidden" onClick={handleChangeAvatar}>
                        {(profile.name || 'U').split(' ').map(n => n[0]).join('')}
                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                           <span className="text-white text-xs font-bold">Change</span>
                        </div>
                     </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{profile.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-4">{profile.role}</p>

                  <div className="flex gap-2 w-full">
                     <button onClick={() => setShowProfilePreview(true)} className="flex-1 py-2 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">View Public Profile</button>
                     <button onClick={() => setShowStatusModal(true)} className="flex-1 py-2 px-4 bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800 rounded-lg text-xs font-bold text-primary-700 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors">Edit Status</button>
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Security Status</h3>
                  <div className="space-y-3">
                     <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="w-4 h-4" /></div>
                           <div><p className="text-xs font-bold text-slate-700 dark:text-slate-300">Password</p><p className="text-[10px] text-slate-400 dark:text-slate-500">Changed 30d ago</p></div>
                        </div>
                        <button onClick={handleUpdatePassword} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">Update</button>
                     </div>
                     <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400"><Smartphone className="w-4 h-4" /></div>
                           <div><p className="text-xs font-bold text-slate-700 dark:text-slate-300">2FA Enabled</p><p className="text-[10px] text-slate-400 dark:text-slate-500">{mfaEnabled ? 'Active' : 'Not Configured'}</p></div>
                        </div>
                        <button onClick={handleConfigure2FA} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">{mfaEnabled ? 'Re-Config' : 'Setup'}</button>
                     </div>
                  </div>
               </div>
            </div>

            {/* Right Column-Details */}
            <div className="flex-1 space-y-6">
               <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                     <User className="w-4 h-4 text-primary-600 dark:text-primary-400" /> Personal Information
                  </h3>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                     <div className="col-span-2">
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
                        <input type="text" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} className="w-full text-sm font-medium text-slate-900 dark:text-white p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 transition-all placeholder-slate-400" />
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                        <input type="email" value={profile.email} disabled className="w-full text-sm font-medium text-slate-500 dark:text-slate-500 p-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg cursor-not-allowed" />
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Phone Number</label>
                        <input type="text" value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} className="w-full text-sm font-medium text-slate-900 dark:text-white p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Job Title</label>
                        <input type="text" value={profile.job_title} onChange={e => setProfile({ ...profile, job_title: e.target.value })} className="w-full text-sm font-medium text-slate-900 dark:text-white p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Department</label>
                        <select value={profile.department} onChange={e => setProfile({ ...profile, department: e.target.value })} className="w-full text-sm font-medium text-slate-900 dark:text-white p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 transition-all dark:[color-scheme:dark]">
                           <option>Finance & Operations</option>
                           <option>Engineering</option>
                           <option>Product Details</option>
                           <option>Security/Compliance</option>
                        </select>
                     </div>
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                     <Sliders className="w-4 h-4 text-primary-600 dark:text-primary-400" /> Preferences
                  </h3>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Timezone</label>
                        <select defaultValue={profile.timezone} className="w-full text-sm font-medium text-slate-900 dark:text-white p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 transition-all dark:[color-scheme:dark]">
                           <option>UTC-8 (Pacific Time)</option>
                           <option>UTC-5 (Eastern Time)</option>
                           <option>UTC+0 (London)</option>
                           <option>UTC+1 (Paris)</option>
                        </select>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Language</label>
                        <select className="w-full text-sm font-medium text-slate-900 dark:text-white p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 transition-all dark:[color-scheme:dark]">
                           <option>English (US)</option>
                           <option>English (UK)</option>
                           <option>Spanish</option>
                           <option>French</option>
                        </select>
                     </div>
                     <div className="col-span-2 mt-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Interface Theme</label>
                        <div className="grid grid-cols-2 gap-4">
                           <button
                              onClick={() => onThemeChange?.('light')}
                              className={`py-3 px-4 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-3 ${sidebarTheme === 'light' ? 'bg-white border-emerald-500 ring-2 ring-emerald-500/20 text-slate-900 shadow-md' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'}`}
                           >
                              <div className="w-4 h-4 rounded-full bg-white border-2 border-slate-200"></div> Light Mode
                           </button>
                           <button
                              onClick={() => onThemeChange?.('dark')}
                              className={`py-3 px-4 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-3 ${sidebarTheme === 'dark' ? 'bg-slate-900 border-slate-700 ring-2 ring-slate-900/20 text-white shadow-md' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'}`}
                           >
                              <div className="w-4 h-4 rounded-full bg-slate-900 border-2 border-slate-700"></div> Dark Mode
                           </button>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div >
      </div >
   );

   // --- RENDER USERS (NEW) ---


   const renderTenant = () => (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
         <SectionHeader title="Tenant Overview" description="Manage your environment workspace, subscription, and resource allocation." />

         <div className="grid grid-cols-3 gap-8">
            {/* Left Column-Main Info */}
            <div className="col-span-2 space-y-6">
               <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-start mb-6">
                     <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2"><Building2 className="w-4 h-4 text-primary-600 dark:text-primary-400" /> Organization Details</h3>
                     <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 rounded-full text-xs font-bold uppercase tracking-wider">
                           {tenantInfo?.subscription?.status === 'active' ? 'Active' : tenantInfo?.is_active ? 'Active' : 'Inactive'} {tenantInfo?.subscription?.plan_name || 'Enterprise'}
                        </span>
                        {userRole === 'ADMIN' && (
                           <button
                              onClick={() => {
                                 const editing = !((window as any).editingTenant);
                                 (window as any).editingTenant = editing;
                                 if (editing) {
                                    (window as any).tenantEdits = {
                                       tax_id: tenantInfo?.tax_id || '',
                                       primary_domain: tenantInfo?.primary_domain || '',
                                       region: tenantInfo?.region || 'US-East (N. Virginia)'
                                    };
                                 }
                                 setTenantInfo({ ...tenantInfo }); // Force re-render
                              }}
                              className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 border border-primary-200 dark:border-primary-800 rounded-lg text-xs font-bold hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
                           >
                              {(window as any).editingTenant ? 'Cancel' : 'Edit'}
                           </button>
                        )}
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-6 gap-x-12">
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Company Name</label>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">{tenantInfo?.name || user?.company_name || user?.tenant || 'Organization Name'}</div>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Tax ID / VAT</label>
                        {(window as any).editingTenant ? (
                           <input
                              type="text"
                              defaultValue={(window as any).tenantEdits?.tax_id || ''}
                              onChange={(e) => (window as any).tenantEdits.tax_id = e.target.value}
                              placeholder="12-3456789"
                              className="w-full text-sm font-mono text-slate-900 dark:text-white p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500"
                           />
                        ) : (
                           <div className="text-sm font-mono text-slate-700 dark:text-slate-300">{tenantInfo?.tax_id || '-'}</div>
                        )}
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Primary Domain</label>
                        {(window as any).editingTenant ? (
                           <input
                              type="text"
                              defaultValue={(window as any).tenantEdits?.primary_domain || ''}
                              onChange={(e) => (window as any).tenantEdits.primary_domain = e.target.value}
                              placeholder="company.com"
                              className="w-full text-sm font-mono text-slate-900 dark:text-white p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500"
                           />
                        ) : (
                           <div className="text-sm font-mono text-slate-700 dark:text-slate-300">{tenantInfo?.primary_domain || '-'}</div>
                        )}
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Account Owner</label>
                        <div className="flex items-center gap-2">
                           <div className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-[10px] font-bold text-primary-700 dark:text-primary-400">{(user?.name || 'U').charAt(0)}</div>
                           <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">{user?.name || 'Admin User'}</span>
                        </div>
                     </div>
                  </div>

                  {(window as any).editingTenant && (
                     <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                        <button
                           onClick={() => {
                              (window as any).editingTenant = false;
                              setTenantInfo({ ...tenantInfo });
                           }}
                           className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                           Cancel
                        </button>
                        <button
                           onClick={async () => {
                              try {
                                 const updates = (window as any).tenantEdits;
                                 await dashboardAPI.updateTenantInfo(updates);

                                 // Refresh tenant info
                                 const data = await dashboardAPI.getTenantInfo();
                                 setTenantInfo(data);
                                 (window as any).editingTenant = false;

                                 alert('Organization details updated successfully!');
                              } catch (e: any) {
                                 alert('Failed to update: ' + (e.response?.data?.detail || e.message));
                              }
                           }}
                           className="px-4 py-2 bg-primary-600 dark:bg-primary-500 text-white rounded-lg text-sm font-bold hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors"
                        >
                           Save Changes
                        </button>
                     </div>
                  )}

                  <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                     <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Environment Context</h4>
                     <div className="flex gap-4">
                        <div className="flex-1 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                           <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Tenant ID</label>
                           <div className="font-mono text-sm font-bold text-slate-900 dark:text-white">{tenantInfo?.tenant_id || user?.tenant_id || user?.tenant?.toUpperCase() || 'TNT-LOCAL-DEV'}</div>
                        </div>
                        <div className="flex-1 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                           <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Region</label>
                           {(window as any).editingTenant ? (
                              <select
                                 defaultValue={(window as any).tenantEdits?.region || 'US-East (N. Virginia)'}
                                 onChange={(e) => (window as any).tenantEdits.region = e.target.value}
                                 className="w-full text-sm font-bold text-slate-900 dark:text-white p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 dark:[color-scheme:dark]"
                              >
                                 <option>US-East (N. Virginia)</option>
                                 <option>US-West (Oregon)</option>
                                 <option>EU-West (Ireland)</option>
                                 <option>EU-Central (Frankfurt)</option>
                                 <option>AP-Southeast (Singapore)</option>
                                 <option>AP-Northeast (Tokyo)</option>
                              </select>
                           ) : (
                              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                                 <Globe className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" /> {tenantInfo?.region || 'US-East (N. Virginia)'}
                              </div>
                           )}
                        </div>
                     </div>
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2"><Activity className="w-4 h-4 text-primary-600 dark:text-primary-400" /> Resource Usage & Quotas</h3>
                  <div className="space-y-6">
                     {tenantResources ? (
                        [
                           { label: 'API Calls (Monthly)', ...tenantResources.api_calls, color: 'bg-blue-600' },
                           { label: 'Hot Storage (SSD)', ...tenantResources.storage, color: 'bg-emerald-500' },
                           { label: 'Compute Hours', ...tenantResources.compute, color: 'bg-purple-600' },
                           { label: 'Active Connectors', ...tenantResources.connectors, color: 'bg-amber-500' }
                        ].map((q, i) => (
                           <div key={i}>
                              <div className="flex justify-between text-xs font-bold mb-2">
                                 <span className="text-slate-700 dark:text-slate-300">{q.label}</span>
                                 <span className="text-slate-500 dark:text-slate-400">{q.percent}% <span className="font-normal text-slate-400 mx-1">|</span> {q.used?.toLocaleString()} / {q.total?.toLocaleString()} {q.unit}</span>
                              </div>
                              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                 <div className={`h-full ${q.color} rounded-full transition-all duration-1000`} style={{ width: `${q.percent}%` }}></div>
                              </div>
                           </div>
                        ))
                     ) : (
                        <div className="flex items-center justify-center p-8 text-slate-400 text-sm">Loading usage stats...</div>
                     )}
                  </div>
               </div>
            </div>

            {/* Right Column-Subscription & Seats */}
            <div className="space-y-6">
               <div className="bg-slate-900 dark:bg-black p-6 rounded-xl border border-slate-800 shadow-lg text-white">
                  <div className="flex items-center gap-3 mb-4">
                     <div className="p-2 bg-white/10 rounded-lg"><Zap className="w-5 h-5 text-yellow-400" /></div>
                     <div>
                        <h4 className="font-bold text-sm">{tenantInfo?.subscription?.plan_name || 'Enterprise Plan'}</h4>
                        <p className="text-xs text-slate-400">Billed {tenantInfo?.subscription?.billing_cycle === 'monthly' ? 'Monthly' : 'Annually'}</p>
                     </div>
                  </div>
                  <div className="space-y-3 mb-6">
                     <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Next Billing</span>
                        <span className="font-mono font-bold">
                           {tenantInfo?.subscription?.next_billing_date
                              ? new Date(tenantInfo.subscription.next_billing_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                              : '-'}
                        </span>
                     </div>
                     <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Amount</span>
                        <span className="font-mono font-bold">
                           ${tenantInfo?.subscription?.price_per_month?.toLocaleString() || '0.00'}
                        </span>
                     </div>
                     <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Payment</span>
                        <span className="font-mono font-bold">{tenantInfo?.subscription?.payment_method === 'card' ? 'Card ****' : 'Invoice'}</span>
                     </div>
                  </div>
                  <button className="w-full py-2 bg-white text-slate-900 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors">Manage Subscription</button>
               </div>

               <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><User className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Team Seats</h3>
                  <div className="mb-4">
                     <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                        {tenantInfo?.team?.active_users || 0} <span className="text-lg text-slate-400 font-medium">/ {tenantInfo?.team?.max_seats || 20}</span>
                     </div>
                     <p className="text-xs text-slate-500 dark:text-slate-400">Active users in your environment.</p>
                  </div>
                  <div className="flex -space-x-2 overflow-hidden mb-6 p-1">
                     {tenantInfo?.team?.users?.slice(0, 5).map((u: any, i: number) => (
                        <div key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900 bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-300">
                           {u.name.charAt(0)}
                        </div>
                     )) || [1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900 bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-300">U{i}</div>
                     ))}
                     {tenantInfo?.team?.active_users > 5 && (
                        <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400">
                           +{tenantInfo.team.active_users - 5}
                        </div>
                     )}
                  </div>
                  <button
                     onClick={() => setActiveSection('users')}
                     className="w-full py-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 border border-primary-100 dark:border-primary-800 rounded-lg text-xs font-bold hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
                  >
                     Manage Team
                  </button>
               </div>
            </div>
         </div>
      </div>
   );



   const [selectedSources, setSelectedSources] = useState<string[]>([]);

   const handleBulkDelete = async () => {
      if (!confirm(`Delete ${selectedSources.length} sources? This cannot be undone.`)) return;

      let successCount = 0;
      for (const id of selectedSources) {
         try {
            await sourcesAPI.deleteSource(id);
            successCount++;
         } catch (e: any) {
            if (e.response && e.response.status === 404) {
               successCount++;
            } else {
               console.error(`Failed to delete ${id}`, e);
            }
         }
      }

      const data = await sourcesAPI.getSources();
      setSources(data);
      setSelectedSources([]);
      alert(`Deleted ${successCount} sources.`);
   };


   const renderSecurity = () => (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
         <SectionHeader title="Security & Authentication" description="Configure zero-trust access controls, session policies, and identity providers." />

         <div className="grid grid-cols-3 gap-6">
            {/* Identity Score */}
            <div className="col-span-1 space-y-6">
               <div className="bg-slate-900 dark:bg-black p-6 rounded-xl border border-slate-800 shadow-lg text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-3 opacity-10"><Shield className="w-24 h-24" /></div>
                  <h3 className="text-sm font-bold text-slate-400 mb-4">Identity Security Score</h3>
                  <div className="flex items-end gap-2 mb-2">
                     <span className="text-4xl font-bold text-emerald-400">92</span>
                     <span className="text-sm text-slate-400 mb-1">/ 100</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-4">
                     <div className="w-[92%] h-full bg-emerald-500 rounded-full"></div>
                  </div>
                  <div className="space-y-2">
                     <div className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" /> MFA Enforced
                     </div>
                     <div className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" /> No Leaked Creds
                     </div>
                     <div className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" /> IP Allowlist Active
                     </div>
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Session Policy</h3>
                  <div className="space-y-4">
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Session Timeout</label>
                        <select className="w-full text-sm font-medium text-slate-900 dark:text-white p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 transition-all dark:[color-scheme:dark]">
                           <option>15 Minutes</option>
                           <option>30 Minutes</option>
                           <option>1 Hour</option>
                           <option>4 Hours</option>
                        </select>
                     </div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Max Concurrent Sessions</label>
                        <select className="w-full text-sm font-medium text-slate-900 dark:text-white p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 transition-all dark:[color-scheme:dark]">
                           <option>1 Device</option>
                           <option>3 Devices</option>
                           <option>5 Devices</option>
                           <option>Unlimited</option>
                        </select>
                     </div>
                  </div>
               </div>
            </div>

            {/* Access Controls */}
            <div className="col-span-2 space-y-6">
               <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                  <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"><h3 className="text-sm font-bold text-slate-900 dark:text-white">Authentication Methods</h3></div>
                  <div className="p-5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" onClick={() => setMfaEnabled(!mfaEnabled)}>
                     <div className="flex items-center gap-4">
                        <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg"><Smartphone className="w-5 h-5" /></div>
                        <div><h4 className="text-sm font-bold text-slate-900 dark:text-white">Enforce Multi-Factor Authentication (MFA)</h4><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Require TOTP or Hardware Key for all Admin and Analyst roles.</p></div>
                     </div>
                     <div className={`w-11 h-6 rounded-full relative cursor-pointer transition-colors ${mfaEnabled ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-700'} `}>
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${mfaEnabled ? 'right-1' : 'left-1'} `}></div>
                     </div>
                  </div>
                  <div className="p-5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" onClick={() => setSsoEnabled(!ssoEnabled)}>
                     <div className="flex items-center gap-4">
                        <div className="p-2 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg"><Key className="w-5 h-5" /></div>
                        <div><h4 className="text-sm font-bold text-slate-900 dark:text-white">SSO Enforcement (SAML/OIDC)</h4><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Redirect all login attempts to Corporate Identity Provider (Okta/Azure AD).</p></div>
                     </div>
                     <div className={`w-11 h-6 rounded-full relative cursor-pointer transition-colors ${ssoEnabled ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-700'} `}>
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${ssoEnabled ? 'right-1' : 'left-1'} `}></div>
                     </div>
                  </div>
                  <div className="p-5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                     <div className="flex items-center gap-4">
                        <div className="p-2 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg"><Lock className="w-5 h-5" /></div>
                        <div><h4 className="text-sm font-bold text-slate-900 dark:text-white">Hardware Keys (YubiKey)</h4><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Allow FIDO2 WebAuthn security keys.</p></div>
                     </div>
                     <div className={`w-11 h-6 rounded-full relative cursor-pointer transition-colors bg-slate-200 dark: bg-slate-700`}>
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all left-1`}></div>
                     </div>
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex justify-between items-center">
                     <h3 className="text-sm font-bold text-slate-900 dark:text-white">Active API Keys</h3>
                     <button className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">Manage Keys</button>
                  </div>
                  <table className="w-full text-left text-sm">
                     <thead className="bg-slate-50 dark:bg-slate-950 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                        <tr>
                           <th className="px-6 py-3">Key Name</th>
                           <th className="px-6 py-3">Prefix</th>
                           <th className="px-6 py-3">Created</th>
                           <th className="px-6 py-3">Last Used</th>
                           <th className="px-6 py-3">Status</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        <tr>
                           <td className="px-6 py-3 font-medium text-slate-900 dark:text-white">Production Backend</td>
                           <td className="px-6 py-3 font-mono text-slate-500 dark:text-slate-400">pk_live_...4a2b</td>
                           <td className="px-6 py-3 text-slate-500 dark:text-slate-400">Oct 12, 2023</td>
                           <td className="px-6 py-3 text-slate-500 dark:text-slate-400">Just now</td>
                           <td className="px-6 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800">Active</span></td>
                        </tr>
                        <tr>
                           <td className="px-6 py-3 font-medium text-slate-900 dark:text-white">Staging Test</td>
                           <td className="px-6 py-3 font-mono text-slate-500 dark:text-slate-400">pk_test_...99b2</td>
                           <td className="px-6 py-3 text-slate-500 dark:text-slate-400">Sep 28, 2023</td>
                           <td className="px-6 py-3 text-slate-500 dark:text-slate-400">2 days ago</td>
                           <td className="px-6 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800">Active</span></td>
                        </tr>
                     </tbody>
                  </table>
               </div>
            </div>
         </div>
      </div>
   );

   const renderNotifications = () => (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
         <SectionHeader title="Alert Channels & Rules" description="Configure when and how you receive system notifications." />

         <div className="grid grid-cols-3 gap-6">
            <div className="col-span-1 space-y-6">
               <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                  <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"><h3 className="text-sm font-bold text-slate-900 dark:text-white">Delivery Channels</h3></div>
                  <div className="p-6 space-y-6">
                     {destinations.map((dest, i) => (
                        <div key={i} className="flex items-start gap-3 relative">
                           <div className={`p-2 rounded-lg ${dest.status === 'Verified' || dest.status === 'Active' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'} `}>
                              {React.createElement(dest.icon, { className: 'w-4 h-4' })}
                           </div>
                           <div className="flex-1">
                              <h4 className="text-xs font-bold text-slate-900 dark:text-white">{dest.name}</h4>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate max-w-[120px]">{dest.user}</p>
                           </div>
                           <span className={`text - [9px] font-bold px-1.5 py-0.5 rounded border ${dest.status === 'Verified' || dest.status === 'Active' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800' : 'bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-slate-800'} `}>
                              {dest.status}
                           </span>
                        </div>
                     ))}
                     <button className="w-full py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
                        <Plus className="w-3 h-3" /> Add Notification Channel
                     </button>
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                  <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"><h3 className="text-sm font-bold text-slate-900 dark:text-white">On-Call Handling</h3></div>
                  <div className="p-6">
                     <div className="text-xs text-slate-500 dark:text-slate-400 mb-4">If primary channels fail, escalate to:</div>
                     <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/30 border border-red-100 dark:border-red-900/50 rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center text-red-600 dark:text-red-400 font-bold text-xs">P1</div>
                        <div>
                           <div className="text-xs font-bold text-slate-900 dark:text-white">Manager On-Duty</div>
                           <div className="text-[10px] text-slate-500 dark:text-slate-400">+1 (555) 992-8821</div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            <div className="col-span-2 space-y-6">
               <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                  <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex justify-between items-center"><h3 className="text-sm font-bold text-slate-900 dark:text-white">Active Alert Rules</h3><button onClick={handleAddRule} className="text-xs font-bold text-white bg-primary-900 dark:bg-primary-600 px-3 py-1.5 rounded-lg hover:bg-primary-800 dark:hover:bg-primary-500 flex items-center gap-2 transition-colors"><Plus className="w-3 h-3" /> New Rule</button></div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                     {alertRules.map(rule => (
                        <div key={rule.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group" onClick={() => handleToggleRule(rule.id)}>
                           <div className="flex items-center gap-4"><div className={`p-2 rounded-lg transition-colors ${rule.status === 'active' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'} `}><Bell className="w-5 h-5" /></div><div><h4 className={`text-sm font-bold transition-colors ${rule.status === 'active' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'} `}>{rule.name}</h4><div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5"><span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 rounded">{rule.threshold}</span><span>via {rule.channels.join(', ')}</span></div></div></div>
                           <div className="flex items-center gap-3"><div className={`relative inline-flex items-center cursor-pointer transition-all duration-300`}><div className={`w-9 h-5 rounded-full transition-colors ${rule.status === 'active' ? 'bg-primary-600 dark:bg-primary-500' : 'bg-slate-200 dark:bg-slate-700'} `}></div><div className={`absolute top - [2px] left - [2px] bg-white border border-gray-300 dark: border-slate-600 rounded-full h-4 w-4 transition-transform ${rule.status === 'active' ? 'translate-x-full border-white' : ''} `}></div></div></div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
         </div>
      </div>
   );

   const renderGovernance = () => (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
         <SectionHeader title="Governance Policies" description="Data retention policies, export controls, and regulatory compliance." />
         <div className="grid grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
               <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2"><Clock className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Data Retention</h3>
               <div className="space-y-6">{[{ label: 'Raw Transaction Logs', value: '7 Years', sub: 'Regulatory Requirement (FinCEN)' }, { label: 'Audit Trail', value: 'Forever', sub: 'Internal Policy' }, { label: 'Machine Learning Metadata', value: '90 Days', sub: 'Performance Optimization' }].map((item, i) => (<div key={i} className="group cursor-default"><div className="flex justify-between items-center mb-1"><span className="text-xs font-bold text-slate-700 dark:text-slate-300 group-hover:text-primary-700 dark:group-hover:text-primary-400 transition-colors">{item.label}</span><span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-800">{item.value}</span></div><p className="text-[10px] text-slate-400 dark:text-slate-500">{item.sub}</p></div>))}</div>
            </div>
         </div>
      </div>
   );

   const renderSystem = () => (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
         <SectionHeader title="System Health & Observability" description="Real-time monitoring of platform services and infrastructure." />
         <div className="grid grid-cols-4 gap-4 mb-2">
            {[
               { label: 'System Uptime', value: systemStats.uptime, color: 'text-emerald-600 dark:text-emerald-400' },
               { label: 'Avg Latency', value: systemStats.latency, color: 'text-slate-900 dark:text-white' },
               { label: 'Error Rate', value: systemStats.errorRate, color: 'text-emerald-600 dark:text-emerald-400' },
               { label: 'Active Tasks', value: systemStats.activeJobs, color: 'text-blue-600 dark:text-blue-400' }
            ].map((stat, i) => (
               <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow cursor-default">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{stat.label}</p>
                  <p className={`text-2xl font-mono font-bold mt-1 ${stat.color} `}>{stat.value}</p>
               </div>
            ))}
         </div>
         <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex justify-between items-center">
               <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Server className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Service Status
               </h3>
               <span className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div> All Systems Operational
               </span>
            </div>
            <table className="w-full text-left text-sm">
               <thead className="bg-slate-50/50 dark:bg-slate-950/50 text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">
                  <tr>
                     <th className="px-6 py-3">Service Name</th>
                     <th className="px-6 py-3">Status</th>
                     <th className="px-6 py-3">Uptime</th>
                     <th className="px-6 py-3 text-right">Latency</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {systemServices.map((svc: any, i: number) => (
                     <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-default">
                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{svc.component}</td>
                        <td className="px-6 py-4">
                           {(svc.status?.toLowerCase() === 'operational' || svc.status?.toLowerCase() === 'up') ? (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800">
                                 <CheckCircle2 className="w-3 h-3" /> Operational
                              </span>
                           ) : (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-800">
                                 <AlertTriangle className="w-3 h-3" /> Degraded
                              </span>
                           )}
                        </td>
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400 font-mono text-xs">{svc.uptime}</td>
                        <td className="px-6 py-4 text-right text-slate-600 dark:text-slate-400 font-mono text-xs">{svc.latency}</td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
   );

   const renderContent = () => {
      switch (activeSection) {
         case 'profile': return renderProfile();
         case 'users': return <UserAccessControl theme={sidebarTheme} />;
         case 'tenant': return renderTenant();
         // Integrations
         case 'integration_map': return <SourceConnector user={user} />;

         // Security & AI
         case 'security': return renderSecurity();
         case 'intelligence_explain': return <IntelligenceOverview mode="anomaly" />;
         case 'intelligence_decision': return <IntelligenceOverview mode="decision" />;
         case 'intelligence_predictive': return <IntelligenceOverview mode="predictive" />;
         case 'intelligence_scenario': return <IntelligenceOverview mode="scenario" />;

         // Operations
         case 'notifications': return renderNotifications();
         case 'system': return renderSystem();
         // Compliance
         case 'data_governance': return renderGovernance();
         case 'audit_logs': return <AuditLogs />;
         case 'exports': return <Exports />;
         default: return null;
      }
   };

   // Group sections
   const groupedSections = SECTIONS.reduce((acc, section) => {
      const group = section.group;
      if (!acc[group]) acc[group] = [];
      acc[group].push(section);
      return acc;
   }, {} as Record<string, typeof SECTIONS>);

   return (
      <div className={`h-full rounded-2xl border shadow-sm overflow-hidden flex transition-colors duration-300 ${sidebarTheme === 'light' ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} `}>
         {/* Settings Sidebar */}
         <div className={`w-64 border-r flex flex-col shrink-0 transition-colors duration-300 ${sidebarTheme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'} `}>
            <div className="p-6">
               <div className="flex items-center gap-2 mb-4">
                  {onExit && (
                     <button onClick={onExit} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                     </button>
                  )}
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2"><Sliders className="w-5 h-5 text-primary-600 dark:text-primary-400" /> Settings</h2>
               </div>
               <div className="relative"><Search className="w-3 h-3 absolute left-3 top-2.5 text-slate-400 dark:text-slate-500" /><input type="text" placeholder="Search..." className="w-full pl-8 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs outline-none focus:ring-1 focus:ring-primary-500 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500" /></div>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 pb-3 space-y-4">
               {['General', 'Integrations', 'Security & AI', 'Operations', 'Compliance'].map(groupName => (
                  <div key={groupName}>
                     <h3 className="px-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{groupName}</h3>
                     <div className="space-y-0.5">
                        {groupedSections[groupName]?.map((section) => (
                           <button key={section.id} onClick={() => setActiveSection(section.id)} className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all group ${activeSection === section.id ? 'bg-white dark:bg-slate-800 text-primary-700 dark:text-primary-400 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'} `}>
                              <div className={`p-1.5 rounded-md ${activeSection === section.id ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'bg-transparent text-slate-400 dark:text-slate-500 group-hover:bg-white dark:group-hover:bg-slate-800 group-hover:text-slate-600 dark:group-hover:text-slate-300'} `}><section.icon className="w-4 h-4" /></div><span className="flex-1 text-left">{section.label}</span>{activeSection === section.id && <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />}
                           </button>
                        ))}
                     </div>
                  </div>
               ))}
            </nav>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors" onClick={() => setActiveSection('profile')}>
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-700 dark:text-primary-400 font-bold text-xs">{profile.name.split(' ').map(n => n[0]).join('')}</div>
                  <div className="flex-1 min-w-0"><p className="text-xs font-bold text-slate-900 dark:text-white truncate">{profile.name}</p><p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{profile.role}</p></div>
                  {activeSection === 'profile' ? <ChevronRight className="w-3 h-3 text-primary-600 dark:text-primary-400" /> : <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />}
               </div>
            </div>
         </div>
         {/* Content Area */}
         <div className={`flex-1 overflow-y - auto p-8 transition-colors duration-300 ${sidebarTheme === 'light' ? 'bg-white' : 'bg-slate-900'} `}>
            <div className="max-w-6xl mx-auto h-full flex flex-col">{renderContent()}</div>
         </div>

         {/* --- MODALS --- */}

         {/* MFA Modal */}
         {showMfaModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
               <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                     <h3 className="text-lg font-bold text-slate-900 dark:text-white">Enable Two-Factor Auth</h3>
                     <button onClick={() => setShowMfaModal(false)}><X className="w-5 h-5 text-slate-400 hover:text-slate-600" /></button>
                  </div>
                  <div className="p-6 space-y-6">
                     {mfaStep === 'init' && (
                        <>
                           <div className="text-center">
                              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Scan this QR code with your authenticator app (Google Auth, Authy, etc.)</p>
                              <div className="bg-white p-4 rounded-xl border inline-block mb-4">
                                 {mfaUri ? (
                                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(mfaUri)}`} alt="MFA QR" className="w-32 h-32" />
                                 ) : <div className="w-32 h-32 flex items-center justify-center"><RefreshCw className="animate-spin text-slate-300" /></div>}
                              </div >
                              <p className="text-xs font-mono bg-slate-100 dark:bg-slate-950 p-2 rounded text-slate-600 dark:text-slate-400 select-all">{mfaSecret}</p>
                           </div >
                           <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Enter Verification Code</label>
                              <input type="text" value={mfaCode} onChange={e => setMfaCode(e.target.value)} placeholder="000 000" className="w-full text-center text-xl tracking-widest font-mono p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" maxLength={6} />
                           </div>
                           <button onClick={handleVerifyMFA} disabled={mfaCode.length < 6} className="w-full py-3 bg-primary-600 text-white font-bold rounded-lg disabled:opacity-50 hover:bg-primary-700 transition-colors">Verify & Enable</button>
                        </>
                     )}
                  </div >
               </div >
            </div >
         )}

         {/* Status Modal */}
         {
            showStatusModal && (
               <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-sm w-full animate-in zoom-in-95 duration-200">
                     <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Set Status</h3>
                     </div>
                     <div className="p-6 space-y-4">
                        <input type="text" value={userStatus} onChange={e => setUserStatus(e.target.value)} placeholder="What's happening?" className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 text-slate-900 dark:text-white" />
                        <div className="flex gap-2 text-xs">
                           {['Online', 'In a Meeting', 'Commuting', 'Out Sick'].map(s => (
                              <button key={s} onClick={() => setUserStatus(s)} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors">{s}</button>
                           ))}
                        </div>
                        <button onClick={() => setShowStatusModal(false)} className="w-full py-2.5 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-700 transition-colors">Update Status</button>
                     </div>
                  </div>
               </div>
            )
         }

         {/* Profile Preview Modal */}
         {
            showProfilePreview && (
               <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowProfilePreview(false)}>
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
                     <div className="h-32 bg-gradient-to-r from-blue-600 to-purple-600 relative">
                        <button onClick={() => setShowProfilePreview(false)} className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 text-white p-1.5 rounded-full transition-colors"><X className="w-5 h-5" /></button>
                     </div>
                     <div className="px-8 pb-8 text-center -mt-16">
                        <div className="w-32 h-32 mx-auto bg-white dark:bg-slate-900 p-1.5 rounded-full mb-4 relative z-10">
                           <div className="w-full h-full bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-4xl font-bold text-slate-400">{(profile.name || 'U').charAt(0)}</div>
                           <div className="absolute bottom-1 right-1 w-6 h-6 bg-emerald-500 border-4 border-white dark:border-slate-900 rounded-full"></div>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{profile.name}</h2>
                        <p className="text-slate-500 dark:text-slate-400 font-medium mb-1">{profile.job_title} @ {profile.department}</p>
                        <p className="text-xs text-primary-600 dark:text-primary-400 font-bold uppercase tracking-wider mb-6">{userStatus}</p>

                        <div className="grid grid-cols-2 gap-4 text-left">
                           <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg">
                              <label className="text-[10px] uppercase font-bold text-slate-400">Email</label>
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate" title={profile.email}>{profile.email}</p>
                           </div>
                           <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg">
                              <label className="text-[10px] uppercase font-bold text-slate-400">Location</label>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">New York, USA</p>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            )
         }
      </div >
   );
};

// export default SystemConfig;