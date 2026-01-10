import React, { lazy } from 'react';

const CommandSummary = lazy(() => import('../features/executive/pages/ExecutiveSummary').then(module => ({ default: module.ExecutiveSummary })));
const AuditTrail = lazy(() => import('../features/investigation/pages/AuditTrail').then(module => ({ default: module.default })));

// ... (other imports)



// Intelligence
const AnomalyOverview = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.AnomalyOverview })));
const TransactionIntelligence = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.TransactionIntelligence })));
const SignalIntelligence = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.SignalIntelligence })));
const DeepAnalysis = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.DeepAnalysis })));
const DetectionRules = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.DetectionRules })));
const ModelFeedback = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.ModelFeedback })));
const LiveAlertFeed = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.LiveAlertFeed })));
const ConfidenceExplainability = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.ConfidenceExplainability })));
const DecisionIntelligence = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.DecisionIntelligence })));
const PredictiveIntelligence = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.PredictiveIntelligence })));
const PrognosticModeling = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.PrognosticModeling })));
const ScenarioSimulator = lazy(() => import('../features/intelligence/pages/Screens').then(module => ({ default: module.ScenarioSimulator })));

// ... (Rest of imports)

// File Ingestion
const FileUpload = lazy(() => import('../features/ingestion/pages/FileScreens').then(module => ({ default: module.FileUpload })));
const PreviewValidation = lazy(() => import('../features/ingestion/pages/FileScreens').then(module => ({ default: module.PreviewValidation })));
const CleaningEngine = lazy(() => import('../features/ingestion/pages/FileScreens').then(module => ({ default: module.CleaningEngine })));
const SchemaMapping = lazy(() => import('../features/ingestion/pages/FileScreens').then(module => ({ default: module.SchemaMapping })));
const IngestionAutomation = lazy(() => import('../features/ingestion/pages/FileScreens').then(module => ({ default: module.IngestionAutomation })));
const AiDataAnalysis = lazy(() => import('../features/ingestion/pages/FileScreens').then(module => ({ default: module.AiDataAnalysis })));
const DataScienceWorkspace = lazy(() => import('../features/ingestion/pages/FileScreens').then(module => ({ default: module.DataScienceWorkspace })));
const DataPrepDashboard = lazy(() => import('../features/data-prep/DataPrepDashboard').then(module => ({ default: module.DataPrepDashboard })));

// API Ingestion
const SourceConnectors = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.SourceConnectors })));
const ApiGateway = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.ApiGateway })));
const IntegrationHealth = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.IntegrationHealth })));
const RetryQueues = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.RetryQueues })));
const LatencyMonitor = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.LatencyMonitor })));
const SchemaDrift = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.SchemaDrift })));
const ApiPreview = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.ApiPreview })));
const ApiAnalysis = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.ApiAnalysis })));
const ApiAutomation = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.ApiAutomation })));
const ApiCleaningEngine = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.CleaningEngine })));
const ApiReconRules = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.ApiReconRules })));
const ApiReconciliation = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.ApiReconciliation })));
const ApiDsWorkspace = lazy(() => import('../features/ingestion/pages/ApiScreens').then(module => ({ default: module.ApiDsWorkspace })));

// Data Science (New)
const DataScienceCenter = lazy(() => import('../features/datascience/pages/Screens').then(module => ({ default: module.DataScienceCenter })));
const MLOperations = lazy(() => import('../features/datascience/pages/Screens').then(module => ({ default: module.MLOperations })));

// Investigation
const InvestigationOverview = lazy(() => import('../features/investigation/pages/Screens').then(module => ({ default: module.InvestigationOverview })));
const CaseInbox = lazy(() => import('../features/investigation/pages/Screens').then(module => ({ default: module.CaseInbox })));
const AnomalyCases = lazy(() => import('../features/investigation/pages/Screens').then(module => ({ default: module.AnomalyCases })));
const ReconExceptions = lazy(() => import('../features/investigation/pages/Screens').then(module => ({ default: module.ReconExceptions })));
const TxInvestigation = lazy(() => import('../features/investigation/pages/Screens').then(module => ({ default: module.TxInvestigation })));
const EvidenceTrail = lazy(() => import('../features/investigation/pages/Screens').then(module => ({ default: module.EvidenceTrail })));
const ResolutionActions = lazy(() => import('../features/investigation/pages/Screens').then(module => ({ default: module.ResolutionActions })));
const SlaEscalation = lazy(() => import('../features/investigation/pages/Screens').then(module => ({ default: module.SlaEscalation })));

// Reconciliation
const ReconciliationEngine = lazy(() => import('../features/reconciliation/pages/Screens').then(module => ({ default: module.ReconciliationEngine })));
const ReconciliationRules = lazy(() => import('../features/reconciliation/pages/Screens').then(module => ({ default: module.ReconciliationRules })));
const PeriodicReconciliation = lazy(() => import('../features/reconciliation/pages/Screens').then(module => ({ default: module.PeriodicReconciliation })));
const SettlementValidation = lazy(() => import('../features/reconciliation/pages/Screens').then(module => ({ default: module.SettlementValidation })));
const SplitRuleEnforcement = lazy(() => import('../features/reconciliation/pages/Screens').then(module => ({ default: module.SplitRuleEnforcement })));
const FinancialExposure = lazy(() => import('../features/reconciliation/pages/Screens').then(module => ({ default: module.FinancialExposure })));

// Analytics
const CleanDataViews = lazy(() => import('../features/analytics/pages/Screens').then(module => ({ default: module.CleanDataViews })));
const CanonicalDataAccess = lazy(() => import('../features/analytics/pages/Screens').then(module => ({ default: module.CanonicalDataAccess })));
const QueryWorkspace = lazy(() => import('../features/analytics/pages/Screens').then(module => ({ default: module.QueryWorkspace })));
const DataLineage = lazy(() => import('../features/analytics/pages/Screens').then(module => ({ default: module.DataLineage })));
const MetricsCatalog = lazy(() => import('../features/analytics/pages/Screens').then(module => ({ default: module.MetricsCatalog })));
const ScheduledReports = lazy(() => import('../features/analytics/pages/Screens').then(module => ({ default: module.ScheduledReports })));
const Dashboards = lazy(() => import('../features/analytics/pages/Screens').then(module => ({ default: module.Dashboards })));

// Processing Core
const TransformationEngine = lazy(() => import('../features/processing-core/pages/TransformationEngine'));

// Training
const NeuralIntelligence = lazy(() => import('../features/training/pages/Screens').then(module => ({ default: module.NeuralIntelligence })));
const DataProcessing = lazy(() => import('../features/training/pages/Screens').then(module => ({ default: module.DataProcessing })));
const PerformanceTuning = lazy(() => import('../features/training/pages/Screens').then(module => ({ default: module.PerformanceTuning })));
const NodesScaling = lazy(() => import('../features/training/pages/Screens').then(module => ({ default: module.NodesScaling })));
const SystemHealth = lazy(() => import('../features/training/pages/Screens').then(module => ({ default: module.SystemHealth })));

// Audit
const AuditReadiness = lazy(() => import('../features/audit/pages/Screens').then(module => ({ default: module.AuditReadiness })));
const EvidenceCompleteness = lazy(() => import('../features/audit/pages/Screens').then(module => ({ default: module.EvidenceCompleteness })));
const PolicyEnforcement = lazy(() => import('../features/audit/pages/Screens').then(module => ({ default: module.PolicyEnforcement })));
const ComplianceReports = lazy(() => import('../features/audit/pages/Screens').then(module => ({ default: module.ComplianceReports })));
const ExportCenter = lazy(() => import('../features/audit/pages/Screens').then(module => ({ default: module.ExportCenter })));
const ExternalReviews = lazy(() => import('../features/audit/pages/Screens').then(module => ({ default: module.ExternalReviews })));
const RegulatoryAccess = lazy(() => import('../features/audit/pages/Screens').then(module => ({ default: module.RegulatoryAccess })));

// Governance
const RolesPermissions = lazy(() => import('../features/governance/pages/Screens').then(module => ({ default: module.RolesPermissions })));
const AccessLogs = lazy(() => import('../features/governance/pages/Screens').then(module => ({ default: module.AccessLogs })));
const ExternalAccess = lazy(() => import('../features/governance/pages/Screens').then(module => ({ default: module.ExternalAccess })));
// Existing UserManagement
const UserManagement = lazy(() => import('../features/governance/pages/UserManagement').then(module => ({ default: module.UserManagement })));

// Security
const SecurityStatus = lazy(() => import('../features/security/pages/Screens').then(module => ({ default: module.SecurityStatus })));
const AuthEvents = lazy(() => import('../features/security/pages/Screens').then(module => ({ default: module.AuthEvents })));
const SuspiciousActivity = lazy(() => import('../features/security/pages/Screens').then(module => ({ default: module.SuspiciousActivity })));
const AmlIndicators = lazy(() => import('../features/security/pages/Screens').then(module => ({ default: module.AmlIndicators })));
const KeyCredentialStatus = lazy(() => import('../features/security/pages/Screens').then(module => ({ default: module.KeyCredentialStatus })));
const SecurityMonitoring = lazy(() => import('../features/security/pages/Screens').then(module => ({ default: module.SecurityMonitoring })));

// System Config
const Settings = lazy(() => import('../features/system/pages/SystemConfig').then(module => ({ default: module.SystemConfig })));


const AuditLogViewer = lazy(() => import('../features/governance/audit/AuditLogViewer').then(module => ({ default: module.AuditLogViewer })));
const IngestDashboard = lazy(() => import('../features/ingestion/dashboard/IngestionDashboard').then(module => ({ default: module.default })));
const SystemOperations = lazy(() => import('../features/system/pages/SystemOperations').then(module => ({ default: module.SystemOperations })));

// System Config Wrappers
const TenantSettings = lazy(() => import('../features/system/pages/SettingsWrappers').then(module => ({ default: module.TenantSettings })));
const ModuleAccessSettings = lazy(() => import('../features/system/pages/SettingsWrappers').then(module => ({ default: module.ModuleAccessSettings })));
const PricingSettings = lazy(() => import('../features/system/pages/SettingsWrappers').then(module => ({ default: module.PricingSettings })));
const GlobalConfigSettings = lazy(() => import('../features/system/pages/SettingsWrappers').then(module => ({ default: module.GlobalConfigSettings })));
const FeatureToggleSettings = lazy(() => import('../features/system/pages/SettingsWrappers').then(module => ({ default: module.FeatureToggleSettings })));


// Action Center (New)
const ApprovalInbox = lazy(() => import('../features/investigation/pages/ActionCenter').then(module => ({ default: module.ApprovalInbox })));
const PendingDecisions = lazy(() => import('../features/investigation/pages/ActionCenter').then(module => ({ default: module.PendingDecisions })));
const SLAStatus = lazy(() => import('../features/investigation/pages/ActionCenter').then(module => ({ default: module.SLAStatus })));


export const MODULE_REGISTRY: Record<string, React.LazyExoticComponent<any>> = {
    // Overview
    'overview': CommandSummary,
    'government': CommandSummary,
    'fintech': CommandSummary,
    'banking': CommandSummary,

    // Intelligence
    'dashboard': AnomalyOverview,
    'anomaly-overview': AnomalyOverview, // Map nav ID
    'transaction-explorer': TransactionIntelligence, // Map nav ID
    'tx-explorer': TransactionIntelligence, // Alias
    'transactions': TransactionIntelligence, // Alias
    'anomaly-intelligence': DeepAnalysis, // Map nav ID
    'detect': DeepAnalysis, // Alias
    'detection-rules': DetectionRules, // Map nav ID
    'model-feedback': ModelFeedback, // Map nav ID
    'real-time-feed': LiveAlertFeed, // Live Alert Feed mapping
    'confidence-explain': ConfidenceExplainability, // Map nav ID
    'explain': ConfidenceExplainability, // Alias
    'ingestion-throughput': SignalIntelligence, // Mapped to Signal Intelligence
    'decision-signals': SignalIntelligence,
    // 'data-velocity': REMOVED,
    'intelligence-health': SignalIntelligence,
    // 'decision-accuracy': REMOVED,
    'audit-reports': AuditLogViewer,
    'ingest-batches': IngestDashboard,
    'processing-health': SignalIntelligence, // Mapped to Signal Intelligence
    'model-health': SignalIntelligence, // Rebranded to Intelligence Health
    'perform-tuning': SignalIntelligence, // Rebranded
    'nodes-scaling': SignalIntelligence, // Rebranded
    'incident-logs': AuditLogViewer, // Rebranded to Audit
    'decision-intel': DecisionIntelligence,
    'recommendation-engine': DecisionIntelligence, // Mapping for Prescriptive Engine
    'predictive-intel': PrognosticModeling,
    'prognostic-modeling': PrognosticModeling,
    'scenario-simulation': ScenarioSimulator, // Map nav ID
    'scenario-sim': ScenarioSimulator, // Alias
    'ds-workspace': DataScienceCenter, // Unified DS Center
    'ml-ops': MLOperations, // ML Operations & Registry

    // File Ingestion
    'upload-file': FileUpload,
    // 'upload-preview': PreviewValidation, // Removed
    'upload-cleaner': CleaningEngine,
    'upload-mapping': SchemaMapping,
    'upload-automation': IngestionAutomation,
    'upload-analysis': AiDataAnalysis,
    // 'ds-workspace': Legacy DataScienceWorkspace removed
    'upload-workspace': DataPrepDashboard,

    // API Ingestion
    'data-sources': SourceConnectors,
    'api-connectors': SourceConnectors,
    'api-gateway': ApiGateway, // Ensure ID matches navigation.ts
    'cleaning-engine': ApiCleaningEngine, // New Mapping
    'upload-api': ApiGateway,
    'integration-health': IntegrationHealth,
    'retry-queues': RetryQueues,
    'latency-monitor': LatencyMonitor,
    'schema-drift': SchemaDrift,
    // 'api-preview': ApiPreview, // Removed
    'api-analysis': ApiAnalysis,
    'api-automation': ApiAutomation,
    'api-recon-rules': ApiReconRules,
    'api-reconciliation': ApiReconciliation,
    'api-ds-workspace': ApiDsWorkspace,

    // Investigation
    'investigation-overview': InvestigationOverview,
    'case-inbox': ApprovalInbox,
    'anomaly-cases': AnomalyCases,
    'recon-exceptions': ReconExceptions,
    'tx-investigation': TxInvestigation,
    'evidence-audit': EvidenceTrail, // Key must match navigation ID 'evidence-audit'
    'resolution-actions': PendingDecisions,
    'sla-escalation': SLAStatus,

    // Reconciliation
    'reconciliation-engine': ReconciliationEngine,
    'recon-engine': ReconciliationEngine, // Alias for nav
    'reconciliation-rules': ReconciliationRules,
    'recon-rules': ReconciliationRules, // Match navigation ID
    'periodic-reconciliation': PeriodicReconciliation,
    'settlement-validation': SettlementValidation,
    'split-rule': SplitRuleEnforcement,
    'financial-exposure': FinancialExposure,

    // Analytics
    'clean-data': CleanDataViews,
    'canonical-access': CanonicalDataAccess,
    'query-workspace': QueryWorkspace,
    'data-lineage': DataLineage,
    'metrics-catalog': MetricsCatalog,
    'scheduled-reports': ScheduledReports,
    'dashboards': Dashboards,

    // Processing Core
    'transformation-engine': TransformationEngine,
    'audit-trail': AuditTrail,


    // Training
    'learn': NeuralIntelligence,
    'ingest': DataProcessing,
    'perf-opt': PerformanceTuning,
    'resource-scaler': NodesScaling,
    'system-monitoring': SystemHealth,

    // Audit
    'audit-readiness': AuditReadiness,
    'evidence-completeness': EvidenceCompleteness,
    'policy-enforcement': PolicyEnforcement,
    'compliance-reports': ComplianceReports,
    'export-center': ExportCenter,
    'external-reviews': ExternalReviews,

    // Governance
    'access': UserManagement,
    'roles-permissions': RolesPermissions,
    'access-logs': AccessLogs,
    'external-access': ExternalAccess,
    'regulatory-access': RegulatoryAccess,
    'user-management': UserManagement,

    // Security
    'security': SecurityStatus,
    'auth-events': AuthEvents,
    'suspicious-activity': SuspiciousActivity,
    'aml-indicators': AmlIndicators,
    'key-status': KeyCredentialStatus,
    'security-monitor': SecurityMonitoring,

    // Settings
    'settings': Settings,
    'system-operations': SystemOperations,

    // System Config Mappings
    'tenant-mgmt': TenantSettings,
    'module-access': ModuleAccessSettings,
    'pricing-billing': PricingSettings,
    'system-config': GlobalConfigSettings,
    'feature-toggles': FeatureToggleSettings,

};
