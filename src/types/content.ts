export interface SocialLinks {
  facebook: string;
  instagram: string;
  youtube: string;
}

export interface BusinessSettings {
  brandName: string;
  tagline: string;
  isSampleBrand: boolean;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  email: string;
  officeAddress: string;
  officeHours: string;
  officeMapsUrl: string;
  serviceDistrict: string;
  aboutHeadline: string;
  aboutSummary: string;
  socialLinks: SocialLinks;
}

export interface HeroBannerContent {
  eyebrow: string;
  headline: string;
  subheadline: string;
  /** Optional permanent media URL managed via Admin Dashboard */
  bannerImageUrl: string | null;
  bannerImageAlt: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  location: string;
  propertyType: string;
  quote: string;
  isSample: boolean;
}

export interface CategoryMeta {
  slug: 'residential-plot' | 'agricultural-land' | 'farmhouse' | 'house-villa';
  title: string;
  shortTitle: string;
  description: string;
  typicalUnit: string;
}
