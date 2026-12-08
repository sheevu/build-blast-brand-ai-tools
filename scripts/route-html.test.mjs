import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { SITE_ORIGIN, getCanonicalUrl, siteRoutes } from '../src/data/siteRoutes.js';

const dist = new URL('../dist/', import.meta.url);

test('each sitemap URL has its own canonical and Open Graph URL in built HTML', async () => {
  const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
  const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, loc]) => loc);
  const expectedUrls = siteRoutes.map(({ loc }) => SITE_ORIGIN + loc);
  assert.equal(new Set(expectedUrls).size, expectedUrls.length, 'duplicate canonical routes');
  assert.deepEqual(urls, expectedUrls, 'sitemap must contain every canonical route exactly once');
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
  const rules = redirects.split('\n').map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#')).map((line) => line.split(/\s+/));
  const bySource = new Map(rules.map(([source, target]) => [source, target]));
  assert.equal(bySource.size, rules.length, 'duplicate redirect sources');
  assert.equal(bySource.get('/about'), '/about-sudarshan-ai-labs');
  assert.equal(bySource.get('/digital-marketing-lucknow-faq'), '/faq');
  assert.equal(bySource.get('/services/TechSwarajPack'), '/services/tech-swaraj-pack-89');
  for (const [source, target, status, ...rest] of rules) {
    assert.ok(source.startsWith('/'), source + ' must be a relative path');
    assert.equal(status, '301', source + ' must use a supported permanent redirect');
    assert.equal(rest.length, 0, source + ' has unexpected tokens');
    assert.equal(getCanonicalUrl(target), SITE_ORIGIN + target, source + ' target must be canonical');
    assert.ok(!bySource.has(target), source + ' must not create a redirect chain');
  }
});
