import { Role } from '../rbac/roles';

export type UserRole = Role | string;
export type UserSector = 'GOVERNMENT' | 'FINTECH' | 'BANKING' | 'OVERVIEW';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  sector: UserSector;
  tenant: string;
  avatarUrl?: string;
  onboardingStatus: 'PENDING' | 'COMPLETED';
}

export interface Anomaly {
  id: string;
  timestamp: string;
  type: 'Outflow Spike' | 'New Beneficiary' | 'Structuring' | 'Rapid Movement';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  confidenceScore: number; // 0-100
  entityId: string;
  entityName: string;
  description: string; // Short technical description
  aiExplanation?: string; // Analysis explanation
  status: 'OPEN' | 'INVESTIGATING' | 'CLOSED' | 'FALSE_POSITIVE';
}

export interface Transaction {
  id: string;
  refId?: string;
  date: string;
  amount: number;
  currency: string;
  sender: string;
  receiver: string;
  type: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED' | 'FLAGGED';
  commission?: number;
  splits?: Array<{ target: string; amount: number; ratio?: number; type?: string }>;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface DataSource {
  id: string;
  name: string;
  type: 'API' | 'SFTP' | 'UPLOAD';
  status: 'ACTIVE' | 'ERROR' | 'PENDING';
  lastSync: string;
  config?: Record<string, any>;
  api_key?: string;
  schema_type: 'RELATIONAL' | 'JSON';
}

export interface ExportRecord {
  id: string;
  date: string;
  type: string;
  status: 'READY' | 'PROCESSING';
  requestedBy: string;
}

export type PricingPlan = 'foundation' | 'operational' | 'intelligence' | 'sovereign' | null;
