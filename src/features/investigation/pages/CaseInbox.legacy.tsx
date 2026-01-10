
import React, { useState, useEffect } from 'react';
import { useToast } from '../../../components/feedback/Toast';
import { investigationAPI, usersAPI } from '../../../services/api'; // Assuming usersAPI exists to list assignees
import {
    Inbox, Search, Filter, Plus, Clock, CheckCircle2, AlertTriangle,
    MoreHorizontal, User, Tag, Calendar, MessageSquare, ArrowRight, X, AlertOctagon
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';

export const CaseInbox = () => {
    const { addToast } = useToast();
    const [cases, setCases] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [users, setUsers] = useState<any[]>([]);

    // Filters
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [priorityFilter, setPriorityFilter] = useState('ALL');

    // Modals
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedCase, setSelectedCase] = useState<any>(null);
    const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');

    // Create Form State
    const [newCase, setNewCase] = useState({
        title: '',
        description: '',
        priority: 'MEDIUM',
        evidence_ids: []
    });

    // Comments
    const [comments, setComments] = useState<any[]>([]);
    const [newComment, setNewComment] = useState('');

    useEffect(() => {
        fetchCases();
        fetchUsers();
    }, [statusFilter, priorityFilter]);

    useEffect(() => {
        if (selectedCase && viewMode === 'detail') {
            fetchComments(selectedCase.case_id);
        }
    }, [selectedCase, viewMode]);

    const fetchCases = async () => {
        setIsLoading(true);
        try {
            const status = statusFilter !== 'ALL' ? statusFilter : undefined;
            const priority = priorityFilter !== 'ALL' ? priorityFilter : undefined;
            const data = await investigationAPI.getCases(status, priority);
            setCases(data);
        } catch (error) {
            console.error("Failed to load cases", error);
            addToast('error', { title: 'Error', message: 'Failed to load cases' });
        }
        setIsLoading(false);
    };

    const fetchUsers = async () => {
        try {
            const data = await usersAPI.getUsers();
            setUsers(data);
        } catch (error) {
            console.warn("Failed to fetch users");
        }
    };

    const fetchComments = async (caseId: string) => {
        try {
            const data = await investigationAPI.getComments(caseId);
            setComments(data);
        } catch (error) {
            console.error("Failed to load comments", error);
        }
    };

    const handleCreateCase = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await investigationAPI.createCase(newCase);
            addToast('success', { title: 'Success', message: 'Case created successfully' });
            setIsCreateModalOpen(false);
            setNewCase({ title: '', description: '', priority: 'MEDIUM', evidence_ids: [] });
            fetchCases();
        } catch (error) {
            addToast('error', { title: 'Error', message: 'Failed to create case' });
        }
    };

    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        try {
            await investigationAPI.addComment(selectedCase.case_id, newComment);
            setNewComment('');
            fetchComments(selectedCase.case_id);
            addToast('success', { title: 'Posted', message: 'Comment added' });
        } catch (error) {
            addToast('error', { title: 'Error', message: 'Failed to post comment' });
        }
    };

    const handleAssign = async (userId: string) => {
        try {
            await investigationAPI.assignCase(selectedCase.case_id, userId);
            addToast('success', { title: 'Assigned', message: 'Case reassigned' });
            // Refresh detailed view
            const updated = await investigationAPI.getCase(selectedCase.case_id);
            setSelectedCase(updated);
            fetchCases(); // Refresh list background
        } catch (error) {
            addToast('error', { title: 'Error', message: 'Failed to reassign case' });
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'OPEN': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'IN_PROGRESS': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'RESOLVED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'CLOSED': return 'bg-slate-100 text-slate-700 border-slate-200';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'CRITICAL': return 'text-rose-600 bg-rose-50 border-rose-200';
            case 'HIGH': return 'text-orange-600 bg-orange-50 border-orange-200';
            case 'MEDIUM': return 'text-amber-600 bg-amber-50 border-amber-200';
            case 'LOW': return 'text-slate-600 bg-slate-50 border-slate-200';
            default: return 'text-slate-500';
        }
    };

    if (viewMode === 'detail' && selectedCase) {
        return (
            <div className="p-8 max-w-7xl mx-auto animate-in slide-in-from-right-4 duration-300">
                <button
                    onClick={() => setViewMode('list')}
                    className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6 font-bold transition-colors"
                >
                    <ArrowRight className="w-4 h-4 rotate-180" /> Back to Inbox
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="p-8 border-slate-200 dark:border-slate-800 shadow-xl">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${getStatusColor(selectedCase.status)}`}>
                                            {selectedCase.status.replace('_', ' ')}
                                        </span>
                                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${getPriorityColor(selectedCase.priority)}`}>
                                            {selectedCase.priority} Priority
                                        </span>
                                    </div>
                                    <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">{selectedCase.title}</h1>
                                    <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
                                        <span>ID: {selectedCase.case_id}</span>
                                        <span>•</span>
                                        <span>Created: {new Date(selectedCase.created_at).toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="prose dark:prose-invert max-w-none">
                                <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider mb-2">Description</h3>
                                <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                                    {selectedCase.description || "No description provided."}
                                </p>
                            </div>
                        </Card>

                        {/* Discussion / Comments */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                                <MessageSquare className="w-4 h-4" /> Discussion
                            </h3>

                            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                                {comments.map((comment) => (
                                    <div key={comment.comment_id} className="flex gap-4 group">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                                            {(comment.user_id || 'U').substring(0, 2).toUpperCase()}
                                        </div>
                                        <div className="flex-1">
                                            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl rounded-tl-none border border-slate-200 dark:border-slate-700 shadow-sm relative">
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="font-bold text-xs text-slate-900 dark:text-white">{comment.user_id}</span>
                                                    <span className="text-[10px] text-slate-400">{new Date(comment.created_at).toLocaleString()}</span>
                                                </div>
                                                <p className="text-sm text-slate-600 dark:text-slate-300">{comment.content}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Input */}
                            <div className="flex gap-4 items-start bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg">
                                <div className="flex-1">
                                    <textarea
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Add a comment or update..."
                                        className="w-full bg-transparent border-0 focus:ring-0 p-0 text-sm font-medium placeholder:text-slate-400 resize-none min-h-[60px]"
                                    />
                                </div>
                                <button
                                    onClick={handleAddComment}
                                    disabled={!newComment.trim()}
                                    className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-slate-900 transition-colors disabled:opacity-50"
                                >
                                    Post
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card className="p-6 border-slate-200 dark:border-slate-800">
                            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-4">Case Details</h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 mb-1 block">Assigned To</label>
                                    <select
                                        className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold"
                                        value={selectedCase.assigned_to || ''}
                                        onChange={(e) => handleAssign(e.target.value)}
                                    >
                                        <option value="">Unassigned</option>
                                        {users.map(u => (
                                            <option key={u.user_id} value={u.user_id}>{u.name} ({u.role})</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                                    <button className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold text-xs rounded-lg hover:bg-indigo-100 transition-colors">
                                        <AlertOctagon className="w-4 h-4" /> Resolve Case
                                    </button>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-full mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-rose-100 rounded-xl text-rose-600 shadow-sm shadow-rose-200">
                        <Inbox className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Case Inbox</h1>
                        <p className="text-slate-500 font-medium mt-1">Manage anomaly investigations and compliance reviews.</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-slate-900 text-white font-black rounded-xl transition-all shadow-xl shadow-indigo-500/20 active:scale-95"
                    >
                        <Plus className="w-5 h-5" /> New Case
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4 overflow-x-auto pb-2">
                {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map(status => (
                    <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${statusFilter === status
                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30'
                                : 'bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-50 hover:text-indigo-600 border border-slate-200 dark:border-slate-700'
                            }`}
                    >
                        {status.replace('_', ' ')}
                    </button>
                ))}
            </div>

            {/* Main List */}
            {isLoading ? (
                <div className="p-20 text-center">
                    <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Loading Cases...</p>
                </div>
            ) : cases.length === 0 ? (
                <div className="p-24 text-center bg-slate-50 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                    <Inbox className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No Cases Found</h3>
                    <p className="text-slate-500 mt-2">Create a new case to get started.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {cases.map((card) => (
                        <div
                            key={card.case_id}
                            onClick={() => { setSelectedCase(card); setViewMode('detail'); }}
                            className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:shadow-indigo-500/5 hover:border-indigo-500/30 transition-all cursor-pointer group flex items-center justify-between gap-6"
                        >
                            <div className="flex items-center gap-6 flex-1">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${card.priority === 'CRITICAL' ? 'bg-rose-50 border-rose-100 text-rose-600' :
                                        card.priority === 'HIGH' ? 'bg-orange-50 border-orange-100 text-orange-600' :
                                            'bg-indigo-50 border-indigo-100 text-indigo-600'
                                    }`}>
                                    <AlertOctagon className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                                            {card.title}
                                        </h3>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border ${getStatusColor(card.status)}`}>
                                            {card.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <p className="text-sm font-medium text-slate-500 line-clamp-1">{card.description}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-8 text-right">
                                <div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Created</div>
                                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                        {new Date(card.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="w-32 text-right">
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Assignee</div>
                                    {card.assigned_to ? (
                                        <div className="flex items-center justify-end gap-2">
                                            <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold">
                                                {card.assigned_to.substring(0, 1)}
                                            </div>
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate max-w-[100px]">
                                                {users.find(u => u.user_id === card.assigned_to)?.name || card.assigned_to}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-xs font-medium text-slate-400 italic">Unassigned</span>
                                    )}
                                </div>
                                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col border border-slate-200 dark:border-slate-700 animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <h3 className="text-xl font-black text-slate-900 dark:text-white">Create New Case</h3>
                            <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateCase} className="p-6 space-y-6">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={newCase.title}
                                    onChange={e => setNewCase({ ...newCase, title: e.target.value })}
                                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g. Unusual Transaction Volume for Cust ID 882"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Priority</label>
                                    <select
                                        value={newCase.priority}
                                        onChange={e => setNewCase({ ...newCase, priority: e.target.value })}
                                        className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                        <option value="CRITICAL">Critical</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Description</label>
                                <textarea
                                    required
                                    value={newCase.description}
                                    onChange={e => setNewCase({ ...newCase, description: e.target.value })}
                                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium outline-none focus:ring-2 focus:ring-indigo-500 min-h-[120px]"
                                    placeholder="Provide details about the investigation trigger..."
                                />
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="px-6 py-3 font-bold text-slate-500 hover:text-slate-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-8 py-3 bg-indigo-600 hover:bg-slate-900 text-white font-black rounded-xl transition-all shadow-xl shadow-indigo-500/20 active:scale-95"
                                >
                                    Create Case
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
import { ChevronRight } from 'lucide-react';
