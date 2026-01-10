import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpDown, Filter, MoreVertical } from 'lucide-react';

export type GridSelection = {
    type: 'all' | 'column' | 'row' | 'cell';
    id?: string | number;
    cell?: { r: number, c: string };
};

interface DataPrepGridProps {
    columns: string[];
    data: any[];
    isLoading: boolean;
    onCellUpdate?: (rowIndex: number, column: string, value: any, colIndex?: number) => void;
    columnStats?: Record<string, any>;
    onHeaderAction?: (column: string, action: string) => void;
    selection?: GridSelection;
    onSelectionChange?: (sel: GridSelection) => void;
}

const QualityBar = ({ stats }: { stats: any }) => {
    if (!stats) return null;
    const { valid, missing, total } = stats;
    const validPct = (valid / total) * 100;
    const missingPct = (missing / total) * 100;

    return (
        <div className="h-2 w-full flex mt-1.5 rounded-full overflow-hidden bg-slate-100 ring-1 ring-slate-100">
            <div className="bg-emerald-500 h-full" style={{ width: `${validPct}%` }} title={`Valid: ${valid} rows`} />
            <div className="bg-red-400 h-full" style={{ width: `${missingPct}%` }} title={`Missing: ${missing} rows`} />
        </div>
    );
};

const getColumnLabel = (index: number): string => {
    let label = '';
    let i = index;
    while (i >= 0) {
        label = String.fromCharCode((i % 26) + 65) + label;
        i = Math.floor(i / 26) - 1;
    }
    return label;
};

// CONSTANTS
const ROW_HEIGHT = 32;
const TOTAL_ROWS_VIRTUAL = 1_000_000;
const OVERSCAN = 10;

export const DataPrepGrid: React.FC<DataPrepGridProps> = ({
    columns, data, isLoading, onCellUpdate, columnStats, onHeaderAction,
    selection, onSelectionChange
}) => {
    const [editingCell, setEditingCell] = useState<{ r: number, c: string, colIdx: number } | null>(null);
    const [tempValue, setTempValue] = useState("");

    // Virtual Scroll State
    const containerRef = useRef<HTMLDivElement>(null);
    const [scrollTop, setScrollTop] = useState(0);
    const [viewportHeight, setViewportHeight] = useState(600);

    useEffect(() => {
        setEditingCell(null);
    }, [data]);

    // Resize Observer
    useEffect(() => {
        if (!containerRef.current) return;
        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setViewportHeight(entry.contentRect.height);
            }
        });
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);

    // Global Key Events (Ctrl+A)
    useEffect(() => {
        const handleGlobalKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
                e.preventDefault();
                if (onSelectionChange) onSelectionChange({ type: 'all' });
            }
        };
        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, [onSelectionChange]);


    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        setScrollTop(e.currentTarget.scrollTop);
    };

    // Calculate Virtual Window
    const totalRowCount = Math.max(data?.length || 0, TOTAL_ROWS_VIRTUAL);
    const totalHeight = totalRowCount * ROW_HEIGHT;

    // Row indices
    const startIndex = Math.floor(scrollTop / ROW_HEIGHT);
    const endIndex = Math.min(
        startIndex + Math.ceil(viewportHeight / ROW_HEIGHT) + OVERSCAN,
        totalRowCount
    );
    const renderStartIndex = Math.max(0, startIndex - OVERSCAN);

    // Spacers for Table approach
    // We use a top spacer row and bottom spacer row to fake height
    const paddingTop = renderStartIndex * ROW_HEIGHT;
    const paddingBottom = (totalRowCount - endIndex) * ROW_HEIGHT;

    // Column Virtualization (Simple Buffer)
    const MIN_COLS = 26;
    const BUFFER_COLS = 5;
    const realColCount = columns.length;
    const totalColCount = Math.max(realColCount + BUFFER_COLS, MIN_COLS);

    const displayColumns = Array.from({ length: totalColCount }, (_, i) => {
        if (i < realColCount) return columns[i];
        return getColumnLabel(i);
    });

    const handleCellClick = (r: number, c: string, currentVal: any) => {
        if (editingCell) return;
        if (onSelectionChange) onSelectionChange({ type: 'cell', cell: { r, c } });
    }

    const handleDoubleClick = (r: number, c: string, colIdx: number, currentVal: any) => {
        setEditingCell({ r, c, colIdx });
        setTempValue(String(currentVal ?? ""));
    };

    const commitEdit = () => {
        if (editingCell && onCellUpdate) {
            onCellUpdate(editingCell.r, editingCell.c, tempValue, editingCell.colIdx);
        }
        setEditingCell(null);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') commitEdit();
        else if (e.key === 'Escape') setEditingCell(null);
    }

    const isSelected = (r: number, c: string, colName: string) => {
        if (!selection) return false;
        if (selection.type === 'all') return true;
        if (selection.type === 'column' && selection.id === colName) return true;
        if (selection.type === 'row' && selection.id === r) return true;
        if (selection.type === 'cell' && selection.cell?.r === r && selection.cell?.c === c) return true;
        return false;
    };

    const handleHeaderClick = (col: string) => onSelectionChange?.({ type: 'column', id: col });
    const handleRowNumberClick = (idx: number) => onSelectionChange?.({ type: 'row', id: idx });
    const handleCornerClick = () => onSelectionChange?.({ type: 'all' });
    const triggerAction = (col: string, action: string) => onHeaderAction?.(col, action);


    if (isLoading) return <div className="flex justify-center items-center h-full text-slate-400">Loading...</div>;

    // Generate visible row indices
    const visibleRows = [];
    for (let i = renderStartIndex; i < endIndex; i++) {
        visibleRows.push(i);
    }

    return (
        <div
            ref={containerRef}
            onScroll={handleScroll}
            className="w-full h-full overflow-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg relative"
        >
            <table className="min-w-fit text-left text-sm whitespace-nowrap border-collapse table-fixed">
                <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0 z-30 shadow-sm">
                    <tr>
                        <th onClick={handleCornerClick} className="sticky left-0 bg-slate-50 dark:bg-slate-800 w-12 px-2 py-2 text-center text-xs font-mono text-slate-400 border-b dark:border-slate-700 border-r border-slate-200 select-none cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 z-40">#</th>
                        {displayColumns.map((col, i) => {
                            const isRealCol = i < realColCount;
                            return (
                                <th key={col || i} onClick={() => handleHeaderClick(col)} className={`px-3 py-2 font-semibold text-slate-700 dark:text-slate-200 border-b dark:border-slate-700 border-r border-slate-200 dark:border-slate-800 w-[120px] max-w-[300px] h-[40px] group select-none relative cursor-pointer ${selection?.type === 'column' && selection.id === col ? 'bg-emerald-50 dark:bg-emerald-900/20' : ''
                                    }`}>
                                    <div className="flex flex-col gap-1 h-full justify-center">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1.5 overflow-hidden w-full">
                                                <span className={`truncate w-full block text-center ${!isRealCol ? 'text-slate-400 font-normal' : ''}`} title={col}>{col}</span>
                                                {isRealCol && columnStats?.[col] && (
                                                    <span className="text-[9px] font-normal text-slate-400 bg-slate-100 px-1 rounded absolute top-1 right-1">{columnStats[col].type}</span>
                                                )}
                                            </div>
                                            {isRealCol && (
                                                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity bg-slate-50 dark:bg-slate-800 absolute right-1 shadow-sm border border-slate-200 rounded z-20 top-1">
                                                    <button onClick={(e) => { e.stopPropagation(); triggerAction(col, 'filter'); }} className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"><Filter size={10} /></button>
                                                    <button onClick={(e) => { e.stopPropagation(); triggerAction(col, 'sort'); }} className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"><ArrowUpDown size={10} /></button>
                                                </div>
                                            )}
                                        </div>
                                        {isRealCol && columnStats?.[col] && <div className="absolute bottom-0 left-0 right-0 px-2 pb-1"><QualityBar stats={columnStats[col]} /></div>}
                                    </div>
                                    {selection?.type === 'column' && selection.id === col && <div className="absolute inset-0 border-2 border-emerald-500 pointer-events-none"></div>}
                                </th>
                            )
                        })}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 relative">
                    {/* Top Spacer Row */}
                    {paddingTop > 0 && <tr style={{ height: paddingTop }} aria-hidden="true" />}

                    {visibleRows.map((idx) => {
                        const isRealRow = idx < (data?.length || 0);
                        const rowData = isRealRow ? data[idx] : null;

                        return (
                            <tr key={idx} className="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors" style={{ height: ROW_HEIGHT }}>
                                <td
                                    onClick={() => handleRowNumberClick(idx)}
                                    className={`sticky left-0 bg-white dark:bg-slate-900 w-12 px-2 py-1.5 text-center text-xs font-mono text-slate-400 border-b border-b-slate-100 dark:border-b-slate-800 border-r border-slate-200 dark:border-slate-800 select-none cursor-pointer hover:text-emerald-500 z-10 ${selection?.type === 'row' && selection.id === idx ? 'bg-emerald-50/50 text-emerald-600 font-bold' : ''
                                        }`}
                                >
                                    {idx + 1}
                                </td>
                                {displayColumns.map((col, colIdx) => {
                                    const isRealCol = colIdx < realColCount;
                                    const isEditing = editingCell?.r === idx && editingCell?.c === col;
                                    const selected = isSelected(idx, col, col);

                                    return (
                                        <td
                                            key={`${idx}-${colIdx}`} // stable key locally
                                            onClick={() => handleCellClick(idx, col, isRealRow && isRealCol ? rowData[col] : null)}
                                            onDoubleClick={() => handleDoubleClick(idx, col, colIdx, isRealRow && isRealCol ? rowData[col] : null)}
                                            className={`px-3 py-1.5 border-r border-b border-slate-100 dark:border-slate-800 w-[120px] max-w-[300px] truncate cursor-default
                                                ${selected ? 'bg-blue-50 dark:bg-blue-900/20' : ''} 
                                                ${isEditing ? 'p-0 ring-2 ring-emerald-500 z-20 bg-white' : ''}
                                                ${selection?.type === 'cell' && selection.cell?.r === idx && selection.cell?.c === col ? 'ring-2 ring-emerald-500 z-10' : ''}
                                            `}
                                            title={isRealRow && isRealCol ? String(rowData[col]) : ''}
                                        >
                                            {isEditing ? (
                                                <input
                                                    autoFocus
                                                    value={tempValue}
                                                    onChange={(e) => setTempValue(e.target.value)}
                                                    onBlur={commitEdit}
                                                    onKeyDown={handleKeyDown}
                                                    className="w-full h-full px-3 py-1.5 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                                                />
                                            ) : (
                                                (isRealRow && isRealCol && rowData[col] !== null && rowData[col] !== undefined) ? (
                                                    <span className="text-slate-600 dark:text-slate-300">{String(rowData[col])}</span>
                                                ) : null
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        );
                    })}

                    {/* Bottom Spacer Row */}
                    {paddingBottom > 0 && <tr style={{ height: paddingBottom }} aria-hidden="true" />}
                </tbody>
            </table>
        </div>
    );
};
