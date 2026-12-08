import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  MapPin,
  Maximize2,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { publicApi } from '../../api/publicApi';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import {
  formatCurrency,
  formatEnumLabel,
  formatNumber,
  resolveMediaUrl,
} from '../../utils/formatters';

const PROPERTY_TYPES = ['HOUSE', 'APARTMENT', 'VILLA', 'PENTHOUSE', 'COMMERCIAL', 'LAND'];

export default function PublicHomePage() {
  const navigate = useNavigate();

  const [featured, setFeatured] = useState([]);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [propertyType, setPropertyType] = useState('');

  const loadFeatured = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await publicApi.getAvailableProperties({ page: 0, size: 6 });
      setFeatured(data.content || []);
      setTotalAvailable(data.totalElements || 0);
    } catch (error) {
      setFeatured([]);
      setLoadError(
        error?.response?.data?.message ||
          'Unable to load available properties right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeatured();
  }, [loadFeatured]);

  const handleHeroSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (propertyType) params.set('propertyType', propertyType);
    const qs = params.toString();
    navigate(qs ? `/listings?${qs}` : '/listings');
  };

  return (
    <div className="space-y-16 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              Verified Available Properties
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover Extraordinary Spaces with{' '}
              <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
                EstatePulse
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Explore residential residences, waterfront penthouses, and prime commercial assets—backed
              by live availability and direct advisory enquiries.
            </p>

            {/* Quick Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="glass-panel mt-9 flex flex-col gap-3 rounded-3xl p-3 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search city, neighborhood, or property title..."
                  className="glass-input w-full rounded-2xl py-3 pl-11 pr-4 text-sm"
                />
              </div>

              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="glass-input rounded-2xl px-4 py-3 text-sm sm:w-48"
              >
                <option value="">All Property Types</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {formatEnumLabel(t)}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500"
              >
                Search
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Highlights */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300 sm:text-sm">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sky-400" />
                {formatNumber(totalAvailable)} Available Listings Live
              </span>
              <span className="text-slate-600">•</span>
              <span>Direct Advisory Enquiries</span>
              <span className="text-slate-600">•</span>
              <span>Zero Account Required to Browse</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Available Properties */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
              Curated Portfolio
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Featured Available Properties
            </h2>
          </div>

          <Link
            to="/listings"
            className="inline-flex items-center gap-2 text-sm font-semibold text-sky-300 transition hover:text-sky-200"
          >
            View All Properties
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <CardSkeleton count={6} />
        ) : loadError ? (
          <div className="glass-card rounded-3xl px-6 py-12 text-center">
            <AlertCircle className="mx-auto mb-3 h-10 w-10 text-rose-400" />
            <h3 className="font-display text-lg font-semibold text-white">
              Could Not Load Properties
            </h3>
            <p className="mt-1 text-sm text-slate-300">{loadError}</p>
            <button
              type="button"
              onClick={loadFeatured}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/20 px-5 py-2.5 text-sm font-semibold text-sky-100 transition hover:bg-sky-500/30"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        ) : featured.length === 0 ? (
          <div className="glass-card rounded-3xl px-6 py-14 text-center">
            <Building2 className="mx-auto mb-3 h-10 w-10 text-sky-400/50" />
            <h3 className="font-display text-lg font-semibold text-white">
              New Listings Coming Soon
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              No available properties are currently listed. Contact our team to register your interest.
            </p>
            <Link
              to="/contact"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Contact Advisors
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((property) => {
              const imgUrl = resolveMediaUrl(property.imageUrl);
              return (
                <div
                  key={property.id}
                  className="glass-card glass-card-hover flex flex-col overflow-hidden rounded-3xl"
                >
                  <Link to={`/listings/${property.id}`} className="relative h-52 w-full overflow-hidden bg-slate-900">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={property.title}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950">
                        <Building2 className="h-10 w-10 text-sky-400/35" />
                      </div>
                    )}
                    <div className="absolute left-3.5 top-3.5">
                      <StatusBadge status={property.status} />
                    </div>
                    <span className="absolute right-3.5 top-3.5 rounded-full border border-white/15 bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-md">
                      {formatEnumLabel(property.propertyType)}
                    </span>
                    <div className="absolute bottom-3 left-3.5 rounded-xl border border-white/15 bg-slate-950/80 px-3 py-1.5 backdrop-blur-md">
                      <span className="font-display text-base font-bold text-white">
                        {formatCurrency(property.price)}
                      </span>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <Link
                      to={`/listings/${property.id}`}
                      className="line-clamp-1 font-display text-lg font-semibold text-white transition hover:text-sky-300"
                    >
                      {property.title}
                    </Link>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                      <span className="truncate">{property.location}</span>
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-center text-xs text-slate-300">
                      <div className="flex items-center justify-center gap-1.5">
                        <BedDouble className="h-3.5 w-3.5 text-sky-400" />
                        <span>{property.bedrooms ?? '—'} bd</span>
                      </div>
                      <div className="flex items-center justify-center gap-1.5 border-x border-white/10">
                        <Bath className="h-3.5 w-3.5 text-sky-400" />
                        <span>{property.bathrooms ?? '—'} ba</span>
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        <Maximize2 className="h-3.5 w-3.5 text-sky-400" />
                        <span>{formatNumber(property.area)} sf</span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-white/10 pt-4">
                      <Link
                        to={`/listings/${property.id}`}
                        className="flex-1 rounded-xl border border-white/15 bg-white/5 py-2.5 text-center text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                      >
                        View Details
                      </Link>
                      <Link
                        to={`/listings/${property.id}#enquire`}
                        className="flex-1 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 py-2.5 text-center text-xs font-semibold text-white shadow-md shadow-sky-500/20 transition hover:from-sky-400 hover:to-blue-500"
                      >
                        Enquire Now
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel flex flex-col justify-between gap-6 rounded-3xl p-8 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold text-white">
              Looking for Tailored Property Guidance?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Connect with an EstatePulse specialist for private viewings, pricing consultations, or
              portfolio investment opportunities.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/about"
              className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              About EstatePulse
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500"
            >
              Contact Our Team
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
