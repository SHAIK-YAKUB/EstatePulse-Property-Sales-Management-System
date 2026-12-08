import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bath,
  BedDouble,
  Building2,
  Eye,
  MapPin,
  Maximize2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { propertyApi } from '../api/propertyApi';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import Pagination from '../components/common/Pagination';
import StatusBadge from '../components/common/StatusBadge';
import PropertyDetailModal from '../components/properties/PropertyDetailModal';
import PropertyFormModal from '../components/properties/PropertyFormModal';
import { useToast } from '../context/ToastContext';
import {
  extractApiErrorMessage,
  formatCurrency,
  formatEnumLabel,
  formatNumber,
  resolveMediaUrl,
} from '../utils/formatters';

const PROPERTY_TYPES = ['HOUSE', 'APARTMENT', 'VILLA', 'PENTHOUSE', 'COMMERCIAL', 'LAND'];
const PROPERTY_STATUSES = ['AVAILABLE', 'PENDING', 'SOLD'];

export default function PropertiesPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [properties, setProperties] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, size: 9, totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortOption, setSortOption] = useState('createdAt:desc');
  const [page, setPage] = useState(0);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [viewingProperty, setViewingProperty] = useState(null);
  const [deletingProperty, setDeletingProperty] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setEditingProperty(null);
      setFormModalOpen(true);
      searchParams.delete('action');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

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
      const data = await propertyApi.getProperties({
        search: debouncedSearch,
        status: statusFilter,
        propertyType: typeFilter,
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
      toast.error(extractApiErrorMessage(error, 'Failed to load properties.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, typeFilter, page, sortOption, toast]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handleConfirmDelete = async () => {
    if (!deletingProperty) return;
    setDeleteLoading(true);
    try {
      const res = await propertyApi.deleteProperty(deletingProperty.id);
      toast.success(res.message || 'Property deleted.');
      setDeletingProperty(null);
      fetchProperties();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Cannot delete this property.'));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Filter & Action Toolbar */}
      <div className="glass-card rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, location, address..."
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
              <option value="">All Statuses</option>
              {PROPERTY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {formatEnumLabel(s)}
                </option>
              ))}
            </select>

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

            <select
              value={sortOption}
              onChange={(e) => {
                setSortOption(e.target.value);
                setPage(0);
              }}
              className="glass-input rounded-xl px-4 py-2.5 text-sm"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="price:desc">Price: High to Low</option>
              <option value="price:asc">Price: Low to High</option>
              <option value="area:desc">Area: Largest First</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingProperty(null);
              setFormModalOpen(true);
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500"
          >
            <Plus className="h-4 w-4" />
            Add Property
          </button>
        </div>
      </div>

      {/* Property Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No properties match your filters"
          description="Add a new property listing or clear your search/status filters."
          action={
            <button
              type="button"
              onClick={() => {
                setEditingProperty(null);
                setFormModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Add Property
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {properties.map((property) => {
            const imgUrl = resolveMediaUrl(property.imageUrl);
            return (
              <div
                key={property.id}
                className="glass-card glass-card-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative h-48 w-full overflow-hidden bg-slate-900/80">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={property.title}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800/80 via-slate-900 to-slate-950 text-slate-500">
                      <Building2 className="h-10 w-10 text-sky-400/35" />
                      <span className="mt-1.5 text-xs">No listing photo</span>
                    </div>
                  )}

                  <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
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
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-1 font-display text-lg font-semibold text-white">
                    {property.title}
                  </h3>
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

                  <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => setViewingProperty(property)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                      <Eye className="h-3.5 w-3.5 text-sky-400" />
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProperty(property);
                        setFormModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 p-2 text-sky-300 transition hover:bg-sky-500/20"
                      title="Edit property"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingProperty(property)}
                      className="inline-flex items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/10 p-2 text-rose-300 transition hover:bg-rose-500/20"
                      title="Delete property"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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

      <PropertyFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        property={editingProperty}
        onSaved={() => fetchProperties()}
      />

      <PropertyDetailModal
        isOpen={Boolean(viewingProperty)}
        onClose={() => setViewingProperty(null)}
        property={viewingProperty}
        onEdit={(prop) => {
          setEditingProperty(prop);
          setFormModalOpen(true);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingProperty)}
        onClose={() => setDeletingProperty(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Property"
        message={`Are you sure you want to delete "${deletingProperty?.title}"? Properties linked to sale records cannot be deleted.`}
        loading={deleteLoading}
      />
    </div>
  );
}
