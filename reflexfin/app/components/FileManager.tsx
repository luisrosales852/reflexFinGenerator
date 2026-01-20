'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { StoredCSV } from '../lib/types';
import { useStoredCSVs, useStorageStats } from '../lib/hooks';

interface FileManagerProps {
    onSelectCSV?: (csv: StoredCSV) => void;
}

export default function FileManager({ onSelectCSV }: FileManagerProps) {
    const { csvs, isLoading, saveCSV, deleteCSV, refresh } = useStoredCSVs();
    const storageStats = useStorageStats();
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadMessage, setUploadMessage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File) => {
        if (!file.name.endsWith('.csv')) {
            setUploadMessage('Please upload a CSV file');
            return;
        }

        setIsUploading(true);
        setUploadMessage(null);

        try {
            const result = await saveCSV(file.name, file);
            if (result) {
                setUploadMessage(`Saved ${file.name} (${result.rowCount} rows)`);
                await refresh();
            } else {
                setUploadMessage('Error saving file. Check Supabase configuration.');
            }
        } catch (error) {
            console.error('Error uploading CSV:', error);
            setUploadMessage('Error uploading CSV file');
        } finally {
            setIsUploading(false);
        }
    };


    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
    };

    const handleDownload = (csv: StoredCSV) => {
        // Convert data back to CSV format
        const headers = csv.columns.join(',');
        const rows = csv.data.map(row =>
            csv.columns.map(col => {
                const val = row[col];
                if (typeof val === 'string' && val.includes(',')) {
                    return `"${val}"`;
                }
                return val;
            }).join(',')
        );

        const csvContent = [headers, ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = csv.filename;
        a.click();

        URL.revokeObjectURL(url);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatBytes = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Upload Area */}
            <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
          relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center
          transition-all duration-300 ease-out
          ${isDragging
                        ? 'border-emerald-400 bg-emerald-500/10 scale-[1.02]'
                        : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500 hover:bg-zinc-800/50'
                    }
          ${isUploading ? 'pointer-events-none opacity-50' : ''}
        `}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                />

                <div className="flex flex-col items-center gap-3">
                    <div className={`
            flex h-14 w-14 items-center justify-center rounded-full
            transition-all duration-300
            ${isDragging ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'}
          `}>
                        <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-lg font-medium text-zinc-200">Drop CSV files here</p>
                        <p className="text-sm text-zinc-500">or click to browse</p>
                    </div>
                </div>

                {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-zinc-900/80 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent"></div>
                            <span className="text-zinc-300">Saving...</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Upload Message */}
            {uploadMessage && (
                <div className={`rounded-lg px-4 py-2 text-sm ${uploadMessage.includes('Error')
                    ? 'bg-red-500/10 text-red-400'
                    : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                    {uploadMessage}
                </div>
            )}

            {/* Storage Usage */}
            <div className="rounded-xl bg-zinc-900/50 border border-zinc-800 p-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-zinc-400">Storage Usage</span>
                    <span className="text-sm text-zinc-300">
                        {formatBytes(storageStats.used)} / {formatBytes(storageStats.limit)}
                    </span>
                </div>
                <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                        className={`h-full transition-all ${storageStats.percentage > 80 ? 'bg-red-500' :
                            storageStats.percentage > 50 ? 'bg-yellow-500' : 'bg-emerald-500'
                            }`}
                        style={{ width: `${storageStats.percentage}%` }}
                    />
                </div>
            </div>

            {/* File List */}
            <div className="space-y-3">
                <h3 className="text-lg font-semibold text-zinc-100">Stored Files</h3>

                {csvs.length === 0 ? (
                    <div className="rounded-xl bg-zinc-900/30 border border-zinc-800/50 p-8 text-center">
                        <div className="flex flex-col items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800">
                                <svg className="h-6 w-6 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-zinc-400">No files stored yet</p>
                                <p className="text-sm text-zinc-600">Upload a CSV file to get started</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        {csvs.map(csv => (
                            <div
                                key={csv.id}
                                className="group rounded-xl bg-zinc-900/50 border border-zinc-800 p-4 hover:border-zinc-700 transition-all"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-zinc-200">{csv.filename}</h4>
                                            <div className="flex items-center gap-3 mt-1 text-sm text-zinc-500">
                                                <span>{csv.rowCount.toLocaleString()} rows</span>
                                                <span>•</span>
                                                <span>{csv.columns.length} columns</span>
                                                <span>•</span>
                                                <span>{formatDate(csv.uploadDate)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {onSelectCSV && (
                                            <button
                                                onClick={() => onSelectCSV(csv)}
                                                className="flex items-center gap-1.5 rounded-lg bg-violet-500/10 px-3 py-1.5 text-sm text-violet-400 hover:bg-violet-500/20 transition-colors"
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                                Use
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDownload(csv)}
                                            className="flex items-center gap-1.5 rounded-lg bg-zinc-700/50 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-700 transition-colors"
                                        >
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                            </svg>
                                            Download
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (confirm(`Delete ${csv.filename}?`)) {
                                                    deleteCSV(csv.id);
                                                }
                                            }}
                                            className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/20 transition-colors"
                                        >
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
