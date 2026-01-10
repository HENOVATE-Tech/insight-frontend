import React, { useState, useEffect } from 'react';
import { complianceAPI } from '../../../services/api';
import { useToast } from '../../../components/feedback/Toast';
import {
    FileCheck,
    Upload,
    Check,
    Clock,
    AlertCircle,
    ChevronDown,
    ChevronRight,
    Paperclip
} from 'lucide-react';

const EvidenceCompleteness = () => {
    // Skeleton Sections
    const initialSections = [
        { id: 'sec-1', title: '1. Organizational Security', progress: 0, items: [] },
        { id: 'sec-2', title: '2. Access Control', progress: 0, items: [] },
        { id: 'sec-3', title: '3. Data Protection', progress: 0, items: [] },
        { id: 'sec-4', title: '4. Vendor Management', progress: 0, items: [] },
    ];

    const [sections, setSections] = useState<any[]>(initialSections);
    const [expanded, setExpanded] = useState<string[]>(['sec-2']);
    const { addToast } = useToast();

    useEffect(() => {
        const fetchEvidence = async () => {
            try {
                const items: any[] = await complianceAPI.getEvidence();

                // Group items by section
                const newSections = initialSections.map(section => {
                    const sectionItems = items.filter((i: any) => i.section_id === section.id);

                    // Map items to UI format
                    const uiItems = sectionItems.map((i: any) => ({
                        id: i.item_id,
                        name: i.name,
                        status: i.status === 'VERIFIED' ? 'Verified' : i.status === 'MISSING' ? 'Missing' : 'Pending',
                        date: i.last_updated ? new Date(i.last_updated).toLocaleDateString() : '-',
                        owner: i.owner || 'Unassigned'
                    }));

                    // Calculate progress
                    const total = uiItems.length;
                    const verified = uiItems.filter((i: any) => i.status === 'Verified').length;
                    const progress = total > 0 ? Math.round((verified / total) * 100) : 0;

                    return { ...section, items: uiItems, progress };
                });

                // If API returns no items (empty DB), rely on fallback or show empty
                if (items.length > 0) {
                    setSections(newSections);
                } else {
                    // Empty state is better than fake data for compliance
                    setSections([]);
                }
            } catch (e) {
                console.error("Failed to fetch evidence", e);
                // Fallback to original mock on error
                setSections([]);
                if (addToast) addToast("Failed to fetch evidence data.", "error");
            }
        };
        fetchEvidence();
    }, []);

    const toggleSection = (id: string) => {
        setExpanded(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/20">
                        <FileCheck className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white leading-none mb-1">Evidence Locker</h1>
                        <p className="text-xs text-slate-500 font-medium">Audit Artifact Collection</p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Overall Completion</span>
                        <div className="text-lg font-black text-violet-600 dark:text-violet-400">58%</div>
                    </div>
                    <button className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-violet-600/20 flex items-center gap-2">
                        <Upload className="w-3 h-3" /> BULK UPLOAD
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
                <div className="max-w-4xl mx-auto space-y-4">
                    {sections.map(section => (
                        <div key={section.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                            {/* Section Header */}
                            <div
                                onClick={() => toggleSection(section.id)}
                                className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors`}>
                                        {expanded.includes(section.id) ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                                    </div>
                                    <h3 className="font-bold text-slate-800 dark:text-white">{section.title}</h3>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-32 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${section.progress === 100 ? 'bg-emerald-500' : 'bg-violet-500'}`}
                                            style={{ width: `${section.progress}%` }}
                                        />
                                    </div>
                                    <span className="text-xs font-bold text-slate-500 w-8 text-right">{section.progress}%</span>
                                </div>
                            </div>

                            {/* Section Items */}
                            {expanded.includes(section.id) && (
                                <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/30">
                                    {section.items.map(item => (
                                        <div key={item.id} className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors group">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.status === 'Verified' ? 'bg-emerald-100 text-emerald-600' :
                                                    item.status === 'Pending' ? 'bg-amber-100 text-amber-600' :
                                                        'bg-red-100 text-red-600'
                                                    }`}>
                                                    {item.status === 'Verified' ? <Check className="w-4 h-4" /> :
                                                        item.status === 'Pending' ? <Clock className="w-4 h-4" /> :
                                                            <AlertCircle className="w-4 h-4" />}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-medium text-slate-700 dark:text-slate-200">{item.name}</div>
                                                    <div className="text-[10px] text-slate-400">Owner: {item.owner} • Last Updated: {item.date}</div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:text-violet-600 hover:border-violet-200 transition-colors shadow-sm">
                                                    <Paperclip className="w-4 h-4" />
                                                </button>
                                                {item.status !== 'Verified' && (
                                                    <button className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-[10px] font-bold rounded-lg transition-colors shadow-sm">
                                                        UPLOAD
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default EvidenceCompleteness;
