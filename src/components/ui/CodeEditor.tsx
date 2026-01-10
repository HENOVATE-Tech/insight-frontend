import React, { useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';

interface CodeEditorProps {
    value: string;
    onChange?: (value: string | undefined) => void;
    language?: string;
    readOnly?: boolean;
    height?: string;
    theme?: 'vs-dark' | 'light';
}

// Module-level flag to prevent duplicate registration of providers
let completionProvidersRegistered = false;

export const CodeEditor: React.FC<CodeEditorProps> = ({
    value,
    onChange,
    language = 'python',
    readOnly = false,
    height = '100%',
    theme = 'vs-dark'
}) => {
    const editorRef = useRef<any>(null);

    const handleEditorDidMount: OnMount = (editor, monaco) => {
        editorRef.current = editor;

        if (!completionProvidersRegistered) {
            completionProvidersRegistered = true;

            // Python Suggestions (Pandas/Data Prep Focus)
            monaco.languages.registerCompletionItemProvider('python', {
                provideCompletionItems: (model, position) => {
                    const suggestions = [
                        { label: 'pd', kind: monaco.languages.CompletionItemKind.Module, insertText: 'pd' },
                        { label: 'numpy', kind: monaco.languages.CompletionItemKind.Module, insertText: 'numpy' },
                        { label: 'def', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'def ' },
                        { label: 'return', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'return ' },
                        { label: 'import', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'import ' },
                        { label: 'value', kind: monaco.languages.CompletionItemKind.Variable, insertText: 'value', detail: 'Current cell value' },
                        // Common String Methods
                        { label: 'strip()', kind: monaco.languages.CompletionItemKind.Method, insertText: 'strip()', detail: 'Remove whitespace' },
                        { label: 'lower()', kind: monaco.languages.CompletionItemKind.Method, insertText: 'lower()', detail: 'Convert to lowercase' },
                        { label: 'upper()', kind: monaco.languages.CompletionItemKind.Method, insertText: 'upper()', detail: 'Convert to uppercase' },
                        { label: 'replace', kind: monaco.languages.CompletionItemKind.Method, insertText: 'replace(\'old\', \'new\')', detail: 'Replace substring' },
                        { label: 'split', kind: monaco.languages.CompletionItemKind.Method, insertText: 'split(\',\')', detail: 'Split string' },
                        // Regex/Validation
                        { label: 're.match', kind: monaco.languages.CompletionItemKind.Function, insertText: 're.match(r\'pattern\', value)', detail: 'Regex Match' },
                        { label: 're.sub', kind: monaco.languages.CompletionItemKind.Function, insertText: 're.sub(r\'pattern\', \'repl\', value)', detail: 'Regex Substitute' },
                        { label: 'isinstance', kind: monaco.languages.CompletionItemKind.Function, insertText: 'isinstance(value, str)', detail: 'Type check' },
                    ];
                    return { suggestions: suggestions };
                }
            });

            // SQL Suggestions (Analytics Focus)
            monaco.languages.registerCompletionItemProvider('sql', {
                provideCompletionItems: (model, position) => {
                    const suggestions = [
                        { label: 'SELECT', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'SELECT ' },
                        { label: 'FROM', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'FROM ' },
                        { label: 'WHERE', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'WHERE ' },
                        { label: 'GROUP BY', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'GROUP BY ' },
                        { label: 'ORDER BY', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'ORDER BY ' },
                        { label: 'LIMIT', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'LIMIT 50' },
                        { label: 'LEFT JOIN', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'LEFT JOIN ' },
                        { label: 'INNER JOIN', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'INNER JOIN ' },
                        { label: 'COUNT', kind: monaco.languages.CompletionItemKind.Function, insertText: 'COUNT(*)' },
                        { label: 'AVG', kind: monaco.languages.CompletionItemKind.Function, insertText: 'AVG(' },
                        { label: 'SUM', kind: monaco.languages.CompletionItemKind.Function, insertText: 'SUM(' },
                        { label: 'system_data_logs', kind: monaco.languages.CompletionItemKind.Class, insertText: 'system_data_logs', detail: 'Table' },
                        { label: 'users', kind: monaco.languages.CompletionItemKind.Class, insertText: 'users', detail: 'Table' },
                    ];
                    return { suggestions: suggestions };
                }
            });
        }
    };

    return (
        <div className="h-full w-full overflow-hidden rounded-md border border-slate-700 shadow-inner">
            <Editor
                height={height}
                defaultLanguage={language}
                language={language}
                value={value}
                onChange={onChange}
                theme={theme}
                onMount={handleEditorDidMount}
                options={{
                    readOnly: readOnly,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    fontSize: 13,
                    fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                    fontLigatures: true,
                    smoothScrolling: true,
                    padding: { top: 16, bottom: 16 },
                    renderLineHighlight: 'all',
                    cursorBlinking: 'smooth',
                    cursorSmoothCaretAnimation: 'on',
                    suggest: {
                        showWords: true,
                        showSnippets: true,
                    },
                    guides: {
                        indentation: true,
                        bracketPairs: true,
                    }
                }}
            />
        </div>
    );
};
