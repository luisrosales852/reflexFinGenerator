'use client';

import { useMemo, useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import SalesChart from './SalesChart';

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

interface ReportsDashboardProps {
    data: SalesData[];
}

export default function ReportsDashboard({ data }: ReportsDashboardProps) {
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const dashboardRef = useRef<HTMLDivElement>(null);
    const stats = useMemo(() => {
        if (data.length === 0) return null;

        const totalSales = data.reduce((sum, row) => sum + (row.extVentasUSD || 0), 0);
        const totalCost = data.reduce((sum, row) => sum + (row.extCostUSD || 0), 0);
        const totalProfit = totalSales - totalCost;
        const profitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;

        const uniqueCustomers = new Set(data.map(row => row.DescCliente)).size;
        const uniqueProducts = new Set(data.map(row => row.DescArticulo)).size;

        // Top 5 products by sales
        const productSales: Record<string, number> = {};
        data.forEach(row => {
            const product = row.DescArticulo || 'Unknown';
            productSales[product] = (productSales[product] || 0) + (row.extVentasUSD || 0);
        });

        const topProducts = Object.entries(productSales)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5);

        // Top 5 customers by sales
        const customerSales: Record<string, number> = {};
        data.forEach(row => {
            const customer = row.DescCliente || 'Unknown';
            customerSales[customer] = (customerSales[customer] || 0) + (row.extVentasUSD || 0);
        });

        const topCustomers = Object.entries(customerSales)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5);

        // Monthly sales trend
        const monthlySales: Record<string, number> = {};
        data.forEach(row => {
            const key = `${row.Year}-${String(row.Month).padStart(2, '0')}`;
            monthlySales[key] = (monthlySales[key] || 0) + (row.extVentasUSD || 0);
        });

        const sortedMonths = Object.entries(monthlySales).sort(([a], [b]) => a.localeCompare(b));

        return {
            totalSales,
            totalCost,
            totalProfit,
            profitMargin,
            uniqueCustomers,
            uniqueProducts,
            totalTransactions: data.length,
            topProducts,
            topCustomers,
            monthlySales: sortedMonths,
        };
    }, [data]);

    if (!stats) {
        return (
            <div className="flex h-[600px] items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/50">
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800">
                        <svg className="h-8 w-8 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-zinc-300">No Data Available</h3>
                    <p className="mt-1 text-sm text-zinc-500">Upload a CSV file to see your reports</p>
                </div>
            </div>
        );
    }

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    const maxMonthlySale = Math.max(...stats.monthlySales.map(([, v]) => v));
    
    const generatePDF = async () => {
        if (!stats) return;
        setIsGeneratingPDF(true);

        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const margin = 20;
            let y = 20;

            // Header
            pdf.setFontSize(24);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Financial Report', margin, y);
            y += 10;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(100);
            pdf.text(`Generated: ${new Date().toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            })}`, margin, y);
            y += 15;

            // KPI Section
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(0);
            pdf.text('Key Performance Indicators', margin, y);
            y += 10;

            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            const kpis = [
                ['Total Sales', formatCurrency(stats.totalSales)],
                ['Total Profit', formatCurrency(stats.totalProfit)],
                ['Profit Margin', `${stats.profitMargin.toFixed(1)}%`],
                ['Total Transactions', stats.totalTransactions.toLocaleString()],
                ['Unique Customers', stats.uniqueCustomers.toString()],
                ['Unique Products', stats.uniqueProducts.toString()],
                ['Total Cost', formatCurrency(stats.totalCost)],
            ];

            kpis.forEach(([label, value]) => {
                pdf.text(`${label}:`, margin, y);
                pdf.text(value, margin + 50, y);
                y += 7;
            });
            y += 10;

            // Top Products Section
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Top 5 Products by Sales', margin, y);
            y += 10;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            stats.topProducts.forEach(([product, value], index) => {
                const share = ((value / stats.totalSales) * 100).toFixed(1);
                pdf.text(`${index + 1}. ${product}`, margin, y);
                pdf.text(`${formatCurrency(value)} (${share}%)`, margin + 100, y);
                y += 6;
            });
            y += 10;

            // Top Customers Section
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Top 5 Customers by Sales', margin, y);
            y += 10;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            stats.topCustomers.forEach(([customer, value], index) => {
                const displayName = customer.length > 40 ? customer.slice(0, 40) + '...' : customer;
                pdf.text(`${index + 1}. ${displayName}`, margin, y);
                pdf.text(formatCurrency(value), margin + 100, y);
                y += 6;
            });
            y += 10;

            // Monthly Sales Section (if fits on page)
            if (y < 230) {
                pdf.setFontSize(14);
                pdf.setFont('helvetica', 'bold');
                pdf.text('Monthly Sales Trend', margin, y);
                y += 10;

                pdf.setFontSize(10);
                pdf.setFont('helvetica', 'normal');
                stats.monthlySales.slice(-12).forEach(([month, value]) => {
                    if (y < 280) {
                        pdf.text(month, margin, y);
                        pdf.text(formatCurrency(value), margin + 40, y);
                        y += 6;
                    }
                });
            }

            // Footer
            pdf.setFontSize(8);
            pdf.setTextColor(150);
            pdf.text('Generated by ReflexFin - AI-Powered Financial Reporting', margin, 290);

            // Save the PDF
            const filename = `financial_report_${new Date().toISOString().split('T')[0]}.pdf`;
            pdf.save(filename);
        } catch (error) {
            console.error('Error generating PDF:', error);
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    return (
        <div ref={dashboardRef} className="space-y-6">
            {/* Header with Download Button */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-zinc-100">Financial Overview</h2>
                    <p className="text-sm text-zinc-500">Data summary and insights</p>
                </div>
                <button
                    onClick={generatePDF}
                    disabled={isGeneratingPDF}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-red-500/25 transition-all hover:shadow-red-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isGeneratingPDF ? (
                        <>
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                            Generating...
                        </>
                    ) : (
                        <>
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Download PDF
                        </>
                    )}
                </button>
            </div>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                    { label: 'Total Sales', value: formatCurrency(stats.totalSales), icon: '📈', color: 'from-emerald-500 to-teal-600' },
                    { label: 'Total Profit', value: formatCurrency(stats.totalProfit), icon: '💰', color: 'from-violet-500 to-purple-600' },
                    { label: 'Profit Margin', value: `${stats.profitMargin.toFixed(1)}%`, icon: '📊', color: 'from-amber-500 to-orange-600' },
                    { label: 'Transactions', value: stats.totalTransactions.toLocaleString(), icon: '📋', color: 'from-cyan-500 to-blue-600' },
                ].map((kpi) => (
                    <div
                        key={kpi.label}
                        className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 transition-all hover:border-zinc-700"
                    >
                        <div className={`absolute inset-0 bg-gradient-to-br ${kpi.color} opacity-0 transition-opacity group-hover:opacity-5`}></div>
                        <div className="relative">
                            <span className="text-2xl">{kpi.icon}</span>
                            <p className="mt-3 text-2xl font-bold text-zinc-100">{kpi.value}</p>
                            <p className="mt-1 text-sm text-zinc-500">{kpi.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Product Sales Chart */}
            <SalesChart data={data} />

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Monthly Trend */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                    <h3 className="mb-4 text-lg font-semibold text-zinc-100">Monthly Sales Trend</h3>
                    <div className="flex h-48 items-end gap-1">
                        {stats.monthlySales.slice(-12).map(([month, value]) => (
                            <div
                                key={month}
                                className="group relative flex-1"
                            >
                                <div
                                    className="w-full rounded-t bg-gradient-to-t from-violet-600 to-violet-400 transition-all group-hover:from-violet-500 group-hover:to-violet-300"
                                    style={{ height: `${(value / maxMonthlySale) * 100}%`, minHeight: '4px' }}
                                ></div>
                                <div className="absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-zinc-700 px-2 py-1 text-xs text-white group-hover:block">
                                    {formatCurrency(value)}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-zinc-500">
                        {stats.monthlySales.slice(-12).filter((_, i) => i % 3 === 0).map(([month]) => (
                            <span key={month}>{month}</span>
                        ))}
                    </div>
                </div>

                {/* Customer Distribution */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                    <h3 className="mb-4 text-lg font-semibold text-zinc-100">Top Customers</h3>
                    <div className="space-y-3">
                        {stats.topCustomers.map(([customer, value], index) => (
                            <div key={customer}>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="truncate text-zinc-300" title={customer}>
                                        {customer.length > 25 ? customer.slice(0, 25) + '...' : customer}
                                    </span>
                                    <span className="font-medium text-zinc-400">{formatCurrency(value)}</span>
                                </div>
                                <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-800">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                                        style={{ width: `${(value / stats.topCustomers[0][1]) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Top Products */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                <h3 className="mb-4 text-lg font-semibold text-zinc-100">Top Products</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-zinc-800 text-left text-zinc-500">
                                <th className="pb-3 font-medium">#</th>
                                <th className="pb-3 font-medium">Product</th>
                                <th className="pb-3 text-right font-medium">Sales</th>
                                <th className="pb-3 text-right font-medium">Share</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.topProducts.map(([product, value], index) => (
                                <tr key={product} className="border-b border-zinc-800/50 last:border-0">
                                    <td className="py-3 text-zinc-400">{index + 1}</td>
                                    <td className="py-3 text-zinc-200">{product}</td>
                                    <td className="py-3 text-right font-medium text-zinc-100">{formatCurrency(value)}</td>
                                    <td className="py-3 text-right text-zinc-400">
                                        {((value / stats.totalSales) * 100).toFixed(1)}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 text-center">
                    <p className="text-3xl font-bold text-emerald-400">{stats.uniqueCustomers}</p>
                    <p className="mt-1 text-sm text-zinc-500">Unique Customers</p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 text-center">
                    <p className="text-3xl font-bold text-violet-400">{stats.uniqueProducts}</p>
                    <p className="mt-1 text-sm text-zinc-500">Unique Products</p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 text-center">
                    <p className="text-3xl font-bold text-amber-400">{formatCurrency(stats.totalCost)}</p>
                    <p className="mt-1 text-sm text-zinc-500">Total Cost</p>
                </div>
            </div>
        </div>
    );
}
