import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildFaqJsonLd,
  buildLocalBusinessJsonLd,
  buildSitemapXml,
  escapeHtml,
  normalizeBasePath,
  safeJsonLdStringify,
} from './seo';
import { siteConfig } from '../config/site.config';

test('normalizeBasePath and buildCanonicalUrl handle custom domain and GitHub repo paths', () => {
  assert.equal(normalizeBasePath(''), '/');
  assert.equal(normalizeBasePath('./'), '/');
  assert.equal(normalizeBasePath('laam-aqua-vita'), '/laam-aqua-vita/');
  assert.equal(normalizeBasePath('/laam-aqua-vita/'), '/laam-aqua-vita/');

  assert.equal(
    buildCanonicalUrl('https://laamaquavita.com/', '/', 'water-purifiers/'),
    'https://laamaquavita.com/water-purifiers/'
  );
  assert.equal(
    buildCanonicalUrl('https://user.github.io', '/laam-aqua-vita/', ''),
    'https://user.github.io/laam-aqua-vita/'
  );
});

test('safeJsonLdStringify prevents script tag injection', () => {
  const out = safeJsonLdStringify({ name: '</script><script>alert(1)</script>' });
  assert.ok(!out.includes('</script>'));
  assert.ok(out.includes('\\u003c/script>'));
});

test('escapeHtml escapes special characters', () => {
  assert.equal(escapeHtml(`A & "B" <C>`), 'A &amp; &quot;B&quot; &lt;C&gt;');
});

test('JSON-LD builders produce valid structured objects', () => {
  const local = buildLocalBusinessJsonLd(siteConfig, 'https://laamaquavita.com/');
  assert.equal(local['@type'], 'LocalBusiness');
  assert.equal(local['name'], 'LAAM AQUA VITA');

  const crumbs = buildBreadcrumbJsonLd(siteConfig, '/', [
    { name: 'Home', path: '' },
    { name: 'RO Plants', path: 'ro-plants/' },
  ]);
  assert.equal(crumbs['@type'], 'BreadcrumbList');
  assert.equal((crumbs['itemListElement'] as unknown[]).length, 2);

  const faq = buildFaqJsonLd([{ question: 'Do you install?', answer: 'Yes, across Kollam.' }]);
  assert.equal(faq['@type'], 'FAQPage');
});

test('buildSitemapXml renders valid XML sitemap', () => {
  const xml = buildSitemapXml('https://laamaquavita.com', '/', ['', 'services/'], '2026-12-11');
  assert.ok(xml.includes('<loc>https://laamaquavita.com/</loc>'));
  assert.ok(xml.includes('<loc>https://laamaquavita.com/services/</loc>'));
});
