/**
 * MDX components for docs, guides, API pages, release notes and support articles.
 *
 * They are passed to every page through `<Content components={components} />`, so they
 * work without an import. You can also import them explicitly at the top of a file,
 * which keeps it self-describing in Outstatic's MDX block:
 *
 *   import { Callout, Steps, Step } from '@/components/mdx';
 */
import ApiEndpoint from './ApiEndpoint.astro';
import Badge from './Badge.astro';
import Callout from './Callout.astro';
import Card from './Card.astro';
import CardGrid from './CardGrid.astro';
import H2 from './H2.astro';
import H3 from './H3.astro';
import Step from './Step.astro';
import Steps from './Steps.astro';
import Tab from './Tab.astro';
import Table from './Table.astro';
import Tabs from './Tabs.astro';

export { ApiEndpoint, Badge, Callout, Card, CardGrid, Step, Steps, Tab, Tabs };

export const mdxComponents = { ApiEndpoint, Badge, Callout, Card, CardGrid, Step, Steps, Tab, Tabs };

/** Replacements for plain Markdown elements: scrollable tables and linkable headings. */
export const elementComponents = { table: Table, h2: H2, h3: H3 };

/** Everything a page passes to `<Content components={…} />`. */
export const components = { ...mdxComponents, ...elementComponents };
