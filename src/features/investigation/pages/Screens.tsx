import React from 'react';
import { InvestigationOverview as OverviewBoard } from './InvestigationOverview';
import { CaseInbox as InboxBoard } from './CaseInbox.legacy';
import { AnomalyDrivenCases as AnomalyBoard } from './AnomalyDrivenCases';
import { ReconciliationExceptions as ExceptionBoard } from './ReconciliationExceptions';
import { TransactionInvestigation as TxBoard } from './TransactionInvestigation';
import { ApprovalInbox, PendingDecisions, SLAStatus } from './ActionCenter';
import AuditBoard from './AuditTrail';

export const InvestigationOverview = (props: any) => <OverviewBoard {...props} />;
export const CaseInbox = (props: any) => <InboxBoard {...props} />;
export const AnomalyCases = (props: any) => <AnomalyBoard {...props} />;
export const ReconExceptions = (props: any) => <ExceptionBoard {...props} />;
export const TxInvestigation = (props: any) => <TxBoard {...props} />;
export const ActionCenter = (props: any) => <ApprovalInbox {...props} />;
export const Decisions = (props: any) => <PendingDecisions {...props} />;
export const SlaEscalation = (props: any) => <SLAStatus {...props} />;
export const AuditTrail = (props: any) => <AuditBoard {...props} />;
