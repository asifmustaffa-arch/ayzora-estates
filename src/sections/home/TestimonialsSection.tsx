import { Quote } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Container } from '../../components/ui/Container';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { SAMPLE_TESTIMONIALS } from '../../data/siteConfig';

export function TestimonialsSection() {
  return (
    <section className="border-t border-ivory-border bg-ivory py-14 sm:py-18">
      <Container>
        <SectionHeader
          eyebrow="Client Experiences (Sample)"
          title="Trusted by Families & Investors"
          description="Illustrative client testimonials managed through the future Admin Dashboard."
        />

        <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-ivory-border bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Quote className="h-6 w-6 text-gold-500" />
                  {item.isSample ? <Badge tone="gold">Sample</Badge> : null}
                </div>
                <p className="mt-4 text-sm text-charcoal-soft leading-relaxed">
                  “{item.quote}”
                </p>
              </div>

              <footer className="mt-6 border-t border-ivory-border/80 pt-4">
                <p className="text-sm font-semibold text-charcoal">{item.name}</p>
                <p className="text-xs text-forest-800 font-medium">{item.location}</p>
                <p className="mt-0.5 text-xs text-charcoal-muted">{item.propertyType}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </Container>
    </section>
  );
}
