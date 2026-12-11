import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container } from '../../components/ui/Container';
import { SectionHeader } from '../../components/ui/SectionHeader';

import { PROPERTY_CATEGORIES } from '../../data/siteConfig';
import { getDefaultCategoryImage } from '../../data/propertyImageCatalog';

export function CategoryHighlights() {


  const categories = PROPERTY_CATEGORIES;

  return (
    <section className="py-8 sm:py-18 bg-ivory">
      <Container>
        <SectionHeader
          eyebrow="Property Categories"
          title="Properties We Deal In"
          description="Explore residential plots, agricultural land, farmhouses, and beautiful homes across Vikarabad district."
        />

        <div className="mt-5 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {


            const image = getDefaultCategoryImage(
              category.slug,
            );

            return (
              <Link
                key={category.slug}
                to={`/buy-property?category=${category.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-border bg-white transition-all duration-300 hover:-translate-y-1 hover:border-forest-800/40 hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-forest-900">
                  <img
                    src={image.url}
                    alt={image.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />



                  <span className="absolute bottom-2 left-2 rounded-md bg-black/75 px-2 py-1 text-[10px] text-white">
                    AI-generated illustration
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="text-lg font-semibold text-charcoal transition-colors group-hover:text-forest-900">
                    {category.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-soft">
                    {category.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-ivory-border/70 pt-4 text-xs">
                    <span className="font-medium text-charcoal-muted">
                      {category.typicalUnit}
                    </span>

                    <span className="inline-flex items-center gap-1 font-semibold text-forest-900 group-hover:text-gold-600">
                      Enquire Now
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
