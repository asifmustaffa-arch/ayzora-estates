import { useState } from 'react';
import { Home, Image as ImageIcon, Map, Trees } from 'lucide-react';
import type { PropertyCategory } from '../../types/property';
import { getCategoryLabel } from '../../utils/formatters';

interface PropertyMediaFrameProps {
  url: string | null;
  alt: string;
  category: PropertyCategory;
  caption?: string;
  aspectClass?: string;
  className?: string;
  showPlaceholderLabel?: boolean;
}

const PATTERN_BY_CATEGORY: Record<PropertyCategory, string> = {
  'residential-plot': 'media-pattern-plots',
  'agricultural-land': 'media-pattern-agriculture',
  farmhouse: 'media-pattern-agriculture',
  'house-villa': 'media-pattern-houses',
};

function CategoryArtworkIcon({ category }: { category: PropertyCategory }) {
  const iconClass = 'h-10 w-10 text-gold-400/90 stroke-[1.4]';
  switch (category) {
    case 'residential-plot':
      return <Map className={iconClass} />;
    case 'agricultural-land':
      return <Trees className={iconClass} />;
    case 'farmhouse':
      return <Trees className={iconClass} />;
    case 'house-villa':
      return <Home className={iconClass} />;
  }
}

/**
 * Displays an uploaded image when available, and gracefully falls back
 * to a lightweight CSS + SVG placeholder so layouts never break.
 */
export function PropertyMediaFrame({
  url,
  alt,
  category,
  caption,
  aspectClass = 'aspect-[16/10]',
  className = '',
  showPlaceholderLabel = true,
}: PropertyMediaFrameProps) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(url) && !hasError;

  return (
    <div
      className={`relative w-full overflow-hidden ${aspectClass} ${PATTERN_BY_CATEGORY[category]} ${className}`}
    >
      {showImage && url ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-ivory">
          <svg
            aria-hidden="true"
            viewBox="0 0 240 80"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full opacity-15"
            preserveAspectRatio="none"
          >
            <path d="M0 80 L0 48 Q45 20 95 44 T185 32 L240 46 L240 80 Z" fill="#FAF8F3" />
          </svg>

          <div className="relative z-10 flex flex-col items-center gap-2.5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gold-400/30 bg-charcoal/35 backdrop-blur-xs">
              <CategoryArtworkIcon category={category} />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-400">
                {getCategoryLabel(category)}
              </p>
              {showPlaceholderLabel ? (
                <p className="inline-flex items-center gap-1.5 rounded-full border border-ivory/20 bg-charcoal/45 px-2.5 py-0.5 text-[11px] text-ivory/85">
                  <ImageIcon className="h-3 w-3 text-gold-400" />
                  <span>{caption ?? 'Placeholder Visual • Admin Replaceable'}</span>
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
