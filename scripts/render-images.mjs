#!/usr/bin/env node
/**
 * Renders public/images/og-default.svg to og-default.png (1200×630), the social card
 * image for every page. Most social networks don't accept SVG for og:image.
 *
 * Only needed if you edit the SVG.
 *
 *   npm run images
 */
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = fileURLToPath(new URL('../public/images/', import.meta.url));
const input = join(dir, 'og-default.svg');
const output = join(dir, 'og-default.png');

// Render at 2× and downscale for smoother edges.
const { size } = await sharp(input, { density: 144 })
  .resize(1200, 630)
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .toFile(output);
console.log(`og-default.svg -> og-default.png (${Math.round(size / 1024)} KB)`);
