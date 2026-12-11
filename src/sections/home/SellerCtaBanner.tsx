import { ArrowRight, MessageCircle } from 'lucide-react';
import { ButtonAnchor, ButtonLink } from '../../components/ui/Button';
import { Container } from '../../components/ui/Container';
import { useSiteData } from '../../context/SiteDataContext';
import { buildGeneralWhatsAppUrl } from '../../utils/contactLinks';

export function SellerCtaBanner() {
  const { businessSettings } = useSiteData();

  return (
    <section className="py-14 sm:py-18 bg-ivory">
      <Container>
        <div className="overflow-hidden rounded-3xl bg-forest-900 px-6 py-10 text-ivory shadow-xl sm:px-10 sm:py-14 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
              For Landowners &amp; Developers in Vikarabad
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight text-ivory">
              Planning to Sell a Plot, Farmland, or House in Vikarabad District?
            </h2>
            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed">
              Submit your property details so we can discuss local buyer enquiries, pricing guidance and possible site visits.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 lg:mt-0 lg:shrink-0">
            <ButtonLink to="/sell-property" variant="gold" size="lg">
              <span>Submit Property Details</span>
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonAnchor
              href={buildGeneralWhatsAppUrl(
                'Hello, I want to sell my property in Vikarabad district.',
                businessSettings,
              )}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              size="lg"
              className="border-ivory/35 text-ivory hover:bg-ivory/10 hover:border-ivory"
            >
              <MessageCircle className="h-4 w-4 text-gold-400" />
              <span>WhatsApp Desk</span>
            </ButtonAnchor>
          </div>
        </div>
      </Container>
    </section>
  );
}
