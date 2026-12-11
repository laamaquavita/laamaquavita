import fs from 'fs';
import path from 'path';
import type { Plugin, ResolvedConfig } from 'vite';
import { siteConfig } from './src/config/site.config';
import {
  buildCanonicalUrl,
  buildLocalBusinessJsonLd,
  buildSitemapXml,
  escapeHtml,
  normalizeBasePath,
  safeJsonLdStringify,
} from './src/utils/seo';

export const SITE_ROUTES = [
  '',
  'products/',
  'water-filters/',
  'water-purifiers/',
  'ro-plants/',
  'water-treatment-plants/',
  'services/',
  'about/',
  'contact/',
  'privacy-policy/',
] as const;

function getPageDepth(filename: string, rootDir: string): number {
  const rel = path.relative(rootDir, filename).replace(/\\/g, '/');
  const parts = rel.split('/');
  return Math.max(0, parts.length - 1);
}

function getRelativeRootPrefix(depth: number): string {
  if (depth <= 0) return './';
  return '../'.repeat(depth);
}

function getRouteFromFilename(filename: string, rootDir: string): string {
  const rel = path.relative(rootDir, filename).replace(/\\/g, '/');
  if (rel === 'index.html') return '';
  if (rel === '404.html') return '404.html';
  return rel.replace(/index\.html$/, '');
}

function buildHeaderHtml(root: string, currentRoute: string): string {
  const isCurrent = (route: string) => (currentRoute === route ? ' aria-current="page"' : '');
  const isProductsActive = [
    'products/',
    'water-filters/',
    'water-purifiers/',
    'ro-plants/',
    'water-treatment-plants/',
  ].includes(currentRoute);

  return `
<a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#07566B] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">
  Skip to main content
</a>
<header class="sticky top-0 z-40 border-b border-[#DCE9EB]/80 bg-white/95 backdrop-blur-sm">
  <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-8">
    <a href="${root}" class="flex shrink-0 items-center focus-visible:rounded-lg" aria-label="${escapeHtml(siteConfig.businessName)} — ${escapeHtml(siteConfig.tagline)} Home">
      <img src="${root}${escapeHtml(siteConfig.logoPath)}" alt="${escapeHtml(siteConfig.logoAlt)}" width="140" height="52" class="h-11 w-auto object-contain sm:h-12" />
    </a>

    <nav class="hidden items-center gap-6 text-sm font-medium text-[#183747] lg:flex" aria-label="Primary Navigation">
      <a href="${root}" class="nav-link whitespace-nowrap shrink-0 hover:text-[#07566B]"${isCurrent('')}>Home</a>

      <div class="dropdown-group relative" data-dropdown>
        <button type="button" class="nav-link inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-[#07566B]" aria-expanded="false" aria-haspopup="true"${isCurrent('services/')}>
          <span>Services</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <div class="dropdown-menu absolute left-0 top-full pt-3 w-64" role="menu">
          <div class="rounded-xl border border-[#DCE9EB] bg-white p-2 shadow-lg">
            <a href="${root}services/" role="menuitem" class="block rounded-lg px-3 py-2 text-sm text-[#183747] hover:bg-[#E8F7F8] hover:text-[#07566B]">All Services</a>
            <a href="${root}services/#domestic-commercial-industrial" role="menuitem" class="block rounded-lg px-3 py-2 text-sm text-[#183747] hover:bg-[#E8F7F8] hover:text-[#07566B]">Domestic, Commercial &amp; Industrial</a>
            <a href="${root}services/#installation" role="menuitem" class="block rounded-lg px-3 py-2 text-sm text-[#183747] hover:bg-[#E8F7F8] hover:text-[#07566B]">Installation &amp; Repair</a>
            <a href="${root}services/#amc" role="menuitem" class="block rounded-lg px-3 py-2 text-sm text-[#183747] hover:bg-[#E8F7F8] hover:text-[#07566B]">AMC &amp; Maintenance</a>
            <a href="${root}services/#replacement" role="menuitem" class="block rounded-lg px-3 py-2 text-sm text-[#183747] hover:bg-[#E8F7F8] hover:text-[#07566B]">Filter &amp; Membrane Replacement</a>
          </div>
        </div>
      </div>

      <div class="dropdown-group relative" data-dropdown>
        <button type="button" class="nav-link inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-[#07566B]" aria-expanded="false" aria-haspopup="true"${isProductsActive ? ' aria-current="page"' : ''}>
          <span>Products</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <div class="dropdown-menu absolute left-0 top-full pt-3 w-64" role="menu">
          <div class="rounded-xl border border-[#DCE9EB] bg-white p-2 shadow-lg">
            <a href="${root}products/" role="menuitem" class="block rounded-lg px-3 py-2 text-sm font-semibold text-[#07566B] hover:bg-[#E8F7F8]">All Product Categories</a>
            <a href="${root}water-purifiers/" role="menuitem" class="block rounded-lg px-3 py-2 text-sm text-[#183747] hover:bg-[#E8F7F8] hover:text-[#07566B]">Water Purifiers (Prolife &amp; Matrix)</a>
            <a href="${root}water-filters/" role="menuitem" class="block rounded-lg px-3 py-2 text-sm text-[#183747] hover:bg-[#E8F7F8] hover:text-[#07566B]">Water Filters (Iron, Softener, Turbidity)</a>
            <a href="${root}ro-plants/" role="menuitem" class="block rounded-lg px-3 py-2 text-sm text-[#183747] hover:bg-[#E8F7F8] hover:text-[#07566B]">RO Plants (25 / 50 / 100 LPH)</a>
            <a href="${root}water-treatment-plants/" role="menuitem" class="block rounded-lg px-3 py-2 text-sm text-[#183747] hover:bg-[#E8F7F8] hover:text-[#07566B]">Water Treatment Plants</a>
          </div>
        </div>
      </div>

      <a href="${root}about/" class="nav-link whitespace-nowrap shrink-0 hover:text-[#07566B]"${isCurrent('about/')}>About</a>
      <a href="${root}#faq" class="nav-link whitespace-nowrap shrink-0 hover:text-[#07566B]">FAQ</a>
      <a href="${root}contact/" class="nav-link whitespace-nowrap shrink-0 hover:text-[#07566B]"${isCurrent('contact/')}>Contact</a>
    </nav>

    <div class="flex items-center gap-3 shrink-0">
      <a href="${root}contact/#enquiry-form" class="hidden sm:inline-flex items-center justify-center rounded-full bg-[#07566B] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#054455]">
        Get a Quote
      </a>
      <button type="button" id="mobile-menu-toggle" class="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#DCE9EB] text-[#12364A] lg:hidden" aria-expanded="false" aria-controls="mobile-nav-drawer" aria-label="Open navigation menu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <line x1="3" y1="6" x2="21" y2="6"/>
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>
    </div>
  </div>

  <div id="mobile-nav-drawer" class="hidden border-t border-[#DCE9EB] bg-white px-4 py-4 lg:hidden" aria-label="Mobile Navigation">
    <nav class="flex flex-col space-y-1 text-base font-medium text-[#183747]">
      <a href="${root}" class="rounded-lg px-3 py-2.5 hover:bg-[#E8F7F8]"${isCurrent('')}>Home</a>
      <a href="${root}products/" class="rounded-lg px-3 py-2.5 hover:bg-[#E8F7F8]"${isCurrent('products/')}>All Products</a>
      <a href="${root}water-purifiers/" class="rounded-lg px-3 py-2 pl-6 text-sm text-[#647780] hover:bg-[#E8F7F8] hover:text-[#07566B]"${isCurrent('water-purifiers/')}>Water Purifiers (Prolife &amp; Matrix)</a>
      <a href="${root}water-filters/" class="rounded-lg px-3 py-2 pl-6 text-sm text-[#647780] hover:bg-[#E8F7F8] hover:text-[#07566B]"${isCurrent('water-filters/')}>Water Filters (Iron, Softener, Turbidity)</a>
      <a href="${root}ro-plants/" class="rounded-lg px-3 py-2 pl-6 text-sm text-[#647780] hover:bg-[#E8F7F8] hover:text-[#07566B]"${isCurrent('ro-plants/')}>RO Plants (25 / 50 / 100 LPH)</a>
      <a href="${root}water-treatment-plants/" class="rounded-lg px-3 py-2 pl-6 text-sm text-[#647780] hover:bg-[#E8F7F8] hover:text-[#07566B]"${isCurrent('water-treatment-plants/')}>Water Treatment Plants</a>
      <a href="${root}services/" class="rounded-lg px-3 py-2.5 hover:bg-[#E8F7F8]"${isCurrent('services/')}>Services &amp; AMC</a>
      <a href="${root}about/" class="rounded-lg px-3 py-2.5 hover:bg-[#E8F7F8]"${isCurrent('about/')}>About Us</a>
      <a href="${root}contact/" class="rounded-lg px-3 py-2.5 hover:bg-[#E8F7F8]"${isCurrent('contact/')}>Contact</a>
      <div class="pt-3">
        <a href="${root}contact/#enquiry-form" class="flex w-full items-center justify-center rounded-full bg-[#07566B] px-5 py-3 text-sm font-semibold text-white">
          Get a Quote
        </a>
      </div>
    </nav>
  </div>
</header>`;
}

function buildOptionalPlaceholdersHtml(root: string): string {
  const parts: string[] = [];

  if (siteConfig.placeholders.showGallery && siteConfig.placeholders.galleryItems.length > 0) {
    const cards = siteConfig.placeholders.galleryItems
      .map(
        (item) => `
      <figure class="aqua-card overflow-hidden">
        <img src="${root}${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" loading="lazy" class="aspect-[4/3] w-full object-cover" />
        <figcaption class="p-4">
          <div class="font-serif text-xl font-semibold text-[#12364A]">${escapeHtml(item.title)}</div>
          <div class="mt-1 text-sm text-[#647780]">${escapeHtml(item.location)}</div>
        </figcaption>
      </figure>`
      )
      .join('');
    parts.push(`
    <section class="bg-[#F7FAFA] py-16" aria-labelledby="gallery-heading">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="text-center">
          <h2 id="gallery-heading" class="font-serif text-3xl font-semibold text-[#12364A] sm:text-4xl">Recent Installations</h2>
          <p class="mt-2 text-base text-[#647780]">Selected filtration and purification projects across Kollam and Kerala.</p>
        </div>
        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${cards}</div>
      </div>
    </section>`);
  }

  if (siteConfig.placeholders.showReviews && siteConfig.placeholders.reviews.length > 0) {
    const reviews = siteConfig.placeholders.reviews
      .map(
        (rev) => `
      <blockquote class="aqua-card p-6">
        <p class="text-sm leading-relaxed text-[#183747]">"${escapeHtml(rev.comment)}"</p>
        <footer class="mt-4 text-sm font-semibold text-[#12364A]">${escapeHtml(rev.author)} <span class="font-normal text-[#647780]">· ${escapeHtml(rev.area)}</span></footer>
      </blockquote>`
      )
      .join('');
    parts.push(`
    <section class="bg-white py-16" aria-labelledby="reviews-heading">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="text-center">
          <h2 id="reviews-heading" class="font-serif text-3xl font-semibold text-[#12364A] sm:text-4xl">Customer Feedback</h2>
        </div>
        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${reviews}</div>
      </div>
    </section>`);
  }

  return parts.join('\n');
}

function buildFooterHtml(root: string): string {
  const waHref = `https://wa.me/${siteConfig.whatsapp.numberE164Digits}?text=${encodeURIComponent(
    siteConfig.whatsapp.defaultGreeting
  )}`;

  const socialItems = [
    siteConfig.social.facebook
      ? `<a href="${escapeHtml(siteConfig.social.facebook)}" target="_blank" rel="noopener noreferrer" class="text-sm text-[#E8F7F8]/80 hover:text-white">Facebook</a>`
      : '',
    siteConfig.social.instagram
      ? `<a href="${escapeHtml(siteConfig.social.instagram)}" target="_blank" rel="noopener noreferrer" class="text-sm text-[#E8F7F8]/80 hover:text-white">Instagram</a>`
      : '',
    siteConfig.social.youtube
      ? `<a href="${escapeHtml(siteConfig.social.youtube)}" target="_blank" rel="noopener noreferrer" class="text-sm text-[#E8F7F8]/80 hover:text-white">YouTube</a>`
      : '',
  ].filter(Boolean);

  return `
<div class="relative bg-white pt-6">
  <svg class="block w-full h-10 sm:h-14 text-[#12364A]" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
    <path fill="currentColor" d="M0,32 C320,88 720,0 1440,48 L1440,80 L0,80 Z"></path>
  </svg>
</div>

<footer class="bg-[#12364A] text-white pb-20 md:pb-10">
  <div class="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6">
    <div class="grid gap-8 md:grid-cols-4">
      <div class="md:col-span-2">
        <a href="${root}" class="inline-flex items-center gap-3">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1.5">
            <img src="${root}${escapeHtml(siteConfig.logoPath)}" alt="${escapeHtml(siteConfig.logoAlt)}" width="36" height="36" class="h-full w-auto object-contain" />
          </span>
          <span class="flex flex-col">
            <span class="font-serif text-xl font-semibold tracking-tight text-white">${escapeHtml(siteConfig.businessName)}</span>
            <span class="text-xs text-[#58C5D5]">${escapeHtml(siteConfig.tagline)}</span>
          </span>
        </a>
        <p class="mt-4 max-w-md text-sm leading-relaxed text-[#E8F7F8]/80">
          Water purifiers, whole-house water filtration systems, 25/50/100 LPH RO plants, water treatment plants, and dependable servicing in Pallimukku, Kollam, Kerala.
        </p>
        ${socialItems.length > 0 ? `<div class="mt-4 flex flex-wrap gap-4">${socialItems.join('')}</div>` : ''}
      </div>

      <div>
        <h3 class="font-serif text-lg font-semibold text-white">Quick Links</h3>
        <ul class="mt-3 space-y-2 text-sm text-[#E8F7F8]/80">
          <li><a href="${root}" class="hover:text-white">Home</a></li>
          <li><a href="${root}products/" class="hover:text-white">Products Overview</a></li>
          <li><a href="${root}water-purifiers/" class="hover:text-white">Water Purifiers</a></li>
          <li><a href="${root}water-filters/" class="hover:text-white">Water Filters</a></li>
          <li><a href="${root}ro-plants/" class="hover:text-white">RO Plants</a></li>
          <li><a href="${root}water-treatment-plants/" class="hover:text-white">Water Treatment Plants</a></li>
          <li><a href="${root}services/" class="hover:text-white">Services &amp; AMC</a></li>
          <li><a href="${root}about/" class="hover:text-white">About Us</a></li>
          <li><a href="${root}contact/" class="hover:text-white">Contact</a></li>
          <li><a href="${root}privacy-policy/" class="hover:text-white">Privacy Policy</a></li>
        </ul>
      </div>

      <div>
        <h3 class="font-serif text-lg font-semibold text-white">Reach Us</h3>
        <ul class="mt-3 space-y-2.5 text-sm text-[#E8F7F8]/80">
          <li>
            <a href="${escapeHtml(siteConfig.phones.primaryHref)}" class="hover:text-white">${escapeHtml(siteConfig.phones.primaryDisplay)}</a>
            <span aria-hidden="true"> / </span>
            <a href="${escapeHtml(siteConfig.phones.secondaryHref)}" class="hover:text-white">${escapeHtml(siteConfig.phones.secondaryDisplay)}</a>
          </li>
          <li><a href="mailto:${escapeHtml(siteConfig.email)}" class="hover:text-white">${escapeHtml(siteConfig.email)}</a></li>
          <li>${escapeHtml(siteConfig.address.fullDisplay)}</li>
          <li>Hours: ${escapeHtml(siteConfig.hours.display)}</li>
        </ul>
      </div>
    </div>

    <div class="mt-8 border-t border-white/15 pt-6 flex flex-col gap-3 text-xs text-[#E8F7F8]/70 sm:flex-row sm:items-center sm:justify-between">
      <p>&copy; 2026 ${escapeHtml(siteConfig.businessName)}. All rights reserved.</p>
      <div class="flex items-center gap-4">
        <a href="${root}privacy-policy/" class="hover:text-white">Privacy Policy</a>
        <a href="${root}contact/" class="hover:text-white">Enquire Now</a>
      </div>
    </div>
  </div>
</footer>

<!-- Desktop Floating WhatsApp Button -->
<a
  href="${escapeHtml(waHref)}"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Chat with LAAM AQUA VITA on WhatsApp"
  class="fixed bottom-6 right-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#15803D] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#166534] md:inline-flex"
>
  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .12 5.35.12 11.94c0 2.1.55 4.16 1.59 5.97L0 24l6.26-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.59 0 11.94-5.35 11.94-11.94 0-3.19-1.24-6.19-3.49-8.42Zm-8.46 18.34h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.86 9.86 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.92 9.88Zm5.44-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.09 3.2 5.07 4.49.71.31 1.26.49 1.69.63.71.22 1.35.19 1.86.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/>
  </svg>
</a>

<!-- Mobile Sticky Call & WhatsApp Bar (height <= 56px, well below 15% viewport cap) -->
<div class="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-[#DCE9EB] bg-white shadow-[0_-4px_16px_rgba(18,54,74,0.08)] md:hidden" role="region" aria-label="Quick Contact Actions">
  <a href="${escapeHtml(siteConfig.phones.primaryHref)}" class="flex h-14 items-center justify-center gap-2 bg-[#07566B] text-sm font-semibold text-white active:bg-[#054455]">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
    <span>Call Now</span>
  </a>
  <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="flex h-14 items-center justify-center gap-2 bg-[#15803D] text-sm font-semibold text-white active:bg-[#166534]">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .12 5.35.12 11.94c0 2.1.55 4.16 1.59 5.97L0 24l6.26-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.59 0 11.94-5.35 11.94-11.94 0-3.19-1.24-6.19-3.49-8.42Zm-8.46 18.34h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.86 9.86 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.92 9.88Z"/></svg>
    <span>WhatsApp</span>
  </a>
</div>

<script type="module" src="/src/scripts/main.ts"></script>`;
}

export function laamAquaSitePlugin(): Plugin {
  let resolvedConfig: ResolvedConfig;
  const configuredBase = process.env.BASE_PATH || siteConfig.basePath || '';

  return {
    name: 'laam-aqua-site-plugin',
    configResolved(config) {
      resolvedConfig = config;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const rootDir = resolvedConfig.root;
        const depth = getPageDepth(ctx.filename, rootDir);
        const route = getRouteFromFilename(ctx.filename, rootDir);
        const rootPrefix = configuredBase
          ? normalizeBasePath(configuredBase)
          : getRelativeRootPrefix(depth);
        const normBaseForCanonical = normalizeBasePath(configuredBase || '/');
        const canonicalUrl = buildCanonicalUrl(
          siteConfig.siteUrl,
          normBaseForCanonical,
          route === '404.html' ? '404.html' : route
        );
        const ogImageUrl = buildCanonicalUrl(
          siteConfig.siteUrl,
          normBaseForCanonical,
          siteConfig.mediaSlots.heroImage
        );
        const siteRootUrl = buildCanonicalUrl(siteConfig.siteUrl, normBaseForCanonical, '');
        const localBusinessJsonLd = safeJsonLdStringify(
          buildLocalBusinessJsonLd(siteConfig, siteRootUrl)
        );
        const waHref = `https://wa.me/${siteConfig.whatsapp.numberE164Digits}?text=${encodeURIComponent(
          siteConfig.whatsapp.defaultGreeting
        )}`;

        // Production builds use strict style-src 'self' (external bundled CSS).
        // Dev server allows 'unsafe-inline' ONLY for Vite dev CSS middleware if ever triggered,
        // while keeping script-src strictly 'self'.
        const isBuild = resolvedConfig.command === 'build';
        const csp = isBuild
          ? "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'self' https://wa.me;"
          : "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' ws: wss:; base-uri 'self'; form-action 'self' https://wa.me;";

        const headCommon = `
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta http-equiv="Content-Security-Policy" content="${escapeHtml(csp)}" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<meta name="theme-color" content="#07566B" />
<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
<link rel="icon" type="image/svg+xml" href="${rootPrefix}favicon.svg" />
<link rel="apple-touch-icon" href="${rootPrefix}${escapeHtml(siteConfig.logoPath)}" />
<link rel="manifest" href="${rootPrefix}site.webmanifest" />
<link rel="stylesheet" href="/src/styles/main.css" />
<meta property="og:site_name" content="${escapeHtml(siteConfig.businessName)}" />
<meta property="og:locale" content="en_IN" />
<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />
<script type="application/ld+json">
${localBusinessJsonLd}
</script>`;

        let result = html
          .replace('<!-- @head-common -->', headCommon)
          .replace('<!-- @header -->', buildHeaderHtml(rootPrefix, route))
          .replace('<!-- @optional-placeholders -->', buildOptionalPlaceholdersHtml(rootPrefix))
          .replace('<!-- @footer -->', buildFooterHtml(rootPrefix));

        const replacements: Record<string, string> = {
          '{{ROOT}}': rootPrefix,
          '{{SITE_BASE_URL}}': escapeHtml(siteRootUrl),
          '{{CANONICAL_URL}}': escapeHtml(canonicalUrl),
          '{{OG_IMAGE_URL}}': escapeHtml(ogImageUrl),
          '{{BUSINESS_NAME}}': escapeHtml(siteConfig.businessName),
          '{{TAGLINE}}': escapeHtml(siteConfig.tagline),
          '{{PHONE_1_DISPLAY}}': escapeHtml(siteConfig.phones.primaryDisplay),
          '{{PHONE_1_HREF}}': escapeHtml(siteConfig.phones.primaryHref),
          '{{PHONE_2_DISPLAY}}': escapeHtml(siteConfig.phones.secondaryDisplay),
          '{{PHONE_2_HREF}}': escapeHtml(siteConfig.phones.secondaryHref),
          '{{WHATSAPP_DISPLAY}}': escapeHtml(siteConfig.whatsapp.display),
          '{{WHATSAPP_HREF}}': escapeHtml(waHref),
          '{{WHATSAPP_DIGITS}}': escapeHtml(siteConfig.whatsapp.numberE164Digits),
          '{{EMAIL}}': escapeHtml(siteConfig.email),
          '{{ADDRESS}}': escapeHtml(siteConfig.address.fullDisplay),
          '{{HOURS}}': escapeHtml(siteConfig.hours.display),
          '{{MAP_URL}}': escapeHtml(siteConfig.map.googleMapsUrl),
          '{{MAP_LABEL}}': escapeHtml(siteConfig.map.label),
          '{{LOGO_SRC}}': `${rootPrefix}${escapeHtml(siteConfig.logoPath)}`,
          '{{HERO_IMG}}': `${rootPrefix}${escapeHtml(siteConfig.mediaSlots.heroImage)}`,
          '{{ABOUT_IMG}}': `${rootPrefix}${escapeHtml(siteConfig.mediaSlots.aboutImage)}`,
          '{{CAT_HOME_IMG}}': `${rootPrefix}${escapeHtml(siteConfig.mediaSlots.categoryHomeImage)}`,
          '{{CAT_COMM_IMG}}': `${rootPrefix}${escapeHtml(siteConfig.mediaSlots.categoryCommercialImage)}`,
          '{{CAT_IND_IMG}}': `${rootPrefix}${escapeHtml(siteConfig.mediaSlots.categoryIndustrialImage)}`,
          '{{PROCESS_IMG}}': `${rootPrefix}${escapeHtml(siteConfig.mediaSlots.processTechnicianImage)}`,
        };

        for (const [token, val] of Object.entries(replacements)) {
          result = result.split(token).join(val);
        }

        return result;
      },
    },
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', (_req, res) => {
        const normBase = normalizeBasePath(configuredBase || '/');
        const today = new Date().toISOString().slice(0, 10);
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.end(buildSitemapXml(siteConfig.siteUrl, normBase, [...SITE_ROUTES], today));
      });
      server.middlewares.use('/robots.txt', (_req, res) => {
        const normBase = normalizeBasePath(configuredBase || '/');
        const sitemapUrl = buildCanonicalUrl(siteConfig.siteUrl, normBase, 'sitemap.xml');
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(`User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`);
      });
    },
    closeBundle() {
      if (resolvedConfig.command !== 'build') return;
      const outDir = path.resolve(resolvedConfig.root, resolvedConfig.build.outDir);
      if (!fs.existsSync(outDir)) return;

      const normBase = normalizeBasePath(configuredBase || '/');
      const today = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        buildSitemapXml(siteConfig.siteUrl, normBase, [...SITE_ROUTES], today),
        'utf-8'
      );

      const sitemapUrl = buildCanonicalUrl(siteConfig.siteUrl, normBase, 'sitemap.xml');
      fs.writeFileSync(
        path.join(outDir, 'robots.txt'),
        `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`,
        'utf-8'
      );
    },
  };
}
