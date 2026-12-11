import { ArrowUpRight, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container } from '../../components/ui/Container';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { VIKARABAD_MANDALS } from '../../data/vikarabadGeo';

export function VikarabadCorridor() {
  const topMandals = VIKARABAD_MANDALS.slice(0, 12);

  return (
    <section className="py-14 sm:py-18 bg-ivory">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-5">
            <SectionHeader
              eyebrow="Hyper-Local District Coverage"
              title="Why Vikarabad District?"
              description="Explore residential, agricultural and countryside property opportunities across Vikarabad district. Tell us your preferred mandal and property requirements."
            />

            <div className="rounded-2xl border border-ivory-border bg-white p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-forest-900">
                <Compass className="h-4 w-4 text-gold-600" />
                <span>Local Property Enquiries</span>
              </div>
              <p className="text-sm text-charcoal-soft leading-relaxed">
                Select a mandal to enquire about property opportunities in that area.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
            {topMandals.map((mandal) => (
              <Link
                key={mandal.name}
                to={`/buy-property?mandal=${encodeURIComponent(mandal.name)}`}
                className="group rounded-xl border border-ivory-border bg-white p-4 transition-all hover:border-forest-800/40 hover:shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-charcoal group-hover:text-forest-900">
                    {mandal.name}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-charcoal-muted group-hover:text-gold-600" />
                </div>
                <p className="mt-1 text-xs text-charcoal-muted line-clamp-1">{mandal.regionNote}</p>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
