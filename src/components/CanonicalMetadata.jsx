import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getCanonicalUrl } from '../data/siteRoutes.js';

function syncTag(selector, name, attributes, valueAttribute, value) {
  const existing = document.head.querySelector(selector);
  if (!value) {
    existing?.remove();
    return;
  }
  const tag = existing ?? document.createElement(name);
  if (!existing) {
    for (const [key, attr] of Object.entries(attributes)) {
      tag.setAttribute(key, attr);
    }
    document.head.appendChild(tag);
  }
  if (tag.getAttribute(valueAttribute) !== value) {
    tag.setAttribute(valueAttribute, value);
  }
}

export default function CanonicalMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const url = getCanonicalUrl(pathname);
    syncTag('link[rel="canonical"]', 'link', { rel: 'canonical' }, 'href', url);
    syncTag('meta[property="og:url"]', 'meta', { property: 'og:url' }, 'content', url);
  }, [pathname]);
  return null;
}
