import { formatEnumLabel } from '../../utils/formatters';

const STATUS_STYLES = {
  AVAILABLE: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
  PENDING: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
  SOLD: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
  PAID: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
  PARTIAL: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
  CANCELLED: 'border-rose-400/30 bg-rose-500/15 text-rose-300',
  NEW: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
  CONTACTED: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
  CLOSED: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
};

const DOT_STYLES = {
  AVAILABLE: 'bg-emerald-400',
  PENDING: 'bg-amber-400',
  SOLD: 'bg-sky-400',
  PAID: 'bg-emerald-400',
  PARTIAL: 'bg-sky-400',
  CANCELLED: 'bg-rose-400',
  NEW: 'bg-amber-400',
  CONTACTED: 'bg-sky-400',
  CLOSED: 'bg-emerald-400',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const badgeClass = STATUS_STYLES[key] || 'border-slate-400/30 bg-slate-500/15 text-slate-300';
  const dotClass = DOT_STYLES[key] || 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium tracking-wide ${badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {formatEnumLabel(key)}
    </span>
  );
}
