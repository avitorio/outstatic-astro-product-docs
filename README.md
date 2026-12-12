# Outstatic Astro Product Docs

A product documentation starter built with [Astro](https://astro.build) and MDX, with content managed by [Outstatic](https://outstatic.com). It has guides, an API reference, release notes and support articles, plus full-text search.

Outstatic is a Git-based CMS: your content is Markdown/MDX saved in your GitHub repository, with no database. The hosted dashboard at [outstatic.com](https://outstatic.com) edits Markdown in any GitHub repository, and this Astro starter is ready to connect to it.

The sample content documents **Acme Relay**, a fictional webhook delivery API. Replace it with your own product.

## Features

- **Five content areas, five Outstatic collections.** Docs, Guides, API reference, Changelog (release notes) and Support, each with its own fields, sidebar and index page.
- **Docs layout.** Sidebar with sections in the order you choose (a slide-in drawer on mobile), breadcrumbs, "On this page" table of contents with the current section highlighted, previous/next links, last-updated date and an "Edit this page on GitHub" link.
- **Search.** [Pagefind](https://pagefind.app) indexes the built site; a search dialog opens with <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>K</kbd> or <kbd>/</kbd> and is fully keyboard accessible. No external service.
- **MDX components.** Callout, Steps, Tabs (with synced language choice), Badge, Card and CardGrid, ApiEndpoint, plus code blocks with file names and copy buttons, and Markdown tables that scroll on small screens.
- **Release notes.** A changelog with version, date and New/Improved/Fixed/Deprecated tags, and an RSS feed at `/changelog/rss.xml`.
- **Drafts stay private.** Documents with `status: "draft"` are excluded from every page, the sidebar, the search index, the sitemap and the RSS feed.
- **SEO.** Title template, meta descriptions, canonical URLs, Open Graph and Twitter cards, JSON-LD (`WebSite`, `TechArticle`, `BreadcrumbList`), sitemap and robots.txt.
- **Design.** Clean docs typography with a self-hosted font, light and dark mode (follows the system, with a saved toggle and no flash), Tailwind CSS v4. Accessible: skip link, landmarks, `aria-current` in navigation, visible focus states, `prefers-reduced-motion` support, and content that works without JavaScript.
- **Static output.** Astro 7 builds plain HTML into `dist/`, ready for Cloudflare Workers, Cloudflare Pages, Vercel, Netlify or any static host. Only a few small vanilla scripts, no client-side framework.
- **One config file.** Product name, tagline, navigation, sidebar section order, links, version label, announcement banner and edit URL all live in `src/config.ts`.

## Use this template

Click **Use this template** at the top of the [GitHub repository](https://github.com/avitorio/outstatic-astro-product-docs) to create your own copy.

Or clone it and start a fresh history:

```bash
git clone https://github.com/avitorio/outstatic-astro-product-docs.git my-docs
cd my-docs
rm -rf .git
git init
```

Then push it to a new GitHub repository. Outstatic edits content in a GitHub repository, so your copy needs to be on GitHub to connect it.

## Connect to Outstatic

1. Sign in at [outstatic.com](https://outstatic.com) and select a workspace.
2. Click **New Project** and choose **Connect a repository**.
3. Select the GitHub account and the repository you created. The project initially uses the repository's default branch.
4. If the docs live in a subfolder of a monorepo, set that folder (optional).
5. Create the project, then open it to manage your content.

See the [Outstatic documentation](https://outstatic.com/docs) for more.

The dashboard works with the files in `outstatic/`:

| File | Purpose |
| --- | --- |
| `outstatic/config.json` | Media settings: uploads go to `public/images/` and are referenced as `/images/...`. `mdExtension` is `mdx`. |
| `outstatic/content/collections.json` | The five collections: Docs, Guides, API Reference, Changelog and Support. |
| `outstatic/content/<collection>/schema.json` | Each collection's custom fields, with the values for its Select and Tags fields. |
| `outstatic/content/<collection>/*.mdx` | The documents. Frontmatter holds the title, status, dates, author, slug and custom fields. |
| `outstatic/content/metadata.json` | An index of all documents and their frontmatter, maintained by Outstatic. The site itself doesn't read it. |

When you save in the dashboard, the change is committed to your repository. Run `git pull` to get it locally.

**Self-hosting the dashboard (optional).** You can also run the Outstatic dashboard yourself instead of using the hosted one. See [Other frameworks](https://outstatic.com/docs/using-outstatic-for-markdown-content) in the Outstatic docs.

## Run locally

You need Node.js 22.23.4 or newer, the minimum for Astro 7 (see `engines` in `package.json`). `.nvmrc` pins Node 24, so with nvm you can run `nvm use`.

```bash
npm install
npm run dev       # start the dev server at http://localhost:4321
npm run build     # build the site into dist/ and the search index into dist/pagefind/
npm run preview   # serve the built site locally, with search
```

Search needs a build: the index is created by `npm run build`. In `npm run dev` the search dialog opens and explains that search is available after a build.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | `astro build`, then `pagefind --site dist` to index the built pages |
| `npm run preview` | Serve `dist/` locally |
| `npm run check` | Type-check `.astro` and `.ts` files with `astro check` |
| `npm run metadata` | Regenerate `outstatic/content/metadata.json` (optional, see below) |
| `npm run images` | Re-render `public/images/og-default.svg` to PNG (only needed if you edit the SVG) |

## Configure

### Site settings

Everything product-specific is in `src/config.ts`:

- `SITE`: product name, title template, tagline, description, placeholder URL, logo text and badge, version label, language, social image, Twitter handle, `editBaseUrl` and support email.
- `ANNOUNCEMENT`: the optional banner above the header. Set it to `undefined` to hide it.
- `NAV_LINKS`: header navigation (its labels are also used in breadcrumbs and search results).
- `DOCS_SECTIONS`, `API_GROUPS`, `GUIDE_LEVELS`, `SUPPORT_CATEGORIES`: sidebar groups and their order.
- `SOCIAL_LINKS` and `FOOTER_LINKS`: header icons and footer columns. The GitHub link is a placeholder to replace.

`editBaseUrl` is the start of a GitHub edit link, like `https://github.com/your-org/your-repo/edit/main/`. Each page appends its file path, such as `outstatic/content/docs/quickstart.mdx`. Set it to `''` to hide the link.

Colors and fonts live in `src/styles/global.css`. Change `--accent` there to re-theme the whole site. The logo mark is in `src/components/Logo.astro` and `public/favicon.svg`.

### Sections and ordering

Docs pages are grouped by their `section` field and sorted by `order` (lowest first). The order and labels of the sections come from `DOCS_SECTIONS` in `src/config.ts`:

```ts title="src/config.ts"
export const DOCS_SECTIONS = [
  { value: 'getting-started', label: 'Getting started' },
  { value: 'concepts', label: 'Core concepts' },
  // …
];
```

To add a section, add its value to the `section` field in `outstatic/content/docs/schema.json` (or in the dashboard's field settings) and to `DOCS_SECTIONS`. A section that's missing from `DOCS_SECTIONS` still shows up, after the listed ones, under its raw value. API pages (`group`), support articles (`category`) and guides (`difficulty`) work the same way. Previous/next links follow the sidebar order.

### Site URL (optional)

`SITE_URL` only affects absolute URLs: canonical links, Open Graph images, the sitemap, robots.txt and the RSS feed. Pages and links work without it. `src/lib/site-url.ts` uses the first of these that is set:

1. `SITE_URL`
2. `VERCEL_PROJECT_PRODUCTION_URL` (set by Vercel; `https://` is added)
3. `URL` (set by Netlify)
4. `CF_PAGES_URL` (set by Cloudflare Pages; it is the URL of that deployment)
5. `url` in `src/config.ts` (`https://example.com`)

Cloudflare Workers Builds set none of these variables, so on Workers set `SITE_URL` to your `workers.dev` or custom domain to get correct absolute URLs. Set it too whenever you use a custom domain. Copy `.env.example` to `.env` for local builds, or add `SITE_URL` in your host's environment variables, without a trailing slash.

### Media

Images go in `public/images/` and are served from `/images/...`, the same paths `outstatic/config.json` gives Outstatic for uploads. `public/images/og-default.png` (1200×630) is the social card for every page; it's rendered from `og-default.svg` with `npm run images`.

### Drafts and URLs

- `status: "published"` documents are built; `status: "draft"` documents are not. The filters live in `src/lib/content.ts`.
- A document's URL comes from its `slug`, which Outstatic keeps equal to the file name: `outstatic/content/docs/quickstart.mdx` becomes `/docs/quickstart/`.
- When you add a field in Outstatic and want to use it on the site, also add it to the schema in `src/content.config.ts`. Fields that aren't there are ignored.

## Content collections

Every document has `title`, `status`, `publishedAt`, `author` (`name`, `picture`) and `slug`. The custom fields are:

| Collection | Fields | Where it shows |
| --- | --- | --- |
| **Docs** (`docs`) | `description` (Text), `section` (Select), `order` (Number), `seoTitle` (Text, optional), `updatedAt` (Date, optional) | `/docs/` overview, `/docs/<slug>/`, sidebar, search |
| **Guides** (`guides`) | `description` (Text), `difficulty` (Select: beginner, intermediate, advanced), `tags` (Tags), `seoTitle` (Text, optional), `updatedAt` (Date, optional) | `/guides/` grouped by difficulty, `/guides/<slug>/`, search |
| **API Reference** (`api`) | `description` (Text), `group` (Select), `method` (Select: GET, POST, PUT, PATCH, DELETE, optional), `endpoint` (String, optional), `order` (Number), `updatedAt` (Date, optional) | `/api/`, `/api/<slug>/` with the method and path under the title, sidebar with method labels, search |
| **Changelog** (`changelog`) | `version` (String), `description` (Text), `tags` (Tags: new, improved, fixed, deprecated) | `/changelog/`, `/changelog/<slug>/`, `/changelog/rss.xml`, latest three on the home page, search |
| **Support** (`support`) | `description` (Text), `category` (Select), `order` (Number), `updatedAt` (Date, optional) | `/support/` grouped by category, `/support/<slug>/`, four on the home page, search |

"Last updated" shows `updatedAt` when it's set, otherwise `publishedAt`. The sample docs include one draft page (`ordered-delivery`) and one draft release (`event-replay-preview`) to show that drafts never reach the site.

The page [Editing these docs with Outstatic](outstatic/content/docs/editing-these-docs.mdx) explains the same mapping for your editors, on the site itself.

## Writing MDX

Documents are MDX, so they can use the components in `src/components/mdx/`. They're passed to every page, so they work without an import, but importing them at the top keeps a file self-describing:

```mdx
import { Callout, Steps, Step } from '@/components/mdx';

<Callout type="tip" title="Optional title">
Markdown content.
</Callout>
```

| Component | Usage |
| --- | --- |
| `Callout` | `<Callout type="note \| tip \| warning \| danger" title="…">…</Callout>` |
| `Steps` / `Step` | `<Steps><Step title="…">…</Step></Steps>` |
| `Tabs` / `Tab` | `<Tabs label="…" syncKey="language"><Tab label="curl">…</Tab></Tabs>`. Tabs with the same `syncKey` switch together and remember the choice. Keyboard accessible; without JavaScript every panel is shown. |
| `Badge` | `<Badge variant="neutral \| accent \| success \| info \| warning \| danger">…</Badge>` |
| `Card` / `CardGrid` | `<CardGrid><Card title="…" href="…" icon="rocket">…</Card></CardGrid>` |
| `ApiEndpoint` | `<ApiEndpoint method="POST" path="/v1/endpoints/{endpoint_id}" />` |

Leave a blank line after an opening tag and before its closing tag when the content is Markdown (paragraphs, lists or code fences). In plain text, put `{` and `<` inside backticks: MDX reads them as the start of an expression or a tag.

Code fences are highlighted with Shiki in light and dark themes, and every block gets a copy button. Add a file name with `title`:

````md
```ts title="src/config.ts"
export const SITE = { name: 'My Product' };
```
````

## Search

`npm run build` runs `astro build` and then `pagefind --site dist`, which writes the index and a small client to `dist/pagefind/`. The search dialog (`src/components/SearchDialog.astro`) loads that client the first time someone searches, so it adds nothing to page loads.

Only article content is indexed: docs, guides, API pages, release notes and support articles. Their `<article>` element has `data-pagefind-body`, so navigation, footers, index pages and the home page stay out of the index. Code block headers and heading anchors are marked `data-pagefind-ignore`. A result links to the best-matching section of its page, or to the page itself when its title matches.

Search works on the built site: `npm run preview` locally, or any host. Drafts are never built, so they're never indexed.

## Deploy

The site builds to static files in `dist/`. Use `npm run build` as the build command everywhere, not `astro build` on its own, so the search index is built too. Every host needs Node.js 22.23.4 or newer for the build; if a host's default is older, set the `NODE_VERSION` environment variable to `24`.

- **Cloudflare Workers:** the repository includes `wrangler.jsonc`, which serves `dist/` as static assets and returns `404.html` for unknown URLs (no Worker script). Connect the repository in Workers Builds with build command `npm run build` and deploy command `npx wrangler deploy`. Set `SITE_URL` to your `workers.dev` or custom domain, because Workers Builds don't provide a site URL variable.
- **Cloudflare Pages:** connect the repository. Build command `npm run build`, build output directory `dist`.
- **Vercel:** import the repository. Framework preset Astro, build command `npm run build`, output directory `dist`.
- **Netlify:** import the repository. Build command `npm run build`, publish directory `dist`.

Set `SITE_URL` on any host when you use a custom domain (see [Site URL](#site-url-optional)). If your host builds from the repository, each save in Outstatic is a new commit, which starts a new deploy and rebuilds the search index.

A GitHub Actions workflow (`.github/workflows/build.yml`) runs `npm ci`, `npm run check` and `npm run build` on pushes to `main` and on pull requests.

## Metadata (optional)

`outstatic/content/metadata.json` is an index Outstatic maintains when you save in the dashboard. If you add or edit documents outside the dashboard, you can bring it up to date with the dashboard's **Rebuild metadata**, or locally:

```bash
npm run metadata             # regenerate metadata.json for all collections
npm run metadata -- --check  # exit with an error if it is out of date
```

`scripts/rebuild-metadata.mjs` has no dependencies and writes the same format as a full rebuild in the dashboard, for every collection in `collections.json`. Running it twice changes nothing. The site doesn't read this file, so the step is optional.

## Project structure

```text
.
├── .github/workflows/build.yml   # CI: install, type-check and build
├── outstatic/
│   ├── config.json               # Outstatic media settings
│   └── content/
│       ├── collections.json      # the five collections
│       ├── metadata.json         # document index maintained by Outstatic
│       ├── docs/                 # schema.json + *.mdx
│       ├── guides/               # schema.json + *.mdx
│       ├── api/                  # schema.json + *.mdx
│       ├── changelog/            # schema.json + *.mdx
│       └── support/              # schema.json + *.mdx
├── public/
│   ├── favicon.svg
│   └── images/                   # social card, avatars, uploads (served at /images/)
├── scripts/
│   ├── rebuild-metadata.mjs      # optional: regenerate metadata.json
│   └── render-images.mjs         # optional: og-default.svg -> PNG
├── src/
│   ├── components/
│   │   ├── mdx/                  # MDX components + index.ts
│   │   ├── BaseHead.astro        # <head>: SEO, social cards, JSON-LD, theme script
│   │   ├── SearchDialog.astro    # Pagefind search dialog
│   │   ├── Sidebar.astro, NavDrawer.astro, TableOfContents.astro, …
│   ├── layouts/
│   │   ├── BaseLayout.astro      # header, footer, search, mobile drawer
│   │   └── DocsLayout.astro      # sidebar, article, table of contents, prev/next
│   ├── lib/
│   │   ├── content.ts            # published entries, grouping, sidebar, prev/next
│   │   ├── seo.ts                # JSON-LD helpers
│   │   ├── site-url.ts           # SITE_URL fallback chain
│   │   └── shiki-code-block.ts   # code block titles and copy buttons
│   ├── pages/
│   │   ├── index.astro           # home
│   │   ├── 404.astro
│   │   ├── docs/                 # /docs/ and /docs/<slug>/
│   │   ├── guides/               # /guides/ and /guides/<slug>/
│   │   ├── api/                  # /api/ and /api/<slug>/
│   │   ├── changelog/            # /changelog/, /changelog/<slug>/, rss.xml
│   │   ├── support/              # /support/ and /support/<slug>/
│   │   └── robots.txt.ts
│   ├── styles/global.css         # Tailwind, design tokens, prose and component styles
│   ├── config.ts                 # site settings
│   └── content.config.ts         # collections and frontmatter schemas
├── astro.config.mjs
├── wrangler.jsonc                # Cloudflare Workers static assets
├── .env.example
└── package.json
```

## License

[MIT](LICENSE)
