import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    addToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = useCallback((message: string, type: ToastType = 'info') => {
        const id = Math.random().toString(36).substr(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`pointer-events-auto flex items-center gap-3 p-4 rounded-xl shadow-lg border animate-in slide-in-from-right-full duration-300 ${toast.type === 'success' ? 'bg-white border-emerald-100 text-emerald-800' :
                                toast.type === 'error' ? 'bg-white border-red-100 text-red-800' :
                                    'bg-slate-900 border-slate-700 text-white'
                            }`}
                    >
                        <div className={`p-1 rounded-full ${toast.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                                toast.type === 'error' ? 'bg-red-100 text-red-600' :
                                    'bg-slate-700 text-slate-300'
                            }`}>
                            {toast.type === 'success' && <CheckCircle className="w-4 h-4" />}
                            {toast.type === 'error' && <AlertCircle className="w-4 h-4" />}
                            {toast.type === 'info' && <Info className="w-4 h-4" />}
                        </div>
                        <p className="text-sm font-medium pr-4">{toast.message}</p>
                        <button onClick={() => removeToast(toast.id)} className="opacity-50 hover:opacity-100 transition-opacity"><X className="w-4 h-4" /></button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        // Return a dummy if context is missing to prevent crash during refactor
        console.warn("useToast called outside provider");
        return { addToast: (msg: string) => console.log("Toast:", msg) };
    }
    return context;
};
