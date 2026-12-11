import { useState, type FormEvent } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useToast } from '../../context/ToastContext';
import { PROPERTY_CATEGORIES } from '../../data/siteConfig';
import { ALL_MANDAL_NAMES, getVillagesByMandal } from '../../data/vikarabadGeo';
import type {
  AreaUnit,
  PropertyCategory,
  PropertyStatus,
} from '../../types/property';
import { slugifyTitle } from '../../utils/formatters';

export function AdminPropertyFormPage() {
  const { id } = useParams<{ id: string }>();
  const { isLoading, propertyError } = useSiteData();
  if (isLoading) return <div className="p-8 text-center">Loading properties...</div>;
  if (propertyError) return <div className="p-8 text-red-700">{propertyError}</div>;
  return <PropertyForm key={id ?? 'new'} />;
}

function PropertyForm() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const { properties, createProperty, updateProperty } = useSiteData();
  const [isSaving, setIsSaving] = useState(false);
  const { adminUser } = useAdminAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const existing = isEditing ? properties.find((p) => p.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<PropertyCategory>(
    existing?.category ?? 'residential-plot',
  );
  const [status, setStatus] = useState<PropertyStatus>(existing?.status ?? 'available');

  const [mandal, setMandal] = useState(existing?.mandal ?? ALL_MANDAL_NAMES[0]);
  const [village, setVillage] = useState(existing?.village ?? '');
  const [address, setAddress] = useState(existing?.address ?? '');
  const [landmark, setLandmark] = useState(existing?.landmark ?? '');
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    existing?.googleMapsUrl ?? 'https://www.google.com/maps/search/?api=1&query=Vikarabad,Telangana',
  );

  const [areaValue, setAreaValue] = useState(existing ? String(existing.areaValue) : '');
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(existing?.areaUnit ?? 'Sq. Yards');
  const [dimensions, setDimensions] = useState(existing?.dimensions ?? '');
  const [priceInr, setPriceInr] = useState(existing ? String(existing.priceInr) : '');
  const [pricePerUnitLabel, setPricePerUnitLabel] = useState(
    existing?.pricePerUnitLabel ?? '',
  );

  const [facing, setFacing] = useState(existing?.facing ?? '');
  const [roadWidth, setRoadWidth] = useState(existing?.roadWidth ?? '');
  const [approvalType, setApprovalType] = useState(existing?.approvalType ?? '');
  const [amenitiesText, setAmenitiesText] = useState(
    existing?.amenities.join(', ') ?? '',
  );
  const [highlightsText, setHighlightsText] = useState(
    existing?.highlights.join('\n') ?? '',
  );
  const [summary, setSummary] = useState(existing?.summary ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');

  if (isEditing && !existing) {
    return (
      <div className="rounded-2xl border border-ivory-border bg-white p-8 text-center space-y-3">
        <h1 className="text-xl font-semibold text-charcoal">Property not found</h1>
        <Link to="/admin/properties" className="text-sm font-semibold text-forest-900 underline">
          Return to Properties
        </Link>
      </div>
    );
  }

  const villageSuggestions = getVillagesByMandal(mandal);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSaving) return;
    const numericPrice = Number(priceInr);
    const numericArea = Number(areaValue);

    if (!title.trim() || !village.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      notify('Please fill title, village, and a valid total price in INR.', 'error');
      return;
    }

    if (!Number.isFinite(numericArea) || numericArea <= 0) {
      notify('Please enter a valid property area.', 'error');
      return;
    }

    const baseSlug = slugifyTitle(title) || `property-${Date.now()}`;
    const payload = {
      slug: existing?.slug ?? `${baseSlug.slice(0, 160).replace(/-+$/, '')}-${crypto.randomUUID().slice(0, 8)}`,
      title: title.trim(),
      category,
      status,
      isPublished: false,
      isFeatured: false,
      mandal,
      village: village.trim(),
      address: address.trim() || `${village.trim()}, ${mandal} Mandal, Vikarabad`,
      landmark: landmark.trim(),
      priceInr: numericPrice,
      pricePerUnitLabel: pricePerUnitLabel.trim(),
      areaValue: numericArea,
      areaUnit,
      dimensions: dimensions.trim(),
      facing: facing.trim(),
      approvalType: approvalType.trim(),
      roadWidth: roadWidth.trim(),
      amenities: amenitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      highlights: highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      summary: summary.trim() || description.trim().slice(0, 140),
      description: description.trim() || summary.trim(),
      googleMapsUrl:
        googleMapsUrl.trim() ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${village.trim()}, ${mandal}, Vikarabad, Telangana`,
        )}`,
      media: existing?.category === category ? existing.media : [],
    };

    setIsSaving(true);
    try {
      if (isEditing && existing) {
        await updateProperty(adminUser, existing.id, payload);
        notify('Property updated successfully.', 'success');
      } else {
        await createProperty(adminUser, payload);
        notify('New property added successfully.', 'success');
      }
      navigate('/admin/properties');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save property.', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-ivory-border bg-ivory/60 px-3 py-2 text-sm text-charcoal focus:border-forest-800 focus:bg-white focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/properties"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900 hover:text-gold-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Properties</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-semibold text-charcoal">
            {isEditing ? 'Edit Property' : 'Add New Property'}
          </h1>
        </div>

        <Button type="submit" variant="primary" size="md" disabled={isSaving}>
          <Save className="h-4 w-4" />
          <span>{isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Property'}</span>
        </Button>
      </div>

      {/* Basic Info */}
      <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-charcoal">Basic Information</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-medium text-charcoal-soft">Property Title *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ananthagiri East-Facing 240 Sq. Yards Plot"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Category *</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PropertyCategory)}
              className={inputClass}
            >
              {PROPERTY_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PropertyStatus)}
              className={inputClass}
            >
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
              <option value="upcoming">Upcoming</option>
            </select>
          </label>


        </div>
      </div>

      {/* Location */}
      <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-charcoal">Vikarabad Location Details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Mandal *</span>
            <select value={mandal} onChange={(e) => setMandal(e.target.value)} className={inputClass}>
              {ALL_MANDAL_NAMES.map((m) => (
                <option key={m} value={m}>
                  {m} Mandal
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Village / Locality *</span>
            <input
              type="text"
              required
              list="admin-village-list"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="e.g. Ananthagiri"
              className={inputClass}
            />
            <datalist id="admin-village-list">
              {villageSuggestions.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Address / Survey No.</span>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Survey No., Street or Colony"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Nearest Landmark</span>
            <input
              type="text"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="e.g. 1.5 km from Vikarabad–Tandur Highway"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-medium text-charcoal-soft">Google Maps Link</span>
            <input
              type="url"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              placeholder="https://www.google.com/maps/search/?api=1&query=..."
              className={inputClass}
            />
          </label>
        </div>
      </div>

      {/* Pricing & Specifications */}
      <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-charcoal">Area, Pricing &amp; Documentation</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Land / Built Area *</span>
            <input
              type="number"
              step="any"
              required
              value={areaValue}
              onChange={(e) => setAreaValue(e.target.value)}
              placeholder="e.g. 240"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Area Unit *</span>
            <select
              value={areaUnit}
              onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
              className={inputClass}
            >
              <option value="Sq. Yards">Sq. Yards</option>
              <option value="Acres">Acres</option>
              <option value="Guntas">Guntas</option>
              <option value="Sq. Ft.">Sq. Ft.</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Total Price (INR) *</span>
            <input
              type="number"
              required
              min={1000}
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
              placeholder="e.g. 3600000"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Price Per Unit Label</span>
            <input
              type="text"
              value={pricePerUnitLabel}
              onChange={(e) => setPricePerUnitLabel(e.target.value)}
              placeholder="e.g. ₹15,000 / Sq. Yard"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Dimensions</span>
            <input
              type="text"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="e.g. 40 ft × 54 ft"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Facing</span>
            <input
              type="text"
              value={facing}
              onChange={(e) => setFacing(e.target.value)}
              placeholder="e.g. East Facing"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Road Accessibility</span>
            <input
              type="text"
              value={roadWidth}
              onChange={(e) => setRoadWidth(e.target.value)}
              placeholder="e.g. 40 ft BT Road"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Approval &amp; Documents</span>
            <input
              type="text"
              value={approvalType}
              onChange={(e) => setApprovalType(e.target.value)}
              placeholder="e.g. DTCP Approved / Clear Patta"
              className={inputClass}
            />
          </label>
        </div>
      </div>

      {/* Description & Amenities */}
      <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-charcoal">Description &amp; Amenities</h2>
        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Short Summary</span>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short internal property summary"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-charcoal-soft">Full Description</span>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed overview of soil, connectivity, surroundings, and documentation..."
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-charcoal-soft">
                Amenities (comma-separated)
              </span>
              <input
                type="text"
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
                placeholder="Borewell, Drip Irrigation, Fencing, Street Lights"
                className={inputClass}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-charcoal-soft">
                Key Highlights (one per line)
              </span>
              <textarea
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder="East-facing corner plot&#10;5 mins to Vikarabad Station"
                className={inputClass}
              />
            </label>
          </div>
        </div>
      </div>


      <div className="flex justify-end gap-3">
        <Link
          to="/admin/properties"
          className="inline-flex items-center rounded-lg border border-ivory-border bg-white px-5 py-2.5 text-sm font-medium text-charcoal hover:bg-ivory"
        >
          Cancel
        </Link>
        <Button type="submit" variant="primary" size="md" disabled={isSaving}>
          <Save className="h-4 w-4" />
          <span>{isSaving ? 'Saving...' : isEditing ? 'Save Property Changes' : 'Save Property'}</span>
        </Button>
      </div>
    </form>
  );
}