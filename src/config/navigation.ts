
import {
    LayoutDashboard,
    Database,
    Cpu,
    BrainCircuit,
    Gavel,
    BarChart3,
    Settings2,
    Shield,
    UploadCloud,
    Table,
    Workflow,
    Network,
    Eraser,
    Globe,
    AlertTriangle,
    Scale,
    ClipboardCheck,
    Activity,
    CheckCircle,
    Sparkles,
    HeartPulse,
    Search,
    Book,
    Terminal,
    Key,
    Calendar,
    GitBranch,
    Home,
    Inbox,
    AlertOctagon,
    FileWarning,
    Clock,
    FileText,
    Lock,
    Zap,
    FileCheck,
    Users,
    User,
    Settings
} from 'lucide-react';

export interface NavItem {
    id: string;
    label: string;
    icon: any;
    roles: string[];
    isEnabled: boolean;
    description?: string;
    isBeta?: boolean;
    sectionHeader?: string;
}

export interface NavGroup {
    title: string;
    icon: any;
    items: NavItem[];
}

export const NAVIGATION_CONFIG: NavGroup[] = [
    // 1. Executive Summary
    {
        title: '',
        icon: Home,
        items: [
            { id: 'overview', label: 'Executive Summary', icon: LayoutDashboard, roles: ['ORG_OWNER', 'ADMIN', 'EXECUTIVE_BOARD', 'FINANCIAL_LEAD', 'OPERATIONS_MANAGER'], isEnabled: true, description: 'High-level command summary of the organization’s current state.' },
        ]
    },
    // 2. Data Ingestion (Input - Priority for Technical)
    {
        title: 'Data Ingestion',
        icon: Database,
        items: [
            // File Upload Ingestion
            { id: 'upload-file', label: 'File Upload', icon: UploadCloud, roles: ['ADMIN', 'ANALYST'], isEnabled: true, sectionHeader: 'File Upload Ingestion' },
            { id: 'upload-workspace', label: 'Data Preparation Workspace', icon: Table, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'upload-automation', label: 'Ingestion Automation', icon: Workflow, roles: ['ADMIN', 'ANALYST'], isEnabled: true },

            // API Connectivity Ingestion
            { id: 'api-connectors', label: 'Source Connectors', icon: Network, roles: ['ADMIN', 'ANALYST'], isEnabled: true, sectionHeader: 'API Connectivity Ingestion' },
            { id: 'cleaning-engine', label: 'Cleaning Engine', icon: Eraser, roles: ['ADMIN', 'DATA_ENGINEER'], isEnabled: true },
            { id: 'api-gateway', label: 'API Gateway', icon: Globe, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'schema-drift', label: 'Schema Drift Alerts', icon: AlertTriangle, roles: ['ADMIN', 'INTEGRATION_ENGINEER'], isEnabled: true },
            { id: 'api-automation', label: 'API Ingestion Automation', icon: Workflow, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
        ]
    },
    // 3. Processing Core
    {
        title: 'Reconciliation',
        icon: Cpu,
        items: [
            { id: 'recon-rules', label: 'Reconciliation Rules', icon: Settings2, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'recon-engine', label: 'Reconciliation Engine', icon: Scale, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'audit-trail', label: 'System Audit Trail', icon: ClipboardCheck, roles: ['ADMIN', 'COMPLIANCE_OFFICER'], isEnabled: true },
        ]
    },
    // 4. Anomaly Detection
    {
        title: 'Anomaly Detection',
        icon: BrainCircuit,
        items: [
            { id: 'real-time-feed', label: 'Live Alert Feed', icon: Activity, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'anomaly-overview', label: 'Anomaly Overview', icon: Activity, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'anomaly-intelligence', label: 'Deep Analysis', icon: AlertTriangle, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'detection-rules', label: 'Detection Rules', icon: Settings2, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'model-feedback', label: 'Feedback Loop', icon: CheckCircle, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
        ]
    },
    // 5. Analytics & Reporting
    {
        title: 'Analytics & Reporting',
        icon: BarChart3,
        items: [
            { id: 'dashboards', label: 'Visual Dashboards', icon: LayoutDashboard, roles: ['ADMIN', 'ANALYST', 'DATA_ANALYST'], isEnabled: true },
            { id: 'transaction-explorer', label: 'Transaction Explorer', icon: Search, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'clean-data', label: 'Clean Data & Views', icon: Database, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'metrics-catalog', label: 'Metrics Catalog', icon: Book, roles: ['ADMIN', 'ANALYST', 'DATA_ANALYST'], isEnabled: true },
            { id: 'query-workspace', label: 'Query Workspace', icon: Terminal, roles: ['ADMIN', 'ORG_OWNER', 'DATA_SCIENTIST', 'ANALYST', 'DATA_ANALYST', 'COMPLIANCE_OFFICER'], isEnabled: true },
            { id: 'canonical-access', label: 'Canonical Data Access', icon: Key, roles: ['ADMIN', 'DATA_ENGINEER'], isEnabled: true },
            { id: 'scheduled-reports', label: 'Scheduled Reports', icon: Calendar, roles: ['ADMIN', 'ORG_OWNER', 'FINANCIAL_LEAD', 'ANALYST', 'DATA_ANALYST'], isEnabled: true },
        ]
    },
    // 6. Decision Intelligence (Last for Technical)
    {
        title: 'Decision Intelligence',
        icon: Gavel,
        items: [
            { id: 'decision-signals', label: 'Signal Intelligence', icon: Network, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'predictive-intel', label: 'Prognostic Modeling', icon: Sparkles, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'confidence-explain', label: 'Transparent Reasoning', icon: Shield, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'recommendation-engine', label: 'Prescriptive Engine', icon: HeartPulse, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'scenario-simulation', label: 'Impact Simulation Lab', icon: Workflow, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
        ]
    },
];

export const RIGHT_SIDEBAR_CONFIG: NavGroup[] = [
    // 1. SECURITY & TRUST
    {
        title: 'Security & Trust',
        icon: Shield,
        items: [
            { id: 'auth-events', label: 'Authentication Events', icon: Key, roles: ['ADMIN', 'SECURITY_OFFICER', 'ORG_OWNER'], isEnabled: true },
            { id: 'access-logs', label: 'Access Logs', icon: FileText, roles: ['ADMIN', 'SECURITY_OFFICER', 'ORG_OWNER'], isEnabled: true },
            { id: 'suspicious-activity', label: 'Suspicious Activity', icon: AlertTriangle, roles: ['ADMIN', 'SECURITY_OFFICER', 'ORG_OWNER'], isEnabled: true },
        ]
    },
    // 2. GOVERNANCE
    {
        title: 'Governance',
        icon: Scale,
        items: [
            { id: 'audit-readiness', label: 'Audit Readiness', icon: ClipboardCheck, roles: ['ADMIN', 'COMPLIANCE_OFFICER'], isEnabled: true },
            { id: 'policy-enforcement', label: 'Policy Enforcement', icon: Shield, roles: ['ADMIN', 'COMPLIANCE_OFFICER'], isEnabled: true },
            { id: 'regulatory-access', label: 'Regulatory Access', icon: Users, roles: ['ADMIN', 'COMPLIANCE_OFFICER'], isEnabled: true },
        ]
    },
    // 3. Platform Administration (Combined System + User Mgmt)
    {
        title: 'Platform Administration',
        icon: Settings2,
        items: [
            { id: 'user-management', label: 'User Management', icon: User, roles: ['ADMIN', 'ORG_OWNER'], isEnabled: true, sectionHeader: 'Access Control' },
            { id: 'roles-permissions', label: 'Roles & Permissions', icon: Lock, roles: ['ADMIN', 'ORG_OWNER'], isEnabled: true },

            { id: 'tenant-mgmt', label: 'Tenant Management', icon: Users, roles: ['ORG_OWNER'], isEnabled: true, sectionHeader: 'System Configuration' },
            { id: 'module-access', label: 'Module Access', icon: Lock, roles: ['ORG_OWNER', 'ADMIN'], isEnabled: true },
            { id: 'pricing-billing', label: 'Pricing & Billing', icon: FileText, roles: ['ORG_OWNER'], isEnabled: true },
            { id: 'system-config', label: 'Global Configurations', icon: Settings, roles: ['ADMIN'], isEnabled: true },
            { id: 'feature-toggles', label: 'Feature Toggles', icon: Workflow, roles: ['ADMIN'], isEnabled: true },
            { id: 'system-operations', label: 'System Diagnostics', icon: Activity, roles: ['ADMIN'], isEnabled: true },
        ]
    }
];

export const BUSINESS_NAVIGATION: NavGroup[] = [
    // 1. Executive Summary
    {
        title: '',
        icon: Home,
        items: [
            { id: 'overview', label: 'Executive Summary', icon: LayoutDashboard, roles: ['ORG_OWNER', 'ADMIN', 'EXECUTIVE_BOARD', 'FINANCIAL_LEAD', 'OPERATIONS_MANAGER'], isEnabled: true, description: 'High-level command summary of the organization’s current state.' },
        ]
    },
    // 2. Decision Intelligence (Flagship)
    {
        title: 'Decision Intelligence',
        icon: Gavel,
        items: [
            { id: 'decision-signals', label: 'Signal Intelligence', icon: Network, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'predictive-intel', label: 'Prognostic Modeling', icon: Sparkles, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'confidence-explain', label: 'Transparent Reasoning', icon: Shield, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'recommendation-engine', label: 'Prescriptive Engine', icon: HeartPulse, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'scenario-simulation', label: 'Impact Simulation Lab', icon: Workflow, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
        ]
    },
    // 3. Anomaly Detection
    {
        title: 'Anomaly Detection',
        icon: BrainCircuit,
        items: [
            { id: 'real-time-feed', label: 'Live Alert Feed', icon: Activity, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'anomaly-overview', label: 'Anomaly Overview', icon: Activity, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'anomaly-intelligence', label: 'Deep Analysis', icon: AlertTriangle, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'detection-rules', label: 'Detection Rules', icon: Settings2, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'model-feedback', label: 'Feedback Loop', icon: CheckCircle, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
        ]
    },
    // 4. Analytics & Reporting
    {
        title: 'Analytics & Reporting',
        icon: BarChart3,
        items: [
            { id: 'dashboards', label: 'Visual Dashboards', icon: LayoutDashboard, roles: ['ADMIN', 'ANALYST', 'DATA_ANALYST'], isEnabled: true },
            { id: 'transaction-explorer', label: 'Transaction Explorer', icon: Search, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'clean-data', label: 'Clean Data & Views', icon: Database, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'metrics-catalog', label: 'Metrics Catalog', icon: Book, roles: ['ADMIN', 'ANALYST', 'DATA_ANALYST'], isEnabled: true },
            { id: 'query-workspace', label: 'Query Workspace', icon: Terminal, roles: ['ADMIN', 'ORG_OWNER', 'DATA_SCIENTIST', 'ANALYST', 'DATA_ANALYST', 'COMPLIANCE_OFFICER'], isEnabled: true },
            { id: 'canonical-access', label: 'Canonical Data Access', icon: Key, roles: ['ADMIN', 'DATA_ENGINEER'], isEnabled: true },
            { id: 'scheduled-reports', label: 'Scheduled Reports', icon: Calendar, roles: ['ADMIN', 'ORG_OWNER', 'FINANCIAL_LEAD', 'ANALYST', 'DATA_ANALYST'], isEnabled: true },
        ]
    },
    // 5. Processing Core
    {
        title: 'Reconciliation',
        icon: Cpu,
        items: [
            { id: 'recon-rules', label: 'Reconciliation Rules', icon: Settings2, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'recon-engine', label: 'Reconciliation Engine', icon: Scale, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'audit-trail', label: 'System Audit Trail', icon: ClipboardCheck, roles: ['ADMIN', 'COMPLIANCE_OFFICER'], isEnabled: true },
        ]
    },
    // 6. Data Ingestion
    {
        title: 'Data Ingestion',
        icon: Database,
        items: [
            // File Upload Ingestion
            { id: 'upload-file', label: 'File Upload', icon: UploadCloud, roles: ['ADMIN', 'ANALYST'], isEnabled: true, sectionHeader: 'File Upload Ingestion' },
            { id: 'upload-workspace', label: 'Data Preparation Workspace', icon: Table, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'upload-automation', label: 'Ingestion Automation', icon: Workflow, roles: ['ADMIN', 'ANALYST'], isEnabled: true },

            // API Connectivity Ingestion
            { id: 'api-connectors', label: 'Source Connectors', icon: Network, roles: ['ADMIN', 'ANALYST'], isEnabled: true, sectionHeader: 'API Connectivity Ingestion' },
            { id: 'cleaning-engine', label: 'Cleaning Engine', icon: Eraser, roles: ['ADMIN', 'DATA_ENGINEER'], isEnabled: true },
            { id: 'api-gateway', label: 'API Gateway', icon: Globe, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
            { id: 'schema-drift', label: 'Schema Drift Alerts', icon: AlertTriangle, roles: ['ADMIN', 'INTEGRATION_ENGINEER'], isEnabled: true },
            { id: 'api-automation', label: 'API Ingestion Automation', icon: Workflow, roles: ['ADMIN', 'ANALYST'], isEnabled: true },
        ]
    }
];



export const BUSINESS_RIGHT_SIDEBAR_CONFIG: NavGroup[] = [];
