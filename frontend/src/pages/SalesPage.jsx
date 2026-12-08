import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Download,
  Pencil,
  Plus,
  ReceiptText,
  Search,
  Trash2,
} from 'lucide-react';
import { saleApi } from '../api/saleApi';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import Pagination from '../components/common/Pagination';
import StatusBadge from '../components/common/StatusBadge';
import SaleFormModal from '../components/sales/SaleFormModal';
import { useToast } from '../context/ToastContext';
import {
  extractApiErrorMessage,
  formatCurrency,
  formatDate,
  formatEnumLabel,
} from '../utils/formatters';

const PAYMENT_STATUSES = ['PENDING', 'PARTIAL', 'PAID', 'CANCELLED'];

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function SalesPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sales, setSales] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, size: 10, totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [deletingSale, setDeletingSale] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setEditingSale(null);
      setFormOpen(true);
      searchParams.delete('action');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchSales = useCallback(async () => {
    setLoading(true);
    try {
      const data = await saleApi.getSales({
        search: debouncedSearch,
        paymentStatus: statusFilter,
        startDate,
        endDate,
        page,
        size: 10,
      });
      setSales(data.content || []);
      setPageInfo({
        page: data.page,
        size: data.size,
        totalElements: data.totalElements,
        totalPages: data.totalPages,
      });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to load sales transactions.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, startDate, endDate, page, toast]);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  const handleQuickPaymentStatus = async (saleId, nextStatus) => {
    setUpdatingId(saleId);
    try {
      await saleApi.updatePaymentStatus(saleId, { paymentStatus: nextStatus });
      toast.success(`Payment updated to ${formatEnumLabel(nextStatus)} and property synced.`);
      fetchSales();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update payment status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSale) return;
    setDeleteLoading(true);
    try {
      const res = await saleApi.deleteSale(deletingSale.id);
      toast.success(res.message || 'Sale transaction deleted.');
      setDeletingSale(null);
      fetchSales();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to delete sale transaction.'));
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const exportData = await saleApi.getSales({
        search: debouncedSearch,
        paymentStatus: statusFilter,
        startDate,
        endDate,
        page: 0,
        size: 100,
      });
      const rows = exportData.content || [];
      if (rows.length === 0) {
        toast.info('No sales records available to export.');
        return;
      }

      const headers = [
        'Sale ID',
        'Property Title',
        'Location',
        'Customer Name',
        'Customer Email',
        'Sale Price',
        'Sale Date',
        'Payment Status',
        'Payment Method',
      ];

      const csvLines = [
        headers.join(','),
        ...rows.map((s) =>
          [
            s.id,
            csvEscape(s.propertyTitle),
            csvEscape(s.propertyLocation),
            csvEscape(s.customerName),
            csvEscape(s.customerEmail),
            s.salePrice,
            s.saleDate,
            s.paymentStatus,
            csvEscape(s.paymentMethod || ''),
          ].join(',')
        ),
      ];

      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `sales-report-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Sales report exported to CSV.');
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to export sales report.'));
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Toolbar */}
      <div className="glass-card rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search property, buyer, method..."
                className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              className="glass-input rounded-xl px-4 py-2.5 text-sm"
            >
              <option value="">All Payment Statuses</option>
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {formatEnumLabel(s)}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(0);
              }}
              className="glass-input rounded-xl px-4 py-2.5 text-sm"
              aria-label="Start date"
            />

            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(0);
              }}
              className="glass-input rounded-xl px-4 py-2.5 text-sm"
              aria-label="End date"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              <Download className="h-4 w-4 text-sky-400" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingSale(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500"
            >
              <Plus className="h-4 w-4" />
              Record Sale
            </button>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : sales.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No sales transactions found"
          description="Record a property sale or clear your active filters."
          action={
            <button
              type="button"
              onClick={() => {
                setEditingSale(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Record Sale
            </button>
          }
        />
      ) : (
        <div className="glass-card overflow-hidden rounded-3xl">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4 font-semibold">Property</th>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Sale Price</th>
                  <th className="px-6 py-4 font-semibold">Sale Date</th>
                  <th className="px-6 py-4 font-semibold">Payment Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {sales.map((sale) => (
                  <tr key={sale.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{sale.propertyTitle}</p>
                      <p className="text-xs text-slate-400">{sale.propertyLocation}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-200">{sale.customerName}</p>
                      <p className="text-xs text-slate-400">{sale.customerEmail}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-display font-bold text-white">
                        {formatCurrency(sale.salePrice)}
                      </p>
                      <p className="text-xs text-slate-400">{sale.paymentMethod || '—'}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-300">
                      {formatDate(sale.saleDate)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={sale.paymentStatus} />
                        <select
                          value={sale.paymentStatus}
                          disabled={updatingId === sale.id}
                          onChange={(e) => handleQuickPaymentStatus(sale.id, e.target.value)}
                          className="glass-input rounded-lg px-2 py-1 text-xs"
                          aria-label="Update payment status"
                        >
                          {PAYMENT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {formatEnumLabel(st)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSale(sale);
                            setFormOpen(true);
                          }}
                          className="rounded-xl border border-sky-400/25 bg-sky-500/10 p-2 text-sky-300 transition hover:bg-sky-500/20"
                          title="Edit sale"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingSale(sale)}
                          className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-2 text-rose-300 transition hover:bg-rose-500/20"
                          title="Delete sale"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile/Tablet Cards */}
          <div className="divide-y divide-white/10 lg:hidden">
            {sales.map((sale) => (
              <div key={sale.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{sale.propertyTitle}</p>
                    <p className="text-xs text-slate-400">Buyer: {sale.customerName}</p>
                  </div>
                  <StatusBadge status={sale.paymentStatus} />
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="font-display font-bold text-white">
                    {formatCurrency(sale.salePrice)}
                  </span>
                  <span className="text-xs text-slate-400">{formatDate(sale.saleDate)}</span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <select
                    value={sale.paymentStatus}
                    disabled={updatingId === sale.id}
                    onChange={(e) => handleQuickPaymentStatus(sale.id, e.target.value)}
                    className="glass-input flex-1 rounded-xl px-3 py-2 text-xs"
                  >
                    {PAYMENT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {formatEnumLabel(st)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSale(sale);
                      setFormOpen(true);
                    }}
                    className="rounded-xl border border-sky-400/25 bg-sky-500/10 p-2 text-sky-300"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingSale(sale)}
                    className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-2 text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Pagination
        page={pageInfo.page}
        totalPages={pageInfo.totalPages}
        totalElements={pageInfo.totalElements}
        size={pageInfo.size}
        onPageChange={(nextPage) => setPage(nextPage)}
      />

      <SaleFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        sale={editingSale}
        onSaved={() => fetchSales()}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingSale)}
        onClose={() => setDeletingSale(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Sale Transaction"
        message={`Are you sure you want to delete the sale record for "${deletingSale?.propertyTitle}"? The linked property's status will automatically recalculate.`}
        loading={deleteLoading}
      />
    </div>
  );
}
