import { useEffect, useState } from 'react';
import { ImagePlus, Loader2, Upload } from 'lucide-react';
import Modal from '../common/Modal';
import { propertyApi } from '../../api/propertyApi';
import { useToast } from '../../context/ToastContext';
import {
  extractApiErrorMessage,
  extractFieldErrors,
  resolveMediaUrl,
} from '../../utils/formatters';

const PROPERTY_TYPES = ['HOUSE', 'APARTMENT', 'VILLA', 'PENTHOUSE', 'COMMERCIAL', 'LAND'];
const PROPERTY_STATUSES = ['AVAILABLE', 'PENDING', 'SOLD'];

const EMPTY_FORM = {
  title: '',
  propertyType: 'HOUSE',
  price: '',
  location: '',
  address: '',
  bedrooms: '',
  bathrooms: '',
  area: '',
  status: 'AVAILABLE',
  description: '',
};

export default function PropertyFormModal({ isOpen, onClose, property, onSaved }) {
  const toast = useToast();
  const isEditing = Boolean(property?.id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setSelectedFile(null);
    if (property) {
      setForm({
        title: property.title || '',
        propertyType: property.propertyType || 'HOUSE',
        price: property.price ?? '',
        location: property.location || '',
        address: property.address || '',
        bedrooms: property.bedrooms ?? '',
        bathrooms: property.bathrooms ?? '',
        area: property.area ?? '',
        status: property.status || 'AVAILABLE',
        description: property.description || '',
      });
      setPreviewUrl(resolveMediaUrl(property.imageUrl));
    } else {
      setForm(EMPTY_FORM);
      setPreviewUrl(null);
    }
  }, [isOpen, property]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Please select a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image size must be under 10MB.');
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim() || form.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    }
    if (!form.location.trim() || form.location.trim().length < 2) {
      nextErrors.location = 'Location is required.';
    }
    if (!form.price || Number(form.price) <= 0) {
      nextErrors.price = 'Price must be greater than 0.';
    }
    if (!form.area || Number(form.area) < 1) {
      nextErrors.area = 'Area must be at least 1 sq ft.';
    }
    if (form.bedrooms !== '' && Number(form.bedrooms) < 0) {
      nextErrors.bedrooms = 'Bedrooms cannot be negative.';
    }
    if (form.bathrooms !== '' && Number(form.bathrooms) < 0) {
      nextErrors.bathrooms = 'Bathrooms cannot be negative.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      propertyType: form.propertyType,
      price: Number(form.price),
      location: form.location.trim(),
      address: form.address.trim() || null,
      bedrooms: form.bedrooms === '' ? null : Number(form.bedrooms),
      bathrooms: form.bathrooms === '' ? null : Number(form.bathrooms),
      area: Number(form.area),
      status: form.status,
      description: form.description.trim() || null,
    };

    setSubmitting(true);
    try {
      let saved = isEditing
        ? await propertyApi.updateProperty(property.id, payload)
        : await propertyApi.createProperty(payload);

      if (selectedFile) {
        saved = await propertyApi.uploadPropertyImage(saved.id, selectedFile);
      }

      toast.success(isEditing ? 'Property updated successfully.' : 'Property added successfully.');
      onSaved(saved);
      onClose();
    } catch (error) {
      const serverFields = extractFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setErrors(serverFields);
      }
      toast.error(extractApiErrorMessage(error, 'Failed to save property.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Property Listing' : 'Add New Property'}
      subtitle={
        isEditing
          ? 'Update property specifications, status, or listing photo'
          : 'Create a new property listing in your portfolio'
      }
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Image Upload Dropzone */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Property Image (JPG, PNG, WebP — up to 10MB)
          </label>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-slate-900/60 sm:w-44">
              {previewUrl ? (
                <img src={previewUrl} alt="Property preview" className="h-full w-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1 text-slate-500">
                  <ImagePlus className="h-6 w-6" />
                  <span className="text-[11px]">No image yet</span>
                </div>
              )}
            </div>
            <label className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-sky-400/35 bg-sky-500/[0.05] px-4 py-5 text-center transition hover:border-sky-400/60 hover:bg-sky-500/10">
              <Upload className="mb-1.5 h-5 w-5 text-sky-400" />
              <span className="text-sm font-medium text-slate-200">
                {selectedFile ? selectedFile.name : 'Click to upload property photo'}
              </span>
              <span className="mt-1 text-xs text-slate-400">
                Stored securely on server upon saving
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Property Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="e.g., Azure Skyline Penthouse"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Property Type *
            </label>
            <select
              value={form.propertyType}
              onChange={(e) => handleChange('propertyType', e.target.value)}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            >
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0) + type.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Status *
            </label>
            <select
              value={form.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            >
              {PROPERTY_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0) + status.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Price (USD) *
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              value={form.price}
              onChange={(e) => handleChange('price', e.target.value)}
              placeholder="850000"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.price && <p className="mt-1 text-xs text-rose-400">{errors.price}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Area (sq ft) *
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              value={form.area}
              onChange={(e) => handleChange('area', e.target.value)}
              placeholder="2850"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.area && <p className="mt-1 text-xs text-rose-400">{errors.area}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Location / City *
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g., Miami Beach, FL"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.location && <p className="mt-1 text-xs text-rose-400">{errors.location}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Street Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="e.g., 420 Ocean Drive, Suite 12"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Bedrooms
            </label>
            <input
              type="number"
              min="0"
              value={form.bedrooms}
              onChange={(e) => handleChange('bedrooms', e.target.value)}
              placeholder="4"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.bedrooms && <p className="mt-1 text-xs text-rose-400">{errors.bedrooms}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Bathrooms
            </label>
            <input
              type="number"
              min="0"
              value={form.bathrooms}
              onChange={(e) => handleChange('bathrooms', e.target.value)}
              placeholder="3"
              className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
            {errors.bathrooms && <p className="mt-1 text-xs text-rose-400">{errors.bathrooms}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Describe architectural highlights, views, amenities, and neighborhood..."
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
            {isEditing ? 'Save Changes' : 'Create Property'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
