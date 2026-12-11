import { useMemo } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { PropertyCard } from '../components/property/PropertyCard';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { useSiteData } from '../context/SiteDataContext';
import { PROPERTY_CATEGORIES } from '../data/siteConfig';
import { ALL_MANDAL_NAMES, getVillagesByMandal } from '../data/vikarabadGeo';
import type { PropertyCategory, PropertyStatus } from '../types/property';

type SortOption = 'price-asc' | 'price-desc' | 'newest';

export function PropertiesPage() {
  const { publishedProperties, publicLoading, publicError } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('q') ?? '';
  const mandal = searchParams.get('mandal') ?? 'all';
  const village = searchParams.get('village') ?? 'all';
  const category = (searchParams.get('category') as PropertyCategory | 'all' | null) ?? 'all';
  const status = (searchParams.get('status') as PropertyStatus | 'all' | null) ?? 'all';
  const maxPrice = searchParams.get('maxPrice') ?? 'all';
  const requestedSort = searchParams.get('sort');
  const sortBy: SortOption = requestedSort === 'price-asc' || requestedSort === 'price-desc' ? requestedSort : 'newest';

  const villages = useMemo(() => getVillagesByMandal(mandal), [mandal]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key === 'mandal') {
      next.delete('village');
    }
    setSearchParams(next, { replace: true });
  }

  function resetFilters() {
    setSearchParams({}, { replace: true });
  }

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const maxBudget = maxPrice !== 'all' ? Number(maxPrice) : null;

    const matches = publishedProperties.filter((item) => {
      if (mandal !== 'all' && item.mandal.toLowerCase() !== mandal.toLowerCase()) return false;
      if (village !== 'all' && item.village.toLowerCase() !== village.toLowerCase()) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (status !== 'all' && item.status !== status) return false;
      if (maxBudget !== null && !Number.isNaN(maxBudget) && item.priceInr > maxBudget) return false;

      if (q) {
        const haystack = [
          item.title,
          item.mandal,
          item.village,
          item.address,
          item.landmark,
          item.summary,
          item.approvalType,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...matches].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.priceInr - b.priceInr;
        case 'price-desc':
          return b.priceInr - a.priceInr;
        case 'newest':
        default:
          return b.listedDate.localeCompare(a.listedDate);
      }
    });
  }, [publishedProperties, searchQuery, mandal, village, category, status, maxPrice, sortBy]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    mandal !== 'all' ||
    village !== 'all' ||
    category !== 'all' ||
    status !== 'all' ||
    maxPrice !== 'all' ||
    sortBy !== 'newest';

  const inputClass =
    'w-full rounded-lg border border-ivory-border bg-ivory/60 px-3 py-2 text-sm text-charcoal focus:border-forest-800 focus:bg-white focus:outline-none';

  return (
    <section className="py-10 sm:py-14 bg-ivory">
      <Container>
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
            Vikarabad District Directory
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-charcoal">
            All Properties in Vikarabad
          </h1>
          <p className="text-sm sm:text-base text-charcoal-soft">
            Filter published listings by mandal, village, property category, budget, and availability status. No login required.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-ivory-border bg-white p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3 border-b border-ivory-border/70 pb-3 mb-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-forest-900">
              <SlidersHorizontal className="h-4 w-4 text-gold-600" />
              <span>Search &amp; Filter Listings</span>
            </div>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900 hover:text-gold-600 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block space-y-1 sm:col-span-2">
              <span className="block text-xs font-medium text-charcoal-muted">
                Keyword (Village, Mandal, Landmark)
              </span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => updateParam('q', e.target.value)}
                  placeholder="e.g. Ananthagiri, Dharur, NH-163, mango..."
                  className={`${inputClass} pl-9`}
                />
              </div>
            </label>

            <label className="block space-y-1">
              <span className="block text-xs font-medium text-charcoal-muted">Mandal</span>
              <select
                value={mandal}
                onChange={(e) => updateParam('mandal', e.target.value)}
                className={inputClass}
              >
                <option value="all">All Mandals</option>
                {ALL_MANDAL_NAMES.map((m) => (
                  <option key={m} value={m}>
                    {m} Mandal
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="block text-xs font-medium text-charcoal-muted">Village</span>
              <select
                value={village}
                onChange={(e) => updateParam('village', e.target.value)}
                className={inputClass}
              >
                <option value="all">All Villages</option>
                {villages.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="block text-xs font-medium text-charcoal-muted">Property Type</span>
              <select
                value={category}
                onChange={(e) => updateParam('category', e.target.value)}
                className={inputClass}
              >
                <option value="all">All Types</option>
                {PROPERTY_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="block text-xs font-medium text-charcoal-muted">Max Budget</span>
              <select
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                className={inputClass}
              >
                <option value="all">Any Budget</option>
                <option value="3000000">Up to ₹30 Lakhs</option>
                <option value="5000000">Up to ₹50 Lakhs</option>
                <option value="10000000">Up to ₹1 Crore</option>
                <option value="20000000">Up to ₹2 Crores</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="block text-xs font-medium text-charcoal-muted">Availability</span>
              <select
                value={status}
                onChange={(e) => updateParam('status', e.target.value)}
                className={inputClass}
              >
                <option value="all">All Statuses</option>
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="block text-xs font-medium text-charcoal-muted">Sort By</span>
              <select
                value={sortBy}
                onChange={(e) => updateParam('sort', e.target.value)}
                className={inputClass}
              >
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest Listed</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-sm text-charcoal-soft">
          <p>
            Showing <strong className="text-charcoal">{filteredProperties.length}</strong> of{' '}
            {publishedProperties.length} published listings
          </p>
        </div>

        {publicLoading ? <p role="status" className="py-8">Loading properties...</p> : publicError ? <p role="alert" className="py-8">Unable to load properties. Please refresh to retry.</p> : filteredProperties.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-ivory-border bg-white p-10 text-center space-y-4">
            <h2 className="text-xl font-semibold text-charcoal">
              {publishedProperties.length === 0 ? "No properties listed yet" : "No properties match those filters"}
            </h2>
            <p className="mx-auto max-w-md text-sm text-charcoal-soft">
              Try widening your budget, selecting “All Villages”, or resetting filters to view all published properties in Vikarabad district.
            </p>
            <Button variant="primary" onClick={resetFilters}>
              Show All Properties
            </Button>
          </div>
        )}
      </Container>
    </section>
  );
}
