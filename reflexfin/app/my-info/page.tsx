'use client';

import Link from 'next/link';
import FileManager from '../components/FileManager';

export default function MyInfoPage() {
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
                            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600">
                                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-zinc-100">ReflexFin</h1>
                                    <p className="text-xs text-zinc-500">Financial Report Generator</p>
                                </div>
                            </Link>
                        </div>

                        {/* Navigation */}
                        <nav className="flex items-center gap-2">
                            <Link
                                href="/"
                                className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 transition-all"
                            >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                Dashboard
                            </Link>
                            <div className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-violet-500/25">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                </svg>
                                My Info
                            </div>
                        </nav>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="relative mx-auto max-w-7xl px-6 py-8">
                <section className="mb-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-zinc-100">My Data Files</h2>
                        <p className="text-zinc-500 mt-1">
                            Manage your CSV data files. Files are stored locally in your browser.
                        </p>
                    </div>

                    <FileManager />
                </section>

                {/* Info Card */}
                <section className="mt-8">
                    <div className="rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border border-violet-500/20 p-6">
                        <div className="flex items-start gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20">
                                <svg className="h-5 w-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-zinc-100">Data Privacy</h3>
                                <p className="text-sm text-zinc-400 mt-1">
                                    All data is stored locally in your browser using localStorage.
                                    Your financial data never leaves your device.
                                    Clear your browser data to remove all stored files.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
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
