import React, { useState, useEffect } from 'react';
import { ingestionAPI, sourcesAPI, apiClient } from '../../../services/api';
import { Key, Copy, Plus, Trash2, Shield, Eye, EyeOff, Terminal, BookOpen, AlertTriangle } from 'lucide-react';
import { Card } from '../../../components/ui/Card';

// Local UI Wrappers
const CardHeader = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`p-6 pb-0 ${className}`}>{children}</div>
);
const CardTitle = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <h3 className={`font-semibold leading-none tracking-tight ${className}`}>{children}</h3>
);
const CardDescription = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <p className={`text-sm text-muted-foreground mt-2 ${className}`}>{children}</p>
);
const CardContent = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`p-6 pt-0 ${className}`}>{children}</div>
);

interface Credential {
    cred_id: string;
    source_id: string;
    source_name: string;
    key_prefix: string;
    created_at: string;
    is_active: boolean;
    scopes: string[];
}

interface Source {
    id: string;
    name: string;
}

export const CanonicalDataAccess = () => {
    const [credentials, setCredentials] = useState<Credential[]>([]);
    const [sources, setSources] = useState<Source[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'read' | 'write'>('read');

    // Create Key State
    const [showCreate, setShowCreate] = useState(false);
    const [selectedSource, setSelectedSource] = useState('');
    const [newKey, setNewKey] = useState<string | null>(null);

    const loadData = async () => {
        try {
            setLoading(true);
            const [creds, srcs] = await Promise.all([
                ingestionAPI.getCredentials(),
                sourcesAPI.getSources()
            ]);
            setCredentials(creds);
            setSources(srcs);
        } catch (error) {
            console.error("Failed to load access data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCreateKey = async () => {
        if (!selectedSource) return;
        try {
            const result = await ingestionAPI.createCredential(selectedSource);
            setNewKey(result.key_value);
            loadData(); // Refresh list
        } catch (error) {
            console.error("Failed to create key", error);
        }
    };

    const handleRevoke = async (id: string) => {
        if (!confirm("Are you sure you want to revoke this key? Ingestion using this key will stop immediately.")) return;
        try {
            await ingestionAPI.revokeCredential(id);
            loadData();
        } catch (error) {
            console.error("Failed to revoke key", error);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        alert("Copied to clipboard!");
    };

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                        <Key className="w-6 h-6 text-indigo-600" />
                        Canonical Data Access
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Manage programmatic access to the platform for both Reading (Query) and Writing (Ingestion).
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1 w-fit">
                <button
                    onClick={() => setActiveTab('read')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'read'
                            ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm'
                            : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                        }`}
                >
                    Read Access (Query API)
                </button>
                <button
                    onClick={() => setActiveTab('write')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'write'
                            ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm'
                            : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                        }`}
                >
                    Write Access (Ingestion Keys)
                </button>
            </div>

            {activeTab === 'read' && (
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Canonical Data Query API</CardTitle>
                            <CardDescription>
                                Use the standard REST API to query cleaned, canonical transactions.
                                Access is governed by your user role and requires a Bearer Token.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="p-4 bg-slate-50 dark:bg-slate-900 border rounded-md font-mono text-sm">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-green-600 font-bold">GET</span>
                                        <span className="text-slate-500">https://api.henovate.com/v1/ingestion/clean-data</span>
                                    </div>
                                    <div className="text-slate-600 dark:text-slate-400">
                                        <span className="block text-slate-400"># Headers</span>
                                        Authorization: Bearer &lt;YOUR_ACCESS_TOKEN&gt;<br />
                                        Content-Type: application/json
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h4 className="text-sm font-medium">Quick Statistics</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="border p-3 rounded-md">
                                            <div className="text-sm text-slate-500">Rate Limit</div>
                                            <div className="font-semibold">100 req/min</div>
                                        </div>
                                        <div className="border p-3 rounded-md">
                                            <div className="text-sm text-slate-500">Data Latency</div>
                                            <div className="font-semibold">Real-time</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex gap-4">
                        <Card className="flex-1">
                            <CardHeader> <CardTitle className="text-sm">Python Example</CardTitle> </CardHeader>
                            <CardContent>
                                <pre className="text-xs bg-slate-950 text-slate-50 p-4 rounded overflow-x-auto">
                                    {`import requests

url = "https://api.henovate.com/v1/ingestion/clean-data"
headers = {
    "Authorization": "Bearer YOUR_TOKEN"
}

response = requests.get(url, headers=headers)
data = response.json()
print(f"Fetched {len(data)} records")`}
                                </pre>
                            </CardContent>
                        </Card>
                        <Card className="flex-1">
                            <CardHeader> <CardTitle className="text-sm">cURL Example</CardTitle> </CardHeader>
                            <CardContent>
                                <pre className="text-xs bg-slate-950 text-slate-50 p-4 rounded overflow-x-auto">
                                    {`curl -X GET "https://api.henovate.com/v1/ingestion/clean-data" \\
     -H "Authorization: Bearer YOUR_TOKEN" \\
     -H "Content-Type: application/json"`}
                                </pre>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}

            {activeTab === 'write' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-lg font-semibold">Active Ingestion Keys</h2>
                        <button
                            onClick={() => setShowCreate(!showCreate)}
                            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
                        >
                            <Plus className="w-4 h-4" />
                            Generate New Key
                        </button>
                    </div>

                    {newKey && (
                        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                            <div className="flex items-start gap-3">
                                <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                                <div className="flex-1">
                                    <h3 className="text-sm font-bold text-green-800 dark:text-green-300">New Key Generated</h3>
                                    <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                                        Please copy this key immediately. You will not be able to see it again.
                                    </p>
                                    <div className="mt-3 flex items-center gap-2">
                                        <code className="bg-white dark:bg-slate-950 px-3 py-2 rounded border border-green-200 dark:border-green-800 font-mono text-sm flex-1">
                                            {newKey}
                                        </code>
                                        <button onClick={() => copyToClipboard(newKey)} className="p-2 hover:bg-green-100 dark:hover:bg-green-800 rounded">
                                            <Copy className="w-4 h-4 text-green-700" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {showCreate && !newKey && (
                        <Card className="border-indigo-200 bg-indigo-50/50 dark:border-indigo-900 dark:bg-indigo-900/10">
                            <CardHeader><CardTitle className="text-base">Configure New Credential</CardTitle></CardHeader>
                            <CardContent>
                                <div className="flex items-end gap-4">
                                    <div className="flex-1 space-y-2">
                                        <label className="text-sm font-medium">Select Source</label>
                                        <select
                                            className="w-full p-2 rounded-md border text-sm"
                                            value={selectedSource}
                                            onChange={(e) => setSelectedSource(e.target.value)}
                                        >
                                            <option value="">-- Select an active source --</option>
                                            {sources.map(s => (
                                                <option key={s.id} value={s.id}>{s.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button
                                        onClick={handleCreateKey}
                                        disabled={!selectedSource}
                                        className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium h-[38px]"
                                    >
                                        Create Key
                                    </button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardContent className="p-0">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 font-medium">
                                    <tr>
                                        <th className="p-4">Key Prefix</th>
                                        <th className="p-4">Linked Source</th>
                                        <th className="p-4">Permissions</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {loading ? (
                                        <tr><td colSpan={5} className="p-4 text-center">Loading...</td></tr>
                                    ) : credentials.length === 0 ? (
                                        <tr><td colSpan={5} className="p-8 text-center text-slate-500">No active keys found.</td></tr>
                                    ) : (
                                        credentials.map(cred => (
                                            <tr key={cred.cred_id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                                                <td className="p-4 font-mono">{cred.key_prefix}</td>
                                                <td className="p-4 font-medium">{cred.source_name}</td>
                                                <td className="p-4">
                                                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-xs text-slate-600 dark:text-slate-300">
                                                        ingest:write
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    {cred.is_active ? (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                                            Revoked
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <button
                                                        onClick={() => handleRevoke(cred.cred_id)}
                                                        className="text-red-600 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                                                        title="Revoke Key"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};
