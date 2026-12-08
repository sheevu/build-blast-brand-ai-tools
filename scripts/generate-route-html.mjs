import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_ORIGIN, siteRoutes } from '../src/data/siteRoutes.js';

const output = fileURLToPath(new URL('../dist/', import.meta.url));
const index = await readFile(join(output, 'index.html'), 'utf8');
const homepageUrl = SITE_ORIGIN + '/';
const canonicalTag = '<link rel="canonical" href="' + homepageUrl + '" />';
const ogUrlTag = '<meta property="og:url" content="' + homepageUrl + '" />';

for (const tag of [canonicalTag, ogUrlTag]) {
  if (index.split(tag).length !== 2) {
    throw new Error('Expected exactly one homepage metadata tag in dist/index.html: ' + tag);
  }
}

// Pages serves foo.html at /foo (without a trailing slash). The copied Vite
// entry still boots React; only these two URL tags change in the initial HTML.
const interiorRoutes = siteRoutes.filter(({ loc }) => loc !== '/');
await Promise.all(interiorRoutes.map(async ({ loc }) => {
  const path = join(output, loc.slice(1) + '.html');
  const pageUrl = SITE_ORIGIN + loc;
  const html = index
    .replace(canonicalTag, canonicalTag.replace(homepageUrl, pageUrl))
    .replace(ogUrlTag, ogUrlTag.replace(homepageUrl, pageUrl));
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, html);
}));

console.log('Generated route HTML for ' + interiorRoutes.length + ' interior pages.');
