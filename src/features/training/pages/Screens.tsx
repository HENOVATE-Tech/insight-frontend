import React from 'react';
import { Dashboard } from '../../../app/Dashboard';
import ModulePage from '../../../components/common/ModulePage';

export const NeuralIntelligence = (props: any) => <Dashboard {...props} type="learn" />;
export const DataProcessing = (props: any) => <Dashboard {...props} type="ingest" />;
export const PerformanceTuning = (props: any) => <Dashboard {...props} type="performance" />;
export const NodesScaling = (props: any) => <Dashboard {...props} type="scaling" />;
export const SystemHealth = () => (
    <ModulePage title="System Health" description="System Health monitoring." type="system-monitoring" />
);
