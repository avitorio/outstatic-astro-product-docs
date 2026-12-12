import { SITE } from '../config';

/**
 * The public URL of the site, used for absolute URLs only: canonical links, Open Graph
 * and Twitter images, the sitemap, robots.txt and the changelog RSS feed. Pages and
 * links work the same without it.
 *
 * astro.config.mjs calls this once at build time and passes the result to Astro's `site`.
 * The first valid value wins:
 *   1. SITE_URL                       (set this for a custom domain, and on Cloudflare Workers)
 *   2. VERCEL_PROJECT_PRODUCTION_URL  (Vercel, a domain without protocol: https:// is added)
 *   3. URL                            (Netlify)
 *   4. CF_PAGES_URL                   (Cloudflare Pages, the URL of that deployment)
 *   5. `url` in src/config.ts         (https://example.com)
 */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  const candidates = [
    env.SITE_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL,
    env.URL,
    env.CF_PAGES_URL,
    SITE.url,
  ];
  for (const candidate of candidates) {
    const url = normalize(candidate);
    if (url) return url;
  }
  return 'https://example.com';
}

function normalize(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  try {
    // The site is served from the root of its domain, so only the origin is kept.
    return new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`).origin;
  } catch {
    return undefined;
  }
}
