import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '@/config';
import { entryUrl, getReleases } from '@/lib/content';

const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Published release notes only: getReleases() never returns drafts.
export const GET: APIRoute = async (context) => {
  const releases = await getReleases();

  return rss({
    title: `${SITE.name} release notes`,
    description: `New features, improvements, fixes and deprecations in ${SITE.name}.`,
    site: context.site ?? SITE.url,
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    customData: `<language>${SITE.lang}</language>`,
    items: releases.map((release) => ({
      title: release.data.version ? `v${release.data.version}: ${release.data.title}` : release.data.title,
      description: release.data.description,
      pubDate: release.data.publishedAt,
      link: entryUrl(release),
      categories: release.data.tags.map((tag) => tag.label),
      customData: release.data.author?.name
        ? `<dc:creator>${escapeXml(release.data.author.name)}</dc:creator>`
        : undefined,
    })),
  });
};
