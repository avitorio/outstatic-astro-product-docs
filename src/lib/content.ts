import { getCollection, type CollectionEntry } from 'astro:content';
import { API_GROUPS, DOCS_SECTIONS, GUIDE_LEVELS, NAV_LINKS, SITE, SUPPORT_CATEGORIES } from '@/config';

/** Every content area is an Outstatic collection with the same name and URL prefix. */
export type Area = 'docs' | 'guides' | 'api' | 'changelog' | 'support';
export type Doc = CollectionEntry<'docs'>;
export type Guide = CollectionEntry<'guides'>;
export type ApiPage = CollectionEntry<'api'>;
export type Release = CollectionEntry<'changelog'>;
export type SupportArticle = CollectionEntry<'support'>;
export type Entry = Doc | Guide | ApiPage | Release | SupportArticle;

const AREA_LABELS: Record<Area, string> = {
  docs: 'Docs',
  guides: 'Guides',
  api: 'API reference',
  changelog: 'Changelog',
  support: 'Support',
};

/** The label of an area, taken from NAV_LINKS in src/config.ts when it is listed there. */
export function areaLabel(area: Area): string {
  return NAV_LINKS.find((link) => link.href === `/${area}/`)?.label ?? AREA_LABELS[area];
}

export const areaUrl = (area: Area) => `/${area}/`;
export const entryUrl = (entry: Entry) => `/${entry.collection}/${entry.id}/`;

export interface Option {
  value: string;
  label: string;
}

export interface Group<T> extends Option {
  items: T[];
}

/** "getting-started" -> "Getting started" */
export function humanize(value: string): string {
  const text = value.replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const optionLabel = (options: Option[], value: string) =>
  options.find((option) => option.value === value)?.label ?? humanize(value);

/**
 * Groups items in the order given by `options` (from src/config.ts). Values that are not
 * listed there go last, labelled with their raw value, so no page silently disappears.
 */
function groupBy<T>(items: T[], key: (item: T) => string, options: Option[]): Group<T>[] {
  const groups: Group<T>[] = options.map(({ value, label }) => ({ value, label, items: [] }));
  for (const item of items) {
    const value = key(item);
    let group = groups.find((candidate) => candidate.value === value);
    if (!group) {
      group = { value, label: humanize(value), items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}

const byOrder = (a: { data: { order: number; title: string } }, b: { data: { order: number; title: string } }) =>
  a.data.order - b.data.order || a.data.title.localeCompare(b.data.title);

const newestFirst = (a: { data: { publishedAt: Date } }, b: { data: { publishedAt: Date } }) =>
  b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf();

/*
 * Published entries only. Drafts (`status: "draft"`) never leave these functions, so they
 * are excluded from every page, the sidebar, the search index, the sitemap and the RSS feed.
 */

/** Docs pages grouped by section (DOCS_SECTIONS order), then by `order`. */
export async function getDocSections(): Promise<Group<Doc>[]> {
  const docs = await getCollection('docs', ({ data }) => data.status === 'published');
  const sections = groupBy(docs, (doc) => doc.data.section, DOCS_SECTIONS);
  for (const section of sections) section.items.sort(byOrder);
  return sections;
}

/** API pages grouped by `group` (API_GROUPS order), then by `order`. */
export async function getApiGroups(): Promise<Group<ApiPage>[]> {
  const pages = await getCollection('api', ({ data }) => data.status === 'published');
  const groups = groupBy(pages, (page) => page.data.group, API_GROUPS);
  for (const group of groups) group.items.sort(byOrder);
  return groups;
}

/** Guides grouped by difficulty (GUIDE_LEVELS order), newest first within a level. */
export async function getGuideGroups(): Promise<Group<Guide>[]> {
  const guides = await getCollection('guides', ({ data }) => data.status === 'published');
  const groups = groupBy(guides, (guide) => guide.data.difficulty, GUIDE_LEVELS);
  for (const group of groups) group.items.sort(newestFirst);
  return groups;
}

/** Support articles grouped by category (SUPPORT_CATEGORIES order), then by `order`. */
export async function getSupportGroups(): Promise<Group<SupportArticle>[]> {
  const articles = await getCollection('support', ({ data }) => data.status === 'published');
  const groups = groupBy(articles, (article) => article.data.category, SUPPORT_CATEGORIES);
  for (const group of groups) group.items.sort(byOrder);
  return groups;
}

/** Release notes, newest first. */
export async function getReleases(): Promise<Release[]> {
  const releases = await getCollection('changelog', ({ data }) => data.status === 'published');
  return releases.sort(newestFirst);
}

// ---------------------------------------------------------------------------
// Sidebar and previous/next links
// ---------------------------------------------------------------------------

export interface SidebarLink {
  href: string;
  label: string;
  /** HTTP method for API pages. */
  method?: string;
  /** Small label after the link text, e.g. a release version. */
  badge?: string;
}

export interface SidebarGroup {
  label: string;
  links: SidebarLink[];
}

const link = (entry: Entry, extra: Partial<SidebarLink> = {}): SidebarLink => ({
  href: entryUrl(entry),
  label: entry.data.title,
  ...extra,
});

/** The sidebar of an area. Its order is also the order of the previous/next links. */
export async function getSidebar(area: Area): Promise<SidebarGroup[]> {
  switch (area) {
    case 'docs':
      return (await getDocSections()).map(({ label, items }) => ({ label, links: items.map((doc) => link(doc)) }));
    case 'api':
      return (await getApiGroups()).map(({ label, items }) => ({
        label,
        links: items.map((page) => link(page, { method: page.data.method })),
      }));
    case 'guides':
      return (await getGuideGroups()).map(({ label, items }) => ({ label, links: items.map((guide) => link(guide)) }));
    case 'support':
      return (await getSupportGroups()).map(({ label, items }) => ({
        label,
        links: items.map((article) => link(article)),
      }));
    case 'changelog':
      return [
        {
          label: 'Releases',
          links: (await getReleases()).map((release) =>
            link(release, { badge: release.data.version ? `v${release.data.version}` : undefined }),
          ),
        },
      ];
  }
}

/** The links before and after `href` in sidebar order. */
export function getPrevNext(sidebar: SidebarGroup[], href: string): { prev?: SidebarLink; next?: SidebarLink } {
  const links = sidebar.flatMap((group) => group.links);
  const index = links.findIndex((candidate) => candidate.href === href);
  if (index === -1) return {};
  return { prev: links[index - 1], next: links[index + 1] };
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

/** The title used for <title> and social cards: the optional seoTitle wins. */
export function seoTitle(entry: Entry): string {
  const custom = 'seoTitle' in entry.data ? entry.data.seoTitle?.trim() : undefined;
  return custom || entry.data.title;
}

/** `updatedAt` when it is set, otherwise the published date. */
export function lastUpdated(entry: Entry): Date {
  return ('updatedAt' in entry.data && entry.data.updatedAt) || entry.data.publishedAt;
}

/** GitHub edit link for an entry's file, or undefined when `editBaseUrl` is empty. */
export function editUrl(entry: Entry): string | undefined {
  if (!SITE.editBaseUrl || !entry.filePath) return undefined;
  return new URL(entry.filePath.replace(/^\.?\//, ''), SITE.editBaseUrl).href;
}

/** Absolute URL for a path or URL, resolved against the configured site. */
export function absoluteUrl(pathOrUrl: string, site: URL | undefined): string {
  return new URL(pathOrUrl, site ?? SITE.url).href;
}

const dateFormat = new Intl.DateTimeFormat(SITE.lang, { dateStyle: 'long', timeZone: 'UTC' });
export const formatDate = (date: Date) => dateFormat.format(date);

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'info' | 'warning' | 'danger';

/** Badge colors for guide difficulty levels and release note tags. Unknown values are neutral. */
const BADGE_VARIANTS: Record<string, BadgeVariant> = {
  beginner: 'success',
  intermediate: 'info',
  advanced: 'warning',
  new: 'success',
  improved: 'info',
  fixed: 'accent',
  deprecated: 'warning',
};

export const badgeVariant = (value: string): BadgeVariant => BADGE_VARIANTS[value] ?? 'neutral';
