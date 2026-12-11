import { ArrowRight } from 'lucide-react';
import { PropertyCard } from '../../components/property/PropertyCard';
import { ButtonLink } from '../../components/ui/Button';
import { Container } from '../../components/ui/Container';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { useSiteData } from '../../context/SiteDataContext';

export function FeaturedProperties() {
  const { publishedProperties, publicLoading, publicError } = useSiteData();
  const listings = [...publishedProperties].sort((a, b) => b.listedDate.localeCompare(a.listedDate));
  if (publicLoading || publicError || listings.length === 0) return null;

  return (
    <section className="border-y border-ivory-border bg-ivory-deep/55 py-14 sm:py-18">
      <Container>
        <SectionHeader
          eyebrow="Explore Our Properties"
          title="Latest Properties in Vikarabad"
          description="Browse all published listings including residential plots, agricultural lands, farmhouses, houses and villas."
          action={
            <ButtonLink to="/properties" variant="outline" size="md">
              <span>View All {publishedProperties.length} Listings</span>
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          }
        />

        <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2">
          {listings.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </Container>
    </section>
  );
}
