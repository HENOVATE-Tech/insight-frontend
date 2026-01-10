import React from 'react';
import { FileIngestionFeature } from '../file/FileIngestionFeature';
import { SourceConnector } from '../api/pages/SourceConnectors';
import { Dashboard } from '../../../app/Dashboard';
import { IntegrationHealth as HealthPage } from '../../system/pages/HealthIntegration';

import ApiGatewayPage from '../api/pages/ApiGateway';
import { SchemaDrift as SchemaDriftPage } from '../api/pages/SchemaDrift';
import ApiAutomationPage from '../api/pages/ApiAutomation';
import CleaningEnginePage from '../api/pages/CleaningEngine';

export const SourceConnectors = (props: any) => <SourceConnector {...props} />;
export const ApiGateway = (props: any) => <ApiGatewayPage {...props} />;
export const IntegrationHealth = (props: any) => <HealthPage {...props} />;
export const RetryQueues = (props: any) => <Dashboard {...props} type="retry-queues" />;
export const LatencyMonitor = (props: any) => <Dashboard {...props} type="latency-monitor" />;
export const SchemaDrift = (props: any) => <SchemaDriftPage {...props} />;
export const ApiPreview = (props: any) => <FileIngestionFeature {...props} section="preview" />;
export const ApiAnalysis = (props: any) => <FileIngestionFeature {...props} section="analysis" />;
export const ApiAutomation = (props: any) => <ApiAutomationPage {...props} />;
export const CleaningEngine = (props: any) => <CleaningEnginePage {...props} />;
export const ApiReconRules = (props: any) => <FileIngestionFeature {...props} section="recon-conditions" />;
export const ApiReconciliation = (props: any) => <FileIngestionFeature {...props} section="api-reconciliation" />;
export const ApiDsWorkspace = (props: any) => <FileIngestionFeature {...props} section="api-recon-conditions" />;
