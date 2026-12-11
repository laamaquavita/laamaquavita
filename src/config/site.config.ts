/**
 * LAAM AQUA VITA — Single-Source Site Configuration
 * -----------------------------------------------------------------------------
 * Edit this file to update contact details, addresses, site URL, map link,
 * social media links, placeholder media slots, and optional sections
 * (Gallery, Customer Reviews, Certifications, Specifications, Pricing).
 *
 * All values here are injected into every static HTML page, JSON-LD schema,
 * sitemap.xml, and robots.txt at build time.
 */

export interface SocialLinks {
  facebook: string;
  instagram: string;
  youtube: string;
}

export interface GalleryItemPlaceholder {
  title: string;
  location: string;
  image: string;
  alt: string;
}

export interface ReviewPlaceholder {
  author: string;
  area: string;
  comment: string;
}

export interface SiteConfig {
  businessName: string;
  tagline: string;
  legalName: string;
  siteUrl: string;
  /**
   * Optional base path override for build-time URL generation (e.g. "/laam-aqua-vita/"
   * or "/"). Leave empty ("") to use relative links across pages and GitHub Actions
   * `BASE_PATH` injection automatically during deployment.
   */
  basePath: string;
  logoPath: string;
  logoAlt: string;
  phones: {
    primaryDisplay: string;
    primaryHref: string;
    secondaryDisplay: string;
    secondaryHref: string;
  };
  whatsapp: {
    numberE164Digits: string;
    display: string;
    defaultGreeting: string;
  };
  email: string;
  hours: {
    display: string;
    schemaDays: string[];
    opens: string;
    closes: string;
  };
  address: {
    streetAddress: string;
    locality: string;
    region: string;
    postalCode: string;
    country: string;
    fullDisplay: string;
  };
  map: {
    /**
     * PLACEHOLDER: Replace with your exact Google Maps share link
     * (e.g. "https://maps.app.goo.gl/...") when ready.
     */
    googleMapsUrl: string;
    /**
     * PLACEHOLDER: Optional Google Maps Embed URL if you choose to enable an iframe later.
     * Keep empty to preserve strict third-party-free privacy and CSP.
     */
    embedUrl: string;
    label: string;
  };
  social: SocialLinks;
  placeholders: {
    /**
     * PLACEHOLDER: Set yearsOfExperience (e.g. "12+ Years") only after confirming exact figure.
     * When empty, no experience number is displayed.
     */
    yearsOfExperience: string;
    /**
     * PLACEHOLDER: Add verified certifications (e.g. ["ISO 9001:2015"]) when available.
     * Keep empty until documents are provided.
     */
    certifications: string[];
    /**
     * PLACEHOLDER: Keep false until real project installation photos are added below.
     * Hidden sections never render unfinished placeholders on the live site.
     */
    showGallery: boolean;
    galleryItems: GalleryItemPlaceholder[];
    /**
     * PLACEHOLDER: Keep false until verified customer reviews are added below.
     */
    showReviews: boolean;
    reviews: ReviewPlaceholder[];
  };
  mediaSlots: {
    heroImage: string;
    aboutImage: string;
    categoryHomeImage: string;
    categoryCommercialImage: string;
    categoryIndustrialImage: string;
    processTechnicianImage: string;
  };
}

export const siteConfig: SiteConfig = {
  businessName: 'LAAM AQUA VITA',
  tagline: 'Pure Water. Better Life.',
  legalName: 'LAAM AQUA VITA',
  // PLACEHOLDER: Update to your final custom domain (e.g. "https://laamaquavita.com")
  // or GitHub Pages URL (e.g. "https://username.github.io/repo-name") before publishing.
  siteUrl: 'https://laamaquavita.com',
  basePath: '',
  // PLACEHOLDER: Replace public/assets/images/laam-aqua-vita-logo.png to swap logo globally.
  logoPath: 'assets/images/laam-aqua-vita-logo.png',
  logoAlt: 'LAAM AQUA VITA logo',
  phones: {
    primaryDisplay: '+91 9847358880',
    primaryHref: 'tel:+919847358880',
    secondaryDisplay: '+91 9847358881',
    secondaryHref: 'tel:+919847358881',
  },
  whatsapp: {
    numberE164Digits: '919847358880',
    display: '+91 9847358880',
    defaultGreeting:
      'Hello LAAM AQUA VITA, I would like to enquire about your water purification solutions.',
  },
  email: 'laamaquavita@gmail.com',
  hours: {
    display: 'Mon - Sat, 9 AM - 7 PM',
    schemaDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '09:00',
    closes: '19:00',
  },
  address: {
    streetAddress: 'Aliakbar Building, Vadakkevila P.O, Pallimukku',
    locality: 'Kollam',
    region: 'Kerala',
    postalCode: '691010',
    country: 'IN',
    fullDisplay: 'Aliakbar Building, Vadakkevila P.O, Pallimukku, Kollam, Kerala',
  },
  map: {
    // PLACEHOLDER: Replace with exact Google Maps pin link for Aliakbar Building, Pallimukku, Kollam.
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Pallimukku+Vadakkevila+Kollam+Kerala',
    embedUrl: '',
    label: 'Pallimukku, Kollam',
  },
  social: {
    // PLACEHOLDER: Add official profile URLs when active; empty links stay hidden.
    facebook: '',
    instagram: '',
    youtube: '',
  },
  placeholders: {
    yearsOfExperience: '',
    certifications: [],
    showGallery: false,
    galleryItems: [],
    showReviews: false,
    reviews: [],
  },
  mediaSlots: {
    // PLACEHOLDER SLOTS: Swap files under public/assets/images/ to update site photography.
    heroImage: 'assets/images/hero-pure-water.jpg',
    aboutImage: 'assets/images/about-kitchen-faucet.jpg',
    categoryHomeImage: 'assets/images/category-home-purifier.jpg',
    categoryCommercialImage: 'assets/images/category-commercial-ro.jpg',
    categoryIndustrialImage: 'assets/images/category-industrial-plant.jpg',
    processTechnicianImage: 'assets/images/process-technician.jpg',
  },
};
