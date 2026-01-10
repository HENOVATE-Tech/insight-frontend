export const FILE_ROLE_TAXONOMY = {
    PRIMARY_RECORD: {
        label: "Primary Record (My Truth)",
        types: [
            { value: 'INTERNAL_LEDGER', label: 'Internal Ledger' },
            { value: 'CORE_BANKING_LEDGER', label: 'Core Banking Ledger' },
            { value: 'ERP_EXTRACT', label: 'ERP Extract' },
            { value: 'WALLET_BALANCE', label: 'Wallet Balance File' }
        ]
    },
    COUNTERPARTY_RECORD: {
        label: "Counterparty Record (Their Truth)",
        types: [
            { value: 'BANK_STATEMENT', label: 'Bank Statement' },
            { value: 'POS_LOG', label: 'POS Transaction Log' },
            { value: 'PAYMENT_PROCESSOR', label: 'Payment Processor Report' },
            { value: 'SWITCH_FILE', label: 'Switch / Network File' }
        ]
    },
    SETTLEMENT_CONFIRMATION: {
        label: "Settlement / Confirmation",
        types: [
            { value: 'SETTLEMENT_REPORT', label: 'Settlement Report' },
            { value: 'CLEARING_FILE', label: 'Clearing File' },
            { value: 'ACQUIRER_REPORT', label: 'Acquirer Report' },
            { value: 'SCHEME_CONFIRMATION', label: 'Scheme Confirmation' }
        ]
    },
    REFERENCE_ENRICHMENT: {
        label: "Reference / Enrichment",
        types: [
            { value: 'FX_RATES', label: 'FX Rates' },
            { value: 'MERCHANT_MASTER', label: 'Merchant Master' },
            { value: 'ACCOUNT_MASTER', label: 'Account Master' },
            { value: 'FEE_SCHEDULE', label: 'Fee Schedule' }
        ]
    },
    ADJUSTMENT_EXCEPTION: {
        label: "Adjustment / Exception",
        types: [
            { value: 'MANUAL_ADJUSTMENT', label: 'Manual Adjustment' },
            { value: 'CHARGEBACK_REPORT', label: 'Chargeback Report' },
            { value: 'REFUND_FILE', label: 'Refund File' }
        ]
    },
    OPERATIONAL_LOG: {
        label: "Operational Log",
        types: [
            { value: 'AUDIT_TRAIL', label: 'Audit Trail' },
            { value: 'SYSTEM_EVENT_LOG', label: 'System Event Log' }
        ]
    },
    CUSTOM: {
        label: "Custom / Other",
        types: [
            { value: 'CUSTOM_CSV', label: 'Custom CSV' },
            { value: 'LEGACY_IMPORT', label: 'Legacy Import' }
        ]
    }
} as const;

export const FILE_SUBTYPES = [
    { value: 'DAILY_SNAPSHOT', label: 'Daily Snapshot' },
    { value: 'INTRADAY_DELTA', label: 'Intraday Delta' },
    { value: 'REVERSAL_FILE', label: 'Reversal File' },
    { value: 'CORRECTION_FILE', label: 'Correction File' },
    { value: 'HISTORICAL_BACKFILL', label: 'Historical Backfill' }
] as const;
