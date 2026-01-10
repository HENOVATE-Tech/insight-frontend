import React from 'react';
import { FileIngestionFeature } from '../file/FileIngestionFeature';

export const FileUpload = (props: any) => <FileIngestionFeature {...props} section="upload" />;
export const PreviewValidation = (props: any) => <FileIngestionFeature {...props} section="preview" />;
export const CleaningEngine = (props: any) => <FileIngestionFeature {...props} section="cleaner" />;
export const SchemaMapping = (props: any) => <FileIngestionFeature {...props} section="mapping" />;
export const IngestionAutomation = (props: any) => <FileIngestionFeature {...props} section="automation" />;
export const AiDataAnalysis = (props: any) => <FileIngestionFeature {...props} section="analysis" />;
export const DataScienceWorkspace = (props: any) => <FileIngestionFeature {...props} section="recon-conditions" />;
