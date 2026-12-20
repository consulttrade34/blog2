import { useEffect } from 'react';
import { siteConfig } from '../config/site';

interface SeoProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  structuredData?: Record<string, unknown>;
}

function upsertMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(data: Record<string, unknown>) {
  const id = 'route-structured-data';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function usePageSeo({
  title,
  description = siteConfig.description,
  canonicalPath,
  ogType = 'website',
  publishedTime,
  modifiedTime,
  structuredData,
}: SeoProps) {
  useEffect(() => {
    const fullTitle = title
      ? siteConfig.titleTemplate.replace('%s', title)
      : siteConfig.defaultTitle;

    document.title = fullTitle;

    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', siteConfig.name);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);

    if (publishedTime) {
      upsertMeta('property', 'article:published_time', publishedTime);
    }
    if (modifiedTime) {
      upsertMeta('property', 'article:modified_time', modifiedTime);
    }

    const resolvedPath = canonicalPath ?? window.location.pathname;
    const canonicalUrl = `${siteConfig.url.replace(/\/$/, '')}${resolvedPath.startsWith('/') ? resolvedPath : `/${resolvedPath}`}`;
    upsertCanonical(canonicalUrl);
    upsertMeta('property', 'og:url', canonicalUrl);

    const schema = structuredData ?? {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
    };
    upsertJsonLd(schema);
  }, [title, description, canonicalPath, ogType, publishedTime, modifiedTime, structuredData]);
}
