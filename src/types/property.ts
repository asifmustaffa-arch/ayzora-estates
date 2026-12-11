export type PropertyCategory =
  | 'residential-plot'
  | 'agricultural-land'
  | 'farmhouse'
  | 'house-villa';

export type PropertyStatus = 'available' | 'reserved' | 'sold' | 'upcoming';

export type AreaUnit = 'Sq. Yards' | 'Acres' | 'Sq. Ft.' | 'Guntas';

export interface PropertyMediaItem {
  id: string;
  /** Null in Phase 1 before permanent object-storage upload; populated via Admin */
  url: string | null;
  alt: string;
  caption: string;
  isPrimary?: boolean;
  mimeType?: string;
  sizeBytes?: number;
  uploadedAt?: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  category: PropertyCategory;
  status: PropertyStatus;
  isPublished: boolean;
  isFeatured: boolean;
  mandal: string;
  village: string;
  address: string;
  landmark: string;
  /** Numeric INR price for deterministic filtering & sorting */
  priceInr: number;
  pricePerUnitLabel: string;
  areaValue: number;
  areaUnit: AreaUnit;
  dimensions?: string;
  facing: string;
  approvalType: string;
  roadWidth: string;
  amenities: string[];
  summary: string;
  description: string;
  highlights: string[];
  googleMapsUrl: string;
  media: PropertyMediaItem[];
  listedDate: string;
  isSampleListing: boolean;
}

export interface PropertyFilterState {
  searchQuery: string;
  mandal: string;
  village: string;
  category: PropertyCategory | 'all';
  status: PropertyStatus | 'all';
  maxPriceInr: number | 'all';
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'newest';
}
