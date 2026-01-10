import React from 'react';
import { Dashboard } from '../../../app/Dashboard';

export { default as ReconciliationEngine } from './ReconciliationEngine';
export { ReconciliationRules } from './ReconciliationRules';
export const PeriodicReconciliation = (props: any) => <Dashboard {...props} type="periodic-reconciliation" />;
export const SettlementValidation = (props: any) => <Dashboard {...props} type="settlement-validation" />;
export const SplitRuleEnforcement = (props: any) => <Dashboard {...props} type="split-rule" />;
export const FinancialExposure = (props: any) => <Dashboard {...props} type="financial-exposure" />;
