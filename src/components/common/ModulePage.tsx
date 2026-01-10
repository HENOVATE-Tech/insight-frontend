import React from 'react';

interface ModulePageProps {
    title: string;
    description: string; // From "Modules and purpose"
    type: string; // The dashboard type ID (e.g., 'transaction-intelligence')
    isBeta?: boolean; // For "Module not yet functional"
    children?: React.ReactNode;
}

const ModulePage: React.FC<ModulePageProps> = ({
    title,
    description,
    type,
    isBeta = false,
    children
}) => {
    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex flex-col gap-2 border-b border-slate-200 dark:border-slate-800 pb-6">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-display tracking-tight">
                        {title}
                    </h1>
                    {isBeta && (
                        <span className="px-2.5 py-0.5 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-xs font-bold uppercase tracking-wider rounded-full border border-amber-200 dark:border-amber-800">
                            Under Construction
                        </span>
                    )}
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-3xl leading-relaxed">
                    {description}
                </p>
            </div>

            {/* Content Area */}
            <div className="min-h-[400px]">
                {children ? (
                    children
                ) : (
                    /* Default Placeholder Content if no children provided */
                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 flex flex-col items-center justify-center text-center border-dashed">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                            {title} Module
                        </h3>
                        <p className="text-slate-500 max-w-md mx-auto mb-6">
                            This module is currently being initialized. Functional components and specific logic will be implemented here.
                        </p>
                        <div className="flex gap-2">
                            <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-500">ID: {type}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ModulePage;
