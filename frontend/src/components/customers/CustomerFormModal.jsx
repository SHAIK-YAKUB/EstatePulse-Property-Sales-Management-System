import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal';
import { customerApi } from '../../api/customerApi';
import { useToast } from '../../context/ToastContext';
import { extractApiErrorMessage, extractFieldErrors } from '../../utils/formatters';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  alternatePhone: '',
  address: '',
  city: '',
  state: '',
  country: '',
  notes: '',
};

export default function CustomerFormModal({ isOpen, onClose, customer, onSaved }) {
  const toast = useToast();
  const isEditing = Boolean(customer?.id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (customer) {
      setForm({
        fullName: customer.fullName || '',
        email: customer.email || '',
        phone: customer.phone || '',
        alternatePhone: customer.alternatePhone || '',
        address: customer.address || '',
        city: customer.city || '',
        state: customer.state || '',
        country: customer.country || '',
        notes: customer.notes || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, customer]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!/^[0-9+\-()\s]{7,25}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number (7–25 characters).';
    }
    if (form.alternatePhone.trim() && !/^[0-9+\-()\s]{7,25}$/.test(form.alternatePhone.trim())) {
      next.alternatePhone = 'Enter a valid alternate phone number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      alternatePhone: form.alternatePhone.trim() || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      state: form.state.trim() || null,
      country: form.country.trim() || null,
      notes: form.notes.trim() || null,
    };

    setSubmitting(true);
    try {
      const saved = isEditing
        ? await customerApi.updateCustomer(customer.id, payload)
        : await customerApi.createCustomer(payload);
      toast.success(isEditing ? 'Customer updated successfully.' : 'Customer added successfully.');
      onSaved(saved);
      onClose();
    } catch (error) {
      const serverFields = extractFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setErrors(serverFields);
      }
      toast.error(extractApiErrorMessage(error, 'Failed to save customer.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Customer' : 'Add New Customer'}
      subtitle={isEditing ? 'Update client contact details' : 'Register a new buyer or client'}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Full Name *
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              placeholder="e.g., Sophia Carter"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.fullName && <p className="mt-1 text-xs text-rose-400">{errors.fullName}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Email Address *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="sophia@example.com"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Phone *
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="+1 (305) 555-0194"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Alternate Phone
            </label>
            <input
              type="text"
              value={form.alternatePhone}
              onChange={(e) => handleChange('alternatePhone', e.target.value)}
              placeholder="Optional secondary number"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.alternatePhone && (
              <p className="mt-1 text-xs text-rose-400">{errors.alternatePhone}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              City
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => handleChange('city', e.target.value)}
              placeholder="Miami"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              State / Province
            </label>
            <input
              type="text"
              value={form.state}
              onChange={(e) => handleChange('state', e.target.value)}
              placeholder="Florida"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Country
            </label>
            <input
              type="text"
              value={form.country}
              onChange={(e) => handleChange('country', e.target.value)}
              placeholder="United States"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Street Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="780 Brickell Ave, Apt 21B"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Notes
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Buyer preferences, budget notes, or follow-up details..."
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
            {isEditing ? 'Save Customer' : 'Add Customer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
