import React from 'react';
import {
    Activity, BrainCircuit, Scale, Workflow as WorkflowIcon, Sparkles, TrendingUp, AlertTriangle
} from 'lucide-react';

import { DecisionIntelligence } from './DecisionIntelligence';
import { PredictiveIntelligence } from './PredictiveIntelligence';
import { ScenarioSimulator } from './ScenarioSimulator';
import { AnomalyIntelligence } from './AnomalyIntelligence';

export type IntelligenceMode = 'anomaly' | 'decision' | 'predictive' | 'scenario' | 'explain';

interface IntelligenceOverviewProps {
    mode: IntelligenceMode;
    onNavigate?: (mode: IntelligenceMode) => void;
}

export const IntelligenceOverview: React.FC<IntelligenceOverviewProps> = ({ mode, onNavigate }) => {

    const renderModule = () => {
        switch (mode) {
            case 'anomaly': return <AnomalyIntelligence onNavigate={(v) => console.log(v)} />;
            case 'decision': return <DecisionIntelligence />;
            case 'predictive': return <PredictiveIntelligence />;
            case 'scenario': return <ScenarioSimulator />;
            case 'explain': return <div className="p-20 text-center">Explainability Engine (Coming Soon)</div>;
            default: return <div className="p-20 text-center">Module not found</div>;
        }
    };

    return (
        <div className="h-full flex flex-col bg-slate-50/50 dark:bg-transparent">
            {/* Optional Header / Navigation for switching modes if needed */}
            <div className="flex-1 overflow-hidden p-4">
                {renderModule()}
            </div>
        </div>
    );
};

export default IntelligenceOverview;
