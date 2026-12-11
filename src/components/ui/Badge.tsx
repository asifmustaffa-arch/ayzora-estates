import type { ReactNode } from 'react';
import type { PropertyStatus } from '../../types/property';

type BadgeTone =
  | 'forest'
  | 'gold'
  | 'charcoal'
  | 'ivory'
  | 'available'
  | 'reserved'
  | 'sold'
  | 'upcoming';

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  forest: 'bg-forest-100 text-forest-900 border-forest-700/15',
  gold: 'bg-gold-100 text-gold-600 border-gold-500/30',
  charcoal: 'bg-charcoal text-ivory border-charcoal',
  ivory: 'bg-ivory/95 text-charcoal border-ivory-border',
  available: 'bg-forest-900 text-ivory border-forest-900',
  reserved: 'bg-gold-500 text-charcoal border-gold-500',
  sold: 'bg-charcoal/85 text-ivory/90 border-charcoal',
  upcoming: 'bg-gold-100 text-gold-600 border-gold-500/40',
};

export function Badge({ children, tone = 'forest', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: PropertyStatus }) {
  const labels: Record<PropertyStatus, string> = {
    available: 'Available',
    reserved: 'Reserved',
    sold: 'Sold',
    upcoming: 'Upcoming',
  };
  return <Badge tone={status}>{labels[status]}</Badge>;
}
