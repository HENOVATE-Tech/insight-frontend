import React from 'react';
import { Dashboard } from '../../../app/Dashboard';

import AuditReadiness from './AuditReadiness';
import PolicyEnforcement from './PolicyEnforcement';
import EvidenceCompleteness from './EvidenceCompleteness';
import ComplianceReports from './ComplianceReports';
import ExportCenter from './ExportCenter';
import RegulatoryAccess from './RegulatoryAccess';
import DataLineage from './DataLineage';

export {
    AuditReadiness,
    PolicyEnforcement,
    EvidenceCompleteness,
    ComplianceReports,
    ExportCenter,
    RegulatoryAccess,
    DataLineage
};
export const ExternalReviews = (props: any) => <Dashboard {...props} type="external-reviews" />;
