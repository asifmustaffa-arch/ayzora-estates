import type {
  BusinessSettings,
  CategoryMeta,
  HeroBannerContent,
  TestimonialItem,
} from '../types/content';

export const SAMPLE_BUSINESS_SETTINGS: BusinessSettings = {
  brandName: 'AYZORA ESTATES',

  tagline: 'Building Dreams. Creating Legacies.',

  isSampleBrand: false,

  phoneDisplay: '+91 95027 81858',

  phoneHref: 'tel:+919502781858',

  whatsappNumber: '919502781858',

  email: '',

  officeAddress: 'Vikarabad District, Telangana, India',

  officeHours: 'Site visits by appointment',

  officeMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Vikarabad,Telangana',

  serviceDistrict: 'Vikarabad District, Telangana',

  aboutHeadline:
    'Your Property. Our Priority.',

  aboutSummary:
    'AYZORA ESTATES is a real estate business dedicated to connecting buyers, investors, families, and landowners with property opportunities across Vikarabad district, Telangana. Explore residential plots, agricultural lands, farmhouses, and independent homes with personalized assistance throughout your property journey.',

  socialLinks: {
    facebook: '',
    instagram: '',
    youtube: '',
  },
};

export const SAMPLE_HERO_BANNER: HeroBannerContent = {
  eyebrow: 'Dream • Invest • Grow',

  headline: 'Find Your Dream Property in Vikarabad',

  subheadline:
    'Explore residential plots, agricultural lands, farmhouses, houses and villas across Vikarabad district with AYZORA ESTATES. Invest today and build a better tomorrow.',

  bannerImageUrl: '/images/ayzora-hero.webp',

  bannerImageAlt:
    'AYZORA ESTATES - Building Dreams. Creating Legacies.',
};

export const PROPERTY_CATEGORIES: CategoryMeta[] = [
  {
    slug: 'residential-plot',
    title: 'Residential Plots',
    shortTitle: 'Plots',
    description:
      'Discover residential plots and layout opportunities across Vikarabad district.',
    typicalUnit: 'Sq. Yards',
  },
  {
    slug: 'agricultural-land',
    title: 'Agricultural Lands',
    shortTitle: 'Farmlands',
    description:
      'Explore agricultural lands, farmland and long-term investment opportunities.',
    typicalUnit: 'Acres / Guntas',
  },
  {
    slug: 'farmhouse',
    title: 'Farmhouses',
    shortTitle: 'Farmhouses',
    description:
      'Discover peaceful countryside properties and weekend retreats surrounded by nature.',
    typicalUnit: 'Acres / Guntas',
  },
  {
    slug: 'house-villa',
    title: 'Houses & Villas',
    shortTitle: 'Houses',
    description:
      'Find independent houses and villas for comfortable family living across Vikarabad.',
    typicalUnit: 'Sq. Ft. / Sq. Yards',
  },
];

export const SAMPLE_TESTIMONIALS: TestimonialItem[] = [];
