import type { SiteConfig } from '../config/site.config';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Escapes HTML special characters for safe build-time attribute/text interpolation.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Escapes `<` characters inside JSON-LD so `</script>` can never break out.
 */
export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

/**
 * Normalizes a base path to always start and end with `/` (e.g. `/` or `/repo-name/`).
 */
export function normalizeBasePath(rawBasePath: string): string {
  const trimmed = rawBasePath.trim();
  if (!trimmed || trimmed === '.' || trimmed === './' || trimmed === '/') {
    return '/';
  }
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Builds an absolute canonical URL from siteUrl, optional basePath, and relative page path.
 */
export function buildCanonicalUrl(
  siteUrl: string,
  basePath: string,
  pagePath: string
): string {
  const cleanOrigin = siteUrl.replace(/\/+$/, '');
  const normBase = normalizeBasePath(basePath);
  const cleanPage = pagePath.replace(/^\/+/, '');
  if (!cleanPage || cleanPage === 'index.html') {
    return `${cleanOrigin}${normBase}`;
  }
  return `${cleanOrigin}${normBase}${cleanPage}`;
}

export function buildLocalBusinessJsonLd(config: SiteConfig, canonicalOrigin: string): Record<string, unknown> {
  const sameAs = [config.social.facebook, config.social.instagram, config.social.youtube].filter(
    Boolean
  );

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: config.businessName,
    description: `${config.tagline} Water purifiers, water filtration systems, 25/50/100 LPH RO plants, water treatment plants, and servicing in Pallimukku, Kollam, Kerala.`,
    url: canonicalOrigin,
    image: `${canonicalOrigin.replace(/\/+$/, '')}/${config.logoPath}`,
    telephone: [config.phones.primaryDisplay, config.phones.secondaryDisplay],
    email: config.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: config.address.streetAddress,
      addressLocality: config.address.locality,
      addressRegion: config.address.region,
      postalCode: config.address.postalCode,
      addressCountry: config.address.country,
    },
    areaServed: [
      { '@type': 'City', name: 'Kollam' },
      { '@type': 'State', name: 'Kerala' },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: config.hours.schemaDays,
        opens: config.hours.opens,
        closes: config.hours.closes,
      },
    ],
  };

  if (sameAs.length > 0) {
    schema.sameAs = sameAs;
  }

  return schema;
}

export function buildBreadcrumbJsonLd(
  config: SiteConfig,
  basePath: string,
  items: BreadcrumbItem[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(config.siteUrl, basePath, item.path),
    })),
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildSitemapXml(
  siteUrl: string,
  basePath: string,
  routes: string[],
  lastmod: string
): string {
  const urls = routes
    .map((route) => {
      const loc = escapeHtml(buildCanonicalUrl(siteUrl, basePath, route));
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${escapeHtml(lastmod)}</lastmod>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
