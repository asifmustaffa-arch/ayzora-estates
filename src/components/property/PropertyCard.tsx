import {
  ArrowUpRight,
  Compass,
  MapPin,
  Maximize2,
  MessageCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
import {
  getDefaultCategoryImage,
  isCatalogImage,
} from '../../data/propertyImageCatalog';
import type { Property } from '../../types/property';
import { buildPropertyWhatsAppUrl } from '../../utils/contactLinks';
import {
  formatInrCompact,
  getCategoryLabel,
} from '../../utils/formatters';
import { Badge, StatusBadge } from '../ui/Badge';
import { PropertyMediaFrame } from '../ui/PropertyMediaFrame';

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { businessSettings } = useSiteData();

  const primaryMedia =
    property.media.find((m) => m.isPrimary && m.url) ??
    property.media.find((m) => m.url);

  const defaultImage = getDefaultCategoryImage(property.category);

  const imageUrl =
    primaryMedia?.url ?? defaultImage?.url ?? null;

  const imageAlt =
    primaryMedia?.alt ?? defaultImage?.alt ?? property.title;

  const isAiImage =
    imageUrl !== null && isCatalogImage(imageUrl);

  const whatsappHref = buildPropertyWhatsAppUrl(
    property,
    businessSettings,
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-border bg-white shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-forest-700/35 hover:shadow-md">

      <Link
        to={`/properties/${property.slug}`}
        className="relative block overflow-hidden"
      >
        <PropertyMediaFrame
          key={imageUrl ?? 'placeholder'}
          url={imageUrl}
          alt={imageAlt}
          category={property.category}
          caption={
            primaryMedia?.caption ?? defaultImage?.caption
          }
          aspectClass="aspect-[16/10]"
        />

        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <StatusBadge status={property.status} />
          </div>

          {property.isSampleListing ? (
            <Badge tone="ivory">Sample</Badge>
          ) : null}
        </div>

        {isAiImage && (
          <div className="absolute bottom-2 left-2 right-2">
            <span className="inline-block rounded-md bg-black/80 px-2.5 py-1.5 text-[10px] font-medium text-white">
              AI-generated illustration — not actual property
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-forest-800">
          <span>
            {getCategoryLabel(property.category)}
          </span>

          <span className="text-charcoal-muted">
            {property.approvalType.replace(' (Sample)', '')}
          </span>
        </div>

        <Link
          to={`/properties/${property.slug}`}
          className="mt-2 block"
        >
          <h3 className="text-lg font-semibold text-charcoal leading-snug transition-colors group-hover:text-forest-900">
            {property.title}
          </h3>
        </Link>

        <p className="mt-2 flex items-start gap-1.5 text-sm text-charcoal-soft">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />

          <span>
            {property.village}, {property.mandal} Mandal,
            Vikarabad
          </span>
        </p>

        <p className="mt-2.5 line-clamp-2 text-sm text-charcoal-muted leading-relaxed">
          {property.summary}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-ivory px-3.5 py-2.5 text-xs border border-ivory-border/70">
          <div className="flex items-center gap-2 text-charcoal-soft">
            <Maximize2 className="h-3.5 w-3.5 text-forest-800 shrink-0" />

            <span className="font-medium text-charcoal tabular-nums">
              {property.areaValue} {property.areaUnit}
            </span>
          </div>

          <div className="flex items-center gap-2 text-charcoal-soft">
            <Compass className="h-3.5 w-3.5 text-forest-800 shrink-0" />

            <span className="truncate font-medium text-charcoal">
              {property.facing}
            </span>
          </div>
        </div>

        <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-ivory-border/80">
          <div>
            <p className="text-xl font-bold text-forest-900 tabular-nums">
              {formatInrCompact(property.priceInr)}
            </p>

            <p className="text-xs text-charcoal-muted tabular-nums">
              {property.pricePerUnitLabel}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enquire on WhatsApp about ${property.title}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-forest-900/20 bg-forest-50 text-forest-900 transition-colors hover:bg-forest-900 hover:text-ivory"
              title="Enquire on WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
            </a>

            <Link
              to={`/properties/${property.slug}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 text-xs font-semibold text-ivory transition-colors hover:bg-forest-800"
            >
              <span>Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
