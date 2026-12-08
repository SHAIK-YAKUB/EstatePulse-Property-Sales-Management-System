import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  DollarSign,
  Home,
  MapPin,
  MessageSquare,
  Plus,
  ReceiptText,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { analyticsApi } from '../api/analyticsApi';
import { CardSkeleton, TableSkeleton } from '../components/common/LoadingSkeleton';
import StatusBadge from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  extractApiErrorMessage,
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatEnumLabel,
  formatNumber,
  resolveMediaUrl,
} from '../utils/formatters';

const STATUS_COLORS = {
  AVAILABLE: '#34d399',
  PENDING: '#fbbf24',
  SOLD: '#38bdf8',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [months, setMonths] = useState(6);

  const loadDashboard = useCallback(
    async (selectedMonths = months) => {
      setLoading(true);
      try {
        const res = await analyticsApi.getDashboard(selectedMonths);
        setData(res);
      } catch (error) {
        toast.error(extractApiErrorMessage(error, 'Failed to load dashboard metrics.'));
      } finally {
        setLoading(false);
      }
    },
    [months, toast]
  );

  useEffect(() => {
    loadDashboard(months);
  }, [months, loadDashboard]);

  const kpiCards = [
    {
      label: 'Total Properties',
      value: formatNumber(data?.totalProperties),
      sub: `${formatNumber(data?.pendingProperties)} pending closing`,
      icon: Building2,
      accent: 'from-sky-500/25 to-blue-600/20 text-sky-300 border-sky-400/25',
    },
    {
      label: 'Available Properties',
      value: formatNumber(data?.availableProperties),
      sub: 'Ready for buyer offers',
      icon: Home,
      accent: 'from-emerald-500/25 to-teal-600/20 text-emerald-300 border-emerald-400/25',
    },
    {
      label: 'Sold Properties',
      value: formatNumber(data?.soldProperties),
      sub: `${formatNumber(data?.paidSalesCount)} paid deals`,
      icon: CheckCircle2,
      accent: 'from-blue-500/25 to-indigo-600/20 text-blue-300 border-blue-400/25',
    },
    {
      label: 'Total Customers',
      value: formatNumber(data?.totalCustomers),
      sub: 'Active registered clients',
      icon: Users,
      accent: 'from-violet-500/25 to-purple-600/20 text-violet-300 border-violet-400/25',
    },
    {
      label: 'Total Sales Revenue',
      value: formatCompactCurrency(data?.totalRevenue),
      sub: `${formatCompactCurrency(data?.pendingRevenue)} pending`,
      icon: DollarSign,
      accent: 'from-cyan-500/25 to-sky-600/20 text-cyan-300 border-cyan-400/25',
    },
    {
      label: 'Visitor Enquiries',
      value: formatNumber(data?.totalEnquiries),
      sub: `${formatNumber(data?.newEnquiries)} new awaiting review`,
      icon: MessageSquare,
      accent: 'from-amber-500/25 to-orange-600/20 text-amber-300 border-amber-400/25',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Welcome Banner */}
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-6 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
            Portfolio Overview
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Welcome back, {user?.fullName || 'Admin'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Live metrics synced with MySQL across your property listings, customers, and sales.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => loadDashboard(months)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-sky-400' : ''}`} />
            Refresh
          </button>
          <Link
            to="/properties?action=new"
            className="inline-flex items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-500/15 px-4 py-2.5 text-sm font-semibold text-sky-200 transition hover:bg-sky-500/25"
          >
            <Plus className="h-4 w-4" />
            Add Property
          </Link>
          <Link
            to="/sales?action=new"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500"
          >
            <ReceiptText className="h-4 w-4" />
            Record Sale
          </Link>
        </div>
      </div>

      {/* 6 KPI Summary Cards */}
      {loading && !data ? (
        <CardSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="glass-card glass-card-hover rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {card.label}
                  </span>
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border bg-gradient-to-br ${card.accent}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 font-display text-2xl font-bold text-white">{card.value}</p>
                <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Revenue Chart */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Monthly Sales Revenue
              </h3>
              <p className="text-xs text-slate-400">Paid revenue trend across recent months</p>
            </div>
            <select
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="glass-input rounded-xl px-3 py-1.5 text-xs font-medium"
            >
              <option value={3}>Last 3 Months</option>
              <option value={6}>Last 6 Months</option>
              <option value={12}>Last 12 Months</option>
            </select>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.monthlyTrends || []} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="monthLabel" stroke="#94a3b8" fontSize={12} tickLine={false} />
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
                  formatter={(value, name) =>
                    name === 'revenue' ? [formatCurrency(value), 'Paid Revenue'] : [value, 'Deals']
                  }
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueAreaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Property Status Breakdown */}
        <div className="glass-card flex flex-col rounded-3xl p-6 lg:col-span-4">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Property Availability
            </h3>
            <p className="text-xs text-slate-400">Distribution by current listing status</p>
          </div>

          <div className="h-52 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.propertyStatusBreakdown || []}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {(data?.propertyStatusBreakdown || []).map((entry) => (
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
            {(data?.propertyStatusBreakdown || []).map((item) => (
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

      {/* Recent Sales Activity + Recently Added Properties */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Sales Activity */}
        <div className="glass-card rounded-3xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Recent Sales Activity
              </h3>
              <p className="text-xs text-slate-400">Latest recorded property transactions</p>
            </div>
            <Link
              to="/sales"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
            >
              View All
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading && !data ? (
            <TableSkeleton rows={4} />
          ) : !data?.recentSales?.length ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
              No sales recorded yet. Record your first deal in Sales!
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentSales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {sale.propertyTitle}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      Buyer: {sale.customerName} • {formatDate(sale.saleDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="text-sm font-bold text-white">
                      {formatCurrency(sale.salePrice)}
                    </span>
                    <StatusBadge status={sale.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Added Properties */}
        <div className="glass-card rounded-3xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Recently Added Properties
              </h3>
              <p className="text-xs text-slate-400">Newest listings added to your portfolio</p>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
            >
              View All
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading && !data ? (
            <TableSkeleton rows={4} />
          ) : !data?.recentProperties?.length ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-slate-400">
              No properties added yet. Add your first listing in Properties!
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentProperties.map((prop) => {
                const imgSrc = resolveMediaUrl(prop.imageUrl);
                return (
                  <div
                    key={prop.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-slate-900">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={prop.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Building2 className="h-4 w-4 text-sky-400/60" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{prop.title}</p>
                        <p className="flex items-center gap-1 truncate text-xs text-slate-400">
                          <MapPin className="h-3 w-3 shrink-0 text-sky-400" />
                          {prop.location}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="text-sm font-bold text-white">
                        {formatCurrency(prop.price)}
                      </span>
                      <StatusBadge status={prop.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
