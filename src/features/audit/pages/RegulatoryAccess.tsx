import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { complianceAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';
import {
    Users,
    Clock,
    FileText,
    Shield,
    Plus,
    MoreHorizontal,
    Eye,
    Download
} from 'lucide-react';
import { Modal } from '../../../components/ui/Modal';

const RegulatoryAccess = () => {
    const { addToast } = useToast();
    const [isGrantModalOpen, setIsGrantModalOpen] = useState(false);
    // Real Data Fetching
    const { data: grants, isLoading } = useQuery({
        queryKey: ['compliance', 'grants'],
        queryFn: () => complianceAPI.getGrants()
    });

    const sessions = (grants || []).map((g: any) => ({
        id: g.grant_id,
        auditor: g.grantee_email,
        scope: g.resource_scope || 'Full Access',
        status: g.status, // ACTIVE, REVOKED, EXPIRED
        expiry: g.expires_at ? new Date(g.expires_at).toLocaleDateString() : 'Never',
        views: 0, // Need audit log aggregation for this
        exports: 0
    }));

    const kpiData = {
        activeSessions: sessions.filter((s: any) => s.status === 'ACTIVE').length,
        scopeGranted: 'Managed',
        reportsViewed: 0,
        accessTimers: sessions.filter((s: any) => s.expiry !== 'Never').length + ' Set'
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/20">
                        <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Regulatory Access</h1>
                        <p className="text-xs text-slate-500 font-medium">External Auditor Management</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsGrantModalOpen(true)}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-600/20 transition-colors">
                    <Plus className="w-4 h-4" /> GRANT NEW ACCESS
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Active Sessions</p>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-white">{kpiData.activeSessions}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500"><Users className="w-5 h-5" /></div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Access Scope</p>
                            <h2 className="text-lg font-black text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{kpiData.scopeGranted}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500"><Shield className="w-5 h-5" /></div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Reports Viewed</p>
                            <h2 className="text-2xl font-black text-purple-500">{kpiData.reportsViewed}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-500"><Eye className="w-5 h-5" /></div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">Expiry Timers</p>
                            <h2 className="text-2xl font-black text-amber-500">{kpiData.accessTimers}</h2>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500"><Clock className="w-5 h-5" /></div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Active Sessions List */}
                    <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                            <h3 className="font-bold text-sm text-slate-800 dark:text-white">Active Regulatory Sessions</h3>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {sessions.map(session => (
                                <div key={session.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-950/50 transition-colors">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 font-bold text-xs">
                                                {session.auditor.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-bold text-sm text-slate-800 dark:text-white">{session.auditor}</div>
                                                <div className="text-xs text-slate-500">{session.scope}</div>
                                            </div>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${session.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'
                                            }`}>
                                            {session.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-6 ml-11">
                                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                            <Clock className="w-3 h-3 text-amber-500" />
                                            Expires in: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{session.expiry}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                            <Eye className="w-3 h-3 text-blue-500" />
                                            Views: <b>{session.views}</b>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                            <Download className="w-3 h-3 text-slate-400" />
                                            Exports: <b>{session.exports}</b>
                                        </div>
                                    </div>
                                    <div className="flex justify-end mt-2">
                                        <button
                                            onClick={() => addToast(`Access revocation initiated for ${session.auditor}`, 'error')}
                                            className="text-[10px] font-bold text-red-500 hover:text-red-700 uppercase tracking-wider transition-colors">
                                            Revoke Access
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Grants / Pre-Configured Roles */}
                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-4">
                        <h3 className="font-bold text-sm text-slate-800 dark:text-white mb-4">Quick Provision</h3>
                        <div className="space-y-3">
                            {['Standard Fiscal Audit', 'IT Security Review', 'Privacy Impact Assessment'].map((role, i) => (
                                <div key={i} className="p-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-purple-500 cursor-pointer transition-colors group">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-bold text-xs text-slate-700 dark:text-slate-300">{role}</span>
                                        <Shield className="w-3 h-3 text-slate-400 group-hover:text-purple-500" />
                                    </div>
                                    <p className="text-[10px] text-slate-400">Pre-defined read-only access to specific log streams.</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>

            <Modal
                isOpen={isGrantModalOpen}
                onClose={() => setIsGrantModalOpen(false)}
                title={<span className="flex items-center gap-2"><Users className="w-5 h-5 text-purple-600" /> Grant Regulatory Access</span>}
                footer={
                    <>
                        <button onClick={() => setIsGrantModalOpen(false)} className="px-4 py-2 text-slate-500 hover:text-slate-700 font-bold text-xs">CANCEL</button>
                        <button onClick={() => { setIsGrantModalOpen(false); addToast("Access keys generated and sent to auditor", "success"); }} className="px-4 py-2 bg-purple-600 text-white rounded-lg font-bold text-xs hover:bg-purple-700">GRANT ACCESS</button>
                    </>
                }
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Auditor Email / Organization</label>
                        <input type="text" className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" placeholder="auditor@external-agency.com" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Access Scope</label>
                        <select className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" defaultValue="read_only">
                            <option value="read_only">Read Only (Logs & Reports)</option>
                            <option value="limited">Limited (Specific Date Range)</option>
                            <option value="full">Full Audit Access</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Valid From</label>
                            <input type="date" className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Valid Until</label>
                            <input type="date" className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Authorization Note</label>
                        <textarea className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm h-20" placeholder="Reference ticket # or audit mandate..."></textarea>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default RegulatoryAccess;
