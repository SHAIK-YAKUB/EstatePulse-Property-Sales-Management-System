import { useCallback, useEffect, useState } from 'react';
import { Eye, Mail, MapPin, Pencil, Phone, Plus, Search, Trash2, Users } from 'lucide-react';
import { customerApi } from '../api/customerApi';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import Pagination from '../components/common/Pagination';
import CustomerDetailModal from '../components/customers/CustomerDetailModal';
import CustomerFormModal from '../components/customers/CustomerFormModal';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage, formatDate } from '../utils/formatters';

export default function CustomersPage() {
  const toast = useToast();

  const [customers, setCustomers] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, size: 10, totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [debouncedCity, setDebouncedCity] = useState('');
  const [page, setPage] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [viewingCustomer, setViewingCustomer] = useState(null);
  const [deletingCustomer, setDeletingCustomer] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setDebouncedCity(cityInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, cityInput]);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await customerApi.getCustomers({
        search: debouncedSearch,
        city: debouncedCity,
        page,
        size: 10,
      });
      setCustomers(data.content || []);
      setPageInfo({
        page: data.page,
        size: data.size,
        totalElements: data.totalElements,
        totalPages: data.totalPages,
      });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to load customers.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, debouncedCity, page, toast]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleConfirmDelete = async () => {
    if (!deletingCustomer) return;
    setDeleteLoading(true);
    try {
      const res = await customerApi.deleteCustomer(deletingCustomer.id);
      toast.success(res.message || 'Customer deleted.');
      setDeletingCustomer(null);
      fetchCustomers();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Cannot delete this customer.'));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Search & Filter Toolbar */}
      <div className="glass-card rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, email, or phone..."
                className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
              />
            </div>

            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="Filter by city..."
                className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingCustomer(null);
              setFormOpen(true);
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </button>
        </div>
      </div>

      {/* Customer List */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers found"
          description="Register a new client or adjust your search query."
          action={
            <button
              type="button"
              onClick={() => {
                setEditingCustomer(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Add Customer
            </button>
          }
        />
      ) : (
        <div className="glass-card overflow-hidden rounded-3xl">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Contact</th>
                  <th className="px-6 py-4 font-semibold">Location</th>
                  <th className="px-6 py-4 font-semibold">Added</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {customers.map((customer) => (
                  <tr key={customer.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{customer.fullName}</p>
                      <p className="text-xs text-slate-400">ID #{customer.id}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="flex items-center gap-1.5 text-slate-200">
                        <Mail className="h-3.5 w-3.5 text-sky-400" />
                        {customer.email}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                        <Phone className="h-3.5 w-3.5 text-slate-500" />
                        {customer.phone}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {[customer.city, customer.country].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {formatDate(customer.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingCustomer(customer)}
                          className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 transition hover:bg-white/10"
                          title="View details & purchases"
                        >
                          <Eye className="h-4 w-4 text-sky-400" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCustomer(customer);
                            setFormOpen(true);
                          }}
                          className="rounded-xl border border-sky-400/25 bg-sky-500/10 p-2 text-sky-300 transition hover:bg-sky-500/20"
                          title="Edit customer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCustomer(customer)}
                          className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-2 text-rose-300 transition hover:bg-rose-500/20"
                          title="Delete customer"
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

          {/* Mobile Card List */}
          <div className="divide-y divide-white/10 md:hidden">
            {customers.map((customer) => (
              <div key={customer.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{customer.fullName}</p>
                    <p className="text-xs text-slate-400">{customer.email}</p>
                  </div>
                  <span className="text-xs text-slate-500">{formatDate(customer.createdAt)}</span>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-slate-300">
                  <span>{customer.phone}</span>
                  {(customer.city || customer.country) && (
                    <span>• {[customer.city, customer.country].filter(Boolean).join(', ')}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setViewingCustomer(customer)}
                    className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-slate-200"
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCustomer(customer);
                      setFormOpen(true);
                    }}
                    className="rounded-xl border border-sky-400/25 bg-sky-500/10 p-2 text-sky-300"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingCustomer(customer)}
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

      <CustomerFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        customer={editingCustomer}
        onSaved={() => fetchCustomers()}
      />

      <CustomerDetailModal
        isOpen={Boolean(viewingCustomer)}
        onClose={() => setViewingCustomer(null)}
        customer={viewingCustomer}
        onEdit={(cust) => {
          setEditingCustomer(cust);
          setFormOpen(true);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingCustomer)}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Customer"
        message={`Are you sure you want to delete "${deletingCustomer?.fullName}"? Customers linked to sale transactions cannot be deleted.`}
        loading={deleteLoading}
      />
    </div>
  );
}
