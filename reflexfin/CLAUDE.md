# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

No test suite is currently configured.

## Architecture Overview

ReflexFin is an AI-powered financial report generator with a client-heavy Next.js frontend and a planned Python agent service backend.

### Current State (Phase 1)

**Frontend Layer (Next.js 16 + React 19)**
- All components use `"use client"` directive
- Tailwind CSS v4 for styling with custom glass/glow effects
- Recharts for data visualization
- jsPDF for PDF export

**Data Layer**
- CSV files stored in Supabase Storage (`csv-files` bucket)
- Metadata and annotations stored in browser localStorage
- Supabase credentials configured in `.env.local`

### Key Data Flow

1. User uploads CSV → Supabase Storage
2. Metadata stored in localStorage (`reflexfin_csv_metadata`)
3. Custom hooks (`useStoredCSVs`, `useCSV`, `useDataContext`) provide reactive data access
4. Components render visualizations from processed data

### Core Type Definition

```typescript
interface SalesData {
  Month: number;
  Year: number;
  CANTIDAD: number;
  DescArticulo: string;
  PrecioUnUSD: number;
  DescCliente: string;
  extVentasUSD: number;
  extCostUSD: number;
}
```

## Project Structure

```
app/
├── page.tsx                 # Main dashboard with tabs (Reports/AI Assistant)
├── my-info/page.tsx         # File management page
├── components/
│   ├── ReportsDashboard.tsx # Analytics dashboard with computed metrics
│   ├── SalesChart.tsx       # Multi-product line/area charts
│   ├── FileManager.tsx      # CSV file upload and management
│   ├── CSVUpload.tsx        # Drag-drop upload component
│   └── ChatWidget.tsx       # AI chat interface (demo implementation)
└── lib/
    ├── types.ts             # TypeScript interfaces
    ├── supabase.ts          # Supabase client initialization
    ├── supabaseStore.ts     # CSV storage operations
    ├── hooks.ts             # React hooks for data management
    └── dataStore.ts         # Local storage utilities
```

## Planned Architecture (Phase 3+)

A separate Python FastAPI microservice for AI agent orchestration is planned (see ARCHITECTURE.md):

- **Coordinator Agent**: Intent classification and task routing
- **Data Filter Agent**: SQL generation and data transformation
- **Report Generator Agent**: Narrative composition and visualization selection
- **Editor Agent**: Report modifications with version control
- **Validator Agent**: Anomaly detection and guardrails

Design principle: Agents generate specifications (not final outputs) that the frontend renders. Raw financial data remains immutable; AI adds interpretive layers only.

## Environment Setup

Required in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

Supabase must have a `csv-files` bucket configured.
