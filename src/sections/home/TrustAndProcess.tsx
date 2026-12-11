import { FileCheck2, Handshake, MapPinned, Ruler } from 'lucide-react';
import { Container } from '../../components/ui/Container';
import { SectionHeader } from '../../components/ui/SectionHeader';

const STEPS = [
  {
    icon: FileCheck2,
    title: 'Preliminary Record Check',
    description:
      'Ask owners for available survey numbers, title records and relevant approvals before connecting buyers and sellers.',
  },
  {
    icon: Ruler,
    title: 'On-Ground Boundary Clarity',
    description:
      'Discuss boundaries, road access and inspection requirements. Seek independent verification where needed.',
  },
  {
    icon: MapPinned,
    title: 'Guided District Site Visits',
    description:
      'Schedule accompanied weekday or weekend visits across Vikarabad, Tandur, Parigi, Dharur, and neighbouring mandals.',
  },
  {
    icon: Handshake,
    title: 'Transparent Registration Support',
    description:
      'Help buyers and sellers communicate about pricing and next steps. Obtain independent legal advice before registration.',
  },
];

export function TrustAndProcess() {
  return (
    <section className="border-t border-ivory-border bg-white py-14 sm:py-18">
      <Container>
        <SectionHeader
          eyebrow="How We Work"
          title="Built for Straightforward Land & Home Transactions"
          description="Personalized local property assistance for buyers and sellers across Vikarabad district."
          align="center"
        />

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-2xl border border-ivory-border bg-ivory/60 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-900 text-gold-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-lg font-bold text-gold-600">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-charcoal">{step.title}</h3>
                <p className="text-sm text-charcoal-soft leading-relaxed">{step.description}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
