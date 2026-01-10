import React from 'react';
import { Dashboard } from '../../../app/Dashboard';
import { CleanDataBoard } from './CleanDataViews';
import { CanonicalDataAccess as CanonicalAccessBoard } from './CanonicalDataAccess';
import { QueryWorkspace as QueryBoard } from './QueryWorkspace';
import { MetricsCatalog as MetricsBoard } from './MetricsCatalog';
import ScheduledBoard from './ScheduledReports';
import { Dashboards as AnalyticsHome } from './Dashboards';

export const CleanDataViews = (props: any) => <CleanDataBoard {...props} />;
export const CanonicalDataAccess = (props: any) => <CanonicalAccessBoard {...props} />;
export const QueryWorkspace = (props: any) => <QueryBoard {...props} />;
export const MetricsCatalog = (props: any) => <MetricsBoard {...props} />;
export const ScheduledReports = (props: any) => <ScheduledBoard {...props} />;
export const Dashboards = (props: any) => <AnalyticsHome {...props} />;
export const DataLineage = (props: any) => <Dashboard {...props} type="data-lineage" />;
