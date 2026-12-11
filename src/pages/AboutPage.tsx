import { CheckCircle2, Compass, FileCheck2, MapPin, ShieldCheck } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { PropertyMediaFrame } from '../components/ui/PropertyMediaFrame';
import { useSiteData } from '../context/SiteDataContext';

const PILLARS = [
  {
    icon: MapPin,
    title: '100% Vikarabad District Focus',
    text: 'Rather than listing scattered properties across multiple states, our work focuses exclusively on Vikarabad, Tandur, Parigi, Mominpet, Dharur, Nawabpet, and surrounding mandals.',
  },
  {
    icon: FileCheck2,
    title: 'Documentation Clarity First',
    text: 'Ask about available approval records, road access and title documents before making a decision.',
  },
  {
    icon: ShieldCheck,
    title: 'Direct & Honest Advisory',
    text: 'We aim to communicate asking prices clearly and coordinate enquiries between landowners and buyers.',
  },
];

export function AboutPage() {
  const { businessSettings } = useSiteData();

  return (
    <section className="py-12 sm:py-16 bg-ivory">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <Badge tone="gold">About Us</Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-charcoal leading-tight">
              {businessSettings.aboutHeadline}
            </h1>
            <p className="text-base text-charcoal-soft leading-relaxed">
              <strong>{businessSettings.brandName}</strong> — {businessSettings.aboutSummary}
            </p>
            <p className="text-sm sm:text-base text-charcoal-soft leading-relaxed">
              From residential plots and agricultural lands to farmhouses and independent homes, we aim to provide clear property information across Vikarabad district.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <ButtonLink to="/buy-property" variant="primary" size="md">
                Buy Property
              </ButtonLink>
              <ButtonLink to="/contact" variant="outline" size="md">
                Contact Our Office
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-ivory-border bg-white p-2.5 shadow-md">
              <div className="overflow-hidden rounded-xl">
                <PropertyMediaFrame
                  url="/images/house-villa/house-villa-1.webp"
                  alt="AI-generated house illustration, not our office"
                  category="house-villa"
                  caption="AI-generated illustration. Not an actual property photograph."
                  aspectClass="aspect-[4/3]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-ivory-border bg-white p-6 space-y-3"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-100 text-forest-900">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-semibold text-charcoal">{pillar.title}</h2>
                <p className="text-sm text-charcoal-soft leading-relaxed">{pillar.text}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-2xl border border-ivory-border bg-forest-900 p-7 text-ivory sm:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-400">
                <Compass className="h-4 w-4" />
                <span>Who We Serve</span>
              </div>
              <h2 className="text-2xl font-semibold">
                Families, Weekend Farm Owners &amp; Home Buyers
              </h2>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm text-ivory/85">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>Local Vikarabad &amp; Tandur families</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>West Hyderabad weekend farmland buyers</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>Agricultural &amp; horticulture investors</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>Independent house and villa buyers</span>
                </li>
              </ul>
            </div>
            <ButtonLink to="/sell-property" variant="gold" size="lg" className="shrink-0">
              Sell With Us
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
