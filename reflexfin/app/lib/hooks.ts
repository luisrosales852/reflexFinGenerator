// React hooks for data layer integration
// Provides reactive access to stored data and AI annotations

'use client';

import { useState, useEffect, useCallback } from 'react';
import { StoredCSV, AIAnnotation, DataContext } from './types';
import * as supabaseStore from './supabaseStore';

// CSV Hooks - Async for Supabase

export function useStoredCSVs() {
    const [csvs, setCSVs] = useState<StoredCSV[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const refresh = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await supabaseStore.getAllCSVs();
            setCSVs(data);
        } catch (error) {
            console.error('Error loading CSVs:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const saveCSV = useCallback(async (filename: string, file: File) => {
        const saved = await supabaseStore.saveCSV(filename, file);
        await refresh();
        return saved;
    }, [refresh]);

    const deleteCSV = useCallback(async (id: string) => {
        const success = await supabaseStore.deleteCSV(id);
        if (success) await refresh();
        return success;
    }, [refresh]);

    return {
        csvs,
        isLoading,
        refresh,
        saveCSV,
        deleteCSV,
    };
}

export function useCSV(id: string | null) {
    const [csv, setCSV] = useState<StoredCSV | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadCSV = async () => {
            setIsLoading(true);
            if (id) {
                const data = await supabaseStore.getCSVById(id);
                setCSV(data);
            } else {
                setCSV(null);
            }
            setIsLoading(false);
        };
        loadCSV();
    }, [id]);

    return { csv, isLoading };
}

// AI Annotation Hooks

export function useAnnotations(dataId?: string) {
    const [annotations, setAnnotations] = useState<AIAnnotation[]>([]);

    const refresh = useCallback(() => {
        if (dataId) {
            setAnnotations(supabaseStore.getAnnotationsForData(dataId));
        } else {
            setAnnotations(supabaseStore.getAllAnnotations());
        }
    }, [dataId]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const addAnnotation = useCallback((
        annotation: Omit<AIAnnotation, 'id' | 'createdAt'>
    ) => {
        const saved = supabaseStore.saveAnnotation(annotation);
        refresh();
        return saved;
    }, [refresh]);

    return {
        annotations,
        refresh,
        addAnnotation,
    };
}

// Data Context Hook - Provides unified access to data for AI agents

export function useDataContext(activeCSVId?: string): DataContext {
    const { csvs } = useStoredCSVs();
    const { csv: activeCSV } = useCSV(activeCSVId || null);
    const { annotations } = useAnnotations(activeCSVId);

    return {
        activeCSV,
        allCSVs: csvs,
        annotations,
    };
}

// Storage Stats Hook

export function useStorageStats() {
    const [stats, setStats] = useState({ used: 0, limit: 0, percentage: 0 });

    useEffect(() => {
        setStats(supabaseStore.getStorageUsage());
    }, []);

    return stats;
}

