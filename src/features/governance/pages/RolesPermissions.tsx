import React, { useState } from 'react';
import {
    Shield,
    Lock,
    Users,
    Check,
    X,
    Edit2,
    Save,
    Plus
} from 'lucide-react';

const RolesPermissions = () => {
    const [roles, setRoles] = useState([
        { id: 'admin', name: 'Administrator', users: 3, desc: 'Full system access', color: 'indigo' },
        { id: 'analyst', name: 'Analyst', users: 12, desc: 'Read/Write access to data', color: 'blue' },
        { id: 'auditor', name: 'Compliance Officer', users: 2, desc: 'Read-only audit access', color: 'emerald' },
        { id: 'viewer', name: 'Viewer', users: 45, desc: 'Read-only dashboard access', color: 'slate' },
    ]);

    const [permissions, setPermissions] = useState([
        { module: 'User Management', keys: ['admin'] },
        { module: 'Data Ingestion', keys: ['admin', 'analyst'] },
        { module: 'Reconciliation', keys: ['admin', 'analyst'] },
        { module: 'Audit Logs', keys: ['admin', 'auditor'] },
        { module: 'System Settings', keys: ['admin'] },
        { module: 'Dashboards', keys: ['admin', 'analyst', 'auditor', 'viewer'] },
        { module: 'Reports Export', keys: ['admin', 'analyst', 'auditor'] },
    ]);

    const [isEditing, setIsEditing] = useState(false);

    const togglePermission = (moduleName: string, roleId: string) => {
        if (!isEditing) return;
        setPermissions(prev => prev.map(p => {
            if (p.module === moduleName) {
                const hasRole = p.keys.includes(roleId);
                return {
                    ...p,
                    keys: hasRole ? p.keys.filter(k => k !== roleId) : [...p.keys, roleId]
                };
            }
            return p;
        }));
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
                        <Lock className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Roles & Permissions</h1>
                        <p className="text-xs text-slate-500 font-medium">Access Control Matrix</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`px-4 py-2 ${isEditing ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-xs font-bold rounded-lg transition-colors shadow-lg flex items-center gap-2`}
                    >
                        {isEditing ? <Save className="w-3 h-3" /> : <Edit2 className="w-3 h-3" />}
                        {isEditing ? 'SAVE CHANGES' : 'EDIT PERMISSIONS'}
                    </button>
                    <button className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-lg transition-colors shadow-sm flex items-center gap-2">
                        <Plus className="w-3 h-3" />
                        NEW ROLE
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">

                {/* Roles Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    {roles.map(role => (
                        <div key={role.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative group hover:border-indigo-500/30 transition-all cursor-pointer">
                            <div className="flex justify-between items-start mb-2">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${role.color}-100 dark:bg-${role.color}-900/20 text-${role.color}-600 dark:text-${role.color}-400`}>
                                    <Shield className="w-4 h-4" />
                                </div>
                                <div className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full text-slate-500 flex items-center gap-1">
                                    <Users className="w-3 h-3" /> {role.users}
                                </div>
                            </div>
                            <h3 className="font-bold text-slate-800 dark:text-white">{role.name}</h3>
                            <p className="text-xs text-slate-500 mt-1">{role.desc}</p>
                        </div>
                    ))}
                </div>

                {/* Permissions Matrix */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white">Permission Assignment</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-800">
                                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50 dark:bg-slate-950/30 w-1/3">Module / Feature</th>
                                    {roles.map(role => (
                                        <th key={role.id} className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center w-1/6">
                                            {role.name}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {permissions.map((perm, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="p-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                                            {perm.module}
                                        </td>
                                        {roles.map(role => {
                                            const hasAccess = perm.keys.includes(role.id);
                                            return (
                                                <td key={role.id} className="p-4 text-center">
                                                    <button
                                                        disabled={!isEditing}
                                                        onClick={() => togglePermission(perm.module, role.id)}
                                                        className={`w-6 h-6 rounded-md flex items-center justify-center mx-auto transition-all ${hasAccess
                                                                ? `bg-emerald-100 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 ${isEditing ? 'hover:bg-red-100 hover:text-red-500' : ''}`
                                                                : `bg-slate-100 text-slate-300 dark:bg-slate-800 dark:text-slate-600 ${isEditing ? 'hover:bg-emerald-100 hover:text-emerald-500' : ''}`
                                                            }`}
                                                    >
                                                        {hasAccess ? <Check className="w-4 h-4" /> : <X className="w-3 h-3" />}
                                                    </button>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default RolesPermissions;
