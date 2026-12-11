import type { PropertyCategory, PropertyStatus } from '../types/property';

/**
 * Formats an integer INR amount into concise Indian numbering (Lakhs / Crores).
 */
export function formatInrCompact(amount: number): string {
  if (amount >= 10_000_000) {
    const crores = amount / 10_000_000;
    const formatted = Number.isInteger(crores)
      ? crores.toFixed(0)
      : crores.toFixed(2).replace(/\.?0+$/, '');
    return `₹${formatted} Cr`;
  }
  if (amount >= 100_000) {
    const lakhs = amount / 100_000;
    const formatted = Number.isInteger(lakhs)
      ? lakhs.toFixed(0)
      : lakhs.toFixed(2).replace(/\.?0+$/, '');
    return `₹${formatted} Lakhs`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getCategoryLabel(category: PropertyCategory): string {
  switch (category) {
    case 'residential-plot':
      return 'Residential Plot';
    case 'agricultural-land':
      return 'Agricultural Land';
    case 'farmhouse':
      return 'Farmhouse';
    case 'house-villa':
      return 'House & Villa';
  }
}

export function getStatusLabel(status: PropertyStatus): string {
  switch (status) {
    case 'available':
      return 'Available';
    case 'reserved':
      return 'Reserved';
    case 'sold':
      return 'Sold';
    case 'upcoming':
      return 'Upcoming';
  }
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
