import { CategoryHighlights } from '../sections/home/CategoryHighlights';

import { HeroSection } from '../sections/home/HeroSection';
import { SellerCtaBanner } from '../sections/home/SellerCtaBanner';
import { TrustAndProcess } from '../sections/home/TrustAndProcess';
import { VikarabadCorridor } from '../sections/home/VikarabadCorridor';

export function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoryHighlights />

      <VikarabadCorridor />
      <TrustAndProcess />
      <SellerCtaBanner />
    </>
  );
}
