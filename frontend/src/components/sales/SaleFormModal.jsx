import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal';
import { customerApi } from '../../api/customerApi';
import { propertyApi } from '../../api/propertyApi';
import { saleApi } from '../../api/saleApi';
import { useToast } from '../../context/ToastContext';
import {
  extractApiErrorMessage,
  extractFieldErrors,
  formatCurrency,
} from '../../utils/formatters';

const PAYMENT_STATUSES = ['PENDING', 'PARTIAL', 'PAID', 'CANCELLED'];
const PAYMENT_METHODS = ['Bank Transfer', 'Mortgage', 'Cash', 'Certified Check', 'Wire Transfer'];

export default function SaleFormModal({ isOpen, onClose, sale, onSaved }) {
  const toast = useToast();
  const isEditing = Boolean(sale?.id);

  const [properties, setProperties] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  const [form, setForm] = useState({
    propertyId: '',
    customerId: '',
    salePrice: '',
    saleDate: new Date().toISOString().slice(0, 10),
    paymentStatus: 'PENDING',
    paymentMethod: 'Bank Transfer',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    async function loadOptions() {
      setLoadingOptions(true);
      try {
        const [propPage, custPage] = await Promise.all([
          propertyApi.getProperties({ page: 0, size: 100 }),
          customerApi.getCustomers({ page: 0, size: 100 }),
        ]);
        if (!active) return;

        const allProps = propPage.content || [];
        const selectableProps = isEditing
          ? allProps.filter((p) => p.status !== 'SOLD' || p.id === sale.propertyId)
          : allProps.filter((p) => p.status !== 'SOLD');

        setProperties(selectableProps);
        setCustomers(custPage.content || []);
      } catch (err) {
        if (active) {
          toast.error(extractApiErrorMessage(err, 'Failed to load properties or customers.'));
        }
      } finally {
        if (active) setLoadingOptions(false);
      }
    }
    loadOptions();
    return () => {
      active = false;
    };
  }, [isOpen, isEditing, sale, toast]);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (sale) {
      setForm({
        propertyId: String(sale.propertyId || ''),
        customerId: String(sale.customerId || ''),
        salePrice: sale.salePrice ?? '',
        saleDate: sale.saleDate || new Date().toISOString().slice(0, 10),
        paymentStatus: sale.paymentStatus || 'PENDING',
        paymentMethod: sale.paymentMethod || 'Bank Transfer',
        notes: sale.notes || '',
      });
    } else {
      setForm({
        propertyId: '',
        customerId: '',
        salePrice: '',
        saleDate: new Date().toISOString().slice(0, 10),
        paymentStatus: 'PENDING',
        paymentMethod: 'Bank Transfer',
        notes: '',
      });
    }
  }, [isOpen, sale]);

  const handlePropertyChange = (value) => {
    setForm((prev) => {
      const matched = properties.find((p) => String(p.id) === value);
      return {
        ...prev,
        propertyId: value,
        salePrice: !isEditing && matched ? String(matched.price) : prev.salePrice,
      };
    });
    if (errors.propertyId) {
      setErrors((prev) => ({ ...prev, propertyId: '' }));
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.propertyId) next.propertyId = 'Please select a property.';
    if (!form.customerId) next.customerId = 'Please select a customer.';
    if (!form.salePrice || Number(form.salePrice) <= 0) {
      next.salePrice = 'Sale price must be greater than 0.';
    }
    if (!form.saleDate) next.saleDate = 'Sale date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      propertyId: Number(form.propertyId),
      customerId: Number(form.customerId),
      salePrice: Number(form.salePrice),
      saleDate: form.saleDate,
      paymentStatus: form.paymentStatus,
      paymentMethod: form.paymentMethod.trim() || null,
      notes: form.notes.trim() || null,
    };

    setSubmitting(true);
    try {
      const saved = isEditing
        ? await saleApi.updateSale(sale.id, payload)
        : await saleApi.createSale(payload);
      toast.success(
        isEditing
          ? 'Sale updated and property status synced.'
          : 'Sale recorded and property status updated.'
      );
      onSaved(saved);
      onClose();
    } catch (error) {
      const serverFields = extractFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setErrors(serverFields);
      }
      toast.error(extractApiErrorMessage(error, 'Failed to save sale transaction.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Sale Transaction' : 'Record New Property Sale'}
      subtitle="Link a property to a customer; property status updates automatically"
      maxWidth="max-w-2xl"
    >
      {loadingOptions ? (
        <div className="flex items-center justify-center py-12 text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-sky-400" />
          Loading properties and customers...
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Property (Available / Pending) *
              </label>
              <select
                value={form.propertyId}
                onChange={(e) => handlePropertyChange(e.target.value)}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              >
                <option value="">Select a property...</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} — {p.location} ({formatCurrency(p.price)} • {p.status})
                  </option>
                ))}
              </select>
              {errors.propertyId && (
                <p className="mt-1 text-xs text-rose-400">{errors.propertyId}</p>
              )}
              {properties.length === 0 && (
                <p className="mt-1 text-xs text-amber-300">
                  No available or pending properties found. Add a property first.
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Customer *
              </label>
              <select
                value={form.customerId}
                onChange={(e) => handleChange('customerId', e.target.value)}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              >
                <option value="">Select a customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.email})
                  </option>
                ))}
              </select>
              {errors.customerId && (
                <p className="mt-1 text-xs text-rose-400">{errors.customerId}</p>
              )}
              {customers.length === 0 && (
                <p className="mt-1 text-xs text-amber-300">
                  No customers found. Register a customer first.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Sale Price (USD) *
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.salePrice}
                onChange={(e) => handleChange('salePrice', e.target.value)}
                placeholder="850000"
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
              {errors.salePrice && (
                <p className="mt-1 text-xs text-rose-400">{errors.salePrice}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Sale Date *
              </label>
              <input
                type="date"
                value={form.saleDate}
                onChange={(e) => handleChange('saleDate', e.target.value)}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
              {errors.saleDate && (
                <p className="mt-1 text-xs text-rose-400">{errors.saleDate}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Payment Status *
              </label>
              <select
                value={form.paymentStatus}
                onChange={(e) => handleChange('paymentStatus', e.target.value)}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              >
                {PAYMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0) + status.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Payment Method
              </label>
              <select
                value={form.paymentMethod}
                onChange={(e) => handleChange('paymentMethod', e.target.value)}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Transaction Notes
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Escrow details, down payment notes, closing reference..."
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? 'Update Sale' : 'Record Sale'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
