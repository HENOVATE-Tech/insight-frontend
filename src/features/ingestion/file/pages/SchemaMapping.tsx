import React, { useState, useEffect, useMemo } from 'react';
import { Layers, List, ChevronDown, CheckCircle2, Terminal, X, ArrowRight, Wand2, AlertTriangle, Type, GripVertical, Check, Badge, FileSpreadsheet } from 'lucide-react';
import { useToast } from '../../../../components/feedback/Toast';
import { useAuthContext } from '../../../auth/AuthContext';
import { UserSector } from '../../../../types/domain';

interface SchemaMappingProps {
    isSourceColumnsOpen: boolean;
    setIsSourceColumnsOpen: (isOpen: boolean) => void;
    fileColumns: string[];
    columnMapping: Record<string, string>;
    setColumnMapping: React.Dispatch<React.SetStateAction<Record<string, string>>>;
    columnMappings?: Record<string, Record<string, string>>;
    viewingFile: any;
    sheets?: any[];
    activeSheetId?: string | null;
    onSwitchSheet?: (sheet: any) => void;
    onTabChange?: (tab: string) => void;
    onConfirm?: () => void;
}

interface SchemaField {
    key: string;
    label: string;
    required: boolean;
    icon: any;
    type: 'string' | 'number' | 'date' | 'boolean';
    description: string;
}

export const SchemaMapping: React.FC<SchemaMappingProps> = ({
    isSourceColumnsOpen,
    setIsSourceColumnsOpen,
    fileColumns,
    columnMapping,
    setColumnMapping,
    columnMappings = {},
    viewingFile,
    sheets = [],
    activeSheetId,
    onSwitchSheet,
    onTabChange,
    onConfirm
}) => {
    const { addToast } = useToast();
    const { user } = useAuthContext();

    // --- SECTOR CONFIGURATION ---
    const sector = (user?.sector || 'FINTECH').toUpperCase();
    const isGov = sector === 'GOVERNMENT' || sector === 'GOVTECH';
    const isFintech = sector === 'FINTECH';
    const isBanking = sector === 'BANKING';

    // GovTech Standard Schema (Universal)
    const BASE_SCHEMA: SchemaField[] = [
        // 1. Core Transaction Identity
        { key: 'external_ref', label: 'Transaction ID / ID', required: true, icon: 'Hash', type: 'string', description: 'Unique transaction identifier from source' },
        { key: 'external_reference', label: 'External Ref', required: false, icon: 'FileText', type: 'string', description: 'Secondary bank / POS / PSP reference' },
        { key: 'category', label: 'Transaction Type', required: false, icon: 'Tag', type: 'string', description: 'Payment, reversal, adjustment, refund' },
        { key: 'transaction_status', label: 'Txn Status', required: false, icon: 'Activity', type: 'string', description: 'Initiated, Pending, Successful, Failed' },
        { key: 'channel', label: 'Channel', required: false, icon: 'Smartphone', type: 'string', description: 'POS, Web, USSD, Mobile App, Branch' },
        { key: 'initiating_system', label: 'Initiating System', required: false, icon: 'Server', type: 'string', description: 'IRMS, HIMS, Transport, Licensing' },
        { key: 'transaction_version', label: 'Version', required: false, icon: 'GitCommit', type: 'string', description: 'Schema or workflow version' },

        // 2. Financial & Monetary Fields
        { key: 'amount', label: 'Gross Amount', required: true, icon: 'DollarSign', type: 'number', description: 'Amount paid by citizen' },
        { key: 'net_amount', label: 'Net Amount', required: false, icon: 'DollarSign', type: 'number', description: 'Amount credited after fees' },
        { key: 'currency', label: 'Currency', required: false, icon: 'Coins', type: 'string', description: 'ISO-4217 (NGN)' },
        { key: 'fee_amount', label: 'Fee Amount', required: false, icon: 'PieChart', type: 'number', description: 'PSP / platform charges' },
        { key: 'tax_amount', label: 'Tax Amount', required: false, icon: 'Landmark', type: 'number', description: 'VAT or statutory tax' },
        { key: 'discount_amount', label: 'Discount', required: false, icon: 'Percent', type: 'number', description: 'Approved waivers' },
        { key: 'settlement_amount', label: 'Settlement Amt', required: false, icon: 'Briefcase', type: 'number', description: 'Amount settled to TSA / MDA' },
        { key: 'settlement_status', label: 'Settlement Status', required: false, icon: 'CheckCircle2', type: 'string', description: 'Pending, Settled, Failed' },
        { key: 'settlement_date', label: 'Settlement Date', required: false, icon: 'Calendar', type: 'date', description: 'When funds hit government account' },

        // 3. Payer / Citizen / Business Identity
        { key: 'payer_name', label: 'Payer Name', required: false, icon: 'User', type: 'string', description: 'Name of individual or business' },
        { key: 'payer_type', label: 'Payer Type', required: false, icon: 'Users', type: 'string', description: 'Individual / Business' },
        { key: 'payer_id', label: 'Payer ID', required: false, icon: 'Hash', type: 'string', description: 'Internal citizen/business ID' },
        { key: 'nin', label: 'NIN', required: false, icon: 'Badge', type: 'string', description: 'National Identity Number' },
        { key: 'bvn', label: 'BVN', required: false, icon: 'Shield', type: 'string', description: 'Bank Verification Number' },
        { key: 'business_reg_no', label: 'RC Number', required: false, icon: 'Building2', type: 'string', description: 'CAC number' },
        { key: 'phone_number', label: 'Phone', required: false, icon: 'Phone', type: 'string', description: 'Registered contact' },
        { key: 'email_address', label: 'Email', required: false, icon: 'Mail', type: 'string', description: 'Optional' },

        // 4. MDA & Revenue Mapping
        { key: 'mda_id', label: 'MDA ID', required: false, icon: 'Building', type: 'string', description: 'Ministry/Department/Agency ID' },
        { key: 'mda_name', label: 'MDA Name', required: false, icon: 'Type', type: 'string', description: 'Human-readable MDA' },
        { key: 'revenue_head_code', label: 'Revenue Code', required: false, icon: 'Hash', type: 'string', description: 'Official revenue code' },
        { key: 'revenue_head_name', label: 'Revenue Name', required: false, icon: 'FileText', type: 'string', description: 'Description' },
        { key: 'sub_revenue_code', label: 'Sub-Revenue Code', required: false, icon: 'List', type: 'string', description: 'Granular classification' },
        { key: 'collection_point_id', label: 'Collection Point', required: false, icon: 'MapPin', type: 'string', description: 'Market, hospital, office' },
        { key: 'collector_id', label: 'Collector ID', required: false, icon: 'UserCheck', type: 'string', description: 'Staff / device / agent ID' },

        // 5. Channel, Device & Location Intelligence
        { key: 'payment_provider', label: 'Provider', required: false, icon: 'CreditCard', type: 'string', description: 'Bank / PSP / Switch' },
        { key: 'pos_terminal_id', label: 'Terminal ID', required: false, icon: 'Monitor', type: 'string', description: 'POS identifier' },
        { key: 'device_id', label: 'Device ID', required: false, icon: 'Smartphone', type: 'string', description: 'Mobile or terminal ID' },
        { key: 'ip_address', label: 'IP Address', required: false, icon: 'Globe', type: 'string', description: 'Source IP' },
        { key: 'geo_latitude', label: 'Latitude', required: false, icon: 'Map', type: 'number', description: 'Location coordinate' },
        { key: 'geo_longitude', label: 'Longitude', required: false, icon: 'Map', type: 'number', description: 'Location coordinate' },
        { key: 'location_accuracy', label: 'Loc Accuracy', required: false, icon: 'Target', type: 'number', description: 'GPS accuracy in meters' },

        // 6. Time, Lifecycle & Control Fields
        { key: 'date', label: 'Initiated At / Date', required: true, icon: 'Clock', type: 'date', description: 'Transaction occurrence time' },
        { key: 'authorized_at', label: 'Authorized At', required: false, icon: 'Check', type: 'date', description: 'Approval time' },
        { key: 'completed_at', label: 'Completed At', required: false, icon: 'CheckCircle2', type: 'date', description: 'Completion time' },
        { key: 'reversed_at', label: 'Reversed At', required: false, icon: 'RotateCcw', type: 'date', description: 'Reversal time' },
        { key: 'business_date', label: 'Business Date', required: false, icon: 'Calendar', type: 'date', description: 'Accounting date' },
        // created_at / updated_at handled by backend normally, but included for completeness if mapped
        { key: 'created_at', label: 'Created At', required: false, icon: 'Database', type: 'date', description: 'DB insert time' },
        // { key: 'updated_at', ... }

        // 7. Compliance, Risk & Exception
        { key: 'risk_score', label: 'Risk Score', required: false, icon: 'AlertTriangle', type: 'number', description: 'System-generated risk index' },
        { key: 'fraud_flag', label: 'Fraud Flag', required: false, icon: 'ShieldAlert', type: 'string', description: 'Yes / No' },
        { key: 'exception_code', label: 'Exception Code', required: false, icon: 'AlertOctagon', type: 'string', description: 'Error classification' },
        { key: 'exception_reason', label: 'Exception Reason', required: false, icon: 'HelpCircle', type: 'string', description: 'Human-readable explanation' },
        { key: 'manual_override_flag', label: 'Override Flag', required: false, icon: 'Edit3', type: 'string', description: 'Indicates human intervention' },
        { key: 'override_by', label: 'Override By', required: false, icon: 'User', type: 'string', description: 'Authorized officer ID' },
        { key: 'override_reason', label: 'Override Reason', required: false, icon: 'FileText', type: 'string', description: 'Justification' },

        // 8. Audit Trail & Evidence
        { key: 'audit_hash', label: 'Audit Hash', required: false, icon: 'Lock', type: 'string', description: 'Cryptographic integrity hash' },
        { key: 'previous_audit_hash', label: 'Prev Hash', required: false, icon: 'Link', type: 'string', description: 'Chain-of-custody' },
        { key: 'audit_action', label: 'Audit Action', required: false, icon: 'Activity', type: 'string', description: 'Create, Update, Reverse' },
        { key: 'audit_actor', label: 'Audit Actor', required: false, icon: 'User', type: 'string', description: 'System/User' },
        { key: 'audit_timestamp', label: 'Audit Time', required: false, icon: 'Clock', type: 'date', description: 'When action occurred' },
        { key: 'supporting_document_url', label: 'Evidence URL', required: false, icon: 'File', type: 'string', description: 'Receipt, permit, invoice' },

        // 9. Analytics & Reporting
        { key: 'revenue_category', label: 'Rev Category', required: false, icon: 'PieChart', type: 'string', description: 'Tax, Fee, Fine' },
        { key: 'sector', label: 'Sector', required: false, icon: 'Briefcase', type: 'string', description: 'Health, Transport, Education' },
        { key: 'collection_shift', label: 'Shift', required: false, icon: 'Sun', type: 'string', description: 'Morning/Afternoon/Night' },
        { key: 'collection_pattern_tag', label: 'Pattern Tag', required: false, icon: 'Tag', type: 'string', description: 'Normal / Anomalous' },
        { key: 'policy_program_id', label: 'Program ID', required: false, icon: 'Target', type: 'string', description: 'Program linkage' },

        // 10. Fintech Specific (Wallets & Risk)
        { key: 'source_account_id', label: 'Source Acct ID', required: false, icon: 'Wallet', type: 'string', description: 'Wallet/Bank ID' },
        { key: 'destination_account_id', label: 'Dest Acct ID', required: false, icon: 'Wallet', type: 'string', description: 'Wallet/Bank ID' },
        { key: 'source_account_type', label: 'Source Type', required: false, icon: 'CreditCard', type: 'string', description: 'Wallet, Bank, Card' },
        { key: 'customer_type', label: 'Customer Type', required: false, icon: 'User', type: 'string', description: 'Individual / Merchant' },
        { key: 'kyc_level', label: 'KYC Level', required: false, icon: 'Shield', type: 'string', description: 'Tier 1, 2, 3' },
        { key: 'velocity_flag', label: 'Velocity Flag', required: false, icon: 'Activity', type: 'string', description: 'High frequency alert' },
        { key: 'aml_flag', label: 'AML Flag', required: false, icon: 'AlertTriangle', type: 'string', description: 'Anti-Money Laundering' },
        { key: 'transaction_purpose', label: 'Purpose', required: false, icon: 'Tag', type: 'string', description: 'Billpay, P2P, etc.' },
        { key: 'opening_balance', label: 'Open Balance', required: false, icon: 'TrendingUp', type: 'number', description: 'Pre-transaction balance' },
        { key: 'closing_balance', label: 'Close Balance', required: false, icon: 'TrendingDown', type: 'number', description: 'Post-transaction balance' },

        // 11. Banking Core (Ledger & Switch)
        { key: 'debit_account_no', label: 'Debit Acct', required: false, icon: 'ArrowUpRight', type: 'string', description: 'DR Account' },
        { key: 'credit_account_no', label: 'Credit Acct', required: false, icon: 'ArrowDownLeft', type: 'string', description: 'CR Account' },
        { key: 'debit_gl_account', label: 'Debit GL', required: false, icon: 'Book', type: 'string', description: 'General Ledger DR' },
        { key: 'credit_gl_account', label: 'Credit GL', required: false, icon: 'BookOpen', type: 'string', description: 'General Ledger CR' },
        { key: 'value_date', label: 'Value Date', required: false, icon: 'CalendarCheck', type: 'date', description: 'Interest calculation date' },
        { key: 'transaction_code', label: 'Tran Code', required: false, icon: 'Code', type: 'string', description: 'Bank internal code' },
        { key: 'posting_type', label: 'Posting Type', required: false, icon: 'Layers', type: 'string', description: 'Batch / Online' },
        { key: 'retrieval_reference_number', label: 'RRN', required: false, icon: 'Hash', type: 'string', description: 'Retrieval Ref No' },
        { key: 'trace_audit_number', label: 'STAN', required: false, icon: 'Hash', type: 'string', description: 'System Trace Audit Number' },
        { key: 'message_type_indicator', label: 'MTI', required: false, icon: 'MessageSquare', type: 'string', description: 'ISO Message Type' },
        { key: 'response_code', label: 'Response Code', required: false, icon: 'AlertCircle', type: 'string', description: '00, 01, etc.' },
    ];


    // Filter BASE_SCHEMA based on sector
    const activeSchema = useMemo(() => {
        return BASE_SCHEMA.filter(field => {
            const govTechKeys = ['mda_id', 'mda_name', 'revenue_head_code', 'revenue_head_name', 'sub_revenue_code', 'collection_point_id', 'revenue_category', 'sector_tag', 'collection_shift', 'collection_pattern_tag', 'policy_program_id'];
            const fintechKeys = ['source_account_id', 'destination_account_id', 'source_account_type', 'opening_balance', 'closing_balance', 'kyc_level', 'velocity_flag', 'aml_flag', 'customer_type'];
            const bankingKeys = ['debit_account_no', 'credit_account_no', 'debit_gl_account', 'credit_gl_account', 'transaction_code', 'posting_type', 'retrieval_reference_number', 'trace_audit_number', 'message_type_indicator', 'response_code', 'value_date'];

            if (isFintech) {
                if (govTechKeys.includes(field.key) || field.key.startsWith('mda_') || field.key.startsWith('revenue_')) return false;
                if (bankingKeys.includes(field.key)) return false;
            }

            if (isBanking) {
                if (govTechKeys.includes(field.key) || field.key.startsWith('mda_') || field.key.startsWith('revenue_')) return false;
                if (fintechKeys.includes(field.key)) return false;
            }

            if (isGov) {
                if (fintechKeys.includes(field.key)) return false;
                if (bankingKeys.includes(field.key)) return false;
            }

            // For any other sector (e.g. INSURANCE, RETAIL), hide all specialized fields for now
            // to avoid overwhelming them with GovTech/Fintech required fields.
            if (!isGov && !isFintech && !isBanking) {
                if (govTechKeys.includes(field.key) || field.key.startsWith('mda_') || field.key.startsWith('revenue_')) return false;
                if (fintechKeys.includes(field.key)) return false;
                if (bankingKeys.includes(field.key)) return false;
            }

            return true;
        });
    }, [sector, isGov, isFintech, isBanking]);


    const mappedCount = Object.keys(columnMapping).filter(k => columnMapping[k]).length;
    const requiredCount = activeSchema.filter(f => f.required).length;
    const requiredMapped = activeSchema.filter(f => f.required && columnMapping[f.key]).length;
    const progress = requiredCount === 0 ? 100 : Math.round((requiredMapped / requiredCount) * 100);

    // Auto-map on load if not mapped
    useEffect(() => {
        if (viewingFile && mappedCount === 0 && fileColumns.length > 0) {
            // Optional: could auto-trigger, but button is better for control
        }
    }, [viewingFile, fileColumns]);

    // --- SMART MAPPING LOGIC ---
    const FIELD_SYNONYMS: Record<string, string[]> = {
        'external_ref': ['transaction reference', 'txn ref', 'reference', 'ref_no', 'payment reference', 'merchant reference', 'trans id', 'id', 'transaction id', 'transaction_id'],
        'amount': ['amount', 'txn amount', 'transaction amount', 'gross amount', 'total', 'value', 'amount (ngn)', 'paid amount', 'gross_amount'],
        'date': ['date', 'transaction date', 'txn date', 'created at', 'time', 'timestamp', 'paid at', 'payment date', 'transaction_date', 'created_at'],
        'payer_name': ['payer name', 'customer name', 'sender name', 'depositor', 'paid by', 'client name', 'payer_full_name', 'full_name'],
        'payer_id': ['payer id', 'customer id', 'client id', 'abia tax id', 'tax id', 'portal id', 'wallet id', 'payer_account_id', 'customer_id'],
        'mda_name': ['mda', 'mda name', 'ministry', 'agency', 'beneficiary', 'ministry_name', 'agency_name'],
        'revenue_head_name': ['revenue head', 'revenue item', 'description', 'payment for', 'purpose', 'revenue_description'],
        'revenue_head_code': ['revenue code', 'rev code', 'item code', 'revenue_code'],
        'email_address': ['email', 'payer email', 'customer email', 'email_id'],
        'phone_number': ['phone', 'mobile', 'phone_no', 'mobile_no'],
        'channel': ['channel', 'payment method', 'mode', 'via', 'payment channel', 'transaction_channel'],
        'payment_provider': ['provider', 'gateway', 'bank', 'processor', 'payment provider', 'psp_name'],
        'currency': ['currency', 'curr', 'currency_code'],
        'fee_amount': ['fee', 'charge', 'service charge', 'deduction', 'transaction_fee'],
        'net_amount': ['net amount', 'settlement amount', 'remittance', 'net_value'],
        'transaction_status': ['status', 'transaction status', 'state', 'payment status', 'txn_status'],
        'nin': ['nin', 'national_id_number'],
        'bvn': ['bvn', 'bank_verification_number'],
        'business_reg_no': ['rc number', 'cac number', 'business_registration_number'],
        'mda_id': ['mda id', 'ministry_id', 'agency_id'],
        'collection_point_id': ['collection point', 'collection_location_id'],
        'collector_id': ['collector id', 'agent_id'],
        'pos_terminal_id': ['terminal id', 'pos_id'],
        'device_id': ['device id', 'mobile_device_id'],
        'ip_address': ['ip address', 'source_ip'],
        'geo_latitude': ['latitude', 'lat'],
        'geo_longitude': ['longitude', 'long'],
        'settlement_date': ['settlement date', 'settled_on'],
        'debit_account_no': ['debit account', 'dr account', 'debit_acct'],
        'credit_account_no': ['credit account', 'cr account', 'credit_acct'],
        'retrieval_reference_number': ['rrn', 'retrieval ref no'],
        'trace_audit_number': ['stan', 'system trace audit number'],
        'message_type_indicator': ['mti', 'iso message type'],
        'response_code': ['response code', 'txn_response_code'],
        'value_date': ['value date', 'interest_date'],
        'transaction_code': ['transaction code', 'bank_txn_code'],
        'posting_type': ['posting type', 'batch_type'],
        'source_account_id': ['source account id', 'sender_account_id', 'wallet_id'],
        'destination_account_id': ['destination account id', 'receiver_account_id'],
        'kyc_level': ['kyc level', 'customer_kyc_level'],
        'aml_flag': ['aml flag', 'anti_money_laundering_flag'],
        'risk_score': ['risk score', 'fraud_score'],
        'fraud_flag': ['fraud flag', 'is_fraud'],
        'exception_code': ['exception code', 'error_code'],
        'exception_reason': ['exception reason', 'error_description'],
        'audit_hash': ['audit hash', 'data_hash'],
        'supporting_document_url': ['evidence url', 'document_link'],
        'revenue_category': ['revenue category', 'rev_cat'],
        'sector': ['sector', 'business_sector'],
        'collection_shift': ['shift', 'collection_period'],
        'policy_program_id': ['program id', 'policy_id'],
        'transaction_purpose': ['purpose', 'payment_purpose'],
        'opening_balance': ['opening balance', 'start_balance'],
        'closing_balance': ['closing balance', 'end_balance'],
    };

    const handleAutoMap = () => {
        const auto: Record<string, string> = {}; // Maps schemaKey -> fileColumn
        const usedSchemaKeys = new Set<string>(); // Track schema keys already mapped
        const usedFileColumns = new Set<string>(); // Track file columns already mapped
        let matches = 0;

        // 1. Precise Synonym Match
        fileColumns.forEach(fileCol => {
            if (usedFileColumns.has(fileCol)) return;

            const cleanFileCol = fileCol.toLowerCase().replace(/[^a-z0-9]/g, '');

            for (const field of activeSchema) {
                if (usedSchemaKeys.has(field.key)) continue;

                const synonyms = FIELD_SYNONYMS[field.key] || [];
                const cleanSynonyms = synonyms.map(s => s.toLowerCase().replace(/[^a-z0-9]/g, ''));

                // Check for exact match with cleaned file column or any cleaned synonym
                if (cleanFileCol === field.key.toLowerCase().replace(/[^a-z0-9]/g, '') ||
                    cleanFileCol === field.label.toLowerCase().replace(/[^a-z0-9]/g, '') ||
                    cleanSynonyms.includes(cleanFileCol)) {

                    auto[field.key] = fileCol;
                    usedSchemaKeys.add(field.key);
                    usedFileColumns.add(fileCol);
                    matches++;
                    break; // Move to next file column
                }
            }
        });

        // 2. Fuzzy / Heuristic Fallback (for unmapped columns and schema fields)
        fileColumns.forEach(fileCol => {
            if (usedFileColumns.has(fileCol)) return; // Skip if already mapped

            const lowerFileCol = fileCol.toLowerCase().replace(/[^a-z0-9]/g, '');

            // Find best remaining schema match
            const match = activeSchema.find(field => {
                if (usedSchemaKeys.has(field.key)) return false; // Skip if schema field already used

                const targetKey = field.key.toLowerCase().replace(/[^a-z0-9]/g, '');
                const targetLabel = field.label.toLowerCase().replace(/[^a-z0-9]/g, '');

                // Heuristic Matching (more general)
                if (lowerFileCol === targetKey || lowerFileCol === targetLabel ||
                    (lowerFileCol.includes('date') && targetKey.includes('date')) ||
                    (lowerFileCol.includes('amount') && targetKey.includes('amount')) ||
                    (lowerFileCol.includes('desc') && targetKey.includes('desc')) ||
                    (lowerFileCol.includes('ref') && targetKey.includes('ref')) ||
                    (lowerFileCol.includes('id') && targetKey.includes('id')) ||
                    (lowerFileCol.includes('status') && targetKey.includes('status')) ||
                    // Account heuristics
                    ((lowerFileCol.includes('acct') || lowerFileCol.includes('account')) && (targetKey.includes('account') || targetKey.includes('debit') || targetKey.includes('credit'))) ||
                    (lowerFileCol.includes('bank') && targetKey.includes('bank')) ||
                    (lowerFileCol.includes('name') && (targetKey.includes('name') || targetKey.includes('payee') || targetKey.includes('payer') || targetKey.includes('sender') || targetKey.includes('receiver'))) ||
                    // GovTech Specifics
                    (lowerFileCol.includes('mda') && targetKey.includes('mda')) ||
                    (lowerFileCol.includes('revenue') && (targetKey.includes('revenue') || targetKey.includes('category'))) ||
                    (lowerFileCol.includes('fee') && targetKey.includes('fee')) ||
                    (lowerFileCol.includes('tax') && targetKey.includes('tax')) ||
                    (lowerFileCol.includes('net') && targetKey.includes('net')) ||
                    (lowerFileCol.includes('gross') && targetKey.includes('amount')) ||
                    (lowerFileCol.includes('bvn') && targetKey.includes('bvn')) ||
                    (lowerFileCol.includes('nin') && targetKey.includes('nin')) ||
                    // Fintech Heuristics
                    (lowerFileCol.includes('wallet') && targetKey.includes('account')) ||
                    (lowerFileCol.includes('kyc') && targetKey.includes('kyc')) ||
                    (lowerFileCol.includes('aml') && targetKey.includes('aml')) ||
                    (lowerFileCol.includes('velocity') && targetKey.includes('velocity')) ||
                    (lowerFileCol.includes('source') && (targetKey.includes('source') || targetKey.includes('sender'))) ||
                    (lowerFileCol.includes('dest') && (targetKey.includes('destination') || targetKey.includes('receiver')))
                ) {
                    return true;
                }
                return false;
            });

            if (match) {
                auto[match.key] = fileCol;
                usedSchemaKeys.add(match.key);
                usedFileColumns.add(fileCol);
                matches++;
            }
        });

        setColumnMapping(prev => ({ ...prev, ...auto }));

        if (matches > 0) {
            addToast(`Auto-mapped ${matches} columns`, 'success');
        } else {
            addToast('Could not auto-map columns. Please map manually.', 'info');
        }
    };

    const handleClearMapping = () => {
        setColumnMapping({});
        addToast("Mappings cleared.", "info");
    };

    return (
        <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 transition-all duration-500">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between z-20 relative shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                        <Layers className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Schema Mapping</h2>
                            <span className="text-[10px] font-black bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded uppercase tracking-wider border border-slate-200 dark:border-slate-700">{sector} MODE</span>
                            <span className="text-[10px] font-black bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 px-2 py-0.5 rounded uppercase tracking-wider border border-indigo-100 dark:border-indigo-800 animate-pulse">Multi-File Support Enabled</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1"><Terminal className="w-3 h-3" /> Input: {fileColumns.length} Cols</span>
                            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                            <span className="flex items-center gap-1"><ArrowRight className="w-3 h-3" /> Output: {sector} Standard Schema</span>
                        </div>
                    </div>
                </div>

                {/* Progress & Actions */}
                <div className="flex items-center gap-6">
                    {/* Completion Status */}
                    <div className="flex flex-col items-end mr-4">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Mapping Completeness</div>
                        <div className="flex items-center gap-3">
                            <div className="w-32 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-1000 ${progress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <span className={`text-sm font-black ${progress === 100 ? 'text-emerald-600' : 'text-slate-700 dark:text-slate-300'}`}>
                                {progress}%
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleAutoMap}
                            className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-indigo-400 rounded-lg text-xs font-bold transition-all flex items-center gap-2 border border-indigo-100 dark:border-slate-700"
                        >
                            <Wand2 className="w-3.5 h-3.5" />
                            Auto-Map
                        </button>

                        {viewingFile && (
                            <button
                                onClick={() => {
                                    const unmappedRequired = activeSchema
                                        .filter(f => f.required && !columnMapping[f.key])
                                        .map(f => f.label);

                                    if (unmappedRequired.length > 0) {
                                        addToast(`Missing required fields: ${unmappedRequired.join(', ')}`, "error");
                                        return;
                                    }
                                    addToast("Schema mapping finalized.", "success");
                                    // Inject Default Currency if missing
                                    if (!columnMapping['currency']) {
                                        // Just ensure backend knows to use default NGN if key is missing.
                                        // Or we can inject "DEFAULT::NGN" if we want to be explicit, but empty is handled by backend default.
                                    }

                                    if (onTabChange) onTabChange('upload-automation'); // Or whatever the next step is
                                }}
                                disabled={progress < 100}
                                className={`px-6 py-2 rounded-lg text-sm font-bold shadow-lg transition-all flex items-center gap-2 ${progress === 100
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20'
                                    : 'bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600'
                                    }`}
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                Finalize Schema
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-hidden relative flex">
                {/* EXTRA LEFT PANEL: File List (Multi-file Support) */}
                {sheets.length > 0 ? (
                    <div className="w-64 bg-slate-100 dark:bg-slate-800/50 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-between items-center">
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dataset Files</h3>
                            <span className="text-[10px] bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 px-2 py-0.5 rounded-full font-bold">{sheets.length}</span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-1">
                            {sheets.map(sheet => {
                                // ... existing map logic ...
                                const isActive = sheet.id === activeSheetId;
                                const sheetMapping = columnMappings[sheet.id] || {};
                                const reqFields = activeSchema.filter(f => f.required);
                                const mappedReq = reqFields.filter(f => sheetMapping[f.key]).length;
                                const isComplete = reqFields.length > 0 && mappedReq === reqFields.length;
                                const perc = reqFields.length > 0 ? Math.round((mappedReq / reqFields.length) * 100) : 100;

                                return (
                                    <button
                                        key={sheet.id}
                                        onClick={() => onSwitchSheet?.(sheet)}
                                        className={`w-full p-3 rounded-xl text-left transition-all flex items-center gap-3 border ${isActive
                                            ? 'bg-white dark:bg-slate-800 border-indigo-200 dark:border-indigo-900 shadow-sm shadow-indigo-500/10'
                                            : 'border-transparent hover:bg-slate-200/50 dark:hover:bg-slate-700/50 opacity-70 hover:opacity-100'}`}
                                    >
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? 'bg-indigo-100 text-indigo-600' : (isComplete ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 dark:bg-slate-700 text-slate-400')}`}>
                                            {isComplete ? <CheckCircle2 className="w-4 h-4" /> : <FileSpreadsheet className="w-4 h-4" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className={`text-[11px] font-bold truncate ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>{sheet.name}</div>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <div className="w-full max-w-[40px] h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                    <div className={`h-full ${isComplete ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${perc}%` }} />
                                                </div>
                                                <span className="text-[8px] text-slate-400 uppercase font-black">{isComplete ? 'Ready' : `${perc}%`}</span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="w-64 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center p-6 grayscale opacity-50">
                        <FileSpreadsheet className="w-8 h-8 mb-2" />
                        <p className="text-[10px] font-bold uppercase tracking-wider">Empty Dataset</p>
                    </div>
                )}

                {/* Left Panel: Source Columns List (Droppable Reference) */}
                <div className="w-72 bg-slate-50 dark:bg-slate-900/50 border-r border-slate-200 dark:border-slate-800 flex flex-col">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900 flex justify-between items-center">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider">Source Columns</h3>
                        <span className="text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded text-slate-500">{fileColumns.length}</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                        {fileColumns.length > 0 ? fileColumns.map((col, idx) => {
                            const isMapped = Object.values(columnMapping).includes(col);
                            return (
                                <div key={idx} className={`group p-3 rounded-lg border text-xs font-bold flex items-center justify-between transition-all select-none ${isMapped ? 'bg-indigo-50 border-indigo-200 text-indigo-700 opacity-50' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm cursor-grab active:cursor-grabbing hover:border-indigo-300'}`}>
                                    <div className="flex items-center gap-2">
                                        <GripVertical className="w-3 h-3 text-slate-300" />
                                        <span className="truncate max-w-[140px]" title={col}>{col}</span>
                                    </div>
                                    {isMapped && <Check className="w-3 h-3 text-indigo-600" />}
                                </div>
                            );
                        }) : (
                            <div className="text-center py-10 opacity-50">
                                <p className="text-xs">No columns found</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel: Mapping Board */}
                {/* Right Panel: Mapping Board */}
                <div className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-950 p-8 custom-scrollbar">
                    {!viewingFile ? (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                            <Layers className="w-16 h-16 text-slate-300 mb-4" />
                            <p className="text-slate-500 font-medium">Select a file from the list to begin mapping.</p>
                        </div>
                    ) : (
                        <div className="max-w-4xl mx-auto space-y-6 pb-20">
                            {/* Header Actions */}
                            {/* Ingestion now handled at the dashboard level */}

                            {/* Required Section */}
                            <div>
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <AlertTriangle className="w-3 h-3 text-amber-500" />
                                    {sector} Mandatory Fields
                                </h3>
                                <div className="grid gap-4">
                                    {activeSchema.filter(f => f.required).map((field) => (
                                        <MappingRow
                                            key={field.key}
                                            field={field}
                                            fileColumns={fileColumns}
                                            mapping={columnMapping}
                                            setMapping={setColumnMapping}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Optional Section */}
                            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Optional Metadata</h3>
                                <div className="grid gap-4">
                                    {activeSchema.filter(f => !f.required).map((field) => (
                                        <MappingRow
                                            key={field.key}
                                            field={field}
                                            fileColumns={fileColumns}
                                            mapping={columnMapping}
                                            setMapping={setColumnMapping}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
};

const MappingRow: React.FC<{
    field: SchemaField;
    fileColumns: string[];
    mapping: Record<string, string>;
    setMapping: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}> = ({ field, fileColumns, mapping, setMapping }) => {
    const selected = mapping[field.key];

    return (
        <div className={`group relative flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 ${selected ? 'bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-900 shadow-md shadow-indigo-500/5' : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:border-slate-300'}`}>
            {/* Target Field Definition */}
            <div className="w-1/3 min-w-[200px]">
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shadow-sm ${selected ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-400 dark:bg-slate-800'}`}>
                        {['string', 'text'].includes(field.type) && <Type className="w-4 h-4" />}
                        {field.type === 'number' && '#'}
                        {field.type === 'date' && '📅'}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className={`text-sm font-bold ${selected ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>{field.label}</span>
                            {field.required && <span className="text-[9px] font-black text-red-500 bg-red-50 dark:bg-red-900/20 px-1.5 py-0.5 rounded">REQ</span>}
                        </div>
                        <p className="text-[10px] text-slate-400 font-medium truncate">{field.description}</p>
                    </div>
                </div>
            </div>

            {/* Connector */}
            <div className="flex-shrink-0 flex items-center justify-center w-8">
                <ArrowRight className={`w-4 h-4 transition-colors ${selected ? 'text-indigo-400' : 'text-slate-200'}`} />
            </div>

            {/* Dropdown / Selection Area */}
            <div className="flex-1 relative">
                <select
                    value={selected || ''}
                    onChange={(e) => setMapping(prev => ({ ...prev, [field.key]: e.target.value }))}
                    className={`w-full appearance-none pl-4 pr-10 py-3 rounded-xl text-xs font-bold border outline-none transition-all cursor-pointer ${selected
                        ? 'bg-indigo-50/50 border-indigo-200 text-indigo-700 dark:bg-indigo-900/10 dark:text-indigo-300 dark:border-indigo-800'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:border-indigo-300'
                        }`}
                >
                    <option value="">-- Select Source Column --</option>
                    {fileColumns.map(col => (
                        <option key={col} value={col}>{col}</option>
                    ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <ChevronDown className={`w-4 h-4 ${selected ? 'text-indigo-400' : 'text-slate-400'}`} />
                </div>
            </div>

            {/* Validation Status Indicator */}
            <div className="w-8 flex justify-center">
                {(selected && fileColumns.includes(selected)) && (
                    <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 flex items-center justify-center animate-in zoom-in">
                        <Check className="w-3.5 h-3.5" />
                    </div>
                )}
            </div>
        </div>
    );
};
