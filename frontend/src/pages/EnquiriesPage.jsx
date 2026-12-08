import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Eye,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Trash2,
} from 'lucide-react';
import { enquiryApi } from '../api/enquiryApi';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import StatusBadge from '../components/common/StatusBadge';
import { useToast } from '../context/ToastContext';
import {
  extractApiErrorMessage,
  formatCurrency,
  formatDateTime,
  formatEnumLabel,
} from '../utils/formatters';

const ENQUIRY_STATUSES = ['NEW', 'CONTACTED', 'CLOSED'];

export default function EnquiriesPage() {
  const toast = useToast();

  const [enquiries, setEnquiries] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, size: 10, totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);

  const [updatingId, setUpdatingId] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [modalStatus, setModalStatus] = useState('NEW');
  const [modalNotes, setModalNotes] = useState('');
  const [savingModal, setSavingModal] = useState(false);

  const [deletingEnquiry, setDeletingEnquiry] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await enquiryApi.getEnquiries({
        search: debouncedSearch,
        status: statusFilter,
        page,
        size: 10,
      });
      setEnquiries(data.content || []);
      setPageInfo({
        page: data.page,
        size: data.size,
        totalElements: data.totalElements,
        totalPages: data.totalPages,
      });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to load visitor enquiries.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page, toast]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const handleQuickStatusChange = async (enquiryId, nextStatus) => {
    setUpdatingId(enquiryId);
    try {
      await enquiryApi.updateEnquiryStatus(enquiryId, { status: nextStatus });
      toast.success(`Enquiry marked as ${formatEnumLabel(nextStatus)}.`);
      fetchEnquiries();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update enquiry status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const openDetailModal = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setModalStatus(enquiry.status || 'NEW');
    setModalNotes(enquiry.adminNotes || '');
  };

  const handleSaveModal = async (event) => {
    event.preventDefault();
    if (!selectedEnquiry) return;

    setSavingModal(true);
    try {
      await enquiryApi.updateEnquiryStatus(selectedEnquiry.id, {
        status: modalStatus,
        adminNotes: modalNotes,
      });
      toast.success('Enquiry updated successfully.');
      setSelectedEnquiry(null);
      fetchEnquiries();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update enquiry.'));
    } finally {
      setSavingModal(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEnquiry) return;
    setDeleteLoading(true);
    try {
      const res = await enquiryApi.deleteEnquiry(deletingEnquiry.id);
      toast.success(res.message || 'Enquiry deleted.');
      setDeletingEnquiry(null);
      fetchEnquiries();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to delete enquiry.'));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Search & Status Filter Toolbar */}
      <div className="glass-card rounded-3xl p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search visitor name, email, phone, message, or property..."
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
            <option value="">All Enquiry Statuses</option>
            {ENQUIRY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {formatEnumLabel(st)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Enquiries List */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : enquiries.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No enquiries found"
          description="Public visitor enquiries submitted from property pages or the contact form will appear here."
        />
      ) : (
        <div className="glass-card overflow-hidden rounded-3xl">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4 font-semibold">Visitor</th>
                  <th className="px-6 py-4 font-semibold">Property</th>
                  <th className="px-6 py-4 font-semibold">Message</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Submitted</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {enquiries.map((item) => (
                  <tr key={item.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{item.visitorName}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                        <Mail className="h-3 w-3 text-sky-400" />
                        {item.visitorEmail}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                        <Phone className="h-3 w-3 text-slate-500" />
                        {item.visitorPhone}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      {item.propertyTitle ? (
                        <div>
                          <p className="font-medium text-slate-100">{item.propertyTitle}</p>
                          <p className="text-xs text-slate-400">
                            {item.propertyLocation} • {formatCurrency(item.propertyPrice)}
                          </p>
                        </div>
                      ) : (
                        <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">
                          General Contact
                        </span>
                      )}
                    </td>

                    <td className="max-w-xs px-6 py-4">
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-300">
                        {item.message}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={item.status} />
                        <select
                          value={item.status}
                          disabled={updatingId === item.id}
                          onChange={(e) => handleQuickStatusChange(item.id, e.target.value)}
                          className="glass-input rounded-lg px-2 py-1 text-xs"
                          aria-label="Update enquiry status"
                        >
                          {ENQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {formatEnumLabel(st)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-xs text-slate-400">
                      {formatDateTime(item.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openDetailModal(item)}
                          className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 transition hover:bg-white/10"
                          title="View & manage enquiry"
                        >
                          <Eye className="h-4 w-4 text-sky-400" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingEnquiry(item)}
                          className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-2 text-rose-300 transition hover:bg-rose-500/20"
                          title="Delete enquiry"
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
            {enquiries.map((item) => (
              <div key={item.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{item.visitorName}</p>
                    <p className="text-xs text-slate-400">
                      {item.visitorEmail} • {item.visitorPhone}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                {item.propertyTitle && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-sky-300">
                    <Building2 className="h-3.5 w-3.5" />
                    {item.propertyTitle}
                  </p>
                )}

                <p className="line-clamp-2 text-xs text-slate-300">{item.message}</p>

                <div className="flex items-center gap-2 pt-1">
                  <select
                    value={item.status}
                    disabled={updatingId === item.id}
                    onChange={(e) => handleQuickStatusChange(item.id, e.target.value)}
                    className="glass-input flex-1 rounded-xl px-3 py-2 text-xs"
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {formatEnumLabel(st)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => openDetailModal(item)}
                    className="rounded-xl border border-white/10 bg-white/5 p-2 text-sky-400"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingEnquiry(item)}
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

      {/* Detail & Notes Modal */}
      <Modal
        isOpen={Boolean(selectedEnquiry)}
        onClose={() => setSelectedEnquiry(null)}
        title={`Enquiry from ${selectedEnquiry?.visitorName || ''}`}
        subtitle={selectedEnquiry ? `Submitted ${formatDateTime(selectedEnquiry.createdAt)}` : ''}
        maxWidth="max-w-xl"
      >
        {selectedEnquiry && (
          <form onSubmit={handleSaveModal} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="glass-card rounded-2xl p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Email</p>
                <p className="mt-1 truncate text-sm font-medium text-white">
                  {selectedEnquiry.visitorEmail}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Phone</p>
                <p className="mt-1 text-sm font-medium text-white">
                  {selectedEnquiry.visitorPhone}
                </p>
              </div>
            </div>

            {selectedEnquiry.propertyTitle && (
              <div className="glass-card flex items-center justify-between gap-3 rounded-2xl p-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-sky-300">
                    Related Property
                  </p>
                  <p className="mt-0.5 font-semibold text-white">
                    {selectedEnquiry.propertyTitle}
                  </p>
                  <p className="text-xs text-slate-400">{selectedEnquiry.propertyLocation}</p>
                </div>
                <span className="font-display text-sm font-bold text-white">
                  {formatCurrency(selectedEnquiry.propertyPrice)}
                </span>
              </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Visitor Message
              </p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">
                {selectedEnquiry.message}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Enquiry Status
              </label>
              <select
                value={modalStatus}
                onChange={(e) => setModalStatus(e.target.value)}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              >
                {ENQUIRY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {formatEnumLabel(st)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Internal Admin Notes
              </label>
              <textarea
                rows={3}
                value={modalNotes}
                onChange={(e) => setModalNotes(e.target.value)}
                placeholder="Add follow-up notes, call summary, or scheduled viewing date..."
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingModal}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 disabled:opacity-60"
              >
                {savingModal && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Update
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingEnquiry)}
        onClose={() => setDeletingEnquiry(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Enquiry"
        message={`Are you sure you want to permanently delete the enquiry from "${deletingEnquiry?.visitorName}"?`}
        loading={deleteLoading}
      />
    </div>
  );
}
