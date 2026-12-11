import { ArrowRight } from 'lucide-react';
import { Container } from '../../components/ui/Container';
import { ButtonLink } from '../../components/ui/Button';

import { useSiteData } from '../../context/SiteDataContext';

export function HeroSection() {
  const { heroBanner } = useSiteData();

  return (
    <section className="bg-ivory">

      {/* Full Width AYZORA ESTATES Banner */}
      <div className="w-full overflow-hidden">
        <img
          src={heroBanner.bannerImageUrl ?? "/images/ayzora-hero.webp"}
          alt={heroBanner.bannerImageAlt}
          className="block w-full h-auto object-contain"
          loading="eager"
          fetchPriority="high"
        />
        <p className="px-4 py-1.5 text-center text-[11px] sm:py-2 sm:text-xs text-charcoal-soft">AI-generated promotional illustration. Not an actual property photograph.</p>
      </div>

      {/* Hero Content */}
      <Container className="pt-6 pb-5 sm:py-14">

        <div className="mx-auto max-w-4xl text-center">

          <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-gold-600">
            {heroBanner.eyebrow}</p>

          <h1 className="mt-3 sm:mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold text-forest-900 leading-tight">
            {heroBanner.headline}
          </h1>

          <p className="mx-auto mt-3 sm:mt-4 max-w-3xl text-sm sm:text-base lg:text-lg text-charcoal-soft leading-relaxed">
            {heroBanner.subheadline}
          </p>

        </div>



        {/* Action Buttons */}
        <div className="mt-5 sm:mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-4">

          <ButtonLink
            to="/buy-property"
            variant="primary"
            size="lg"
          >
            Buy Property
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>

          <ButtonLink
            to="/sell-property"
            variant="outline"
            size="lg"
          >
            Sell Your Property
          </ButtonLink>

        </div>

      </Container>

    </section>
  );
}
