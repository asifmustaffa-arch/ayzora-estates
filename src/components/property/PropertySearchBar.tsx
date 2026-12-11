import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ALL_MANDAL_NAMES, getVillagesByMandal } from '../../data/vikarabadGeo';
import { PROPERTY_CATEGORIES } from '../../data/siteConfig';
import { Button } from '../ui/Button';

interface PropertySearchBarProps {
  variant?: 'hero' | 'compact';
  initialMandal?: string;
  initialVillage?: string;
  initialCategory?: string;
  initialMaxPrice?: string;
  onSearchSubmit?: (params: {
    mandal: string;
    village: string;
    category: string;
    maxPrice: string;
  }) => void;
}

export function PropertySearchBar({
  variant = 'hero',
  initialMandal = 'all',
  initialVillage = 'all',
  initialCategory = 'all',
  initialMaxPrice = 'all',
  onSearchSubmit,
}: PropertySearchBarProps) {
  const navigate = useNavigate();
  const [mandal, setMandal] = useState(initialMandal);
  const [village, setVillage] = useState(initialVillage);
  const [category, setCategory] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);

  const villages = getVillagesByMandal(mandal);

  function handleMandalChange(nextMandal: string) {
    setMandal(nextMandal);
    setVillage('all');
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit({ mandal, village, category, maxPrice });
      return;
    }

    const params = new URLSearchParams();
    if (mandal !== 'all') params.set('mandal', mandal);
    if (village !== 'all') params.set('village', village);
    if (category !== 'all') params.set('category', category);
    if (maxPrice !== 'all') params.set('maxPrice', maxPrice);

    const qs = params.toString();
    navigate(qs ? `/properties?${qs}` : '/properties');
  }

  const selectClass =
    'w-full rounded-lg border border-ivory-border bg-ivory/70 px-3 py-2.5 text-sm text-charcoal focus:border-forest-800 focus:bg-white focus:outline-none';

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-ivory-border bg-white shadow-lg ${
        variant === 'hero' ? 'p-4 sm:p-5' : 'p-4'
      }`}
      aria-label="Search Vikarabad properties by mandal, village, type and budget"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
        <label className="block space-y-1.5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Mandal
          </span>
          <select
            value={mandal}
            onChange={(e) => handleMandalChange(e.target.value)}
            className={selectClass}
          >
            <option value="all">All Vikarabad Mandals</option>
            {ALL_MANDAL_NAMES.map((m) => (
              <option key={m} value={m}>
                {m} Mandal
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Village / Locality
          </span>
          <select
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            className={selectClass}
          >
            <option value="all">All Villages</option>
            {villages.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Property Type
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={selectClass}
          >
            <option value="all">All Property Types</option>
            {PROPERTY_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.title}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Max Budget
          </span>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className={selectClass}
          >
            <option value="all">Any Budget</option>
            <option value="3000000">Up to ₹30 Lakhs</option>
            <option value="5000000">Up to ₹50 Lakhs</option>
            <option value="10000000">Up to ₹1 Crore</option>
            <option value="20000000">Up to ₹2 Crores</option>
          </select>
        </label>

        <Button type="submit" variant="primary" size="md" className="w-full py-2.5">
          <Search className="h-4 w-4" />
          <span>Search Properties</span>
        </Button>
      </div>
    </form>
  );
}
