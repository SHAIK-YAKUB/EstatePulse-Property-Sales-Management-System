import { useState } from 'react';
import { CheckCircle2, Loader2, Mail, MessageSquare, Phone, Send, User } from 'lucide-react';
import { publicApi } from '../../api/publicApi';
import { useToast } from '../../context/ToastContext';
import { extractApiErrorMessage, extractFieldErrors } from '../../utils/formatters';

export default function EnquiryForm({ propertyId = null, propertyTitle = null, inputRef = null }) {
  const toast = useToast();

  const [form, setForm] = useState({
    visitorName: '',
    visitorEmail: '',
    visitorPhone: '',
    message: propertyTitle
      ? `Hello, I am interested in "${propertyTitle}" and would like to schedule a viewing or receive more details.`
      : '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState(null);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.visitorName.trim() || form.visitorName.trim().length < 2) {
      next.visitorName = 'Please enter your full name (at least 2 characters).';
    }
    if (!form.visitorEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.visitorEmail.trim())) {
      next.visitorEmail = 'Please enter a valid email address.';
    }
    if (!/^[0-9+\-()\s]{7,25}$/.test(form.visitorPhone.trim())) {
      next.visitorPhone = 'Please enter a valid phone number (7–25 characters).';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await publicApi.submitEnquiry({
        propertyId: propertyId || null,
        visitorName: form.visitorName.trim(),
        visitorEmail: form.visitorEmail.trim(),
        visitorPhone: form.visitorPhone.trim(),
        message: form.message.trim(),
      });
      setSubmittedInfo(data);
      toast.success('Enquiry submitted! Our advisory team will contact you soon.');
      setForm({
        visitorName: '',
        visitorEmail: '',
        visitorPhone: '',
        message: '',
      });
    } catch (error) {
      const serverFields = extractFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setErrors(serverFields);
      }
      toast.error(extractApiErrorMessage(error, 'Failed to submit enquiry.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedInfo) {
    return (
      <div className="glass-panel rounded-3xl p-7 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="font-display text-xl font-bold text-white">Enquiry Received</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{submittedInfo.message}</p>
        {submittedInfo.propertyTitle && (
          <p className="mt-2 text-xs font-medium text-sky-300">
            Property: {submittedInfo.propertyTitle}
          </p>
        )}
        <button
          type="button"
          onClick={() => setSubmittedInfo(null)}
          className="mt-6 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-7">
      <div className="mb-5">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-sky-400">
          {propertyTitle ? 'Property Enquiry' : 'Direct Contact'}
        </span>
        <h3 className="mt-1 font-display text-xl font-bold text-white">
          {propertyTitle ? 'Enquire About This Property' : 'Send Us a Message'}
        </h3>
        {propertyTitle && (
          <p className="mt-1 text-xs text-slate-400">
            Regarding: <span className="font-medium text-slate-200">{propertyTitle}</span>
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Full Name *
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={form.visitorName}
              onChange={(e) => handleChange('visitorName', e.target.value)}
              placeholder="Your full name"
              className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
            />
          </div>
          {errors.visitorName && <p className="mt-1 text-xs text-rose-400">{errors.visitorName}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={form.visitorEmail}
                onChange={(e) => handleChange('visitorEmail', e.target.value)}
                placeholder="you@example.com"
                className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
              />
            </div>
            {errors.visitorEmail && (
              <p className="mt-1 text-xs text-rose-400">{errors.visitorEmail}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Phone Number *
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={form.visitorPhone}
                onChange={(e) => handleChange('visitorPhone', e.target.value)}
                placeholder="+1 (305) 555-0142"
                className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
              />
            </div>
            {errors.visitorPhone && (
              <p className="mt-1 text-xs text-rose-400">{errors.visitorPhone}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Message *
          </label>
          <div className="relative">
            <MessageSquare className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => handleChange('message', e.target.value)}
              placeholder="Tell us about your preferred viewing time or questions..."
              className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
            />
          </div>
          {errors.message && <p className="mt-1 text-xs text-rose-400">{errors.message}</p>}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500 disabled:opacity-60"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {submitting ? 'Sending Enquiry...' : 'Enquire Now'}
        </button>
      </form>
    </div>
  );
}
