import { serviceCatalog } from './serviceCatalog.js';

export const SITE_ORIGIN = 'https://vyapai.in';

const staticRoutes = [
  { loc: '/', priority: '1.0', changefreq: 'daily' },
  { loc: '/services', priority: '0.9', changefreq: 'weekly' },
  { loc: '/faq', priority: '0.8', changefreq: 'monthly' },
  { loc: '/about-sudarshan-ai-labs', priority: '0.7', changefreq: 'monthly' },
];

const serviceRoutes = serviceCatalog.map((service) => ({
  loc: `/services/${service.slug}`,
  priority: service.type === 'Bundle Pack' ? '0.9' : '0.8',
  changefreq: 'weekly',
}));

export const siteRoutes = [...staticRoutes, ...serviceRoutes];
const canonicalPaths = new Set(siteRoutes.map(({ loc }) => loc));

export function getCanonicalUrl(pathname) {
  const path = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  return canonicalPaths.has(path) ? `${SITE_ORIGIN}${path}` : null;
}
