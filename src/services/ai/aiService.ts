import { SYSTEM_KNOWLEDGE, DEFAULT_RESPONSE, KnowledgeItem } from './knowledgeBase';

export class AIService {
    static async processQuery(query: string, context?: any): Promise<KnowledgeItem> {
        // Mock processing time for realism
        await new Promise(resolve => setTimeout(resolve, 800));

        const normalize = (text: string) => text.toLowerCase();
        const queryLower = normalize(query);
        const contextStr = context ? (typeof context === 'string' ? normalize(context) : normalize(JSON.stringify(context))) : '';

        // 1. Dashboard Context Interpretation
        if (context && typeof context === 'object' && context.type === 'dashboard') {
            const { metrics, activeTab } = context;
            if (queryLower.includes('volume') || queryLower.includes('total') || queryLower.includes('much')) {
                return {
                    keywords: ['volume'],
                    title: `Dashboard Intelligence: ${activeTab}`,
                    description: `Looking at your current ${activeTab} view, the Total Volume is ${metrics.volume || '0'}. The success rate stands at ${metrics.successRate || '0%'}.`,
                    steps: ["Monitor the settlement delta to ensure funds match volume.", "Check sectoral analysis for industry-specific breakdowns."]
                };
            }
            if (queryLower.includes('anomaly') || queryLower.includes('suspicious')) {
                return {
                    keywords: ['anomaly'],
                    title: `Security Pulse: ${activeTab}`,
                    description: `Your dashboard currently shows ${metrics.anomalies || '0'} active anomalies. Most of these are flagged due to ${metrics.topAnomalyType || 'potential duplicates'}.`,
                    steps: ["Review flagged transactions in the Detect tab.", "Run a manual neural retraining if accuracy drops."]
                };
            }
            if (queryLower.includes('looking at') || queryLower.includes('where am i') || queryLower.includes('current view')) {
                return {
                    keywords: ['dashboard'],
                    title: `Current Active Component: ${activeTab}`,
                    description: `You are currently viewing the ${activeTab} module. In this view, we are monitoring ${Object.keys(metrics).map(k => k.replace(/([A-Z])/g, ' $1').toLowerCase()).join(', ')}.`,
                    steps: ["Interact with the cards to see drill-down details.", "Ask me specific questions about these metrics."]
                };
            }
        }

        // 2. Exact Context Match
        if (contextStr) {
            // Check if context maps directly to a knowledge key
            const directMatch = Object.entries(SYSTEM_KNOWLEDGE).find(([key, item]) =>
                contextStr.includes(item.title.toLowerCase()) || contextStr.includes(key)
            );
            if (directMatch) return directMatch[1];
        }

        // 2. Keyword Scoring
        let bestMatch: KnowledgeItem | null = null;
        let maxScore = 0;

        Object.values(SYSTEM_KNOWLEDGE).forEach(item => {
            let score = 0;
            item.keywords.forEach(kw => {
                if (queryLower.includes(kw)) score += 3; // Query matches are high value
                if (contextStr.includes(kw)) score += 1; // Context matches add weight
            });

            if (score > maxScore) {
                maxScore = score;
                bestMatch = item;
            }
        });

        if (bestMatch && maxScore > 0) {
            return bestMatch;
        }

        // Fallback
        return {
            ...DEFAULT_RESPONSE,
            description: "I couldn't find specific information in my trained database about that. However, I can help you with Uploads, Reconciliation, and System Configuration. Could you rephrase your question?"
        };
    }
}
