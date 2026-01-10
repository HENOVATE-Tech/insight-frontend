import React, { useEffect, useState, useRef } from 'react';
import { X, Send, Sparkles, BrainCircuit, Bot } from 'lucide-react';
import { useAI } from '../../context/AIContext';
import { AIService } from '../../services/ai/aiService';

export const AIAssistantPanel: React.FC = () => {
    const { isOpen, closeAI, query, contextData, askAI, dashboardState } = useAI();
    const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text?: string; data?: any }[]>([]);
    const [input, setInput] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initial Greeting / Context Handling
    useEffect(() => {
        if (isOpen) {
            if (query) {
                // Determine if we should clear previous or append? 
                // For a new "Ask AI" context event, we probably want to focus on that.
                // But let's allow appending.
                handleSend(query, contextData);
            } else if (messages.length === 0) {
                setMessages([{ role: 'ai', text: "Hello! I'm your Henovate Insight AI. Contextually aware and ready to help. Try right-clicking any element to ask specifically about it, or ask me anything here." }]);
            }
        }
    }, [isOpen, query, contextData]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isThinking]);

    const handleSend = async (text: string, context?: any) => {
        if (!text.trim()) return;

        // Prevent duplicate user messages if triggered by effect with same query
        const lastMsg = messages[messages.length - 1];
        if (lastMsg && lastMsg.role === 'user' && lastMsg.text === text) return;

        setMessages(prev => [...prev, { role: 'user', text }]);

        setInput('');
        setIsThinking(true);

        try {
            const response = await AIService.processQuery(text, context || dashboardState);
            setMessages(prev => [...prev, { role: 'ai', data: response }]);
        } catch (e) {
            setMessages(prev => [...prev, { role: 'ai', text: "I'm having trouble connecting to my neural core. Please try again." }]);
        } finally {
            setIsThinking(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px] z-[100]" onClick={closeAI} />

            {/* Panel */}
            <div className="fixed top-0 right-0 h-full w-96 bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-[101] flex flex-col animate-in slide-in-from-right duration-300">
                {/* Header */}
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-950">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                            <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 dark:text-white text-sm">Insight Neural Guide</h3>
                            <div className="flex items-center gap-1.5">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                <span className="text-[10px] text-slate-500 font-medium">System Trained</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={closeAI} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/50 block-bg-pattern">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[90%] rounded-2xl p-4 text-sm leading-relaxed ${msg.role === 'user'
                                ? 'bg-indigo-600 text-white rounded-br-none shadow-md shadow-indigo-500/20'
                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-bl-none shadow-sm'
                                }`}>
                                {msg.role === 'ai' && (
                                    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-800/50">
                                        <Bot className="w-4 h-4 text-indigo-500" />
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Response</span>
                                    </div>
                                )}

                                {msg.text && <p>{msg.text}</p>}

                                {msg.data && (
                                    <div className="space-y-3">
                                        <div>
                                            <h4 className="font-bold text-slate-900 dark:text-white mb-1 text-base">{msg.data.title}</h4>
                                            <p className="text-slate-600 dark:text-slate-400">{msg.data.description}</p>
                                        </div>

                                        {msg.data.steps && (
                                            <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                                                <h5 className="text-[10px] uppercase font-bold text-slate-400 mb-2">Recommended Steps</h5>
                                                <ul className="space-y-2">
                                                    {msg.data.steps.map((step: string, i: number) => (
                                                        <li key={i} className="flex gap-2 text-xs text-slate-700 dark:text-slate-300">
                                                            <span className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 flex items-center justify-center text-[9px] font-bold shrink-0">
                                                                {i + 1}
                                                            </span>
                                                            {step}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {msg.data.related && (
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {msg.data.related.map((topic: string, i: number) => (
                                                    <button
                                                        key={i}
                                                        onClick={() => handleSend(`Tell me about ${topic}`)}
                                                        className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:hover:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded text-[10px] font-medium transition-colors"
                                                    >
                                                        {topic}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {isThinking && (
                        <div className="flex justify-start">
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-bl-none p-4 flex gap-2 items-center shadow-sm">
                                <BrainCircuit className="w-4 h-4 text-indigo-500 animate-pulse" />
                                <span className="text-xs text-slate-500 font-medium">Consulting Neural Knowledge Base...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800">
                    <form
                        onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
                        className="relative"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about this screen..."
                            className="w-full pl-4 pr-12 py-3 bg-slate-100 dark:bg-slate-900 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 dark:text-white"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isThinking}
                            className="absolute right-2 top-2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                    <div className="text-[10px] text-center text-slate-400 mt-2 flex items-center justify-center gap-1">
                        <BrainCircuit className="w-3 h-3" />
                        Powered by Henovate Neural Engine
                    </div>
                </div>
            </div>
        </>
    );
};
