// hello
// Shared TypeScript interfaces for ReflexFin data layer

export interface SalesData {
    Month: number;
    Year: number;
    CANTIDAD: number;
    DescArticulo: string;
    PrecioUnUSD: number;
    DescCliente: string;
    extVentasUSD: number;
    extCostUSD: number;
    [key: string]: string | number; // Allow additional columns
}

export interface StoredCSV {
    id: string;
    filename: string;
    data: SalesData[];
    uploadDate: string;
    rowCount: number;
    columns: string[];
}

// AI Interpretive Layer - Foundation for agent integration
export interface AIAnnotation {
    id: string;
    dataId: string; // Reference to StoredCSV id
    type: 'insight' | 'anomaly' | 'recommendation';
    content: string;
    confidence: number;
    createdAt: string;
    agentId?: string;
}

export interface DataContext {
    activeCSV: StoredCSV | null;
    allCSVs: StoredCSV[];
    annotations: AIAnnotation[];
}

// ============================================================
// Visualization Agent Types
// ============================================================

export interface ColumnInfo {
    name: string;
    type: 'string' | 'number' | 'date';
    sampleValues: (string | number)[];
    nullCount?: number;
    uniqueCount?: number;
    min?: number;
    max?: number;
}

export interface VisualizeRequest {
    prompt: string;
    columnInfo: ColumnInfo[];
    rowCount: number;
    context?: string;
}

export interface AxisConfig {
    column: string;
    label?: string;
    type: 'category' | 'number' | 'date';
}

export interface AggregationConfig {
    column: string;
    method: 'sum' | 'avg' | 'count' | 'min' | 'max';
    label?: string;
}

export type FilterOperator = 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'in' | 'between' | 'contains';

export interface FilterConfig {
    column: string;
    operator: FilterOperator;
    value: string | number | (string | number)[];
    label?: string;
}

export interface SeriesConfig {
    name: string;
    filters: FilterConfig[];
    color?: string;
}

export interface ChartConfig {
    showLegend?: boolean;
    showGrid?: boolean;
    showTooltip?: boolean;
    colorScheme?: 'default' | 'warm' | 'cool' | 'monochrome';
    stacked?: boolean;
}

export type ChartType = 'bar' | 'line' | 'pie' | 'area' | 'scatter' | 'table' | 'composed';

export interface VisualizationSpec {
    chartType: ChartType;
    title: string;
    description?: string;
    xAxis?: AxisConfig;
    yAxis?: AggregationConfig;
    groupBy?: string;
    filters: FilterConfig[];
    series: SeriesConfig[];
    config: ChartConfig;
    confidence: number;
    reasoning?: string;
}

export interface VisualizeResponse {
    success: boolean;
    spec?: VisualizationSpec;
    rawResponse?: string;
    error?: string;
}
