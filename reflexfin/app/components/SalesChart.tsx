'use client';

import { useMemo, useState } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    AreaChart,
} from 'recharts';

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

interface SalesChartProps {
    data: SalesData[];
}

interface ChartDataPoint {
    period: string;
    sales: number;
    quantity: number;
    month: string;
}

const MONTH_NAMES = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export default function SalesChart({ data }: SalesChartProps) {
    const [selectedProduct, setSelectedProduct] = useState<string>('');
    const [chartType, setChartType] = useState<'line' | 'area'>('area');

    // Get unique products sorted by total sales
    const products = useMemo(() => {
        const productSales: Record<string, number> = {};
        data.forEach(row => {
            const product = row.DescArticulo || 'Unknown';
            productSales[product] = (productSales[product] || 0) + (row.extVentasUSD || 0);
        });

        return Object.entries(productSales)
            .sort(([, a], [, b]) => b - a)
            .map(([name]) => name);
    }, [data]);

    // Set default product if not selected
    useMemo(() => {
        if (!selectedProduct && products.length > 0) {
            setSelectedProduct(products[0]);
        }
    }, [products, selectedProduct]);

    // Aggregate data for selected product by month
    const chartData: ChartDataPoint[] = useMemo(() => {
        if (!selectedProduct) return [];

        const monthly: Record<string, { sales: number; quantity: number }> = {};

        data
            .filter(row => row.DescArticulo === selectedProduct)
            .forEach(row => {
                const key = `${row.Year}-${String(row.Month).padStart(2, '0')}`;
                if (!monthly[key]) {
                    monthly[key] = { sales: 0, quantity: 0 };
                }
                monthly[key].sales += row.extVentasUSD || 0;
                monthly[key].quantity += row.CANTIDAD || 0;
            });

        return Object.entries(monthly)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([period, values]) => {
                const [year, month] = period.split('-');
                return {
                    period,
                    sales: Math.round(values.sales * 100) / 100,
                    quantity: Math.round(values.quantity * 100) / 100,
                    month: `${MONTH_NAMES[parseInt(month) - 1]} ${year.slice(2)}`,
                };
            });
    }, [data, selectedProduct]);

    // Calculate stats for selected product
    const stats = useMemo(() => {
        if (chartData.length === 0) return null;

        const totalSales = chartData.reduce((sum, d) => sum + d.sales, 0);
        const avgSales = totalSales / chartData.length;
        const maxSales = Math.max(...chartData.map(d => d.sales));
        const minSales = Math.min(...chartData.map(d => d.sales));

        return { totalSales, avgSales, maxSales, minSales };
    }, [chartData]);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    if (data.length === 0) {
        return (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h3 className="text-lg font-semibold text-zinc-100 mb-4">Product Sales Trend</h3>
                <div className="flex h-64 items-center justify-center text-zinc-500">
                    Upload a CSV file to view product sales trends
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-zinc-100">Product Sales Trend</h3>
                    <p className="text-sm text-zinc-500">Monthly sales over time</p>
                </div>

                <div className="flex gap-3">
                    {/* Chart Type Toggle */}
                    <div className="flex rounded-lg bg-zinc-800/50 p-1">
                        <button
                            onClick={() => setChartType('area')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${chartType === 'area'
                                ? 'bg-violet-600 text-white'
                                : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Area
                        </button>
                        <button
                            onClick={() => setChartType('line')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${chartType === 'line'
                                ? 'bg-violet-600 text-white'
                                : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Line
                        </button>
                    </div>

                    {/* Product Selector */}
                    <select
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        className="rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-violet-500 min-w-[200px]"
                    >
                        {products.map((product) => (
                            <option key={product} value={product}>
                                {product.length > 35 ? product.slice(0, 35) + '...' : product}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Stats Row */}
            {stats && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                    <div className="rounded-xl bg-zinc-800/30 px-4 py-3">
                        <p className="text-xs text-zinc-500">Total Sales</p>
                        <p className="text-lg font-semibold text-emerald-400">{formatCurrency(stats.totalSales)}</p>
                    </div>
                    <div className="rounded-xl bg-zinc-800/30 px-4 py-3">
                        <p className="text-xs text-zinc-500">Avg Monthly</p>
                        <p className="text-lg font-semibold text-violet-400">{formatCurrency(stats.avgSales)}</p>
                    </div>
                    <div className="rounded-xl bg-zinc-800/30 px-4 py-3">
                        <p className="text-xs text-zinc-500">Peak Month</p>
                        <p className="text-lg font-semibold text-amber-400">{formatCurrency(stats.maxSales)}</p>
                    </div>
                    <div className="rounded-xl bg-zinc-800/30 px-4 py-3">
                        <p className="text-xs text-zinc-500">Low Month</p>
                        <p className="text-lg font-semibold text-cyan-400">{formatCurrency(stats.minSales)}</p>
                    </div>
                </div>
            )}

            {/* Chart */}
            <div className="h-72">
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'area' ? (
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fill: '#71717a', fontSize: 12 }}
                                    axisLine={{ stroke: '#3f3f46' }}
                                    tickLine={{ stroke: '#3f3f46' }}
                                />
                                <YAxis
                                    tick={{ fill: '#71717a', fontSize: 12 }}
                                    axisLine={{ stroke: '#3f3f46' }}
                                    tickLine={{ stroke: '#3f3f46' }}
                                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#18181b',
                                        border: '1px solid #3f3f46',
                                        borderRadius: '8px',
                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                    }}
                                    labelStyle={{ color: '#f4f4f5' }}
                                    itemStyle={{ color: '#a78bfa' }}
                                    formatter={(value) => [formatCurrency(value as number), 'Sales']}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="sales"
                                    stroke="#8b5cf6"
                                    strokeWidth={2}
                                    fill="url(#salesGradient)"
                                />
                            </AreaChart>
                        ) : (
                            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fill: '#71717a', fontSize: 12 }}
                                    axisLine={{ stroke: '#3f3f46' }}
                                    tickLine={{ stroke: '#3f3f46' }}
                                />
                                <YAxis
                                    tick={{ fill: '#71717a', fontSize: 12 }}
                                    axisLine={{ stroke: '#3f3f46' }}
                                    tickLine={{ stroke: '#3f3f46' }}
                                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#18181b',
                                        border: '1px solid #3f3f46',
                                        borderRadius: '8px',
                                    }}
                                    labelStyle={{ color: '#f4f4f5' }}
                                    itemStyle={{ color: '#a78bfa' }}
                                    formatter={(value) => [formatCurrency(value as number), 'Sales']}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="sales"
                                    stroke="#8b5cf6"
                                    strokeWidth={2}
                                    dot={{ fill: '#8b5cf6', strokeWidth: 0, r: 4 }}
                                    activeDot={{ fill: '#a78bfa', strokeWidth: 0, r: 6 }}
                                />
                            </LineChart>
                        )}
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full items-center justify-center text-zinc-500">
                        No data available for selected product
                    </div>
                )}
            </div>
        </div>
    );
}
