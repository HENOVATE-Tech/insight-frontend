import React from 'react';
import { NeuralIntelligence } from './pages/NeuralIntelligence';

export const SystemTrainingFeature: React.FC<{ stats?: any, theme?: 'light' | 'dark' }> = ({ stats, theme }) => {
    return <NeuralIntelligence stats={stats} theme={theme} />;
};

// export default SystemTrainingFeature;
