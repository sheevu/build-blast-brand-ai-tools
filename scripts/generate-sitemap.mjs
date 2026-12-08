import { writeFile } from 'node:fs/promises';
import { SITE_ORIGIN, siteRoutes } from '../src/data/siteRoutes.js';

const today = new Date().toISOString().slice(0, 10);
const entries = siteRoutes.map(({ loc, priority, changefreq }) => `  <url>
    <loc>${SITE_ORIGIN}${loc}</loc>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
    <lastmod>${today}</lastmod>
  </url>`).join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;

await writeFile(new URL('../public/sitemap.xml', import.meta.url), sitemap, 'utf8');
console.log(`Generated sitemap with ${siteRoutes.length} URLs.`);
