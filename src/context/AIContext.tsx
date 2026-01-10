import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AIContextType {
    isOpen: boolean;
    query: string;
    contextData: any;
    dashboardState: any;
    viewMode: 'API' | 'FILE';
    setViewMode: (mode: 'API' | 'FILE') => void;
    openAI: (query?: string, context?: any) => void;
    closeAI: () => void;
    askAI: (query: string, context?: any) => void;
    updateDashboardState: (state: any) => void;
}

const AIContext = createContext<AIContextType | undefined>(undefined);

export const AIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [contextData, setContextData] = useState<any>(null);
    const [dashboardState, setDashboardState] = useState<any>(null);
    const [viewMode, setViewMode] = useState<'API' | 'FILE'>('API');

    const openAI = (initialQuery?: string, context?: any) => {
        if (initialQuery) setQuery(initialQuery);
        if (context) setContextData(context);
        setIsOpen(true);
    };

    const closeAI = () => setIsOpen(false);

    const askAI = (newQuery: string, newContext?: any) => {
        setQuery(newQuery);
        if (newContext) setContextData(newContext);
        setIsOpen(true);
    };

    const updateDashboardState = (state: any) => {
        setDashboardState(state);
    };

    return (
        <AIContext.Provider value={{ isOpen, query, contextData, dashboardState, viewMode, setViewMode, openAI, closeAI, askAI, updateDashboardState }}>
            {children}
        </AIContext.Provider>
    );
};

export const useAI = () => {
    const context = useContext(AIContext);
    if (!context) throw new Error('useAI must be used within an AIProvider');
    return context;
};
