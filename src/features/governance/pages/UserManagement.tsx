import React, { useState, useEffect } from 'react';
import { usersAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';
import {
    Users, User, UserPlus, Shield, UserCheck, UserX, Search, Filter,
    MoreVertical, Check, X, AlertCircle, Clock, Mail,
    Building2, Briefcase, Trash2, Edit2
} from 'lucide-react';
import { Guard } from '../../../rbac/Guard';
import { Permission } from '../../../rbac/roles';

interface AppUser {
    id: string;
    email: string;
    name: string;
    role: string;
    status: string;
    customId?: string;
    joined: string;
    job_title?: string;
    department?: string;
}

export const UserManagement: React.FC<{ theme?: 'light' | 'dark' }> = ({ theme = 'light' }) => {
    const [users, setUsers] = useState<AppUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'ACTIVE'>('ALL');
    const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [customId, setCustomId] = useState('');
    const { addToast } = useToast();

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const data = await usersAPI.getUsers();
            setUsers(data);
        } catch (e: any) {
            addToast("Failed to fetch users", "error");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleApprove = async () => {
        if (!selectedUser || !customId) return;
        try {
            await usersAPI.approveUser(selectedUser.id, customId);
            addToast(`User ${selectedUser.email} approved as ${customId}`, "success");
            setShowApproveModal(false);
            setCustomId('');
            fetchUsers();
        } catch (e: any) {
            addToast(e.response?.data?.detail || "Failed to approve user", "error");
        }
    };

    const handleDelete = async (userId: string) => {
        if (!confirm("Are you sure you want to delete this user?")) return;
        try {
            await usersAPI.deleteUser(userId);
            addToast("User deleted successfully", "success");
            fetchUsers();
        } catch (e: any) {
            addToast("Failed to delete user", "error");
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (user.customId && user.customId.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesStatus = filterStatus === 'ALL' || user.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACTIVE': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'PENDING': return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'REJECTED': return 'bg-red-50 text-red-700 border-red-200';
            default: return 'bg-slate-50 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Access Control</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage user permissions, approvals, and system access.</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm w-64 focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                        />
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as any)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm cursor-pointer"
                    >
                        <option value="ALL">All Status</option>
                        <option value="PENDING">Pending Approval</option>
                        <option value="ACTIVE">Active Users</option>
                    </select>
                </div>
            </div>

            {/* Stats Quick View */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Users</p>
                            <h3 className="text-2xl font-bold text-slate-900">{users.length}</h3>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
                            <Clock className="w-6 h-6 text-amber-600" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Approval</p>
                            <h3 className="text-2xl font-bold text-slate-900">{users.filter(u => u.status === 'PENDING').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                            <Shield className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">System Admins</p>
                            <h3 className="text-2xl font-bold text-slate-900">{users.filter(u => u.role === 'ADMIN').length}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role & Dept</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Custom ID</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                                        <p className="text-sm text-slate-500 font-medium">Loading security registry...</p>
                                    </div>
                                </td>
                            </tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center gap-3 text-slate-400">
                                        <Users className="w-12 h-12 opacity-20" />
                                        <p className="text-sm font-medium">No users found matching your criteria</p>
                                    </div>
                                </td>
                            </tr>
                        ) : filteredUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold border border-slate-200">
                                            {user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : user.email[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900">{user.name}</p>
                                            <p className="text-xs text-slate-500 flex items-center gap-1">
                                                <Mail className="w-3 h-3" /> {user.email}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5">
                                            <Shield className={`w-3.5 h-3.5 ${user.role === 'ADMIN' ? 'text-blue-600' : 'text-slate-400'}`} />
                                            <span className="text-xs font-bold text-slate-700 uppercase">{user.role}</span>
                                        </div>
                                        <p className="text-[10px] text-slate-500 font-medium flex items-center gap-1.5">
                                            <Building2 className="w-3 h-3" /> {user.department || 'General'}
                                        </p>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(user.status)}`}>
                                        {user.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <code className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 border border-slate-200">
                                        {user.customId || '---'}
                                    </code>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        {user.status === 'PENDING' && (
                                            <Guard permission={Permission.MANAGE_TEAM_ROLES}>
                                                <button
                                                    onClick={() => { setSelectedUser(user); setShowApproveModal(true); }}
                                                    className="px-3 py-1.5 bg-emerald-500 text-white text-xs font-bold rounded-lg hover:bg-emerald-600 transition-all shadow-sm"
                                                >
                                                    Approve
                                                </button>
                                            </Guard>
                                        )}
                                        <button
                                            onClick={() => handleDelete(user.id)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                            title="Delete User"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Approve User Modal */}
            {showApproveModal && selectedUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-xl font-bold text-slate-900">Approve User Access</h3>
                            <button
                                onClick={() => setShowApproveModal(false)}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                                <p className="text-sm font-medium text-blue-900">User Details</p>
                                <div className="mt-2 space-y-1">
                                    <p className="text-xs text-blue-700 flex items-center gap-2">
                                        <User className="w-3 h-3" /> {selectedUser.name}
                                    </p>
                                    <p className="text-xs text-blue-700 flex items-center gap-2">
                                        <Mail className="w-3 h-3" /> {selectedUser.email}
                                    </p>
                                    <p className="text-xs text-blue-700 flex items-center gap-2">
                                        <Shield className="w-3 h-3" /> Role: {selectedUser.role}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Assign Custom ID</label>
                                <input
                                    type="text"
                                    value={customId}
                                    onChange={(e) => setCustomId(e.target.value)}
                                    placeholder={`e.g. ${selectedUser.role.toLowerCase()}_001`}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all hover:border-slate-300 bg-white"
                                />
                                <p className="text-[10px] text-slate-500 mt-2 italic">Assignment of a Custom ID is required for non-admin users to login.</p>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    onClick={() => setShowApproveModal(false)}
                                    className="flex-1 py-3 px-4 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleApprove}
                                    disabled={!customId}
                                    className="flex-2 py-3 px-8 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Confirm Approval
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
