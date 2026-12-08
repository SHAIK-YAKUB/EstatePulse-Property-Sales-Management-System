import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Percent,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { analyticsApi } from '../api/analyticsApi';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import StatusBadge from '../components/common/StatusBadge';
import { useToast } from '../context/ToastContext';
import {
  extractApiErrorMessage,
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatEnumLabel,
  formatNumber,
} from '../utils/formatters';

const STATUS_COLORS = {
  AVAILABLE: '#34d399',
  PENDING: '#fbbf24',
  SOLD: '#38bdf8',
};

export default function AnalyticsPage() {
  const toast = useToast();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [months, setMonths] = useState(6);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await analyticsApi.getReports({
        months,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setReport(data);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to load analytics reports.'));
    } finally {
      setLoading(false);
    }
  }, [months, startDate, endDate, toast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleReset = () => {
    setStartDate('');
    setEndDate('');
    setMonths(6);
  };

  const typeChartData = (report?.revenueByPropertyType || []).map((item) => ({
    name: formatEnumLabel(item.propertyType),
    revenue: Number(item.revenue || 0),
    salesCount: item.salesCount,
  }));

  const kpis = [
    {
      label: 'Paid Revenue',
      value: formatCompactCurrency(report?.totalRevenue),
      sub: `${formatNumber(report?.paidDeals)} closed deals`,
      icon: DollarSign,
    },
    {
      label: 'Pending Pipeline',
      value: formatCompactCurrency(report?.pendingRevenue),
      sub: `${formatNumber(report?.pendingDeals)} pending / partial`,
      icon: Clock,
    },
    {
      label: 'Average Sale Price',
      value: formatCompactCurrency(report?.averageSalePrice),
      sub: `${formatNumber(report?.totalDeals)} active total deals`,
      icon: CheckCircle2,
    },
    {
      label: 'Portfolio Sold Rate',
      value: `${report?.conversionRatePercent ?? 0}%`,
      sub: `${formatNumber(report?.cancelledDeals)} cancelled in range`,
      icon: Percent,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Filter Toolbar */}
      <div className="no-print glass-card rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={months}
              onChange={(e) => {
                setMonths(Number(e.target.value));
                setStartDate('');
                setEndDate('');
              }}
              className="glass-input rounded-xl px-4 py-2.5 text-sm"
            >
              <option value={3}>Last 3 Months</option>
              <option value={6}>Last 6 Months</option>
              <option value={12}>Last 12 Months</option>
            </select>

            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="glass-input rounded-xl px-4 py-2.5 text-sm"
              aria-label="Report start date"
            />

            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="glass-input rounded-xl px-4 py-2.5 text-sm"
              aria-label="Report end date"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500"
            >
              <Printer className="h-4 w-4" />
              Print Report
            </button>
          </div>
        </div>

        {report && (
          <p className="mt-3 text-xs text-slate-400">
            Reporting window: <span className="font-medium text-slate-200">{formatDate(report.startDate)}</span>{' '}
            to <span className="font-medium text-slate-200">{formatDate(report.endDate)}</span>
          </p>
        )}
      </div>

      {/* KPI Row */}
      {loading && !report ? (
        <CardSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-300">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 font-display text-2xl font-bold text-white">{item.value}</p>
                <p className="mt-1 text-xs text-slate-400">{item.sub}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Monthly Performance + Property Availability */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-8">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Monthly Revenue & Deal Volume
            </h3>
            <p className="text-xs text-slate-400">
              Combined view of collected revenue (bars) and deal count (line)
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={report?.monthlyPerformance || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="monthLabel" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(v) => formatCompactCurrency(v)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.92)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '14px',
                    color: '#f8fafc',
                  }}
                  formatter={(value, name) =>
                    name === 'revenue' ? [formatCurrency(value), 'Paid Revenue'] : [value, 'Deals']
                  }
                />
                <Bar yAxisId="left" dataKey="revenue" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="salesCount"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#38bdf8' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card flex flex-col rounded-3xl p-6 lg:col-span-4">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Inventory Availability
            </h3>
            <p className="text-xs text-slate-400">Current snapshot of all properties</p>
          </div>

          <div className="h-52 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={report?.propertyStatusBreakdown || []}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={76}
                  paddingAngle={4}
                >
                  {(report?.propertyStatusBreakdown || []).map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] || '#64748b'}
                      stroke="transparent"
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.92)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '14px',
                    color: '#f8fafc',
                  }}
                  formatter={(value, name) => [value, formatEnumLabel(name)]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
            {(report?.propertyStatusBreakdown || []).map((item) => (
              <div key={item.status} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[item.status] || '#64748b' }}
                  />
                  <span>{formatEnumLabel(item.status)}</span>
                </div>
                <span className="font-semibold text-white">{formatNumber(item.count)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue by Property Type + Payment Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Revenue by Property Category
            </h3>
            <p className="text-xs text-slate-400">Paid sales performance per property type</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(v) => formatCompactCurrency(v)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.92)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '14px',
                    color: '#f8fafc',
                  }}
                  formatter={(value) => [formatCurrency(value), 'Paid Revenue']}
                />
                <Bar dataKey="revenue" fill="#38bdf8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 lg:col-span-5">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Payment Status Summary
            </h3>
            <p className="text-xs text-slate-400">Transactions in the selected period</p>
          </div>

          <div className="space-y-3">
            {(report?.paymentStatusBreakdown || []).map((item) => (
              <div
                key={item.paymentStatus}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <StatusBadge status={item.paymentStatus} />
                  <span className="text-xs text-slate-400">
                    {formatNumber(item.count)} transaction{item.count === 1 ? '' : 's'}
                  </span>
                </div>
                <span className="font-display text-sm font-bold text-white">
                  {formatCurrency(item.totalAmount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
