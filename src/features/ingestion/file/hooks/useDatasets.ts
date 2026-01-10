import { useState, useCallback } from 'react';
import { datasetsAPI } from '../../../../services/api';
import { useToast } from '../../../../components/feedback/Toast';

export interface Dataset {
    id: string;
    tag_id: string;
    display_id?: string;
    name: string;
    type: 'SINGLE' | 'GROUP';
    source_type: string;
    files: any[];
    created_at: string;
    status: string;
    processing_notes?: string;
}

export const useDatasets = () => {
    const { addToast } = useToast();
    const [datasets, setDatasets] = useState<Dataset[]>([]);
    const [datasetFilter, setDatasetFilter] = useState('');

    const fetchDatasets = useCallback(async () => {
        try {
            const data = await datasetsAPI.getDatasets();
            setDatasets((Array.isArray(data) ? data : []).map((d: any) => ({
                ...d,
                id: d.dataset_id,
                files: d.files || d.file_manifest || []
            })));
        } catch (e) {
            console.error("Failed to fetch datasets", e);
        }
    }, []);

    const deleteDataset = useCallback(async (id: string): Promise<boolean> => {
        if (confirm('Are you sure you want to delete this dataset? This will remove all associated files.')) {
            try {
                await datasetsAPI.deleteDataset(id);
                setDatasets(prev => prev.filter(d => d.id !== id));
                addToast('Dataset deleted', 'success');
                return true;
            } catch (e) {
                addToast('Failed to delete dataset', 'error');
                return false;
            }
        }
        return false;
    }, [addToast]);

    return {
        datasets,
        datasetFilter,
        setDatasetFilter,
        fetchDatasets,
        deleteDataset
    };
};
