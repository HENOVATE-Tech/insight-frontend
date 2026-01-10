import { useState, useCallback } from 'react';
import * as XLSX from 'xlsx';
import { datasetsAPI } from '../../../../services/api';
import { useToast } from '../../../../components/feedback/Toast';

export interface FileItem {
    id: string;
    file: File;
}

export const useFileUpload = (onUploadSuccess: (datasetId?: string) => void) => {
    const { addToast } = useToast();

    // UI State
    const [dragActive, setDragActive] = useState(false);

    // File State
    const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([]);
    const [datasetName, setDatasetName] = useState('');
    const [tagMethod, setTagMethod] = useState<'auto' | 'manual'>('auto');
    const [customTag, setCustomTag] = useState('');
    const [fileConfigs, setFileConfigs] = useState<any[]>([]);

    // Upload Process State
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const updateDatasetNameLogic = (Items: FileItem[], currentName: string) => {
        if (Items.length === 1 && !currentName.trim()) {
            setDatasetName(Items[0].file.name.split('.')[0]);
        }
    };

    const processFiles = useCallback(async (incomingFiles: File[]) => {
        const processedItems: FileItem[] = [];

        for (const file of incomingFiles) {
            // Check for Excel
            const isExcel = file.name.match(/\.(xlsx|xls)$/i);

            if (isExcel) {
                try {
                    const data = await file.arrayBuffer();
                    const workbook = XLSX.read(data, { type: 'array' });

                    if (workbook.SheetNames.length > 1) {
                        workbook.SheetNames.forEach(sheet => {
                            const virtual = new File([file], file.name, { type: file.type, lastModified: file.lastModified });
                            Object.defineProperty(virtual, 'sheetName', { value: sheet, writable: true });
                            processedItems.push({
                                id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                                file: virtual
                            });
                        });
                        continue;
                    }
                } catch (err) {
                    console.error("Error parsing excel", err);
                    addToast("Failed to read Excel sheets. Uploading as single file.", "error");
                }
            }

            processedItems.push({
                id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                file: file
            });
        }

        setSelectedFiles(prev => {
            const combined = [...prev, ...processedItems];
            updateDatasetNameLogic(combined, datasetName);
            return combined;
        });

        const newConfigs = processedItems.map(item => ({
            type: 'transaction',
            skipRows: 0,
            sheet_name: (item.file as any).sheetName
        }));

        setFileConfigs(prev => [...prev, ...newConfigs]);
    }, [datasetName, addToast]);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const newFiles = Array.from(e.dataTransfer.files);
            await processFiles(newFiles);
        }
    }, [processFiles]);

    const handleChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            const newFiles = Array.from(e.target.files);
            await processFiles(newFiles);
        }
    }, [processFiles]);

    const removeFile = useCallback((idx: number) => {
        setSelectedFiles(prev => {
            const filtered = prev.filter((_, i) => i !== idx);
            if (filtered.length === 0) setDatasetName('');
            return filtered;
        });
        setFileConfigs(prev => prev.filter((_, i) => i !== idx));
    }, []);

    const performUpload = async () => {
        if (selectedFiles.length === 0) return;

        // Validation for Group Upload
        if (selectedFiles.length > 1 && !datasetName.trim()) {
            addToast("Please provide a name for this file group.", "error");
            return;
        }

        // Validate File Classification
        for (let i = 0; i < selectedFiles.length; i++) {
            const config = fileConfigs[i] || {};
            if (!config.role_category || !config.role_type) {
                addToast(`Please select a Category and Type for file: ${selectedFiles[i].file.name}`, "error");
                return;
            }
        }

        setIsUploading(true);
        setUploadProgress(0);

        try {
            // 1. Create Dataset Container
            const finalName = datasetName || (selectedFiles.length === 1 ? selectedFiles[0].file.name : `Upload ${new Date().toISOString()}`);
            const dsType = selectedFiles.length > 1 ? 'GROUP' : 'SINGLE';

            const createPayload = {
                name: finalName,
                type: dsType,
                source_type: 'UPLOAD',
                status: 'Pending',
                tag_id: tagMethod === 'manual' && customTag ? customTag : `TAG-${Date.now().toString().slice(-6)}`,
                files: []
            };

            const createdDataset = await datasetsAPI.createDataset(createPayload);
            const datasetId = createdDataset.dataset_id;
            (window as any)._lastCreatedDatasetId = datasetId;

            if (!datasetId) throw new Error("Failed to create dataset container");

            // 2. Upload Files Sequentially
            const totalFiles = selectedFiles.length;
            for (let i = 0; i < totalFiles; i++) {
                const item = selectedFiles[i];
                const config = fileConfigs[i];

                const formData = new FormData();
                formData.append('file', item.file);

                if (config.role_category) formData.append('role_category', config.role_category);
                if (config.role_type) formData.append('role_type', config.role_type);
                if (config.role_subtype) formData.append('role_subtype', config.role_subtype);
                if (config.sheet_name) formData.append('sheet_name', config.sheet_name);
                if (config.skipRows) formData.append('skip_rows', String(config.skipRows));
                formData.append('source_type', config.role_type || 'transaction');

                await datasetsAPI.uploadDatasetFile(datasetId, formData);
                setUploadProgress(Math.round(((i + 1) / totalFiles) * 100));
            }

            // Success
            setUploadProgress(100);
            addToast('Upload successful!', 'success');
            setSelectedFiles([]);
            setDatasetName('');
            setFileConfigs([]);
            setUploadProgress(0);

            onUploadSuccess(datasetId); // Trigger refresh/navigation

        } catch (e: any) {
            setUploadProgress(0);
            const errorMsg = e.response?.data?.detail || e.message || "Upload failed. Please try again.";
            addToast(errorMsg, "error");

            // Cleanup: Delete the partially created dataset if upload failed
            const datasetId = (e.datasetId) || (window as any)._lastCreatedDatasetId;
            if (datasetId) {
                try {
                    await datasetsAPI.deleteDataset(datasetId);
                    console.log(`Cleaned up failed dataset: ${datasetId}`);
                } catch (cleanupErr) {
                    console.error("Failed to cleanup dataset", cleanupErr);
                }
            }
        } finally {
            (window as any)._lastCreatedDatasetId = null;
            setIsUploading(false);
        }
    };

    return {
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
        handleUpload: performUpload
    };
}
