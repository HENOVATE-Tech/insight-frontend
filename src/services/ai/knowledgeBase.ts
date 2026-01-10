export interface KnowledgeItem {
    keywords: string[];
    title: string;
    description: string;
    steps?: string[];
    related?: string[];
}

export const SYSTEM_KNOWLEDGE: Record<string, KnowledgeItem> = {
    "upload": {
        keywords: ["upload", "import", "ingest", "file", "csv", "excel"],
        title: "File Ingestion & Upload",
        description: "The File Ingestion module allows you to bring financial data into Henovate. You can upload CSV, Excel, or JSON files. Multi-sheet Excel files are automatically separated into individual assets for granular role assignment.",
        steps: [
            "Drag and drop your file into the 'Upload Zone'.",
            "The system will analyze the file structure.",
            "If configured, it will exist as a 'Pending' dataset.",
            "Assign roles (e.g., 'Primary Ledger', 'Counterparty') to each file/sheet.",
            "Click 'Start Upload' to begin processing."
        ],
        related: ["reconciliation", "cleaning"]
    },
    "reconciliation": {
        keywords: ["reconciliation", "match", "compare", "recon", "engine"],
        title: "Reconciliation Engine",
        description: "The Reconciliation Engine compares two or more datasets to find discrepancies. It uses rule-based logic (exact match) and AI-driven fuzzy matching to identify transactions that correspond to each other.",
        steps: [
            "Ensure you have at least two processed datasets.",
            "Navigate to the Reconciliation Engine.",
            "Select your 'Source' (e.g., Internal Ledger) and 'Target' (e.g., Bank Statement).",
            "Define matching rules (e.g., Amount must match exactly, Date within 3 days).",
            "Run the reconciliation job."
        ],
        related: ["upload", "anomalies"]
    },
    "anomalies": {
        keywords: ["anomaly", "fraud", "detect", "alert", "outlier"],
        title: "Anomaly Detection",
        description: "Henovate's Neural Intelligence continuously monitors your data for patterns that deviate from the norm. It flags suspicious transactions, duplicate entries, or unexpected value spikes.",
        related: ["audit", "reconciliation"]
    },
    "audit": {
        keywords: ["audit", "log", "history", "track", "trace"],
        title: "Audit Governance",
        description: "The Governance module provides a complete, immutable audit trail of all actions taken within the system. Every upload, reconciliation job, and user action is logged for compliance.",
        related: ["access_control"]
    },
    "connectors": {
        keywords: ["api", "connect", "plaid", "stripe", "bank", "source"],
        title: "API Source Connectors",
        description: "Directly connect to external financial institutions and ERPs. The system supports integrations with major providers to stream data in real-time.",
        steps: [
            "Go to 'Connect Data' tab.",
            "Select a provider (e.g., Stripe, Plaid).",
            "Authenticate securely via OAuth.",
            "Configure the sync frequency."
        ]
    },
    "dashboard": {
        keywords: ["dashboard", "overview", "metrics", "kpi", "stats", "volume", "status"],
        title: "Intelligence Mission Control",
        description: "The main dashboard provides a holistic view of your financial ecosystem. It tracks Global Velocity, Risk Exposure, and Anomaly Density in real-time.",
        steps: [
            "Use the 'Time Range' selector to toggle between 1H and 24H data.",
            "Monitor 'Cognitive Ingestion Stream' for sudden dips in volume.",
            "Check 'Real-time Posture' to ensure system health is 'Operational'."
        ],
        related: ["anomalies", "intelligence"]
    },
    "governance": {
        keywords: ["governance", "security", "access", "roles", "permissions", "audit"],
        title: "Enterprise Governance",
        description: "The Governance module ensures compliance through Zero Trust security models, RBAC (Role-Based Access Control), and immutable audit logs.",
        related: ["audit", "security"]
    },
    "intelligence": {
        keywords: ["intelligence", "neural", "ai", "brain", "training", "accuracy"],
        title: "Neural Intelligence Engine",
        description: "Insight's brain uses advanced machine learning to profile entity behavior and establish baselines. It continuously learns from transaction flows to improve detection accuracy.",
        related: ["anomalies", "learn"]
    }
};

export const DEFAULT_RESPONSE: KnowledgeItem = {
    keywords: [],
    title: "Henovate Insight AI",
    description: "I am your intelligent assistant. I can help you navigate the system, explain features, or guide you through complex workflows like Reconciliation and Anomaly Detection. Try asking about 'Uploads' or 'Reconciliation'.",
    steps: ["Right-click any element to ask specifically about it.", "Type a query below to search the knowledge base."]
};
