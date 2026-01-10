// Shared Connector Configuration
export const AVAILABLE_CONNECTORS = [
    // Nigerian / African Payments
    { id: 'paystack', name: 'Paystack', category: 'Payments', icon: 'P', color: 'bg-emerald-500', description: 'African payments infrastructure. Ingest collections and transfers.' },
    { id: 'flutterwave', name: 'Flutterwave', category: 'Payments', icon: 'FLW', color: 'bg-orange-500', description: 'Global payments and cross-border settlements.' },
    { id: 'monnify', name: 'Monnify', category: 'Payments', icon: 'M', color: 'bg-blue-500', description: 'Account-based payment collection and validation.' },
    { id: 'remita', name: 'Remita', category: 'Payments', icon: 'R', color: 'bg-red-600', description: 'Federal revenue collections and salary processing.' },
    { id: 'interswitch', name: 'Interswitch', category: 'Banking', icon: 'ISW', color: 'bg-blue-700', description: 'Quickteller and transaction switching analytics.' },
    { id: 'nibss', name: 'NIBSS (NIP)', category: 'Banking', icon: 'N', color: 'bg-green-700', description: 'NIP instant payment settlement reports.' },

    // Global SMB & Accounting
    { id: 'xero', name: 'Xero', category: 'Accounting', icon: 'X', color: 'bg-blue-400', description: 'Cloud accounting sync for SMBs.' },
    { id: 'quickbooks', name: 'QuickBooks', category: 'Accounting', icon: 'QB', color: 'bg-green-600', description: 'General ledger and invoice reconciliation.' },
    { id: 'sage', name: 'Sage', category: 'ERP', icon: 'SG', color: 'bg-lime-600', description: 'Accounting and payroll for mid-sized firms.' },

    // Enterprise ERPs
    { id: 'dynamics', name: 'Dynamics 365', category: 'ERP', icon: 'D365', color: 'bg-blue-800', description: 'Microsoft enterprise resource planning.' },
    { id: 'sap', name: 'SAP ERP', category: 'ERP', icon: 'SAP', color: 'bg-blue-900', description: 'Sync general ledger, AP/AR, and master data.' },
    { id: 'oracle', name: 'Oracle NetSuite', category: 'ERP', icon: 'ORC', color: 'bg-red-700', description: 'Financials and inventory management sync.' },
    { id: 'salesforce', name: 'Salesforce', category: 'CRM', icon: 'SF', color: 'bg-sky-500', description: 'Connect opportunities and account data.' },

    // Global Payments
    { id: 'stripe', name: 'Stripe', category: 'Payments', icon: 'S', color: 'bg-indigo-600', description: 'Ingest transactions, refunds, and disputes.' },

    // Technical / Legacy
    { id: 'sftp', name: 'Secure SFTP', category: 'File', icon: 'SFTP', color: 'bg-slate-600', description: 'Auto-ingest batch files (MT940, CSV) from secure folders.' },
    { id: 'postgres', name: 'PostgreSQL', category: 'Database', icon: 'PG', color: 'bg-slate-700', description: 'Direct DB connection for high-volume data.' },
    { id: 'webhook', name: 'Custom Webhook', category: 'API', icon: 'WH', color: 'bg-purple-600', description: 'Push JSON data to a dedicated endpoint.' },
    { id: 'api', name: 'REST API', category: 'API', icon: '{}', color: 'bg-slate-500', description: 'Generic polling or push via standard HTTP.' },
];
