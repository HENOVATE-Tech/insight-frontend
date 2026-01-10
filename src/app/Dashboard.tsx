import React, { useState, useEffect } from 'react';
import { ExecutiveSummary } from '../features/executive/pages/ExecutiveSummary';
import { DashboardProps } from './Dashboard';
import { useToast } from '../components/feedback/Toast';
import { useAI } from '../context/AIContext';

// Legacy config interface if exported
export type { DashboardType, DashboardProps } from './DashboardTypes'; // Assuming types might be moved or we redefine local

// We redefine types locally to avoid circular deps if originally here
export type DashboardType = 'overview' | 'government' | 'fintech' | 'banking' | 'ingest' | 'learn' | 'detect' | 'explain' | 'security' | 'compliance' | 'audit' | 'access' | 'partners' | 'pricing' | 'transactions' | 'alerts_list' | 'performance' | 'scaling' | 'dashboard' | 'investigation-overview' | 'case-inbox' | 'anomaly-cases' | 'recon-exceptions' | 'tx-investigation' | 'evidence-trail' | 'resolution-actions' | 'sla-escalation' | 'external-reviews'
   | 'audit-readiness' | 'evidence-completeness' | 'policy-enforcement' | 'compliance-reports' | 'export-center' | 'regulatory-access'
   | 'clean-data' | 'canonical-data' | 'canonical-access' | 'query-workspace' | 'data-lineage' | 'metrics-catalog'
   | 'retry-queues' | 'latency-monitor' | 'schema-drift'
   | 'financial-exposure'
   | 'reconciliation-engine' | 'reconciliation-rules' | 'periodic-reconciliation' | 'settlement-validation' | 'split-rule'
   | 'roles-permissions' | 'access-logs' | 'external-access'
   | 'auth-events' | 'suspicious-activity' | 'aml-indicators' | 'key-status' | 'transformation-engine' | 'scheduled-reports' | 'security-monitor' | 'upload-file' | 'upload-workspace';

export interface DashboardProps {
   type?: DashboardType;
   companyName?: string;
   onNavigate?: (tab: string, subTab?: string) => void;
   theme?: 'light' | 'dark' | 'deep-dark' | 'green' | 'blue';
}

export const Dashboard: React.FC<DashboardProps> = ({ type = 'overview', companyName, onNavigate, theme }) => {
   // Always render Executive Summary for main dashboard views
   // usage of legacy 'government' type will now show Executive Summary
   return (
      <ExecutiveSummary
         user={null}
         userRole="ADMIN"
         theme={theme || 'light'}
         companyName={companyName}
         type={type}
         onNavigate={onNavigate}
         onExit={() => { }}
      />
   );
};