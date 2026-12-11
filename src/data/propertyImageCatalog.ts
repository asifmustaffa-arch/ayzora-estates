import type { PropertyCategory } from '../types/property';

export interface PropertyIllustration {
  id: string;
  category: PropertyCategory;
  url: string;
  alt: string;
  caption: string;
}

export const AI_IMAGE_DISCLOSURE =
  'AI-generated illustration. Not an actual property photograph.';

const CATEGORY_LABELS: Record<PropertyCategory, string> = {
  'residential-plot': 'Residential Plot',
  'agricultural-land': 'Agricultural Land',
  farmhouse: 'Farmhouse',
  'house-villa': 'House and Villa',
};

const CATEGORIES: PropertyCategory[] = [
  'residential-plot',
  'agricultural-land',
  'farmhouse',
  'house-villa',
];

export const PROPERTY_IMAGE_CATALOG: PropertyIllustration[] =
  CATEGORIES.flatMap((category) =>
    [1, 2, 3].map((number) => ({
      id: `${category}-${number}`,
      category,
      url: `/images/${category}/${category}-${number}.webp`,
      alt: `AI illustration of ${CATEGORY_LABELS[category]}`,
      caption: AI_IMAGE_DISCLOSURE,
    })),
  );

export function getCategoryImages(
  category: PropertyCategory,
): PropertyIllustration[] {
  return PROPERTY_IMAGE_CATALOG.filter(
    (image) => image.category === category,
  );
}

export function getDefaultCategoryImage(
  category: PropertyCategory,
): PropertyIllustration {
  return getCategoryImages(category)[0];
}

export function getIllustrationById(
  id: string,
): PropertyIllustration | undefined {
  return PROPERTY_IMAGE_CATALOG.find(
    (image) => image.id === id,
  );
}

export function isCatalogImage(url: string): boolean {
  return PROPERTY_IMAGE_CATALOG.some(
    (image) => image.url === url,
  );
}