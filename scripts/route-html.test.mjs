import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { SITE_ORIGIN, getCanonicalUrl } from '../src/data/siteRoutes.js';

const dist = new URL('../dist/', import.meta.url);

test('each sitemap URL has its own canonical and Open Graph URL in built HTML', async () => {
  const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
  const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, loc]) => loc);
  const homepage = SITE_ORIGIN + '/';
  assert.ok(urls.includes(homepage) && urls.includes(SITE_ORIGIN + '/faq'));
  assert.equal(new Set(urls).size, urls.length, 'duplicate sitemap URLs');
  const index = await readFile(new URL('index.html', dist), 'utf8');
  const moduleScript = index.match(/<script[^>]+type="module"[^>]+src="\/assets\/[^"]+"[^>]*>/)?.[0];
  assert.ok(moduleScript, 'homepage contains an absolute Vite entry script');

  await Promise.all(urls.map(async (loc) => {
    const { pathname, origin } = new URL(loc);
    assert.equal(origin, SITE_ORIGIN);
    assert.equal(getCanonicalUrl(pathname), loc);
    const filename = pathname === '/' ? 'index.html' : pathname.slice(1) + '.html';
    const html = await readFile(new URL(filename, dist), 'utf8');
    const canonical = Array.from(html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/g), ([, href]) => href);
    const ogUrl = Array.from(html.matchAll(/<meta\s+property="og:url"\s+content="([^"]+)"/g), ([, value]) => value);
    assert.deepEqual(canonical, [loc], filename + ' canonical');
    assert.deepEqual(ogUrl, [loc], filename + ' og:url');
    assert.ok(html.includes(moduleScript), filename + ' preserves React entry');
  }));
});

test('client canonicals normalize supported paths and omit unmatched routes', () => {
  assert.equal(getCanonicalUrl('/'), SITE_ORIGIN + '/');
  assert.equal(getCanonicalUrl('/FAQ/'), SITE_ORIGIN + '/faq');
  assert.equal(getCanonicalUrl('/services/tech-swaraj-pack-89/'), SITE_ORIGIN + '/services/tech-swaraj-pack-89');
  assert.equal(getCanonicalUrl('/missing-page'), null);
  assert.equal(getCanonicalUrl('/services/TechSwarajPack'), null);
});

test('Pages redirects leave route HTML reachable and preserve legacy redirect rules', async () => {
  const redirects = await readFile(new URL('_redirects', dist), 'utf8');
  assert.doesNotMatch(redirects, /^\s*\/\*\s+\/index\.html\s+200\b/m);
  assert.match(redirects, /^\/services\/TechSwarajPack \/services\/tech-swaraj-pack-89 301$/m);
});
