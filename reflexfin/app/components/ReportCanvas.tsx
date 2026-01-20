'use client';

import type { SalesData } from '../lib/types';

interface ReportCanvasProps {
    data: SalesData[];
}

/**
 * ReportCanvas - A blank canvas for AI-driven visualizations
 * 
 * This component will serve as the foundation for AI-generated reports.
 * The AI agent will analyze the data and specify which columns to filter
 * and which visualizations to render here.
 * 
 * Future functionality:
 * - AI-driven column filtering
 * - Dynamic chart specification rendering
 * - Interactive report building
 */
export default function ReportCanvas({ data }: ReportCanvasProps) {
    return (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-zinc-100">Report Canvas</h2>
                    <p className="text-sm text-zinc-500 mt-1">
                        AI-powered visualizations will appear here
                    </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800/50 border border-zinc-700/50">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-sm text-zinc-400">
                        {data.length.toLocaleString()} records loaded
                    </span>
                </div>
            </div>

            {/* Blank Canvas Area */}
            <div className="min-h-[500px] rounded-xl border-2 border-dashed border-zinc-700/50 bg-zinc-950/30 flex flex-col items-center justify-center p-12">
                {/* AI Visualization Placeholder */}
                <div className="text-center max-w-md">
                    {/* Icon */}
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-500/20">
                        <svg className="h-10 w-10 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-semibold text-zinc-200 mb-3">
                        Ready for AI Analysis
                    </h3>

                    {/* Description */}
                    <p className="text-zinc-500 text-sm leading-relaxed mb-6">
                        Use the AI Assistant to analyze your data and generate custom visualizations.
                        The agent will filter columns and create charts based on your requirements.
                    </p>

                    {/* Data Preview Badge */}
                    <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-zinc-800/50 border border-zinc-700/50">
                        <svg className="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-sm text-zinc-400">
                            Data ready for analysis
                        </span>
                    </div>
                </div>
            </div>

            {/* Footer Info */}
            <div className="mt-6 flex items-center justify-between text-sm text-zinc-600">
                <span>Switch to "AI Assistant" tab to generate reports</span>
                <span className="flex items-center gap-2">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Powered by AI
                </span>
            </div>
        </div>
    );
}
