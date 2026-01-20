'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ChatWidget from './components/ChatWidget';
import ReportCanvas from './components/ReportCanvas';
import { useStoredCSVs, useCSV } from './lib/hooks';
import type { SalesData } from './lib/types';

type TabType = 'dashboard' | 'chat';

export default function Home() {
  const { csvs, isLoading: isLoadingCSVs, refresh: refreshCSVs } = useStoredCSVs();
  const [selectedCSVId, setSelectedCSVId] = useState<string | null>(null);
  const { csv: selectedCSV, isLoading: isLoadingCSV } = useCSV(selectedCSVId);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  // Auto-select first CSV if available and none selected
  useEffect(() => {
    if (csvs.length > 0 && !selectedCSVId) {
      setSelectedCSVId(csvs[0].id);
    }
  }, [csvs, selectedCSVId]);

  const data: SalesData[] = selectedCSV?.data || [];
  const isLoading = isLoadingCSVs || isLoadingCSV;


  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-violet-600/10 blur-3xl"></div>
        <div className="absolute top-1/2 -left-40 h-80 w-80 rounded-full bg-emerald-600/10 blur-3xl"></div>
        <div className="absolute -bottom-40 right-1/3 h-80 w-80 rounded-full bg-cyan-600/10 blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="relative border-b border-zinc-800/50 bg-zinc-950/50 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-zinc-100">ReflexFin</h1>
                <p className="text-xs text-zinc-500">Financial Report Generator</p>
              </div>
            </div>

            {/* Data Source Selector */}
            {selectedCSV && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-zinc-500">Data source:</span>
                <select
                  value={selectedCSV.id}
                  onChange={(e) => setSelectedCSVId(e.target.value)}
                  className="rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 focus:border-violet-500 focus:outline-none"
                >
                  {csvs.map(csv => (
                    <option key={csv.id} value={csv.id}>
                      {csv.filename} ({csv.rowCount.toLocaleString()} rows)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Navigation */}
            <nav className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-violet-500/25">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Dashboard
              </div>
              <Link
                href="/my-info"
                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 transition-all"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                My Info
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative mx-auto max-w-7xl px-6 py-8">
        {/* No Data Prompt */}
        {!isLoadingCSVs && csvs.length === 0 && (
          <section className="mb-8">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800">
                <svg className="h-8 w-8 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-zinc-300">No Data Files</h3>
              <p className="mt-2 text-sm text-zinc-500">
                Upload your CSV files in My Info to start generating reports.
              </p>
              <Link
                href="/my-info"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/25 transition-all hover:shadow-violet-500/40"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Go to My Info
              </Link>
            </div>
          </section>
        )}

        {/* Tab Navigation */}
        {csvs.length > 0 && (
          <>
            <div className="mb-6 flex gap-2">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25' : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200'}`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Reports Dashboard
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all ${activeTab === 'chat' ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25' : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200'}`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                AI Assistant
              </button>
            </div>

            {/* Content Area */}
            <section>
              {activeTab === 'dashboard' ? (
                <ReportCanvas data={data} />
              ) : (
                <ChatWidget />
              )}
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="relative mt-auto border-t border-zinc-800/50 bg-zinc-950/50 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <p className="text-center text-sm text-zinc-600">
            © 2026 ReflexFin. Powered by AI.
          </p>
        </div>
      </footer>
    </div>
  );
}

