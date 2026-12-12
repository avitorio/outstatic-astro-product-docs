/**
 * Site-wide settings. Edit the values below to make the docs your own:
 * product name, navigation, sidebar sections, links and the "Edit this page" URL.
 *
 * The public URL of the deployed site is resolved in src/lib/site-url.ts, which falls
 * back to `url` below when no environment variable is set (see .env.example).
 */
const name = 'Acme Relay';

export const SITE = {
  /** Product name. Shown in the header, footer, page titles, feeds and structured data. */
  name,
  /** `%s` is replaced with the page title. The home page uses `name` + `titleSuffix` on its own. */
  titleTemplate: `%s | ${name} Docs`,
  /** Appended to the product name in the home page title. */
  titleSuffix: 'Documentation',
  /** Short headline for the home page hero. */
  tagline: 'Webhooks your customers can count on.',
  /** Default meta description. Also used for the changelog RSS feed. */
  description:
    'Guides, API reference, release notes and support articles for Acme Relay, the webhook delivery API: send events once and Relay signs, delivers and retries them for you.',
  /** Placeholder public URL, used only when no SITE_URL (or host) variable is set. */
  url: 'https://example.com',
  /** Text next to the logo mark in the header. */
  logoText: name,
  /** Small label after the logo text. Set to '' to hide it. */
  logoBadge: 'Docs',
  /** Current product version, shown in the header. Links to the changelog. Set to '' to hide it. */
  version: 'v1.8',
  /** Used for <html lang> and date formatting. */
  lang: 'en',
  /** Used for the og:locale tag. */
  locale: 'en_US',
  /** Social card image for every page (1200×630). */
  defaultOgImage: '/images/og-default.png',
  /** Your X/Twitter handle including the @, or an empty string. */
  twitterHandle: '',
  /**
   * Base URL for the "Edit this page on GitHub" link. The entry's file path is appended,
   * e.g. outstatic/content/docs/introduction.mdx. Set to '' to hide the link.
   */
  editBaseUrl: 'https://github.com/your-org/your-docs-repo/edit/main/',
  /** Where readers can get help when the support articles don't answer their question. */
  supportEmail: 'support@example.com',
};

/**
 * Optional announcement banner above the header. Set to `undefined` to hide it.
 * `href` and `linkText` are optional.
 */
export const ANNOUNCEMENT: { text: string; href?: string; linkText?: string } | undefined = {
  text: 'Relay 1.8 adds bulk retries for failed deliveries.',
  href: '/changelog/bulk-retries/',
  linkText: 'Read the release notes',
};

/** Header navigation. Each link highlights while you are anywhere under its path. */
export const NAV_LINKS = [
  { href: '/docs/', label: 'Docs' },
  { href: '/guides/', label: 'Guides' },
  { href: '/api/', label: 'API reference' },
  { href: '/changelog/', label: 'Changelog' },
  { href: '/support/', label: 'Support' },
];

/**
 * Sidebar sections for the docs collection, in display order. `value` must match the
 * `section` Select values in outstatic/content/docs/schema.json. Pages inside a section
 * are sorted by their `order` field. Pages with a section that isn't listed here are
 * shown after these, under their raw value.
 */
export const DOCS_SECTIONS = [
  { value: 'getting-started', label: 'Getting started' },
  { value: 'concepts', label: 'Core concepts' },
  { value: 'configuration', label: 'Configuration' },
  { value: 'integrations', label: 'Integrations' },
  { value: 'contributing', label: 'Contributing' },
];

/** Sidebar groups for the API reference, in display order (the `group` field). */
export const API_GROUPS = [
  { value: 'overview', label: 'Overview' },
  { value: 'events', label: 'Events' },
  { value: 'endpoints', label: 'Endpoints' },
  { value: 'deliveries', label: 'Deliveries' },
];

/** Guide difficulty levels, in display order (the `difficulty` field). */
export const GUIDE_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

/** Support categories, in display order (the `category` field). */
export const SUPPORT_CATEGORIES = [
  { value: 'troubleshooting', label: 'Troubleshooting' },
  { value: 'security', label: 'Security' },
  { value: 'account', label: 'Account and access' },
];

export type SocialIcon = 'github' | 'x' | 'rss' | 'link';

/** Icon links in the header and footer. Icons: github, x, rss, or link for anything else. */
export const SOCIAL_LINKS: { href: string; label: string; icon: SocialIcon }[] = [
  { href: 'https://github.com/your-org', label: 'GitHub', icon: 'github' },
];

/** Footer link columns. */
export const FOOTER_LINKS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: 'Documentation',
    links: [
      { href: '/docs/', label: 'Docs' },
      { href: '/guides/', label: 'Guides' },
      { href: '/api/', label: 'API reference' },
    ],
  },
  {
    title: 'Updates',
    links: [
      { href: '/changelog/', label: 'Changelog' },
      { href: '/changelog/rss.xml', label: 'RSS feed' },
    ],
  },
  {
    title: 'Help',
    links: [
      { href: '/support/', label: 'Support articles' },
      { href: `mailto:${SITE.supportEmail}`, label: 'Contact support' },
    ],
  },
];
