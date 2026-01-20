'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';

interface CSVUploadProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
}

export default function CSVUpload({ onFileUpload, isLoading }: CSVUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    if (file && file.name.endsWith('.csv')) {
      setFileName(file.name);
      onFileUpload(file);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.name.endsWith('.csv')) {
      setFileName(file.name);
      onFileUpload(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onClick={handleClick}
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
        ${isLoading ? 'pointer-events-none opacity-50' : ''}
      `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        className="hidden"
      />
      
      <div className="flex flex-col items-center gap-4">
        {/* Upload Icon */}
        <div className={`
          flex h-16 w-16 items-center justify-center rounded-full
          transition-all duration-300
          ${isDragging 
            ? 'bg-emerald-500/20 text-emerald-400' 
            : 'bg-zinc-800 text-zinc-400'
          }
        `}>
          <svg 
            className="h-8 w-8" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={1.5} 
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" 
            />
          </svg>
        </div>

        {/* Text */}
        <div className="space-y-2">
          <p className="text-lg font-medium text-zinc-200">
            {fileName ? fileName : 'Drop your CSV file here'}
          </p>
          <p className="text-sm text-zinc-500">
            or click to browse from your computer
          </p>
        </div>

        {/* Supported formats badge */}
        <div className="flex items-center gap-2 rounded-full bg-zinc-800/50 px-4 py-1.5">
          <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
          <span className="text-xs font-medium text-zinc-400">CSV files supported</span>
        </div>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-zinc-900/80 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent"></div>
            <span className="text-zinc-300">Processing...</span>
          </div>
        </div>
      )}
    </div>
  );
}
