import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileCheck2,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  Route,
  Share2,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PropertyCard } from '../components/property/PropertyCard';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Button, ButtonAnchor, ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { PropertyMediaFrame } from '../components/ui/PropertyMediaFrame';
import { useSiteData } from '../context/SiteDataContext';
import { getDefaultCategoryImage, isCatalogImage } from '../data/propertyImageCatalog';
import { buildPropertyWhatsAppUrl, sharePropertyListing } from '../utils/contactLinks';
import { formatInrCompact, getCategoryLabel } from '../utils/formatters';

export function PropertyDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { publishedProperties, businessSettings, addEnquiry, publicLoading, publicError } = useSiteData();
  const property = publishedProperties.find((p) => p.slug === slug);

  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [visitSubmitted, setVisitSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [visitName, setVisitName] = useState('');
  const [visitPhone, setVisitPhone] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitNotes, setVisitNotes] = useState('');

  if (publicLoading || publicError) return <section className="py-16"><Container><p role={publicError ? "alert" : "status"}>{publicError ? "Unable to load properties. Please refresh to retry." : "Loading property..."}</p></Container></section>;

  if (!property) {
    return (
      <section className="py-16 bg-ivory">
        <Container className="max-w-2xl text-center space-y-5">
          <Badge tone="gold">Listing Not Found</Badge>
          <h1 className="text-3xl font-semibold text-charcoal">Property Not Found</h1>
          <p className="text-sm text-charcoal-soft">
            The requested listing is unavailable or unpublished.
          </p>
          <ButtonLink to="/properties" variant="primary">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Properties</span>
          </ButtonLink>
        </Container>
      </section>
    );
  }

  const defaultImage = getDefaultCategoryImage(property.category);
  const attachedMedia = property.media.filter((item) => Boolean(item.url));
  const gallery = attachedMedia.length > 0 ? attachedMedia : defaultImage ? [defaultImage] : [];
  const activeMedia = gallery[selectedMediaIndex] ?? gallery[0];
  const isAiImage = Boolean(activeMedia?.url && isCatalogImage(activeMedia.url));
  const related = publishedProperties.filter((p) => p.id !== property.id).slice(0, 2);

  async function handleShare() {
    if (!property) return;
    const result = await sharePropertyListing(property, window.location.href);
    if (result === 'copied') {
      setShareFeedback('Link copied');
    } else if (result === 'shared') {
      setShareFeedback('Shared');
    } else {
      setShareFeedback('Copy URL from address bar');
    }
    window.setTimeout(() => setShareFeedback(null), 2500);
  }

  async function handleVisitSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setError('');
    if (!property || !visitName.trim() || !visitPhone.trim()) return;
    setSending(true);
    try {
    await addEnquiry({
      customerName: visitName,
      phone: visitPhone,
      message: `Site visit request${visitDate ? ` (${visitDate})` : ''}: ${visitNotes || 'Requested callback'}`,
      propertyId: property.id,
      propertyTitle: property.title,
      propertySlug: property.slug,
    });
    setVisitSubmitted(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Submission failed. Please retry.'); } finally { setSending(false); }
  }

  return (
    <section className="py-8 sm:py-12 bg-ivory">
      <Container>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-charcoal-muted">
          <Link to="/" className="hover:text-forest-900">
            Home
          </Link>
          <span>/</span>
          <Link to="/properties" className="hover:text-forest-900">
            Properties
          </Link>
          <span>/</span>
          <Link to={`/properties?mandal=${encodeURIComponent(property.mandal)}`} className="hover:text-forest-900">
            {property.mandal}
          </Link>
          <span>/</span>
          <span className="font-medium text-charcoal truncate">{property.title}</span>
        </nav>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-ivory-border bg-white p-2.5 shadow-xs">
              <div className="overflow-hidden rounded-xl">
                <PropertyMediaFrame
                  key={activeMedia?.url ?? 'placeholder'}
                  url={activeMedia?.url ?? null}
                  alt={activeMedia?.alt ?? property.title}
                  category={property.category}
                  caption={activeMedia?.caption}
                  aspectClass="aspect-[16/10]"
                />
              </div>

              {isAiImage && (
                <p className="px-2 py-2 text-xs font-medium text-charcoal-soft">
                  AI-generated illustration. Not an actual property photograph.
                </p>
              )}
              {activeMedia?.url && !isAiImage && (
                <a href={activeMedia.url} target="_blank" rel="noopener noreferrer"
                  className="inline-block px-2 py-2 text-sm font-semibold text-forest-900">
                  Open image at full size
                </a>
              )}
              {gallery.length > 1 ? (
                <div className="mt-2.5 grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {gallery.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedMediaIndex(idx)}
                      className={`overflow-hidden rounded-lg border-2 text-left transition-all cursor-pointer ${
                        item.id === activeMedia?.id
                          ? 'border-forest-900 ring-2 ring-gold-400/50'
                          : 'border-ivory-border opacity-80 hover:opacity-100'
                      }`}
                    >
                      <PropertyMediaFrame
                        url={item.url}
                        alt={item.alt}
                        category={property.category}
                        aspectClass="aspect-[16/10]"
                        showPlaceholderLabel={false}
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-ivory-border bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={property.status} />
                  <Badge tone="forest">{getCategoryLabel(property.category)}</Badge>
                  {property.isSampleListing ? <Badge tone="gold">Sample Listing</Badge> : null}
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-border bg-ivory px-3 py-1.5 text-xs font-semibold text-charcoal hover:border-forest-800 cursor-pointer"
                >
                  {shareFeedback ? <Check className="h-3.5 w-3.5 text-forest-800" /> : <Share2 className="h-3.5 w-3.5" />}
                  <span>{shareFeedback ?? 'Share Property'}</span>
                </button>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-semibold text-charcoal leading-tight">
                  {property.title}
                </h1>
                <p className="mt-2 flex items-start gap-2 text-sm text-charcoal-soft">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                  <span>
                    {property.village} Village, {property.mandal} Mandal, Vikarabad District •{' '}
                    <span className="text-charcoal-muted">{property.address || property.landmark}</span>
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-xl border border-ivory-border bg-ivory/70 p-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-charcoal-muted">Extent / Area</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-charcoal tabular-nums">
                    <Maximize2 className="h-3.5 w-3.5 text-forest-800" />
                    <span>
                      {property.areaValue} {property.areaUnit}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-charcoal-muted">Facing</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-charcoal">
                    <Compass className="h-3.5 w-3.5 text-forest-800" />
                    <span>{property.facing || "Not provided"}</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-charcoal-muted">Road Width</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-charcoal">
                    <Route className="h-3.5 w-3.5 text-forest-800" />
                    <span>{property.roadWidth || "Not provided"}</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-charcoal-muted">Approval / Record</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-charcoal">
                    <FileCheck2 className="h-3.5 w-3.5 text-forest-800 shrink-0" />
                    <span className="truncate">{property.approvalType || "Not provided"}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-xl font-semibold text-charcoal">Overview</h2>
                <p className="text-sm sm:text-base text-charcoal-soft leading-relaxed">
                  {property.description}
                </p>
              </div>

              {property.amenities.length > 0 ? (
                <div className="space-y-2.5">
                  <h2 className="text-lg font-semibold text-charcoal">Amenities &amp; Features</h2>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((a) => (
                      <Badge key={a} tone="ivory">
                        {a}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="space-y-3">
                <h2 className="text-xl font-semibold text-charcoal">Key Highlights</h2>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {property.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm text-charcoal-soft">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-800" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ivory-border pt-4 text-xs text-charcoal-muted">
                <span>{property.dimensions ? `Dimensions: ${property.dimensions}` : `Listed: ${property.listedDate}`}</span>
                <a
                  href={property.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-forest-900 hover:text-gold-600"
                >
                  <span>View Approximate Location in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-ivory-border bg-white p-6 shadow-xs space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                  Indicative Price
                </p>
                <p className="mt-1 text-3xl font-bold text-forest-900 tabular-nums">
                  {formatInrCompact(property.priceInr)}
                </p>
                <p className="text-xs text-charcoal-muted tabular-nums">{property.pricePerUnitLabel}</p>
              </div>

              <div className="space-y-2.5">
                <ButtonAnchor
                  href={buildPropertyWhatsAppUrl(property, businessSettings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  <MessageCircle className="h-4 w-4 text-gold-400" />
                  <span>Enquire on WhatsApp</span>
                </ButtonAnchor>

                <ButtonAnchor
                  href={businessSettings.phoneHref}
                  variant="outline"
                  size="md"
                  className="w-full"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call {businessSettings.phoneDisplay}</span>
                </ButtonAnchor>
              </div>
            </div>

            <div className="rounded-2xl border border-ivory-border bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 text-forest-900">
                <CalendarCheck className="h-5 w-5 text-gold-600" />
                <h2 className="text-lg font-semibold text-charcoal">Request a Site Visit</h2>
              </div>
              <p className="mt-1.5 text-xs text-charcoal-muted leading-relaxed">
                Your details will be sent to our team.
              </p>

              {visitSubmitted ? (
                <div className="mt-4 rounded-xl border border-forest-700/25 bg-forest-50 p-4 text-sm text-forest-900 space-y-2">
                  <p className="font-semibold">Site visit request received</p>
                  <p className="text-xs text-charcoal-soft">
                    Thank you, {visitName}. Our team will contact you to confirm availability.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVisitSubmitted(false);
                      setVisitName('');
                      setVisitPhone('');
                      setVisitDate('');
                      setVisitNotes('');
                    }}
                  >
                    Submit Another Request
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleVisitSubmit} className="mt-4 space-y-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-charcoal-soft">Your Name *</span>
                    <input
                      type="text"
                      required
                      value={visitName}
                      onChange={(e) => setVisitName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-lg border border-ivory-border bg-ivory/60 px-3 py-2 text-sm focus:border-forest-800 focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-charcoal-soft">Phone / WhatsApp *</span>
                    <input
                      type="tel"
                      required
                      value={visitPhone}
                      onChange={(e) => setVisitPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full rounded-lg border border-ivory-border bg-ivory/60 px-3 py-2 text-sm focus:border-forest-800 focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-charcoal-soft">Preferred Date</span>
                    <input
                      type="date"
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="w-full rounded-lg border border-ivory-border bg-ivory/60 px-3 py-2 text-sm focus:border-forest-800 focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-charcoal-soft">Notes</span>
                    <textarea
                      rows={2}
                      value={visitNotes}
                      onChange={(e) => setVisitNotes(e.target.value)}
                      placeholder="Morning or afternoon preference..."
                      className="w-full rounded-lg border border-ivory-border bg-ivory/60 px-3 py-2 text-sm focus:border-forest-800 focus:bg-white focus:outline-none"
                    />
                  </label>

                  {error && <p role="alert" className="text-red-700">{error}</p>}
                  <Button disabled={sending} type="submit" variant="secondary" size="md" className="w-full">
                    Request Site Visit
                  </Button>
                </form>
              )}
            </div>
          </aside>
        </div>

        <div className="mt-14 border-t border-ivory-border pt-10">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold text-charcoal">More Properties in Vikarabad</h2>
            <Link to="/properties" className="text-sm font-semibold text-forest-900 hover:text-gold-600">
              View All →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {related.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}