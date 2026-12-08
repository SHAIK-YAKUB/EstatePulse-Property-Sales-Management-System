import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Loader2,
  MapPin,
  Maximize2,
  MessageSquare,
} from 'lucide-react';
import { publicApi } from '../../api/publicApi';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import EnquiryForm from '../../components/public/EnquiryForm';
import {
  formatCurrency,
  formatDate,
  formatEnumLabel,
  formatNumber,
  resolveMediaUrl,
} from '../../utils/formatters';

export default function PublicPropertyDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const enquirySectionRef = useRef(null);
  const nameInputRef = useRef(null);

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProperty() {
      setLoading(true);
      setNotFound(false);
      try {
        const data = await publicApi.getAvailablePropertyById(id);
        if (active) setProperty(data);
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProperty();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!loading && property && location.hash === '#enquire') {
      enquirySectionRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => nameInputRef.current?.focus(), 350);
    }
  }, [loading, property, location.hash]);

  const scrollToEnquiry = () => {
    enquirySectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => nameInputRef.current?.focus(), 350);
  };

  if (loading) {
    return (
      <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-24">
        <div className="glass-panel flex items-center gap-3 rounded-2xl px-6 py-4">
          <Loader2 className="h-5 w-5 animate-spin text-sky-400" />
          <span className="text-sm text-slate-300">Loading property details...</span>
        </div>
      </div>
    );
  }

  if (notFound || !property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={Building2}
          title="Property Not Available"
          description="This listing may have been sold or removed from public view."
          action={
            <Link
              to="/listings"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse Available Properties
            </Link>
          }
        />
      </div>
    );
  }

  const imageUrl = resolveMediaUrl(property.imageUrl);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      <Link
        to="/listings"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 transition hover:text-sky-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Properties
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Details Column */}
        <div className="space-y-6 lg:col-span-7">
          <div className="glass-card overflow-hidden rounded-3xl">
            <div className="relative h-72 w-full bg-slate-900 sm:h-96">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={property.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-slate-500">
                  <Building2 className="h-14 w-14 text-sky-400/40" />
                  <span className="mt-2 text-xs">Architectural preview unavailable</span>
                </div>
              )}
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <StatusBadge status={property.status} />
                <span className="rounded-full border border-white/15 bg-slate-950/75 px-3 py-1 text-xs font-semibold text-slate-200 backdrop-blur-md">
                  {formatEnumLabel(property.propertyType)}
                </span>
              </div>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {property.title}
                  </h1>
                  <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-300">
                    <MapPin className="h-4 w-4 shrink-0 text-sky-400" />
                    <span>
                      {property.location}
                      {property.address ? ` • ${property.address}` : ''}
                    </span>
                  </p>
                </div>

                <div className="shrink-0 rounded-2xl border border-sky-400/25 bg-sky-500/10 px-4 py-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-sky-300">Asking Price</p>
                  <p className="font-display text-2xl font-bold text-white">
                    {formatCurrency(property.price)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center">
                  <BedDouble className="mx-auto h-5 w-5 text-sky-400" />
                  <p className="mt-1.5 text-base font-bold text-white">
                    {property.bedrooms ?? '—'}
                  </p>
                  <p className="text-xs text-slate-400">Bedrooms</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center">
                  <Bath className="mx-auto h-5 w-5 text-sky-400" />
                  <p className="mt-1.5 text-base font-bold text-white">
                    {property.bathrooms ?? '—'}
                  </p>
                  <p className="text-xs text-slate-400">Bathrooms</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center">
                  <Maximize2 className="mx-auto h-5 w-5 text-sky-400" />
                  <p className="mt-1.5 text-base font-bold text-white">
                    {formatNumber(property.area)} sq ft
                  </p>
                  <p className="text-xs text-slate-400">Total Area</p>
                </div>
              </div>

              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Property Overview
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                  {property.description ||
                    'Contact our advisory desk for architectural floor plans, private viewing scheduling, and full property documentation.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-sky-400" />
                  Listed on {formatDate(property.createdAt)}
                </span>
                <button
                  type="button"
                  onClick={scrollToEnquiry}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500"
                >
                  <MessageSquare className="h-4 w-4" />
                  Enquire Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sticky Enquiry Form */}
        <div id="enquire" ref={enquirySectionRef} className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <EnquiryForm
              propertyId={property.id}
              propertyTitle={property.title}
              inputRef={nameInputRef}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
