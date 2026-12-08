import { Bath, BedDouble, Building2, Calendar, MapPin, Maximize2, Pencil } from 'lucide-react';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';
import {
  formatCurrency,
  formatDateTime,
  formatEnumLabel,
  formatNumber,
  resolveMediaUrl,
} from '../../utils/formatters';

export default function PropertyDetailModal({ isOpen, onClose, property, onEdit }) {
  if (!property) return null;

  const imageUrl = resolveMediaUrl(property.imageUrl);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={property.title}
      subtitle={`${formatEnumLabel(property.propertyType)} • ${property.location}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 sm:h-64">
          {imageUrl ? (
            <img src={imageUrl} alt={property.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800/80 to-slate-950/90 text-slate-500">
              <Building2 className="h-12 w-12 text-sky-400/40" />
              <span className="mt-2 text-xs">No image uploaded</span>
            </div>
          )}
          <div className="absolute left-4 top-4">
            <StatusBadge status={property.status} />
          </div>
          <div className="absolute bottom-4 right-4 rounded-xl border border-white/15 bg-slate-950/80 px-4 py-2 backdrop-blur-md">
            <p className="text-lg font-bold text-white">{formatCurrency(property.price)}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="glass-card rounded-2xl p-3.5 text-center">
            <BedDouble className="mx-auto h-4 w-4 text-sky-400" />
            <p className="mt-1.5 text-sm font-semibold text-white">
              {property.bedrooms ?? '—'}
            </p>
            <p className="text-[11px] text-slate-400">Bedrooms</p>
          </div>
          <div className="glass-card rounded-2xl p-3.5 text-center">
            <Bath className="mx-auto h-4 w-4 text-sky-400" />
            <p className="mt-1.5 text-sm font-semibold text-white">
              {property.bathrooms ?? '—'}
            </p>
            <p className="text-[11px] text-slate-400">Bathrooms</p>
          </div>
          <div className="glass-card rounded-2xl p-3.5 text-center">
            <Maximize2 className="mx-auto h-4 w-4 text-sky-400" />
            <p className="mt-1.5 text-sm font-semibold text-white">
              {formatNumber(property.area)} sq ft
            </p>
            <p className="text-[11px] text-slate-400">Floor Area</p>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-start gap-2.5 text-sm text-slate-300">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            <div>
              <p className="font-medium text-white">{property.location}</p>
              {property.address && <p className="text-xs text-slate-400">{property.address}</p>}
            </div>
          </div>

          {property.description && (
            <p className="border-t border-white/10 pt-3 text-sm leading-relaxed text-slate-300">
              {property.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            <span>Added {formatDateTime(property.createdAt)}</span>
            {property.createdByName && <span>by {property.createdByName}</span>}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(property);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Property
          </button>
        </div>
      </div>
    </Modal>
  );
}
