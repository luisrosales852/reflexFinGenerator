// Data persistence layer using localStorage for CSV storage
// This module provides the foundation for AI agents to build interpretive layers on top

import { StoredCSV, SalesData, AIAnnotation } from './types';

const CSV_STORAGE_KEY = 'reflexfin_csvs';
const ANNOTATIONS_KEY = 'reflexfin_annotations';

// ==================== CSV Storage ====================

export function getAllCSVs(): StoredCSV[] {
    if (typeof window === 'undefined') return [];

    try {
        const stored = localStorage.getItem(CSV_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Error reading CSVs from storage:', error);
        return [];
    }
}

export function getCSVById(id: string): StoredCSV | null {
    const csvs = getAllCSVs();
    return csvs.find(csv => csv.id === id) || null;
}

export function saveCSV(filename: string, data: SalesData[]): StoredCSV {
    const csvs = getAllCSVs();

    // Generate unique ID
    const id = `csv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Extract column names from first row
    const columns = data.length > 0 ? Object.keys(data[0]) : [];

    const newCSV: StoredCSV = {
        id,
        filename,
        data,
        uploadDate: new Date().toISOString(),
        rowCount: data.length,
        columns,
    };

    // Check if file with same name exists, update it
    const existingIndex = csvs.findIndex(csv => csv.filename === filename);
    if (existingIndex >= 0) {
        csvs[existingIndex] = { ...newCSV, id: csvs[existingIndex].id };
    } else {
        csvs.push(newCSV);
    }

    localStorage.setItem(CSV_STORAGE_KEY, JSON.stringify(csvs));
    return newCSV;
}

export function deleteCSV(id: string): boolean {
    const csvs = getAllCSVs();
    const filtered = csvs.filter(csv => csv.id !== id);

    if (filtered.length === csvs.length) return false;

    localStorage.setItem(CSV_STORAGE_KEY, JSON.stringify(filtered));

    // Also remove any annotations for this CSV
    deleteAnnotationsForData(id);

    return true;
}

export function updateCSVData(id: string, data: SalesData[]): StoredCSV | null {
    const csvs = getAllCSVs();
    const index = csvs.findIndex(csv => csv.id === id);

    if (index === -1) return null;

    csvs[index] = {
        ...csvs[index],
        data,
        rowCount: data.length,
    };

    localStorage.setItem(CSV_STORAGE_KEY, JSON.stringify(csvs));
    return csvs[index];
}


export function getAllAnnotations(): AIAnnotation[] {
    if (typeof window === 'undefined') return [];

    try {
        const stored = localStorage.getItem(ANNOTATIONS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Error reading annotations from storage:', error);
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

export function getStorageUsage(): { used: number; limit: number; percentage: number } {
    if (typeof window === 'undefined') return { used: 0, limit: 5 * 1024 * 1024, percentage: 0 };

    let used = 0;
    for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
            used += localStorage[key].length * 2; // UTF-16 = 2 bytes per char
        }
    }

    const limit = 5 * 1024 * 1024; // 5MB typical localStorage limit

    return {
        used,
        limit,
        percentage: (used / limit) * 100,
    };
}

export function clearAllData(): void {
    localStorage.removeItem(CSV_STORAGE_KEY);
    localStorage.removeItem(ANNOTATIONS_KEY);
}
