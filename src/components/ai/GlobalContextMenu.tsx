import React, { useEffect, useState, useRef } from 'react';
import { Sparkles, Copy, X } from 'lucide-react';
import { useAI } from '../../context/AIContext';

export const GlobalContextMenu: React.FC = () => {
    const { askAI } = useAI();
    const [visible, setVisible] = useState(false);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [contextData, setContextData] = useState<{ text?: string, element?: string, description?: string } | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleContextMenu = (e: MouseEvent) => {
            // Check if we are inside an input or textarea - usually better to keep default browser menu there unless overridden explicitly
            const target = e.target as HTMLElement;
            // if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

            e.preventDefault();

            // Capture Selection
            const selection = window.getSelection()?.toString();

            // Capture Data Attributes
            const aiContext = target.closest('[data-ai-context]')?.getAttribute('data-ai-context');
            const aiDesc = target.closest('[data-ai-desc]')?.getAttribute('data-ai-desc');
            const elementTag = target.tagName.toLowerCase();

            setContextData({
                text: selection || undefined,
                element: elementTag,
                description: aiDesc || aiContext || `an element (${elementTag})`
            });

            setPosition({ x: e.clientX, y: e.clientY });
            setVisible(true);
        };

        const handleClick = () => setVisible(false);
        const handleScroll = () => setVisible(false);

        window.addEventListener('contextmenu', handleContextMenu);
        window.addEventListener('click', handleClick);
        window.addEventListener('scroll', handleScroll, true);

        return () => {
            window.removeEventListener('contextmenu', handleContextMenu);
            window.removeEventListener('click', handleClick);
            window.removeEventListener('scroll', handleScroll, true);
        };
    }, []);

    const handleAskAI = () => {
        if (!contextData) return;

        let query = "";
        if (contextData.text) {
            query = `Explain this text: "${contextData.text}"`;
        } else if (contextData.description) {
            query = `How does this "${contextData.description}" work?`;
        } else {
            query = `What is the purpose of this ${contextData.element} on the screen?`;
        }

        askAI(query, contextData);
        setVisible(false);
    };

    if (!visible) return null;

    return (
        <div
            ref={menuRef}
            className="fixed z-[9999] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-1.5 min-w-[200px] animate-in fade-in zoom-in-95 duration-150"
            style={{ top: position.y, left: position.x }}
        >
            <div className="px-2 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 mb-1">
                Henovate AI
            </div>

            <button
                onClick={handleAskAI}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 rounded-lg transition-colors text-left"
            >
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span>Ask AI about this</span>
            </button>

            {contextData?.text && (
                <button
                    onClick={() => {
                        navigator.clipboard.writeText(contextData.text!);
                        setVisible(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors text-left"
                >
                    <Copy className="w-4 h-4 opacity-70" />
                    <span>Copy text</span>
                </button>
            )}
        </div>
    );
};
