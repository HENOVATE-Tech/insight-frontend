import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Shield,
    AlertTriangle,
    Ban,
    Unlock,
    Search,
    Filter,
    Plus,
    XOctagon
} from 'lucide-react';
import { complianceAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';
import { Modal } from '../../../components/ui/Modal';

const PolicyEnforcement = () => {
    const { addToast } = useToast();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    // Real Data Fetching
    const { data: fetchedPolicies, isLoading } = useQuery({
        queryKey: ['compliance', 'policies'],
        queryFn: () => complianceAPI.getPolicies()
    });

    // Transform backend data to UI model if needed, or use directly
    // Backend: system_policy table. 
    // fields: policy_id, name, description, category, status, enforcement_level, rules (json)
    // missing: violations, blocked count (these would come from stats or logs aggregation)

    const policies = (fetchedPolicies || []).map((p: any) => ({
        id: p.policy_id,
        name: p.name,
        status: p.status, // ACTIVE, INACTIVE, WARNING
        violations: 0, // Placeholder until aggregation API exists
        blocked: 0     // Placeholder
    }));

    const kpiData = {
        activePolicies: policies.filter((p: any) => p.status === 'ACTIVE').length,
        violations: 0,
        autoBlocked: 0,
        exceptions: 0
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Policy Enforcement</h1>
                        <p className="text-xs text-slate-500 font-medium">Rules & Constraints</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-colors">
                    <Plus className="w-4 h-4" /> CREATE POLICY
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Active Policies</p>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-white">{kpiData.activePolicies}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500"><Shield className="w-5 h-5" /></div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Violations Detected</p>
                            <h2 className="text-2xl font-black text-amber-500">{kpiData.violations}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500"><AlertTriangle className="w-5 h-5" /></div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Auto-Blocked Actions</p>
                            <h2 className="text-2xl font-black text-red-500">{kpiData.autoBlocked}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500"><Ban className="w-5 h-5" /></div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Exceptions Granted</p>
                            <h2 className="text-2xl font-black text-slate-400">{kpiData.exceptions}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-500"><Unlock className="w-5 h-5" /></div>
                    </div>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Policy List Panel */}
                    <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <h3 className="font-bold text-sm text-slate-800 dark:text-white">Policy Configuration</h3>
                            <div className="flex gap-2">
                                <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><Search className="w-4 h-4" /></button>
                                <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><Filter className="w-4 h-4" /></button>
                            </div>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {policies.map(policy => (
                                <div key={policy.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-950/50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-2 h-2 rounded-full ${policy.status === 'ACTIVE' ? 'bg-emerald-500' : policy.status === 'WARNING' ? 'bg-amber-500' : 'bg-slate-300'}`}></div>
                                        <div>
                                            <div className="font-bold text-sm text-slate-800 dark:text-white">{policy.name}</div>
                                            <div className="text-[10px] text-slate-400 font-mono">{policy.id}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <div className="text-[10px] text-slate-400 uppercase font-bold">Violations</div>
                                            <div className={`font-bold ${policy.violations > 0 ? 'text-amber-600' : 'text-slate-600'}`}>{policy.violations}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-slate-400 uppercase font-bold">Blocked</div>
                                            <div className="font-bold text-slate-600">{policy.blocked}</div>
                                        </div>
                                        <button
                                            onClick={() => addToast(`Editing policy: ${policy.name}`, 'info')}
                                            className="px-3 py-1 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-bold text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition-colors">
                                            EDIT
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Violations Panel (Simplistic wrapper for now) */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-4">
                        <h3 className="font-bold text-sm text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <XOctagon className="w-4 h-4 text-red-500" />
                            Recent Blocks
                        </h3>
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-lg flex items-start gap-3">
                                    <Ban className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                                    <div>
                                        <div className="text-xs font-bold text-red-700 dark:text-red-400">Unauthorized Export Blocked</div>
                                        <div className="text-[10px] text-red-600/70 mt-0.5">User: external_auditor_01</div>
                                        <div className="text-[10px] text-slate-400 mt-1">2 mins ago</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>

            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title={<span className="flex items-center gap-2"><Shield className="w-5 h-5 text-blue-600" /> Create Security Policy</span>}
                footer={
                    <>
                        <button onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 text-slate-500 hover:text-slate-700 font-bold text-xs">CANCEL</button>
                        <button onClick={() => { setIsCreateModalOpen(false); addToast("Policy drafted successfully", "success"); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-xs hover:bg-blue-700">CREATE POLICY</button>
                    </>
                }
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Policy Name</label>
                        <input type="text" className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" placeholder="e.g. Data Retention 2024" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Enforcement Level</label>
                        <select className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" defaultValue="WARNING">
                            <option value="BLOCK">Strict Block</option>
                            <option value="WARNING">Warning Only</option>
                            <option value="LOG">Passive Log</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                        <textarea className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm h-24" placeholder="Define policy objectives..."></textarea>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default PolicyEnforcement;
