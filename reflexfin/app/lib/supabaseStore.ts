// Supabase Storage for CSV files
// Stores files in Supabase Storage bucket and metadata in localStorage

import { supabase, CSV_BUCKET, isSupabaseConfigured } from './supabase';
import { StoredCSV, SalesData, AIAnnotation } from './types';

const METADATA_KEY = 'reflexfin_csv_metadata';
const ANNOTATIONS_KEY = 'reflexfin_annotations';


interface CSVMetadata {
    id: string;
    filename: string;
    uploadDate: string;
    rowCount: number;
    columns: string[];
    storagePath: string; // Path in Supabase Storage
}

function getMetadataList(): CSVMetadata[] {
    if (typeof window === 'undefined') return [];
    try {
        const stored = localStorage.getItem(METADATA_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
}

function saveMetadataList(list: CSVMetadata[]): void {
    localStorage.setItem(METADATA_KEY, JSON.stringify(list));
}

//CSV Storage (Supabase)

// Sync local metadata with what's actually in Supabase Storage bucket
export async function syncWithBucket(): Promise<void> {
    if (!isSupabaseConfigured()) return;

    try {
        // List all files in the bucket
        const { data: items, error } = await supabase.storage
            .from(CSV_BUCKET)
            .list('', { limit: 100 });

        if (error) {
            console.error('Error listing bucket:', error);
            return;
        }

        if (!items) return;

        const metadataList = getMetadataList();
        const bucketPaths = new Set<string>();

        // Helper function to add CSV file metadata
        const addCSVMetadata = async (storagePath: string, filename: string, folderId: string | null, createdAt?: string) => {
            bucketPaths.add(storagePath);

            // Check if we have metadata for this file
            const existing = metadataList.find(m => m.storagePath === storagePath);
            if (!existing) {
                // Download and parse to get metadata
                const { data: fileData } = await supabase.storage
                    .from(CSV_BUCKET)
                    .download(storagePath);

                if (fileData) {
                    const text = await fileData.text();
                    const parsedData = parseCSV(text);
                    const columns = parsedData.length > 0 ? Object.keys(parsedData[0]) : [];

                    // Use folder name as id, or generate one for root-level files
                    const id = folderId || `csv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

                    metadataList.push({
                        id,
                        filename,
                        uploadDate: createdAt || new Date().toISOString(),
                        rowCount: parsedData.length,
                        columns,
                        storagePath,
                    });
                }
            }
        };

        for (const item of items) {
            // Check if this is a root-level CSV file (has id and name ends with .csv)
            if (item.id && item.name.endsWith('.csv')) {
                // This is a CSV file at root level
                await addCSVMetadata(item.name, item.name, null, item.created_at);
            } else if (!item.id || !item.name.endsWith('.csv')) {
                // This might be a folder (id is null for folders) or a non-CSV file
                // Try to list contents as a folder
                const { data: files } = await supabase.storage
                    .from(CSV_BUCKET)
                    .list(item.name, { limit: 10 });

                if (files && files.length > 0) {
                    const csvFile = files.find(f => f.name.endsWith('.csv'));
                    if (csvFile) {
                        const storagePath = `${item.name}/${csvFile.name}`;
                        await addCSVMetadata(storagePath, csvFile.name, item.name, csvFile.created_at);
                    }
                }
            }
        }

        // Remove metadata for files that no longer exist in bucket
        const filtered = metadataList.filter(m => bucketPaths.has(m.storagePath));
        saveMetadataList(filtered);
    } catch (error) {
        console.error('Error syncing with bucket:', error);
    }
}

export async function getAllCSVs(): Promise<StoredCSV[]> {
    // First sync with bucket to discover new files
    await syncWithBucket();

    const metadataList = getMetadataList();

    return metadataList.map(meta => ({
        id: meta.id,
        filename: meta.filename,
        uploadDate: meta.uploadDate,
        rowCount: meta.rowCount,
        columns: meta.columns,
        data: [], // Data loaded separately
    }));
}

export async function getCSVById(id: string): Promise<StoredCSV | null> {
    if (!isSupabaseConfigured()) {
        console.error('Supabase not configured');
        return null;
    }

    const metadataList = getMetadataList();
    const metadata = metadataList.find(m => m.id === id);

    if (!metadata) return null;

    try {
        const { data, error } = await supabase.storage
            .from(CSV_BUCKET)
            .download(metadata.storagePath);

        if (error) {
            console.error('Error downloading CSV:', error);
            return null;
        }

        // Parse CSV content
        const text = await data.text();
        const parsedData = parseCSV(text);

        return {
            id: metadata.id,
            filename: metadata.filename,
            uploadDate: metadata.uploadDate,
            rowCount: metadata.rowCount,
            columns: metadata.columns,
            data: parsedData,
        };
    } catch (error) {
        console.error('Error loading CSV:', error);
        return null;
    }
}

export async function saveCSV(filename: string, file: File): Promise<StoredCSV | null> {
    if (!isSupabaseConfigured()) {
        console.error('Supabase not configured');
        return null;
    }

    const id = `csv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const storagePath = `${id}/${filename}`;

    try {
        // Upload file to Supabase Storage
        const { error: uploadError } = await supabase.storage
            .from(CSV_BUCKET)
            .upload(storagePath, file, {
                contentType: 'text/csv',
                upsert: true,
            });

        if (uploadError) {
            console.error('Error uploading CSV:', uploadError);
            return null;
        }

        // Parse CSV to get metadata
        const text = await file.text();
        const parsedData = parseCSV(text);
        const columns = parsedData.length > 0 ? Object.keys(parsedData[0]) : [];

        // Save metadata locally
        const metadata: CSVMetadata = {
            id,
            filename,
            uploadDate: new Date().toISOString(),
            rowCount: parsedData.length,
            columns,
            storagePath,
        };

        const metadataList = getMetadataList();

        // Check if file with same name exists, update it
        const existingIndex = metadataList.findIndex(m => m.filename === filename);
        if (existingIndex >= 0) {
            // Delete old file from storage
            await supabase.storage
                .from(CSV_BUCKET)
                .remove([metadataList[existingIndex].storagePath]);

            metadataList[existingIndex] = metadata;
        } else {
            metadataList.push(metadata);
        }

        saveMetadataList(metadataList);

        return {
            id: metadata.id,
            filename: metadata.filename,
            uploadDate: metadata.uploadDate,
            rowCount: metadata.rowCount,
            columns: metadata.columns,
            data: parsedData,
        };
    } catch (error) {
        console.error('Error saving CSV:', error);
        return null;
    }
}

export async function deleteCSV(id: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;

    const metadataList = getMetadataList();
    const metadata = metadataList.find(m => m.id === id);

    if (!metadata) return false;

    try {
        // Delete from Supabase Storage
        const { error } = await supabase.storage
            .from(CSV_BUCKET)
            .remove([metadata.storagePath]);

        if (error) {
            console.error('Error deleting CSV from storage:', error);
        }

        // Remove from local metadata
        const filtered = metadataList.filter(m => m.id !== id);
        saveMetadataList(filtered);

        // Also remove any annotations
        deleteAnnotationsForData(id);

        return true;
    } catch (error) {
        console.error('Error deleting CSV:', error);
        return false;
    }
}

// ==================== CSV Parsing ====================

function parseCSV(text: string): SalesData[] {
    const lines = text.split('\n');
    if (lines.length === 0) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));

    return lines.slice(1).filter(line => line.trim()).map(line => {
        const values: string[] = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                values.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        values.push(current.trim());

        const row: Record<string, unknown> = {};
        headers.forEach((header, index) => {
            const value = values[index]?.replace(/"/g, '') || '';
            if (['Month', 'Year', 'CANTIDAD', 'PrecioUnUSD', 'extVentasUSD', 'CostoUnUSD', 'extCostUSD', 'Week'].includes(header)) {
                row[header] = parseFloat(value) || 0;
            } else {
                row[header] = value;
            }
        });

        return row as unknown as SalesData;
    });
}

// ==================== AI Annotations (localStorage) ====================

export function getAllAnnotations(): AIAnnotation[] {
    if (typeof window === 'undefined') return [];
    try {
        const stored = localStorage.getItem(ANNOTATIONS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
}

export function getAnnotationsForData(dataId: string): AIAnnotation[] {
    return getAllAnnotations().filter(a => a.dataId === dataId);
}

export function saveAnnotation(annotation: Omit<AIAnnotation, 'id' | 'createdAt'>): AIAnnotation {
    const annotations = getAllAnnotations();

    const newAnnotation: AIAnnotation = {
        ...annotation,
        id: `ann_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
    };

    annotations.push(newAnnotation);
    localStorage.setItem(ANNOTATIONS_KEY, JSON.stringify(annotations));

    return newAnnotation;
}

export function deleteAnnotationsForData(dataId: string): void {
    const annotations = getAllAnnotations();
    const filtered = annotations.filter(a => a.dataId !== dataId);
    localStorage.setItem(ANNOTATIONS_KEY, JSON.stringify(filtered));
}

//Storage Stats

export function getStorageUsage(): { used: number; limit: number; percentage: number } {
    return {
        used: 0,
        limit: 1024 * 1024 * 1024, // 1GB (Supabase free tier)
        percentage: 0,
    };
}
