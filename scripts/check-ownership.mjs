#!/usr/bin/env node
/**
 * check-ownership.mjs — postbuild. INVERTED 2026-11-28 (founder ruling, clean
 * separation): AICV is solely a fiscally sponsored project of Desert Community
 * Foundation, and no AICV property names SunshineFM as its owner or operator.
 *
 * Until 2026-11-28 this check REQUIRED "A product and service of SunshineFM
 * LLC" in every footer. It now does the opposite, in two parts:
 *
 *   1. NEGATIVE, over everything that ships (every text file in dist/): the
 *      build fails if "SunshineFM" appears in any form (SunshineFM, Sunshine FM,
 *      sunshinefm) outside the short, explicit ALLOWED list below. Each allowance
 *      is a string the founder chose to keep (bio, published research about the
 *      valley company, a link) or an infrastructure hostname — never an
 *      ownership claim. "SunshineFM LLC" is NEVER allowed, except inside a dated
 *      correction notice, which quotes removed wording on purpose (the record of
 *      a fix is not a claim; check-entity.mjs treats notices the same way).
 *      A NEW mention fails until someone adds it here with a reason.
 *   2. POSITIVE, footers: every non-exempt page's <footer> carries the sponsor
 *      line, so deleting it fails the build.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const SPONSOR_LINE = 'A fiscally sponsored project of Desert Community Foundation';
/* aiqna/ carries its own partner chrome (recorded reason, unchanged). */
const EXEMPT_FOOTER = [/^aiqna\//];

const MENTION = /sunshine[\s_-]?fm/gi;
const LLC = /sunshine[\s_-]?fm,?\s+L\.?L\.?C/i;

import { ALLOWED } from './sunshinefm-allowlist.mjs';

const ROOT = new URL('../', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
if (!existsSync(DIST)) { console.error('OWNERSHIP CHECK FAILED: dist/ does not exist — did astro build run?'); process.exit(1); }
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
const TEXT = new Set(['.html', '.txt', '.json', '.xml', '.md', '.webmanifest', '.js', '.css', '']);

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', mdash: '—', ndash: '–', middot: '·', hellip: '…' };
const plain = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
  .replace(/\\(["'])/g, '$1').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ');

/* Dated correction/supersession notices quote removed wording on purpose. */
const notices = [];
for (const feed of ['briefs.json', 'reports.json']) {
  const p = join(DIST, feed);
  if (!existsSync(p)) continue;
  for (const rec of JSON.parse(readFileSync(p, 'utf8'))) {
    for (const key of ['correction', 'supersession']) {
      for (const n of Array.isArray(rec[key]) ? rec[key] : []) if (n && n.summary) notices.push(plain(n.summary));
    }
  }
}

const failures = [];
const allowedHits = new Map();
const files = walk(DIST).filter((f) => TEXT.has(extname(f).toLowerCase()));
for (const file of files) {
  let text = plain(readFileSync(file, 'utf8'));
  for (const n of notices) if (n) text = text.split(n).join(' ');
  if (LLC.test(text)) { failures.push(`${relative(DIST, file)}: names SunshineFM LLC`); continue; }
  for (const [re, why] of ALLOWED) {
    const hits = text.match(re);
    if (hits) { allowedHits.set(why, (allowedHits.get(why) || 0) + hits.length); text = text.replace(re, ' '); }
  }
  const left = text.match(MENTION);
  if (left) {
    const i = text.search(MENTION);
    failures.push(`${relative(DIST, file)}: "${text.slice(Math.max(0, i - 70), i + 50).trim()}"`);
  }
}

const pages = files.filter((p) => p.endsWith('index.html'));
let checked = 0;
for (const p of pages) {
  const rel = relative(DIST, p);
  if (EXEMPT_FOOTER.some((re) => re.test(rel))) continue;
  checked++;
  const footer = readFileSync(p, 'utf8').match(/<footer[\s\S]*?<\/footer>/);
  if (!footer || !footer[0].includes(SPONSOR_LINE)) failures.push(`${rel}: footer lacks "${SPONSOR_LINE}"`);
}

if (failures.length) {
  console.error(`OWNERSHIP CHECK FAILED — ${failures.length} problem(s). AICV is a fiscally sponsored project of Desert Community Foundation; nothing on .com names SunshineFM except the ALLOWED list in this file.\n  `
    + [...new Set(failures)].slice(0, 40).join('\n  '));
  process.exit(1);
}
console.log(`ownership check ok — ${files.length} shipped files: no SunshineFM LLC, no unlisted SunshineFM mention; sponsor line in all ${checked} non-exempt footers`);
for (const [why, n] of allowedHits) console.log(`  allowed (${n}): ${why}`);
