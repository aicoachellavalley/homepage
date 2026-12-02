#!/usr/bin/env node
/**
 * check-pricing.mjs — fails the build if any surface disagrees with the single
 * source (src/data/pricing.json). Pricing is live commercial copy; silent drift
 * between the storefront, its JSON-LD offers, and llms.txt is how a wrong
 * number reaches a buyer. Runs in `prebuild`.
 */
import { readFileSync, readdirSync } from 'node:fs';
const pricing = JSON.parse(readFileSync(new URL('../src/data/pricing.json', import.meta.url)));
const gar = readFileSync(new URL('../src/pages/get-agent-ready.astro', import.meta.url), 'utf8');
const errs = [];

const page = (f) => readFileSync(new URL(`../src/pages/${f}`, import.meta.url), 'utf8');

/* THREE SERVICE LINES, FIVE OFFERS (founder brief 2026-12-01).
 * `tiers` is the Get Agent Ready ladder plus Consulting; `business_hub` is
 * ChatGPT Business Hub, a separate line kept in its own array so its $500 can
 * never be folded into Agent Ready. These rules keep a free self-serve option
 * from reading as a paid service, keep the two $500 offers separate, and hold
 * the Business Hub offer to what the brief requires: OpenAI's names, no
 * affiliation, claiming is free, eligibility confirmed before payment, and no
 * promise of visibility, recommendations, rankings or approval. */
const KINDS = new Set(['free', 'free-self-serve', 'paid', 'scoped']);
const hub = pricing.business_hub ?? [];
const allOffers = [...pricing.tiers, ...hub];
const lineOf = new Map();
if (!hub.length) errs.push('pricing.json has no business_hub offers');
for (const l of pricing.lines ?? []) for (const id of l.offers) {
  if (lineOf.has(id)) errs.push(`${id} is listed in two service lines`);
  if (!allOffers.some((t) => t.id === id)) errs.push(`service line ${l.id} lists ${id}, which pricing.json does not define`);
  lineOf.set(id, l.id);
}
for (const t of allOffers) {
  if (lineOf.get(t.id) !== t.line) errs.push(`${t.id}: line "${t.line}" does not match pricing.json lines`);
  if (!KINDS.has(t.kind)) errs.push(`${t.id}: kind "${t.kind}" is not one of ${[...KINDS].join(', ')}`);
  const priced = (t.onetime || 0) + (t.annual || 0) + (t.setup || 0) > 0;
  if (t.kind === 'paid' && !priced) errs.push(`${t.id} is labeled paid but has no price`);
  if (t.kind !== 'paid' && priced) errs.push(`${t.id} has a price but is not labeled paid`);
  if (String(t.kind).startsWith('free') && t.price_amount !== 'Free') errs.push(`${t.id} is free but its price label says "${t.price_amount}"`);
}
for (const t of hub) {
  if (t.line !== 'business-hub') errs.push(`${t.id} sits in business_hub but names line "${t.line}"`);
  if (!/not affiliated with OpenAI/.test(t.llms)) errs.push(`${t.id}: must say AICV is not affiliated with OpenAI`);
  if (!/[Cc]laiming is free/.test(t.llms)) errs.push(`${t.id}: must say claiming is free`);
  if (t.kind === 'paid') {
    if (t.eligibility_check_first !== true) errs.push(`${t.id}: paid Business Hub setup must confirm eligibility before payment`);
    if (t.url) errs.push(`${t.id}: a public checkout link lets a buyer pay before eligibility is confirmed`);
    if (!/eligibility before payment/.test(t.llms)) errs.push(`${t.id}: llms must say AICV confirms eligibility before payment`);
  }
}
// Never a bundle or a discount. "never bundled" is the one legitimate carrier.
const pricingText = allOffers.map((t) => `${t.name} ${t.blurb} ${t.llms} ${t.price_main} ${t.price_sub ?? ''}`).join('\n');
if (/bundl|discount|package deal|save \$|both for/i.test(pricingText.replace(/never bundled/gi, ''))) errs.push('pricing.json describes a bundle or discount: the two $500 offers stay separate');
// The homepage's Get Agent Ready Service carries only its own line's offers.
if (!/lineOffers\('get-agent-ready'\)/.test(page('index.astro'))) errs.push('index.astro: the Get Agent Ready Service must map only the get-agent-ready line');

// Business Hub page: prices only from pricing.json, required disclosures, no promised outcome.
const bh = page('chatgpt-business-hub.astro');
if (!/from '\.\.\/data\/pricing\.json'/.test(bh)) errs.push('chatgpt-business-hub.astro must read its prices from pricing.json');
if (/\$\d/.test(bh)) errs.push('chatgpt-business-hub.astro hard-codes a dollar figure; use pricing.json');
for (const [label, re] of [['not affiliated with OpenAI', /not affiliated with OpenAI/], ['claiming is free', /[Cc]laiming is free/], ['eligibility before payment', /eligibility (?:first|before you pay|confirmed before payment)/]]) {
  if (!re.test(bh)) errs.push(`chatgpt-business-hub.astro must say: ${label}`);
}
if (/\b(?:we|AICV)\s+(?:can\s+|will\s+)?(?:guarantee|ensure|get you)\b/i.test(bh)) errs.push('chatgpt-business-hub.astro promises an outcome OpenAI controls');

// Retired offers must not return on any surface that describes what AICV sells.
// The pre-2026-12-01 Business Hub "$500 audit & review" is retired with them.
for (const f of ['get-agent-ready.astro', 'chatgpt-business-hub.astro', 'about.astro', 'minimum-viable-agent.astro', 'llms.txt.ts', 'terms.astro']) {
  if (/Agent Ready (?:Business|Premium)|Business and Premium|\$(?:2,500|10,000|1,000|5,000)\b|Audit (?:&|&amp;|and) Review|\$500 audit/i.test(page(f))) errs.push(`${f} still names a retired tier or its price`);
}

// JSON-LD offer prices must match the source's numeric fields.
const expected = new Set();
for (const t of allOffers) {
  for (const v of [t.setup, t.annual, t.onetime]) if (v > 0) expected.add(`${v}.00`);
}
expected.add('0.00');
const found = new Set([...(gar + bh).matchAll(/"price":\s*"([\d.]+)"/g)].map((m) => m[1]));
for (const f of found) if (!expected.has(f)) errs.push(`JSON-LD price ${f} is not in pricing.json`);

/* VALUE SET for literal dollar figures on the offer surfaces: any "$N" still
 * written into one of these pages must be a price pricing.json defines (or $0).
 * It allows the legitimate "$500" in terms and card copy and fails a typo or a
 * stale figure. Measured at introduction against origin/main a7ffb4d: exactly
 * one survivor, get-agent-ready.astro's "priceRange": "$0 - $15,000+", fixed in
 * the same change. action-pilot.astro is deliberately OUT: its $3/$30/$33 are a
 * mock booking demo's fictional quotes, not AICV offers. */
const allowedDollars = new Set(['0', ...allOffers.flatMap((t) => [t.setup, t.annual, t.onetime]).filter((v) => v > 0).map(String)]);
for (const f of ['get-agent-ready.astro', 'chatgpt-business-hub.astro', 'about.astro', 'how-we-do-this.astro', 'minimum-viable-agent.astro', 'desks/[desk]/[record].astro', 'desks/join.astro', 'contact.astro', 'index.astro', 'terms.astro', 'llms.txt.ts']) {
  for (const m of page(f).matchAll(/\$(\d{1,3}(?:,\d{3})+|\d+)/g)) {
    const v = m[1].replace(/,/g, '');
    if (!allowedDollars.has(v)) errs.push(`${f}: "$${m[1]}" is not a price in pricing.json`);
  }
}

// The retired diagnostic name must never come back on an agent-facing surface.
const llms = readFileSync(new URL('../src/pages/llms.txt.ts', import.meta.url), 'utf8');
if (/\bAIO\b/.test(llms)) errs.push('llms.txt still says "AIO" — retired vocabulary');

/* AICV IS NOT A NONPROFIT — DESERT COMMUNITY FOUNDATION IS.
 * On .com, AICV is a product and service of SunshineFM LLC. The 501(c)(3)
 * belongs to DCF and never to AICV, and the fiscal sponsorship belongs to the
 * aicoachellavalley.org project — not to AICV as a whole, and not to anything
 * on this domain. Agent-facing surfaces asserted otherwise in 28 places until
 * the 2026-08-07 deletion pass. This gate is what stops them coming back.
 *
 * CORRECTED 2026-08-11. This header used to open "AICV is a fiscally sponsored
 * project of DCF" — itself the exact unqualified claim the ruling removes, sat
 * in the source of the gate meant to police it. A gate is not exempt from the
 * canon it enforces just because comments do not render.
 *
 * Method: neutralise the legitimate carriers FIRST — the phrasings where
 * "nonprofit" correctly attaches to DCF or to a third party — then match what
 * is left. A bare AICV-near-nonprofit proximity rule would fail the build on
 * the canonical fiscal-sponsorship string itself, which puts those two words
 * eleven apart and is CORRECT. Strip, then match. */
/* CARRIERS[0] IS DEAD BY RULING (founder ruling 2026-08-11), NOT DEAD CODE.
 * It was annotated "the locked string" — the one phrasing whose presence was
 * mandatory-adjacent, protected from the sweep because it attaches to DCF and
 * not to AICV. The 2026-08-11 ruling retires fiscal-sponsorship framing from
 * .com entirely: correctly scoped is no longer sufficient grounds to keep it,
 * because .com is a commercial surface owned by SunshineFM LLC and does not
 * carry .org's arrangement even accurately. Measured at ruling time: zero
 * matches for all three carriers across all ten identity surfaces, so the
 * stripping pass is a no-op today.
 * KEPT DELIBERATELY. A carrier that matches nothing costs one regex and makes
 * the gate WRONG in exactly one direction if deleted: a future surface that
 * legitimately quotes DCF's own 501(c)(3) status — the DCF node's text, a
 * report discussing the foundation as a subject — would trip zero-tolerance
 * and fail the build on a true third-party fact. The array is the gate's
 * definition of "legitimate", not a whitelist of strings we intend to ship. */
const CARRIERS = [
  /501\(c\)\(3\) nonprofit organization/gi, // attaches to DCF — dead by ruling 2026-08-11, kept as a third-party carrier
  /nonprofit organizations/gi,              // third parties, plural
  /community nonprofits/gi,
];
/* ZERO TOLERANCE, not noun enumeration (hardened 2026-08-08).
 * The previous gate listed seven prose patterns. README.md's "nonprofit face"
 * fired NONE of them — the list anticipated site/summary/address/platform/
 * mission and never "face", and would not have anticipated arm, wing or side
 * either. Enumeration cannot win that race.
 * On an identity surface there is no legitimate reason to say "nonprofit" at
 * all except through a CARRIER above, so after stripping carriers ANY survivor
 * is a defect. Measured at hardening time: exactly the two live defects, zero
 * false positives across all ten surfaces. */
const NONPROFIT = /non-?profit/gi;

/* Structural pass — JSON predicates with a KEY/VALUE PAIR, never a sentence.
 * `"type": "Nonprofit"` asserts precisely what "AICV is a nonprofit" asserts,
 * in a grammar no prose regex models; the two tokens also sit on different
 * lines, so line-based greps miss them for a second, unrelated reason. Zero
 * tolerance already catches it in raw text — this pass exists to LOCATE it
 * ("_meta.publisher.type") instead of reporting an unplaced hit. */
const jsonNonprofitPaths = (text) => {
  let doc;
  try { doc = JSON.parse(text); } catch { return []; }
  const out = [];
  (function walkValue(node, path) {
    if (Array.isArray(node)) node.forEach((v, i) => walkValue(v, `${path}[${i}]`));
    else if (node && typeof node === 'object')
      for (const [k, v] of Object.entries(node)) walkValue(v, `${path}.${k}`);
    else if (typeof node === 'string' && /^\s*non-?profit\s*$/i.test(node)) out.push(path);
  })(doc, '');
  return out;
};

/* IDENTITY SURFACES — the test is NOT "is this machine-readable" but "can an
 * agent read this and conclude AICV is a nonprofit". The repo is PUBLIC and the
 * MCP desk fetches from its raw.githubusercontent.com URLs, so README.md and
 * CLAUDE.md qualify alongside the .well-known tree. The whole tree is globbed,
 * not listed, so a new discovery file is covered the day it lands.
 *
 * DELIBERATELY OUT: STATE.md and this file. Both DESCRIBE the rule and so
 * necessarily contain the forbidden word. A gate that forbids a word cannot
 * police the log documenting the policy, or its own source.
 *
 * STILL OUT: the .astro pages under src/pages, and the stated reason has
 * changed (2026-08-11). It used to read "DEFERRED, not rejected ...
 * get-agent-ready.astro carries the FAQ header 'Is AICV a nonprofit?' — a
 * question, not a claim — which needs its own ruling first". That FAQ no
 * longer exists; the answer there now names SunshineFM LLC outright, so the
 * cited blocker is gone.
 *
 * They stay out for a DIFFERENT and permanent reason, measured rather than
 * assumed: running this gate's own carrier-stripping over src/pages yields
 * NINE survivors, all legitimate — cvep-what-happened.astro (3), where CVEP's
 * 501(c)(3) status is third-party historical fact the phrasing "501(c)(3)
 * nonprofit regional economic development organization" splits so CARRIERS[0]
 * cannot reach it, and the `nonprofit` category key and label in
 * nodes/[slug].astro and nodes/category/[category].astro (3 each), which are
 * taxonomy, not assertions about AICV. Zero tolerance is the right rule for
 * discovery files that describe the publisher and the wrong rule for pages
 * that render a corpus about other organizations. Adding src/pages would fail
 * the build on true statements. */
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(new URL(`${e.name}/`, dir)) : [new URL(e.name, dir)]);

const identitySurfaces = [
  new URL('../src/pages/llms.txt.ts', import.meta.url),
  new URL('../README.md', import.meta.url),
  new URL('../CLAUDE.md', import.meta.url),
  new URL('../public/robots.txt', import.meta.url),
  ...walk(new URL('../public/.well-known/', import.meta.url)),
];

const repoRoot = new URL('../', import.meta.url).pathname;
for (const url of identitySurfaces) {
  const raw = readFileSync(url, 'utf8');
  const survivors = CARRIERS.reduce((s, c) => s.replace(c, ''), raw).match(NONPROFIT);
  if (!survivors) continue;
  const paths = jsonNonprofitPaths(raw);
  const rel = url.pathname.startsWith(repoRoot) ? url.pathname.slice(repoRoot.length) : url.pathname;
  errs.push(`${rel} calls AICV a nonprofit — ${survivors.length} occurrence(s) survive `
    + `carrier-stripping${paths.length ? ` (JSON value at ${paths.join(', ')})` : ''}`);
}

if (errs.length) { console.error('PRICING CHECK FAILED:\n  ' + errs.join('\n  ')); process.exit(1); }
console.log(`pricing check ok — ${allOffers.length} offers in ${(pricing.lines ?? []).length} service lines, JSON-LD and page prices consistent, ${identitySurfaces.length} identity surfaces clean`);
