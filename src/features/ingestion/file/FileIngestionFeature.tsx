import React, { useState, useEffect } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { useToast } from '../../../components/feedback/Toast';
import { datasetsAPI } from '../../../services/api';

// Hooks
import { useDatasets, Dataset } from './hooks/useDatasets';
import { useFileUpload } from './hooks/useFileUpload';

// Import Modules
import { FileUpload } from './pages/FileUpload';
import { PreviewAndValidation } from './pages/PreviewValidation';
import { SchemaMapping } from './pages/SchemaMapping';
import { DataPrepLayout } from '../../data-prep/DataPrepLayout';
import { IngestionAutomation } from './pages/IngestionAutomation';

interface FileIngestionFeatureProps {
    section?: 'upload' | 'preview' | 'cleaner' | 'mapping' | 'automation' | 'api' | 'analysis' | 'recon-conditions' | 'upload-file' | 'upload-preview' | 'upload-mapping' | 'upload-automation' | 'upload-cleaner' | 'upload-analysis' | 'api-recon-conditions' | 'api-reconciliation';
    onTabChange?: (tab: string) => void;
    onNavigate?: (tab: string) => void;
    onLaunchWorkspace?: (datasetId: string, mode?: string) => void;
}

export const FileIngestionFeature: React.FC<FileIngestionFeatureProps> = ({ section = 'upload', onTabChange, onNavigate, onLaunchWorkspace }) => {
    const { addToast } = useToast();

    // Unified Navigation Handler
    const handleNavigation = (tab: string) => {
        if (onTabChange) onTabChange(tab);
        if (onNavigate) onNavigate(tab);
    };

    // State for Selected Dataset (Globals for this Feature)
    // Persist to localStorage to survive unmounts during navigation
    const [activeDatasetId, setActiveDatasetId] = useState<string | null>(() => localStorage.getItem('activeIngestionDatasetId'));

    const updateActiveDataset = (id: string | null) => {
        setActiveDatasetId(id);
        if (id) localStorage.setItem('activeIngestionDatasetId', id);
        else localStorage.removeItem('activeIngestionDatasetId');
    };

    // 1. Dataset Management Hook
    const {
        datasets,
        datasetFilter,
        setDatasetFilter,
        fetchDatasets,
        deleteDataset
    } = useDatasets();

    // 2. File Upload Hook
    const onUploadSuccess = async (datasetId?: string) => {
        await fetchDatasets();
        if (datasetId) updateActiveDataset(datasetId);
        handleNavigation('upload-mapping');
    };

    const {
        dragActive,
        selectedFiles,
        datasetName, setDatasetName,
        tagMethod, setTagMethod,
        customTag, setCustomTag,
        fileConfigs, setFileConfigs,
        isUploading,
        uploadProgress,
        handleDrag,
        handleDrop,
        handleChange,
        removeFile,
        handleUpload
    } = useFileUpload(onUploadSuccess);

    // Initial Fetch
    useEffect(() => {
        fetchDatasets();
    }, [fetchDatasets]);

    // --- Module B: Clean State (Ingestion) ---
    // Todo: Move to useIngestion hook if this grows
    const [isIngesting, setIsIngesting] = useState(false);
    const handleIngest = async (datasetId: string) => {
        setIsIngesting(true);
        try {
            const result = await datasetsAPI.ingestDataset(datasetId);
            addToast(`Ingestion complete: ${result.metrics?.total_valid || 0} valid, ${result.metrics?.total_quarantined || 0} quarantined.`, 'success');
            await fetchDatasets();
            updateActiveDataset(datasetId);
            handleNavigation('upload-mapping');
        } catch (e: any) {
            console.error("Ingestion failed", e);
            addToast(e.response?.data?.detail || "Ingestion failed.", "error");
        } finally {
            setIsIngesting(false);
        }
    };

    // --- Module C: Mapping State ---
    const [isSourceColumnsOpen, setIsSourceColumnsOpen] = useState(false);
    const [viewingFile, setViewingFile] = useState<{ file: any, dataset: Dataset | null } | null>(null);
    const [fileColumns, setFileColumns] = useState<string[]>([]);
    const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});

    // Automatic Redirect to Full Screen for Data Prep sections
    useEffect(() => {
        const dataPrepSections = ['cleaner', 'upload-cleaner', 'mapping', 'upload-mapping'];
        if (dataPrepSections.includes(section as string) && onLaunchWorkspace) {
            const mode = (section === 'mapping' || section === 'upload-mapping') ? 'mapping' : 'dashboard';
            // Use a small timeout to ensure state/rendering is stable if needed, though usually not required
            onLaunchWorkspace(activeDatasetId || 'demo-dataset-01', mode);
        }
    }, [section, onLaunchWorkspace, activeDatasetId]);

    return (
        <div className="h-full flex flex-col">
            <div className="flex-1 overflow-hidden relative pt-4">
                {section === 'upload' && (
                    <FileUpload
                        dragActive={dragActive}
                        selectedFiles={selectedFiles}
                        datasetName={datasetName}
                        setDatasetName={setDatasetName}
                        tagMethod={tagMethod}
                        setTagMethod={setTagMethod}
                        customTag={customTag}
                        setCustomTag={setCustomTag}
                        isUploading={isUploading}
                        uploadProgress={uploadProgress}
                        fileConfigs={fileConfigs}
                        setFileConfigs={setFileConfigs}
                        handleDrag={handleDrag}
                        handleDrop={handleDrop}
                        handleChange={handleChange}
                        handleUpload={handleUpload}
                        removeFile={removeFile}
                        onNavigate={handleNavigation}
                        onSelectDataset={(id) => {
                            updateActiveDataset(id);
                            handleNavigation('upload-mapping');
                        }}
                        datasets={datasets}
                        onRefresh={fetchDatasets}
                    />
                )}

                {/* Data Preparation Workspace (Dashboard + Clean + Map) */}
                {/* Note: Automatically redirects to full-screen mode via useEffect above */}
                {(section === 'cleaner' || section === 'upload-cleaner' || section === 'mapping' || section === 'upload-mapping') && (
                    <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 animate-in fade-in duration-500">
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative">
                                <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-indigo-500 animate-spin"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <FileSpreadsheet size={24} className="text-indigo-500" />
                                </div>
                            </div>
                            <div className="text-center">
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Opening Workspace</h2>
                                <p className="text-slate-500 text-sm">Initializing full-screen Data Preparation Engine...</p>
                            </div>
                        </div>
                    </div>
                )}

                {(section === 'automation' || section === 'upload-automation') && (
                    <IngestionAutomation
                        datasetId={activeDatasetId || ''}
                        onBack={() => handleNavigation('upload-cleaner')} // Or back to wherever they came from
                    />
                )}
            </div>
        </div>
    );
};
