import axios from 'axios';
import { supabase } from '../lib/supabase';

const API_URL = import.meta.env.VITE_API_URL || '';

// Create axios instance
export const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
    timeout: 60000, // 60s timeout
});

// Request interceptor - Add auth token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - Handle errors
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // Ignore 401s from login endpoints (let the components handle invalid credentials)
        if (error.config && (
            error.config.url?.includes('/auth/login') ||
            error.config.url?.includes('/auth/social-login')
        )) {
            return Promise.reject(error);
        }

        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            // Clear App specific state to prevent infinite reload loops
            localStorage.removeItem('app_viewState');
            localStorage.removeItem('app_user');
            localStorage.removeItem('app_activeTab');

            // Dispatch a custom event so App.tsx can react without a hard reload
            window.dispatchEvent(new Event('auth:unauthorized'));
        }
        return Promise.reject(error);
    }
);

// API Services
export const authAPI = {
    login: async (email: string, password: string, rememberMe: boolean = false) => {
        try {
            console.log('=== SUPABASE LOGIN ===');

            // 1. Supabase Auth Login
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;
            if (!data.session) throw new Error('Login failed: No session returned');

            const access_token = data.session.access_token;

            // 2. Fetch user profile from our backend
            // Our backend will now verify the Supabase JWT
            const userResponse = await apiClient.get('/v1/auth/me', {
                headers: { Authorization: `Bearer ${access_token}` }
            });
            const user = userResponse.data;

            // 3. Store Session
            localStorage.setItem('auth_token', access_token);
            localStorage.setItem('user', JSON.stringify(user));

            return { token: access_token, user };
        } catch (error: any) {
            console.error('=== LOGIN ERROR ===', error.message);
            // Clear any partial data
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            throw error;
        }
    },

    register: async (data: any) => {
        try {
            console.log('=== SUPABASE REGISTER ===');

            // 1. Supabase Auth Sign Up
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
                options: {
                    data: {
                        first_name: data.firstName,
                        last_name: data.lastName,
                        company: data.company,
                        sector: data.sector,
                    }
                }
            });

            if (authError) throw authError;

            // 2. Sync with our Backend (Create UserAccount)
            const payload = {
                email: data.email,
                password: data.password || 'SocialLogin123!',
                tenant_id: data.company.replace(/\s+/g, '_').toUpperCase(),
                company_name: data.company,
                name: `${data.firstName} ${data.lastName}`,
                sector: data.sector,
                phone: data.phone,
                job_title: data.jobTitle,
                department: data.department,
                website: data.website,
                country: data.country,
                monthly_volume: data.monthlyVolume,
                base_currency: data.baseCurrency,
                recon_currencies: data.reconCurrencies,
                company_size: data.companySize,
                address: data.address,
                referral_source: data.referralSource,
                use_case: data.useCase,
                supabase_id: authData.user?.id
            };

            const response = await apiClient.post('/v1/auth/register', payload);

            if (authData.session) {
                const access_token = authData.session.access_token;
                localStorage.setItem('auth_token', access_token);

                const userResponse = await apiClient.get('/v1/auth/me');
                const user = userResponse.data;
                localStorage.setItem('user', JSON.stringify(user));

                return { token: access_token, user };
            } else {
                return { requires_verification: true, message: 'Please check your email to verify your account.' };
            }
        } catch (error: any) {
            console.error('=== REGISTRATION ERROR ===', error.message);
            throw error;
        }
    },

    socialLogin: async (provider: 'google' | 'github') => {
        try {
            console.log(`=== SUPABASE SOCIAL LOGIN (${provider}) ===`);
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider,
                options: {
                    redirectTo: window.location.origin
                }
            });

            if (error) throw error;
            return data;
        } catch (error: any) {
            console.error('=== SOCIAL LOGIN ERROR ===', error.message);
            throw error;
        }
    },

    verifyMfa: async (mfaToken: string, code: string) => {
        const response = await apiClient.post('/v1/auth/mfa/verify', { mfa_token: mfaToken, code });
        const { access_token } = response.data;

        localStorage.setItem('auth_token', access_token);
        const userResponse = await apiClient.get('/v1/auth/me');
        const user = userResponse.data;
        localStorage.setItem('user', JSON.stringify(user));

        return { token: access_token, user };
    },

    logout: async () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
    },

    forgotPassword: async (email: string) => {
        const response = await apiClient.post('/v1/auth/forgot-password', { email });
        return response.data;
    },
    resetPassword: async (token: string, newPassword: string) => {
        const response = await apiClient.post('/v1/auth/reset-password', { token, new_password: newPassword });
        return response.data;
    },
    getProfile: async () => {
        const response = await apiClient.get('/v1/auth/me');
        return response.data;
    },

    healthCheck: async () => {
        return apiClient.get('/health');
    },

    updateProfile: async (data: any) => {
        const response = await apiClient.put('/v1/auth/me', data);
        return response.data;
    },

    getMFASetup: async () => {
        const response = await apiClient.get('/v1/auth/mfa/setup');
        return response.data;
    },

    enableMFA: async (code: string) => {
        const response = await apiClient.post('/v1/auth/mfa/enable', { code });
        return response.data;
    },

    completeInvite: async (data: any) => {
        const response = await apiClient.post('/v1/auth/invite/accept', data);

        // Handle token storage similar to login
        if (response.data.access_token) {
            localStorage.setItem('auth_token', response.data.access_token);
            const userResponse = await apiClient.get('/v1/auth/me');
            const user = userResponse.data;
            localStorage.setItem('user', JSON.stringify(user));
            return { token: response.data.access_token, user };
        }
        return response.data;
        return response.data;
    },

    verifyEmail: async (token: string) => {
        const response = await apiClient.post('/v1/auth/verify-email', { token });

        // Handle token storage similar to login
        if (response.data.access_token) {
            localStorage.setItem('auth_token', response.data.access_token);
            const userResponse = await apiClient.get('/v1/auth/me');
            const user = userResponse.data;
            localStorage.setItem('user', JSON.stringify(user));
            return { token: response.data.access_token, user };
        }
        return response.data;
    }
};

export const transformationAPI = {
    getStats: async () => {
        const response = await apiClient.get('/v1/processing/transformation/stats');
        return response.data;
    },
    getRules: async () => {
        const response = await apiClient.get('/v1/processing/transformation/rules');
        return response.data;
    },
    executeTransformation: async (payload: any) => {
        const response = await apiClient.post('/v1/processing/transformation/simulate', payload);
        return response.data;
    }
};


export const verificationAPI = {
    verifyDetails: async () => {
        // Verify user session and tenant status
        const response = await apiClient.get('/v1/auth/me');
        return { valid: true, user: response.data };
    }
};

export const onboardingAPI = {
    initialize: async () => {
        // Initialize tenant environment (e.g. set status to ACTIVE)
        const response = await apiClient.put('/v1/tenant/info', { status: 'ACTIVE' });
        return response.data;
    }
};

export const dashboardAPI = {
    // Get all overview data in one call
    getOverview: async (period: '1h' | '24h' | '7d' | '30d' = '24h') => {
        const response = await apiClient.get('/v1/dashboard/overview', { params: { period } });
        return response.data;
    },

    // Get basic stats
    getStats: async () => {
        const response = await apiClient.get('/v1/dashboard/stats');
        return response.data;
    },

    getTenantResources: async () => {
        const response = await apiClient.get('/v1/dashboard/tenant/resources');
        return response.data;
    },

    getTenantInfo: async () => {
        const response = await apiClient.get('/v1/tenant/info');
        return response.data;
    },

    updateTenantInfo: async (updates: any) => {
        const response = await apiClient.put('/v1/tenant/info', updates);
        return response.data;
    },

    // Get anomalies/alerts
    getAnomalies: async (limit: number = 10, severity?: string) => {
        const params: any = { limit };
        if (severity) params.severity = severity;
        const response = await apiClient.get('/v1/dashboard/anomalies', { params });
        return response.data;
    },

    // Get time series data for charts
    getTimeSeries: async (period: '1h' | '24h' | '7d' | '30d' = '24h') => {
        const response = await apiClient.get('/v1/dashboard/timeseries', {
            params: { period }
        });
        return response.data;
    },

    // Get top entities
    getTopEntities: async (limit: number = 10) => {
        const response = await apiClient.get('/v1/dashboard/top-entities', {
            params: { limit }
        });
        return response.data;
    },

    // Get system health
    getSystemHealth: async () => {
        const response = await apiClient.get('/v1/dashboard/system-health');
        return response.data;
    },

    // Get activity feed
    getActivityFeed: async (limit: number = 20) => {
        const response = await apiClient.get('/v1/dashboard/activity-feed', { params: { limit } });
        return response.data;
    },
    getRegionalTelemetry: async () => {
        const response = await apiClient.get('/v1/dashboard/detect/telemetry');
        return response.data;
    },

    // Neural Dashboard
    getLearnStats: async () => {
        const response = await apiClient.get('/v1/dashboard/learn/stats');
        return response.data;
    },

    promoteModel: async () => {
        const response = await apiClient.post('/v1/dashboard/learn/promote');
        return response.data;
    },
    getGraphIntelligence: async () => {
        const response = await apiClient.get('/v1/dashboard/learn/graph');
        return response.data;
    },

    getSecurityPolicies: async () => {
        const response = await apiClient.get('/v1/dashboard/security/policies');
        return response.data;
    },

    getModelHealth: async () => {
        const response = await apiClient.get('/v1/dashboard/learn/health');
        return response.data;
    },

    // Trigger retraining
    triggerRetrain: async () => {
        const response = await apiClient.post('/v1/dashboard/learn/retrain');
        return response.data;
    },

    // Run hyperparameter simulation
    triggerSimulation: async (params: any) => {
        const response = await apiClient.post('/v1/dashboard/learn/simulate', params);
        return response.data;
    },

    commitSimulation: async (params: any) => {
        const response = await apiClient.post('/v1/dashboard/learn/commit', params);
        return response.data;
    },

    // Decision Intelligence & XAI
    getExplanation: async (eventId: string, context: string = 'fintech') => {
        const response = await apiClient.get(`/v1/dashboard/explain/${eventId}`, { params: { context } });
        return response.data;
    },

    getPrescriptions: async (context: string = 'fintech') => {
        const response = await apiClient.get('/v1/dashboard/prescribe', { params: { context } });
        return response.data;
    },

    runSimulation: async (config: { scenario: string, load_factor: number, noise_factor: number }, context: string = 'fintech') => {
        const response = await apiClient.post('/v1/dashboard/simulate', config, { params: { context } });
        return response.data;
    },

    getPredictiveInsights: async () => {
        const response = await apiClient.get('/v1/dashboard/predictive');
        return response.data;
    },

    getPrognosticData: async () => {
        const response = await apiClient.get('/v1/dashboard/prognostic');
        return response.data;
    }
};

export const ingestAPI = {
    getBatches: async () => {
        const response = await apiClient.get('/v1/dashboard/ingest/batches');
        return response.data;
    },
    getDatasets: async () => {
        const response = await apiClient.get('/v1/datasets');
        return response.data;
    },
    getBatchDetails: async (batchId: string) => {
        const response = await apiClient.get(`/v1/dashboard/ingest/batches/${batchId}`);
        return response.data;
    },
    toggleSystem: async (paused: boolean) => {
        const response = await apiClient.post('/v1/dashboard/ingest/toggle', { paused });
        return response.data;
    },
    analyzeFile: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await apiClient.post('/v1/ingest/analyze', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            },
            timeout: 0 // No timeout for large uploads
        });
        return response.data;
    },
    getAnalysisStatus: async (analysisId: string) => {
        const response = await apiClient.get(`/v1/ingest/analyze/${analysisId}/status`);
        return response.data;
    },
    cancelAnalysisSession: async (analysisId: string) => {
        const response = await apiClient.delete(`/v1/ingest/analyze/${analysisId}`);
        return response.data;
    },

    // Search within a temp analysis session
    searchAnalysisSession: async (analysisId: string, query: string, limit = 50, offset = 0, sheet_idx = 0) => {
        const response = await apiClient.get(`/v1/ingest/analyze/${analysisId}/search`, {
            params: { query, limit, offset, sheet_idx },
            timeout: 0 // Allow time for large-scale simulation processing
        });
        return response.data;
    },

    triggerSimulation: async (params: any) => {
        const response = await apiClient.post('/v1/dashboard/ingest/simulate', params);
        return response.data;
    },
    uploadFiles: async (formData: FormData, onProgress?: (percent: number) => void) => {
        // Orchestrates the creation of a dataset and subsequent file uploads
        const files = formData.getAll('files') as File[];
        const datasetName = formData.get('dataset_name') as string;
        const tagMethod = formData.get('tag_method');
        const customTag = formData.get('custom_tag');
        const fileConfigsStr = formData.get('file_configs') as string;
        const fileConfigs = fileConfigsStr ? JSON.parse(fileConfigsStr) : [];

        // 1. Create Dataset Container
        const sourceType = files.length === 1 ? (fileConfigs[0]?.type || 'transaction') : 'MIXED';

        const datasetPayload = {
            name: datasetName || (files.length === 1 ? files[0].name : `Upload ${new Date().toISOString()}`),
            type: files.length > 1 ? 'GROUP' : 'SINGLE',
            source_type: sourceType,
            tag_id: tagMethod === 'manual' ? customTag : `AUTO-${Date.now()}`,
            files: [], // Will be populated by backend on upload
            status: "Pending" // Initial status
        };

        let datasetId: string | null = null;
        try {
            const dataset = await datasetsAPI.createDataset(datasetPayload);
            datasetId = dataset.dataset_id;

            // 2. Upload Each File
            // Track progress for each file
            const totalFiles = files.length;
            const progressMap = new Array(totalFiles).fill(0);

            const updateGlobalProgress = () => {
                if (!onProgress) return;
                const totalProgress = progressMap.reduce((a, b) => a + b, 0) / totalFiles;
                onProgress(Math.round(totalProgress));
            };

            const uploadPromises = files.map((file, idx) => {
                const fileFormData = new FormData();
                fileFormData.append('file', file);

                // Attach Metadata / Roles
                const config = fileConfigs[idx] || {};
                if (config.role_category) fileFormData.append('role_category', config.role_category);
                if (config.role_type) fileFormData.append('role_type', config.role_type);
                if (config.role_subtype) fileFormData.append('role_subtype', config.role_subtype);
                if (config.sheet_name) fileFormData.append('sheet_name', config.sheet_name);
                if (config.skipRows !== undefined) fileFormData.append('skip_rows', config.skipRows.toString());
                fileFormData.append('source_type', config.role_type || config.type || 'transaction');

                return apiClient.post(`/v1/datasets/${datasetId}/files`, fileFormData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                    timeout: 0, // Infinite timeout for uploads
                    onUploadProgress: (progressEvent) => {
                        if (progressEvent.total) {
                            const percent = (progressEvent.loaded / progressEvent.total) * 100;
                            progressMap[idx] = percent;
                            updateGlobalProgress();
                        }
                    }
                });
            });

            await Promise.all(uploadPromises);

            return { status: "success", message: "Files uploaded successfully", dataset_id: datasetId };
        } catch (error) {
            console.error("Upload Sequence Failed", error);
            // Rollback: Delete the partially created dataset
            if (datasetId) {
                console.warn(`Rolling back dataset ${datasetId} due to upload failure.`);
                try {
                    await datasetsAPI.deleteDataset(datasetId);
                } catch (rollbackError) {
                    console.error("Rollback failed", rollbackError);
                }
            }
            throw error;
        }
    },
    uploadFile: async (tenantId: string, sourceId: string, file: File, flowDirection: 'INFLOW' | 'OUTFLOW' | 'MIXED' = 'MIXED', defaultCurrency: string = 'USD') => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('flow_direction', flowDirection);
        formData.append('default_currency', defaultCurrency);

        // Corrected URL to match backend: /ingest/upload/{tenant_id}/{source_id}
        const response = await apiClient.post(`/v1/ingest/upload/${tenantId}/${sourceId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    // New Persistence Methods
    getAnalysisSessions: async () => {
        const response = await apiClient.get('/v1/ingest/analyze/sessions');
        return response.data;
    },
    commitAnalysisSession: async (analysisId: string, sourceId: string, cleaningRules: any, flowDirection: 'INFLOW' | 'OUTFLOW' | 'MIXED' = 'MIXED', defaultCurrency: string = 'USD') => {
        const response = await apiClient.post(`/v1/ingest/commit/${analysisId}`, {
            source_id: sourceId,
            flow_direction: flowDirection,
            default_currency: defaultCurrency,
            cleaning_rules: cleaningRules
        });
        return response.data;
    },

    getTaskStatus: async (taskId: string) => {
        const response = await apiClient.get(`/v1/ingest/status/${taskId}`);
        return response.data;
    },
    getSourceStats: async (sourceId: string) => {
        const response = await apiClient.get(`/v1/ingest/source/${sourceId}/stats`);
        return response.data;
    },
    getDriftAlerts: async () => {
        const response = await apiClient.get('/v1/ingestion/drift/alerts');
        return response.data;
    },
    resolveDrift: async (alertId: string, action: 'ACCEPT' | 'REJECT') => {
        const response = await apiClient.post(`/v1/ingestion/drift/resolve/${alertId}`, null, {
            params: { action }
        });
        return response.data;
    }
};

export const exportAPI = {
    exportTransactions: async (scope: any) => {
        const response = await apiClient.post('/v1/export/transactions/direct', { scope }, { responseType: 'blob' });
        return response.data;
    },
    exportAnomalies: async (scope: any) => {
        const response = await apiClient.post('/v1/export/anomalies/direct', { scope }, { responseType: 'blob' });
        return response.data;
    },
    exportRecon: async (scope: any) => {
        const response = await apiClient.post('/v1/export/recon/direct', { scope }, { responseType: 'blob' });
        return response.data;
    },
    exportAudit: async (scope: any) => {
        const response = await apiClient.post('/v1/export/audit/direct', { scope }, { responseType: 'blob' });
        return response.data;
    },
};





export const sourcesAPI = {
    getSources: async () => {
        const response = await apiClient.get('/v1/sources');
        return response.data;
    },
    getArchivedSources: async () => {
        const response = await apiClient.get('/v1/sources/archived');
        return response.data;
    },
    createSource: async (
        name: string,
        type: string,
        config: any,
        schema_type: string = 'RELATIONAL',
        source_type: string = 'TRANSACTION',
        field_mapping: any = {},
        automation_config: any = { strategy: 'WEBHOOK', schedule: null },
        pipeline_config: any = { stages: { reception: true, cleaning: true, validation: true, gatekeeper: true, persistence: true } },
        category: string = 'UNASSIGNED'
    ) => {
        const response = await apiClient.post('/v1/sources', {
            name, type, config, schema_type, source_type, field_mapping,
            automation_config, pipeline_config, category
        });
        return response.data;
    },
    updateSource: async (
        id: string,
        name: string,
        type: string,
        config: any,
        schema_type: string = 'RELATIONAL',
        source_type: string = 'TRANSACTION',
        field_mapping: any = {},
        automation_config?: any,
        pipeline_config?: any,
        is_active: boolean = true,
        category: string = 'UNASSIGNED'
    ) => {
        const response = await apiClient.put(`/v1/sources/${id}`, {
            name, type, config, schema_type, source_type, field_mapping,
            automation_config, pipeline_config, is_active, category
        });
        return response.data;
    },

    deleteSource: async (id: string, strategy: string = 'SOFT') => {
        const response = await apiClient.delete(`/v1/sources/${id}`, { params: { strategy } });
        return response.data;
    },
    toggleSource: async (id: string) => {
        const response = await apiClient.patch(`/v1/sources/${id}/toggle`);
        return response.data;
    },
    getCanonicalSchema: async () => {
        const response = await apiClient.get('/v1/ingestion/canonical-schema');
        return response.data;
    },
    getAdapterSchema: async (type: string, sourceId?: string, config?: any) => {
        const params: any = { type };
        if (sourceId) params.source_id = sourceId;

        if (config) {
            // Use POST if we have a direct config payload (for discovery on unsaved items)
            const response = await apiClient.post(`/v1/ingestion/adapter-schema`, { config }, { params });
            return response.data;
        }

        const response = await apiClient.get(`/v1/ingestion/adapter-schema`, { params });
        return response.data;
    },
    getGatewayMetrics: async () => {
        const response = await apiClient.get('/v1/gateway/metrics');
        return response.data;
    },
    getSourceHealth: async (id: string) => {
        const response = await apiClient.get(`/v1/sources/${id}/health`);
        return response.data;
    }
};


export const ingestionAPI = {
    getEvents: async (limit: number = 50, status?: string, startTime?: string, endTime?: string) => {
        const params: any = { limit };
        if (status) params.status = status;
        if (startTime) params.start_time = startTime;
        if (endTime) params.end_time = endTime;
        const response = await apiClient.get('/v1/ingestion/events', { params });
        return response.data;
    },
    retryTransaction: async (traceId: string, payload?: any) => {
        const response = await apiClient.post(`/v1/ingestion/retry/${traceId}`, payload);
        return response.data;
    },
    getCleanData: async (limit: number = 100, offset: number = 0, filters: any = {}) => {
        const response = await apiClient.get('/v1/ingestion/clean-data', {
            params: { limit, offset, ...filters }
        });
        return response.data;
    },
    getCredentials: async () => {
        const response = await apiClient.get('/v1/ingestion/credentials');
        return response.data;
    },
    createCredential: async (sourceId: string) => {
        const response = await apiClient.post('/v1/ingestion/credentials', { source_id: sourceId });
        return response.data;
    },
    revokeCredential: async (credId: string) => {
        const response = await apiClient.delete(`/v1/ingestion/credentials/${credId}`);
        return response.data;
    }
};

export const usersAPI = {
    getUsers: async () => {
        const response = await apiClient.get('/v1/users');
        return response.data;
    },
    approveUser: async (userId: string, customId: string) => {
        const response = await apiClient.put(`/v1/users/${userId}/approve`, { custom_id: customId });
        return response.data;
    },
    deleteUser: async (userId: string) => {
        const response = await apiClient.delete(`/v1/users/${userId}`);
        return response.data;
    },
    inviteUser: async (email: string) => {
        const response = await apiClient.post('/v1/users/invite', { email });
        return response.data;
    }
};

export const auditAPI = {
    getLogs: async (filters: { limit?: number, user_id?: string, action?: string, start_date?: string, end_date?: string } = {}) => {
        const { limit = 50, ...rest } = filters;
        const response = await apiClient.get('/v1/audit/logs', { params: { limit, ...rest } });
        return response.data;
    },
    getStats: async () => {
        const response = await apiClient.get('/v1/audit/stats');
        return response.data;
    },
    getCompliance: async () => {
        const response = await apiClient.get('/v1/audit/compliance');
    }
};

export const complianceAPI = {
    getPolicies: async (filters: { category?: string, status?: string } = {}) => {
        const response = await apiClient.get('/v1/compliance/policies', { params: filters });
        return response.data;
    },
    createPolicy: async (policy: any) => {
        const response = await apiClient.post('/v1/compliance/policies', policy);
        return response.data;
    },
    updatePolicy: async (id: string, updates: any) => {
        const response = await apiClient.put(`/v1/compliance/policies/${id}`, updates);
        return response.data;
    },
    getEvidence: async (sectionId?: string) => {
        const params = sectionId ? { section_id: sectionId } : {};
        const response = await apiClient.get('/v1/compliance/evidence', { params });
        return response.data;
    },
    createEvidence: async (evidence: any) => {
        const response = await apiClient.post('/v1/compliance/evidence', evidence);
        return response.data;
    },
    updateEvidence: async (id: string, updates: any) => {
        const response = await apiClient.put(`/v1/compliance/evidence/${id}`, updates);
        return response.data;
    },
    getReports: async (type?: string) => {
        const params = type ? { type } : {};
        const response = await apiClient.get('/v1/compliance/reports', { params });
        return response.data;
    },
    getGrants: async () => {
        const response = await apiClient.get('/v1/compliance/grants');
        return response.data;
    },
    createGrant: async (grant: any) => {
        const response = await apiClient.post('/v1/compliance/grants', grant);
        return response.data;
    },
    revokeGrant: async (id: string) => {
        const response = await apiClient.delete(`/v1/compliance/grants/${id}`);
        return response.data;
    },
    getComplianceAuditLogs: async (limit: number = 50, action?: string) => {
        const params: any = { limit, exclude_system: true };
        if (action) params.action = action;
        const response = await apiClient.get('/v1/compliance/audit-logs', { params });
        return response.data;
    }
};

export const reconAPI = {
    getJobs: async () => {
        const response = await apiClient.get('/v1/recon/jobs');
        return response.data;
    },
    getTransactions: async () => {
        const response = await apiClient.get('/v1/recon/transactions');
        return response.data;
    },
    getSummary: async () => {
        const response = await apiClient.get('/v1/recon/summary');
        return response.data;
    },
    getTrend: async () => {
        const response = await apiClient.get('/v1/recon/trend');
        return response.data;
    },
    syncSources: async () => {
        const response = await apiClient.post('/v1/recon/sync');
        return response.data;
    },
    verifyBatch: async (batchId: string, expectedTotal: number, expectedCount: number) => {
        const response = await apiClient.post('/v1/recon/verify-batch', {
            batchId, expectedTotal, expectedCount
        });
        return response.data;
    },
    triggerMatch: async () => {
        const response = await apiClient.post('/v1/recon/match', {});
        return response.data;
    },
    runReconOnDataset: async (ruleSetId: string, datasetId: string) => {
        const response = await apiClient.post(`/v1/recon/run/${ruleSetId}`, { dataset_id: datasetId });
        return response.data;
    },
    resolveTransaction: async (txId: string, action: string, reason: string, edits?: { amount?: number, source?: string, currency?: string }) => {
        const payload = { action, reason, ...edits };
        const response = await apiClient.post(`/v1/recon/transactions/${txId}/resolve`, payload);
        return response.data;
    },
    retryTransaction: async (txId: string) => {
        const response = await apiClient.post(`/v1/recon/transactions/${txId}/retry`);
        return response.data;
    },

    // Rule Management
    getRuleSets: async (type?: 'API' | 'FILE') => {
        const params = type ? { recon_type: type } : {};
        const response = await apiClient.get('/v1/recon/rule-sets', { params });
        return response.data;
    },
    createRuleSet: async (data: any) => {
        console.log('RECON API: createRuleSet called with:', data);
        console.log('RECON API: baseURL is:', apiClient.defaults.baseURL);
        const response = await apiClient.post('/v1/recon/rule-sets', data);
        console.log('RECON API: createRuleSet response:', response.data);
        return response.data;
    },
    getRuleSetDetails: async (setId: string) => {
        const response = await apiClient.get(`/v1/recon/rule-sets/${setId}`);
        return response.data;
    },
    addRule: async (setId: string, ruleData: any) => {
        const response = await apiClient.post(`/v1/recon/rule-sets/${setId}/rules`, ruleData);
        return response.data;
    },
    deleteRule: async (ruleId: string) => {
        const response = await apiClient.delete(`/v1/recon/rules/${ruleId}`);
        return response.data;
    },
    updateRule: async (ruleId: string, ruleData: any) => {
        const response = await apiClient.put(`/v1/recon/rules/${ruleId}`, ruleData);
        return response.data;
    },
    updateRuleSet: async (setId: string, data: any) => {
        const response = await apiClient.put(`/v1/recon/rule-sets/${setId}`, data);
        return response.data;
    },
    deleteRuleSet: async (setId: string) => {
        const response = await apiClient.delete(`/v1/recon/rule-sets/${setId}`);
        return response.data;
    },

    // Exception & AI Suggestions
    getExceptions: async () => {
        const response = await apiClient.get('/v1/recon/exceptions');
        return response.data;
    },
    resolveException: async (exceptionId: string, action: string, data: any) => {
        const response = await apiClient.post(`/v1/recon/exceptions/${exceptionId}/resolve`, {
            action,
            resolution_data: data
        });
        return response.data;
    }
};

export const investigationAPI = {
    getCases: async (status?: string, priority?: string) => {
        const params: any = {};
        if (status) params.status = status;
        if (priority) params.priority = priority;
        const response = await apiClient.get('/v1/cases', { params });
        return response.data;
    },
    getCase: async (caseId: string) => {
        const response = await apiClient.get(`/v1/cases/${caseId}`);
        return response.data;
    },
    createCase: async (payload: { title: string, description: string, priority: string, evidence_ids?: string[] }) => {
        const response = await apiClient.post('/v1/cases', payload);
        return response.data;
    },
    assignCase: async (caseId: string, assignedTo: string) => {
        const response = await apiClient.put(`/v1/cases/${caseId}/assign`, { assigned_to: assignedTo });
        return response.data;
    },
    addComment: async (caseId: string, content: string) => {
        const response = await apiClient.post(`/v1/cases/${caseId}/comments`, { content });
        return response.data;
    },
    getComments: async (caseId: string) => {
        const response = await apiClient.get(`/v1/cases/${caseId}/comments`);
        return response.data;
    },
    updateStatus: async (id: string, status: string) => {
        // Backend assign/status workaround
        const response = await apiClient.put(`/v1/cases/${id}/status`, { status });
        return response.data;
    }
};

export const exportsAPI = {
    getJobs: async () => {
        const response = await apiClient.get('/v1/export/jobs');
        return response.data;
    },
    createExport: async (config: any) => {
        const response = await apiClient.post('/v1/export/transactions', { scope: config });
        return response.data;
    }
};

export const healthAPI = {
    check: async () => {
        const response = await apiClient.get('/health');
        return response.data;
    },
    getIntegrationHealth: async () => {
        const response = await apiClient.get('/v1/health/integrations');
        return response.data;
    },
    getSystemHealth: async () => {
        const response = await apiClient.get('/v1/health/system');
        return response.data;
    },
    triggerCheck: async () => {
        const response = await apiClient.post('/v1/health/trigger');
        return response.data;
    }
};

export const pricingAPI = {
    getPlans: async () => {
        const response = await apiClient.get('/v1/pricing/plans');
        return response.data;
    },

    getPlan: async (planId: string) => {
        const response = await apiClient.get(`/v1/pricing/plans/${planId}`);
        return response.data;
    }
};

export const subscriptionAPI = {
    create: async (planId: string, billingCycle: string = 'monthly', paymentMethod?: string) => {
        const response = await apiClient.post('/v1/subscription/create', {
            plan_id: planId,
            billing_cycle: billingCycle,
            payment_method: paymentMethod
        });
        return response.data;
    },

    getStatus: async () => {
        const response = await apiClient.get('/v1/subscription/status');
        return response.data;
    },

    cancel: async () => {
        const response = await apiClient.post('/v1/subscription/cancel');
        return response.data;
    },

    getPaymentHistory: async () => {
        const response = await apiClient.get('/v1/subscription/payments');
        return response.data;
    },

    // Payment methods
    initializePayment: async (provider: 'paystack' | 'flutterwave', subscriptionId: string, callbackUrl: string) => {
        const response = await apiClient.post('/v1/payment/initialize', {
            provider,
            subscription_id: subscriptionId,
            callback_url: callbackUrl
        });
        return response.data;
    },

    verifyPayment: async (provider: 'paystack' | 'flutterwave', reference: string) => {
        const response = await apiClient.post('/v1/payment/verify', {
            provider,
            reference
        });
        return response.data;
    }
};


export const systemAPI = {
    runDiagnostics: async () => {
        const response = await apiClient.post('/v1/health/trigger');
        return response.data;
    },
    clearCache: async () => {
        const response = await apiClient.post('/v1/health/cache/clear');
        return response.data;
    },
    triggerSync: async () => {
        const response = await apiClient.post('/v1/recon/sync');
        return response.data;
    }
};

export const notificationsAPI = {
    getNotifications: async () => {
        const response = await apiClient.get('/v1/notifications');
        return response.data;
    },
    markRead: async (id: string) => {
        const response = await apiClient.put(`/v1/notifications/${id}/read`);
        return response.data;
    },
    markAllRead: async () => {
        const response = await apiClient.put('/v1/notifications/read-all');
        return response.data;
    }
};

export const dataPrepAPI = {
    getRules: async () => {
        const response = await apiClient.get('/v1/data-prep/rules');
        return response.data;
    },
    createRule: async (rule: any) => {
        const response = await apiClient.post('/v1/data-prep/rules', rule);
        return response.data;
    },
    updateRule: async (ruleId: string, rule: any) => {
        const response = await apiClient.put(`/v1/data-prep/rules/${ruleId}`, rule);
        return response.data;
    },
    toggleRule: async (ruleId: string) => {
        const response = await apiClient.post(`/v1/data-prep/rules/toggle/${ruleId}`);
        return response.data;
    },
    dryRun: async (inputData: string) => {
        const response = await apiClient.post('/v1/data-prep/dry-run', { input_data: inputData });
        return response.data;
    },
    getMetrics: async () => {
        const response = await apiClient.get('/v1/data-prep/metrics');
        return response.data;
    },
    getLogs: async () => {
        const response = await apiClient.get('/v1/data-prep/logs');
        return response.data;
    }
};

export const datasetsAPI = {
    deleteDataset: async (id: string, cleanupMode: string = 'WIPE') => {
        const response = await apiClient.delete(`/v1/datasets/${id}`, { params: { cleanup_mode: cleanupMode } });
        return response.data;
    },
    getDatasets: async () => {
        const response = await apiClient.get('/v1/datasets');
        return response.data;
    },
    createDataset: async (dataset: any) => {
        const response = await apiClient.post('/v1/datasets', dataset);
        return response.data;
    },
    updateDataset: async (id: string, updates: any) => {
        const response = await apiClient.put(`/v1/datasets/${id}`, updates);
        return response.data;
    },
    uploadDatasetFile: async (datasetId: string, formData: FormData) => {
        const response = await apiClient.post(`/v1/datasets/${datasetId}/files`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },
    ingestDataset: async (id: string) => {
        const response = await apiClient.post(`/v1/datasets/${id}/ingest`);
        return response.data;
    },
    getDataset: async (id: string) => {
        const response = await apiClient.get(`/v1/datasets/${id}`);
        return response.data;
    },
    initWorkspace: async (payload: { dataset_id: string, file_id?: string, file_path: string, sheet_name?: string }) => {
        const response = await apiClient.post('/v1/workspace/init', payload);
        return response.data;
    },
    applyOperation: async (sessionId: string, operation: any) => {
        const response = await apiClient.post(`/v1/workspace/${sessionId}/apply`, operation);
        return response.data;
    },
    finalizeWorkspace: async (sessionId: string) => {
        const response = await apiClient.post(`/v1/workspace/${sessionId}/finalize`);
        return response.data;
    },
    getWorkspaceCode: async (sessionId: string) => {
        const response = await apiClient.get(`/v1/workspace/${sessionId}/code`);
        return response.data;
    },
    undoWorkspaceOperation: async (sessionId: string) => {
        const response = await apiClient.post(`/v1/workspace/${sessionId}/undo`);
        return response.data;
    },
    getWorkspaceRows: async (sessionId: string, offset: number, limit: number) => {
        const response = await apiClient.get(`/v1/workspace/${sessionId}/rows`, { params: { offset, limit } });
        return response.data;
    }
};

export const analyticsAPI = {
    runQuery: async (query: string, limit: number = 100) => {
        const response = await apiClient.post('/v1/analytics/query', { query, limit });
        return response.data;
    },
    getSchema: async () => {
        const response = await apiClient.get('/v1/analytics/tables');
        return response.data;
    },
    getMetrics: async () => {
        const response = await apiClient.get('/v1/analytics/metrics');
        return response.data;
    },
    createMetric: async (data: any) => {
        const response = await apiClient.post('/v1/analytics/metrics', data);
        return response.data;
    },
    updateMetric: async (id: string, data: any) => {
        const response = await apiClient.put(`/v1/analytics/metrics/${id}`, data);
        return response.data;
    },
    deleteMetric: async (id: string) => {
        const response = await apiClient.delete(`/v1/analytics/metrics/${id}`);
        return response.data;
    },
    getMetricData: async (id: string, limit: number = 50) => {
        const response = await apiClient.get(`/v1/analytics/metrics/${id}/data`, { params: { limit } });
        return response.data;
    },
    getDashboards: async () => {
        const response = await apiClient.get('/v1/analytics/dashboards');
        return response.data;
    },
    getDashboard: async (id: string) => {
        const response = await apiClient.get(`/v1/analytics/dashboards/${id}`);
        return response.data;
    },
    createDashboard: async (data: any) => {
        const response = await apiClient.post('/v1/analytics/dashboards', data);
        return response.data;
    },
    updateDashboard: async (id: string, data: any) => {
        const response = await apiClient.put(`/v1/analytics/dashboards/${id}`, data);
        return response.data;
    },
    deleteDashboard: async (id: string) => {
        const response = await apiClient.delete(`/v1/analytics/dashboards/${id}`);
        return response.data;
    }
};

export const reportingAPI = {
    listSchedules: async () => {
        const response = await apiClient.get('/v1/reporting/schedules');
        return response.data;
    },
    createSchedule: async (data: any) => {
        const response = await apiClient.post('/v1/reporting/schedules', data);
        return response.data;
    },
    updateSchedule: async (id: string, data: any) => {
        const response = await apiClient.patch(`/v1/reporting/schedules/${id}`, data);
        return response.data;
    },
    deleteSchedule: async (id: string) => {
        const response = await apiClient.delete(`/v1/reporting/schedules/${id}`);
        return response.data;
    },
    listExecutions: async (reportId: string) => {
        const response = await apiClient.get(`/v1/reporting/executions/${reportId}`);
        return response.data;
    },
    listAllExecutions: async () => {
        const response = await apiClient.get('/v1/reporting/executions');
        return response.data;
    },
    triggerReport: async (reportId: string) => {
        const response = await apiClient.post(`/v1/reporting/schedules/${reportId}/run`);
        return response.data;
    },
    downloadReport: async (executionId: string) => {
        const response = await apiClient.get(`/v1/reporting/executions/${executionId}/download`, {
            responseType: 'blob'
        });
        return response.data;
    }
};

export const transactionsAPI = {
    getTransactions: async (params: {
        page: number,
        limit: number,
        search?: string,
        status?: string,
        minAmount?: number,
        startDate?: string,
        endDate?: string,
        sourceId?: string,
        minQuality?: number,
        maxQuality?: number,
        locationCountry?: string
    }) => {
        const payload = {
            page: params.page,
            limit: params.limit,
            search: params.search,
            status: params.status,
            min_amount: params.minAmount,
            start_date: params.startDate,
            end_date: params.endDate,
            source_id: params.sourceId,
            min_quality: params.minQuality,
            max_quality: params.maxQuality,
            location_country: params.locationCountry
        };
        const response = await apiClient.post('/v1/ingestion/transactions/search', payload);
        // Map backend response { data, total, page, limit } to what UI might expect if different, 
        // but looking at TransactionIntelligence.tsx, it expects { data: [], total: number } struct from response
        return response.data;
    },
    getTransactionDetail: async (traceId: string) => {
        const response = await apiClient.get(`/v1/ingestion/transactions/${traceId}`);
        return response.data;
    }
};

export const intelligenceAPI = {
    getFeedbackQueue: async (status: 'PENDING' | 'LEARNED' | 'DISMISSED' = 'PENDING') => {
        const response = await apiClient.get('/v1/intelligence/feedback/queue', { params: { status } });
        return response.data;
    },
    submitFeedback: async (eventId: string, data: { human_label: string, internal_notes?: string, status?: string }) => {
        const response = await apiClient.post(`/v1/intelligence/feedback/${eventId}`, data);
        return response.data;
    },
    getTransactionRisk: async (traceId: string) => {
        const response = await apiClient.get(`/v1/risk/transaction/${traceId}`);
        return response.data;
    },
    getHighRiskEntities: async (limit: number = 20) => {
        const response = await apiClient.get('/v1/risk/high-risk-entities', { params: { limit } });
        return response.data;
    }
};

export const securityAPI = {
    getStats: async () => {
        const response = await apiClient.get('/v1/security/stats');
        return response.data;
    },
    getThreatIntelligence: async () => {
        // Use filtered dedicated endpoint
        const response = await apiClient.get('/v1/security/suspicious-activity');
        return response.data;
    },
    getAuthEvents: async (limit: number = 50, user_id?: string) => {
        const params: any = { limit };
        if (user_id) params.user_id = user_id;
        const response = await apiClient.get('/v1/security/auth-events', { params });
        return response.data;
    },
    getSuspiciousActivity: async (limit: number = 20, severity?: string) => {
        const params: any = { limit };
        if (severity) params.severity = severity;
        const response = await apiClient.get('/v1/security/suspicious-activity', { params });
        return response.data;
    }
};


export const reportsAPI = {
    exportPdf: async (scope: { title: string, stats?: Record<string, any> }) => {
        const response = await apiClient.post('/v1/export/pdf/report', { scope }, {
            responseType: 'blob'
        });
        return response.data;
    }
};

// Extend existing user functionality if not fully covered
// We will add inviteUser to authAPI or standalone usersAPI if exists.
// Checking file... authAPI is usually at top. I'll add a new usersAPI object at bottom for now.

