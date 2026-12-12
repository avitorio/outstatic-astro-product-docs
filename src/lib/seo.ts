import { SITE } from '@/config';
import { absoluteUrl, areaLabel, areaUrl, entryUrl, lastUpdated, type Area, type Entry } from '@/lib/content';

type JsonLd = Record<string, unknown>;

const homeName = () => [SITE.name, SITE.titleSuffix].filter(Boolean).join(' ');

/** schema.org WebSite for the home page. */
export function websiteJsonLd(site: URL | undefined): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: homeName(),
    description: SITE.description,
    url: absoluteUrl('/', site),
    inLanguage: SITE.lang,
    publisher: { '@type': 'Organization', name: SITE.name, url: absoluteUrl('/', site) },
  };
}

/** schema.org BreadcrumbList: Home › area › page. Only levels with a URL are listed. */
export function breadcrumbJsonLd(items: { name: string; path: string }[], site: URL | undefined): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, site),
    })),
  };
}

/** Breadcrumbs for an area index page (/docs/, /api/, …). */
export const areaBreadcrumbJsonLd = (area: Area, site: URL | undefined) =>
  breadcrumbJsonLd([{ name: areaLabel(area), path: areaUrl(area) }], site);

/** schema.org TechArticle (or another article type) for a content entry. */
export function articleJsonLd(entry: Entry, site: URL | undefined, type = 'TechArticle'): JsonLd {
  const url = absoluteUrl(entryUrl(entry), site);
  return {
    '@context': 'https://schema.org',
    '@type': type,
    headline: entry.data.title,
    description: entry.data.description || undefined,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: absoluteUrl(SITE.defaultOgImage, site),
    datePublished: entry.data.publishedAt.toISOString(),
    dateModified: lastUpdated(entry).toISOString(),
    inLanguage: SITE.lang,
    author: entry.data.author?.name
      ? { '@type': 'Person', name: entry.data.author.name }
      : { '@type': 'Organization', name: SITE.name },
    publisher: { '@type': 'Organization', name: SITE.name, url: absoluteUrl('/', site) },
    isPartOf: { '@type': 'WebSite', name: homeName(), url: absoluteUrl('/', site) },
  };
}

/** Article + breadcrumbs for an entry page. */
export function entryJsonLd(entry: Entry, site: URL | undefined, type?: string): JsonLd[] {
  const area = entry.collection as Area;
  return [
    articleJsonLd(entry, site, type),
    breadcrumbJsonLd(
      [
        { name: areaLabel(area), path: areaUrl(area) },
        { name: entry.data.title, path: entryUrl(entry) },
      ],
      site,
    ),
  ];
}
