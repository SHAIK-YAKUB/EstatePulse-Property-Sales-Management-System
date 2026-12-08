import { useEffect, useState } from 'react';
import { Building2, Loader2, Mail, MapPin, Pencil, Phone } from 'lucide-react';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';
import { saleApi } from '../../api/saleApi';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function CustomerDetailModal({ isOpen, onClose, customer, onEdit }) {
  const [sales, setSales] = useState([]);
  const [loadingSales, setLoadingSales] = useState(false);

  useEffect(() => {
    if (!isOpen || !customer?.id) return;
    let active = true;
    async function loadHistory() {
      setLoadingSales(true);
      try {
        const data = await saleApi.getSalesByCustomer(customer.id);
        if (active) setSales(data || []);
      } catch {
        if (active) setSales([]);
      } finally {
        if (active) setLoadingSales(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [isOpen, customer]);

  if (!customer) return null;

  const locationLine = [customer.address, customer.city, customer.state, customer.country]
    .filter(Boolean)
    .join(', ');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={customer.fullName}
      subtitle={`Customer since ${formatDate(customer.createdAt)}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="glass-card flex items-center gap-3 rounded-2xl p-3.5">
            <Mail className="h-4 w-4 shrink-0 text-sky-400" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Email</p>
              <p className="truncate text-sm font-medium text-white">{customer.email}</p>
            </div>
          </div>
          <div className="glass-card flex items-center gap-3 rounded-2xl p-3.5">
            <Phone className="h-4 w-4 shrink-0 text-sky-400" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Phone</p>
              <p className="truncate text-sm font-medium text-white">{customer.phone}</p>
              {customer.alternatePhone && (
                <p className="truncate text-xs text-slate-400">Alt: {customer.alternatePhone}</p>
              )}
            </div>
          </div>
        </div>

        {locationLine && (
          <div className="glass-card flex items-start gap-3 rounded-2xl p-3.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Address</p>
              <p className="text-sm text-slate-200">{locationLine}</p>
            </div>
          </div>
        )}

        {customer.notes && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Notes
            </p>
            <p className="text-sm leading-relaxed text-slate-300">{customer.notes}</p>
          </div>
        )}

        <div>
          <h3 className="mb-3 font-display text-sm font-semibold text-white">
            Linked Property Transactions ({sales.length})
          </h3>
          {loadingSales ? (
            <div className="flex items-center justify-center py-6 text-slate-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-400" />
              Loading transactions...
            </div>
          ) : sales.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-6 text-center text-sm text-slate-400">
              No property purchases recorded for this customer yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {sales.map((sale) => (
                <div
                  key={sale.id}
                  className="glass-card flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {sale.propertyTitle}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDate(sale.saleDate)} • {sale.paymentMethod || 'Standard'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-white">
                      {formatCurrency(sale.salePrice)}
                    </span>
                    <StatusBadge status={sale.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(customer);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Customer
          </button>
        </div>
      </div>
    </Modal>
  );
}
