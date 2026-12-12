// @ts-check
import { existsSync } from 'node:fs';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { codeBlock } from './src/lib/shiki-code-block.ts';
import { resolveSiteUrl } from './src/lib/site-url.ts';

// Read SITE_URL from a local .env file when there is one.
// Variables that are already set (for example in your host's settings) take precedence.
if (existsSync('.env')) process.loadEnvFile('.env');

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Only used for absolute URLs (canonical, Open Graph, sitemap, RSS, robots.txt).
  // See src/lib/site-url.ts for the fallback chain.
  site: resolveSiteUrl(process.env),
  trailingSlash: 'always',
  integrations: [mdx(), sitemap({ filter: (page) => !/\/404\/?$/.test(page) })],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      transformers: [codeBlock()],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
