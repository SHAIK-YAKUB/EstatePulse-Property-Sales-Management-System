import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bath, BedDouble, Building2, MapPin, Maximize2, Search } from 'lucide-react';
import { publicApi } from '../../api/publicApi';
import EmptyState from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import Pagination from '../../components/common/Pagination';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../context/ToastContext';
import {
  extractApiErrorMessage,
  formatCurrency,
  formatEnumLabel,
  formatNumber,
  resolveMediaUrl,
} from '../../utils/formatters';

const PROPERTY_TYPES = ['HOUSE', 'APARTMENT', 'VILLA', 'PENTHOUSE', 'COMMERCIAL', 'LAND'];

export default function PublicPropertiesPage() {
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [properties, setProperties] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, size: 9, totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState(() => searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(() => searchParams.get('search') || '');
  const [typeFilter, setTypeFilter] = useState(() => searchParams.get('propertyType') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortOption, setSortOption] = useState('createdAt:desc');
  const [page, setPage] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const [sortBy, sortDir] = sortOption.split(':');
      const data = await publicApi.getAvailableProperties({
        search: debouncedSearch,
        propertyType: typeFilter,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        page,
        size: 9,
        sortBy,
        sortDir,
      });
      setProperties(data.content || []);
      setPageInfo({
        page: data.page,
        size: data.size,
        totalElements: data.totalElements,
        totalPages: data.totalPages,
      });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to load available properties.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, typeFilter, minPrice, maxPrice, page, sortOption, toast]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const clearFilters = () => {
    setSearchInput('');
    setTypeFilter('');
    setMinPrice('');
    setMaxPrice('');
    setSortOption('createdAt:desc');
    setPage(0);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          Live Portfolio
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-white">Available Properties</h1>
        <p className="mt-1 text-sm text-slate-400">
          Browse verified listings ready for purchase or private viewing.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-3xl p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, city, address..."
              className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(0);
            }}
            className="glass-input rounded-xl px-4 py-2.5 text-sm"
          >
            <option value="">All Property Types</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {formatEnumLabel(t)}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(0);
            }}
            placeholder="Min Price ($)"
            className="glass-input rounded-xl px-4 py-2.5 text-sm"
          />

          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(0);
              }}
              placeholder="Max Price ($)"
              className="glass-input w-full rounded-xl px-3 py-2.5 text-sm"
            />
            <select
              value={sortOption}
              onChange={(e) => {
                setSortOption(e.target.value);
                setPage(0);
              }}
              className="glass-input rounded-xl px-3 py-2.5 text-xs"
              aria-label="Sort properties"
            >
              <option value="createdAt:desc">Newest</option>
              <option value="price:asc">Price ↑</option>
              <option value="price:desc">Price ↓</option>
              <option value="area:desc">Largest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching properties available"
          description="Try broadening your price range or clearing your search filters."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-sky-400/35 bg-sky-500/20 px-4 py-2.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/30"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => {
            const imgUrl = resolveMediaUrl(property.imageUrl);
            return (
              <div
                key={property.id}
                className="glass-card glass-card-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <Link
                  to={`/listings/${property.id}`}
                  className="relative h-52 w-full overflow-hidden bg-slate-900"
                >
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

      <Pagination
        page={pageInfo.page}
        totalPages={pageInfo.totalPages}
        totalElements={pageInfo.totalElements}
        size={pageInfo.size}
        onPageChange={(nextPage) => setPage(nextPage)}
      />
    </div>
  );
}
