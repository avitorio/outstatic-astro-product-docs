#!/usr/bin/env node
/**
 * Regenerates outstatic/content/metadata.json from the Markdown/MDX files of every
 * collection listed in outstatic/content/collections.json, in the same format as the
 * "Rebuild metadata" action in the Outstatic dashboard. Optional: the site itself
 * reads the Markdown/MDX files directly and never needs this file.
 *
 * Each .md/.mdx/.mdoc file in a collection folder becomes one entry with:
 *   - its frontmatter fields,
 *   - `slug` (from frontmatter, or the file name) and `collection` (the folder name),
 *   - `__outstatic.hash`:   MurmurHash3 (x86, 32-bit, seed 0) of the file's text,
 *   - `__outstatic.commit`: the file's git blob SHA-1 (what `git hash-object <file>` prints),
 *   - `__outstatic.path`:   the file's path in the repository, e.g. outstatic/content/docs/quickstart.mdx.
 *     (In a monorepo the dashboard strips the project folder, which leaves a leading "/";
 *     this script assumes the site is at the repository root, like this template.)
 * Entries are sorted by path and keys alphabetically, with a 2-space indent.
 *
 * `generated` only changes when the metadata does, so running the script twice is a no-op.
 * Supports the YAML that Outstatic writes in frontmatter (scalars, nested maps, lists).
 * No dependencies.
 *
 *   npm run metadata             # update metadata.json
 *   npm run metadata -- --check  # exit with code 1 if metadata.json is out of date
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const contentDir = 'outstatic/content';
const metadataPath = join(root, contentDir, 'metadata.json');
const checkOnly = process.argv.includes('--check');

// ---------------------------------------------------------------------------
// MurmurHash3, ported from the `imurmurhash` package that Outstatic uses
// (`MurmurHash3(text).result()`). Operates on UTF-16 code units like the original.
// ---------------------------------------------------------------------------
function murmurHash3(key) {
  let length = key.length;
  const total = length;
  let h1 = 0;
  let k1 = 0;
  let i = 0;
  let top;

  k1 ^= length > i ? key.charCodeAt(i++) & 0xffff : 0;
  k1 ^= length > i ? (key.charCodeAt(i++) & 0xffff) << 8 : 0;
  k1 ^= length > i ? (key.charCodeAt(i++) & 0xffff) << 16 : 0;
  k1 ^= length > i ? (key.charCodeAt(i) & 0xff) << 24 : 0;
  k1 ^= length > i ? (key.charCodeAt(i++) & 0xff00) >> 8 : 0;

  const rem = length & 3;
  length -= rem;

  if (length > 0) {
    while (true) {
      k1 = (k1 * 0x2d51 + (k1 & 0xffff) * 0xcc9e0000) & 0xffffffff;
      k1 = (k1 << 15) | (k1 >>> 17);
      k1 = (k1 * 0x3593 + (k1 & 0xffff) * 0x1b870000) & 0xffffffff;
      h1 ^= k1;
      h1 = (h1 << 13) | (h1 >>> 19);
      h1 = (h1 * 5 + 0xe6546b64) & 0xffffffff;
      if (i >= length) break;
      k1 =
        (key.charCodeAt(i++) & 0xffff) ^
        ((key.charCodeAt(i++) & 0xffff) << 8) ^
        ((key.charCodeAt(i++) & 0xffff) << 16);
      top = key.charCodeAt(i++);
      k1 ^= ((top & 0xff) << 24) ^ ((top & 0xff00) >> 8);
    }
    k1 = 0;
    if (rem >= 3) k1 ^= (key.charCodeAt(i + 2) & 0xffff) << 16;
    if (rem >= 2) k1 ^= (key.charCodeAt(i + 1) & 0xffff) << 8;
    if (rem >= 1) k1 ^= key.charCodeAt(i) & 0xffff;
  }

  if (k1 > 0) {
    k1 = (k1 * 0x2d51 + (k1 & 0xffff) * 0xcc9e0000) & 0xffffffff;
    k1 = (k1 << 15) | (k1 >>> 17);
    k1 = (k1 * 0x3593 + (k1 & 0xffff) * 0x1b870000) & 0xffffffff;
    h1 ^= k1;
  }
  h1 ^= total;
  h1 ^= h1 >>> 16;
  h1 = (h1 * 0xca6b + (h1 & 0xffff) * 0x85eb0000) & 0xffffffff;
  h1 ^= h1 >>> 13;
  h1 = (h1 * 0xae35 + (h1 & 0xffff) * 0xc2b20000) & 0xffffffff;
  h1 ^= h1 >>> 16;
  return h1 >>> 0;
}

/** Git's object id for a file: sha1("blob <size>\0<content>"). */
function gitBlobSha(buffer) {
  return createHash('sha1').update(`blob ${buffer.length}\0`).update(buffer).digest('hex');
}

// ---------------------------------------------------------------------------
// Deterministic JSON, matching json-stable-stringify(value, { space: 2 }).
// ---------------------------------------------------------------------------
function stableStringify(value, indent = '') {
  if (value && typeof value.toJSON === 'function') value = value.toJSON();
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  const inner = `${indent}  `;
  if (Array.isArray(value)) {
    const items = value.map((item) => `\n${inner}${stableStringify(item, inner) ?? 'null'}`);
    return `[${items.join(',')}\n${indent}]`;
  }
  const items = Object.keys(value)
    .sort()
    .filter((key) => value[key] !== undefined)
    .map((key) => `\n${inner}${JSON.stringify(key)}: ${stableStringify(value[key], inner)}`);
  return `{${items.join(',')}\n${indent}}`;
}

// ---------------------------------------------------------------------------
// Minimal YAML reader for the frontmatter Outstatic writes: nested block maps and
// lists, quoted and plain scalars, dates and empty [] / {}. Anything else (block
// scalars, anchors, multi-line strings…) stops the script with a clear error.
// ---------------------------------------------------------------------------
const KEY = /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s"'#][^:#]*?)\s*:(?:\s+(.*))?$/;
const DATE = /^\d{4}-\d\d-\d\d$/;
const DATETIME = /^(\d{4}-\d\d-\d\d)(?:[Tt]|[ \t]+)(\d\d?:\d\d:\d\d(?:\.\d+)?)[ \t]*(Z|[-+]\d\d:?\d\d)?$/;

function parseYaml(source, file) {
  const lines = source
    .split(/\r?\n/)
    // +2: line 1 of the file is the opening "---".
    .map((text, index) => ({ text, line: index + 2, indent: text.search(/\S/) }))
    .filter(({ text, indent }) => indent >= 0 && !text.trimStart().startsWith('#'));
  let pos = 0;

  const fail = ({ line, text }) => {
    throw new Error(
      `Unsupported YAML in ${file}, line ${line}: ${text.trim()}\n` +
        'Use "Rebuild metadata" in the Outstatic dashboard for frontmatter this script cannot read.',
    );
  };
  const isItem = (entry, indent) => /^-(\s|$)/.test(entry.text.slice(indent));

  function scalar(raw, entry) {
    const text = raw.trim();
    if (text.startsWith('"')) {
      const match = text.match(/^"((?:[^"\\]|\\.)*)"\s*(#.*)?$/);
      if (!match) fail(entry);
      try {
        return JSON.parse(`"${match[1].replace(/\\\//g, '/')}"`);
      } catch {
        fail(entry);
      }
    }
    if (text.startsWith("'")) {
      const match = text.match(/^'((?:[^']|'')*)'\s*(#.*)?$/);
      if (!match) fail(entry);
      return match[1].replace(/''/g, "'");
    }
    const plain = text.replace(/\s+#.*$/, '');
    if (/^[|>&*!%@`]/.test(plain) || /^[[{]./.test(plain)) fail(entry);
    if (plain === '' || plain === '~' || plain === 'null') return null;
    if (plain === 'true' || plain === 'false') return plain === 'true';
    if (plain === '[]') return [];
    if (plain === '{}') return {};
    if (/^[-+]?(\d+|\d*\.\d+)([eE][-+]?\d+)?$/.test(plain)) return Number(plain);
    if (DATE.test(plain)) return new Date(`${plain}T00:00:00Z`);
    const datetime = plain.match(DATETIME);
    if (datetime) {
      const [, day, time, zone = 'Z'] = datetime;
      const date = new Date(`${day}T${time.padStart(8, '0')}${zone}`);
      if (!Number.isNaN(date.valueOf())) return date;
    }
    return plain;
  }

  function block(indent) {
    return isItem(lines[pos], indent) ? sequence(indent) : mapping(indent);
  }

  function valueAfterKey(rest, entry) {
    if (rest !== undefined && rest.trim() !== '') return scalar(rest, entry);
    const next = lines[pos];
    const nested = next && (next.indent > entry.indent || (next.indent === entry.indent && isItem(next, entry.indent)));
    return nested ? block(next.indent) : null;
  }

  function mapping(indent) {
    const object = {};
    while (pos < lines.length && lines[pos].indent === indent && !isItem(lines[pos], indent)) {
      const entry = lines[pos];
      const match = entry.text.slice(indent).match(KEY);
      if (!match) fail(entry);
      pos++;
      object[String(scalar(match[1], entry))] = valueAfterKey(match[2], entry);
    }
    return object;
  }

  function sequence(indent) {
    const list = [];
    while (pos < lines.length && lines[pos].indent === indent && isItem(lines[pos], indent)) {
      const entry = lines[pos];
      const rest = entry.text.slice(indent + 1);
      const content = rest.trim();
      if (content === '') {
        pos++;
        list.push(valueAfterKey('', entry));
      } else if (KEY.test(content)) {
        // "- key: value" starts a map whose keys line up with "key".
        const itemIndent = indent + 1 + rest.search(/\S/);
        lines[pos] = { ...entry, text: ' '.repeat(itemIndent) + content, indent: itemIndent };
        list.push(mapping(itemIndent));
      } else {
        pos++;
        list.push(scalar(content, entry));
      }
    }
    return list;
  }

  if (lines.length === 0) return {};
  const result = block(lines[0].indent);
  if (pos < lines.length) fail(lines[pos]);
  return result;
}

function readFrontmatter(text, file) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  return match ? parseYaml(match[1], file) : {};
}

// ---------------------------------------------------------------------------
// Build the metadata the way the dashboard's "Rebuild metadata" does.
// ---------------------------------------------------------------------------
const collections = JSON.parse(readFileSync(join(root, contentDir, 'collections.json'), 'utf8'));
const metadata = [];

for (const collection of collections) {
  const folder = join(root, collection.path);
  if (!existsSync(folder)) continue;
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (!entry.isFile() || !/\.md(x|oc)?$/.test(entry.name)) continue;
    const repoPath = posix.join(collection.path, entry.name);
    const buffer = readFileSync(join(folder, entry.name));
    const text = buffer.toString('utf8');
    const frontmatter = readFrontmatter(text, repoPath);
    metadata.push({
      ...frontmatter,
      slug: frontmatter.slug ?? basename(entry.name).replace(/\.(md|mdoc|mdx)$/, ''),
      collection: repoPath.split('/').slice(-2, -1)[0],
      __outstatic: {
        commit: gitBlobSha(buffer),
        hash: `${murmurHash3(text)}`,
        path: repoPath,
      },
    });
  }
}

metadata.sort((a, b) => (a.__outstatic.path < b.__outstatic.path ? -1 : a.__outstatic.path > b.__outstatic.path ? 1 : 0));

const existing = existsSync(metadataPath) ? JSON.parse(readFileSync(metadataPath, 'utf8')) : undefined;
const unchanged =
  existing !== undefined &&
  existing.commit === '' &&
  stableStringify(existing.metadata) === stableStringify(metadata);

if (unchanged) {
  console.log(`metadata.json is up to date (${metadata.length} entries).`);
} else if (checkOnly) {
  console.error('metadata.json is out of date. Run `npm run metadata` to update it.');
  process.exit(1);
} else {
  // A full rebuild in the dashboard also writes an empty top-level commit.
  const output = { commit: '', generated: new Date().toUTCString(), metadata };
  writeFileSync(metadataPath, stableStringify(output));
  console.log(`Wrote ${posix.join(contentDir, 'metadata.json')} (${metadata.length} entries).`);
}
