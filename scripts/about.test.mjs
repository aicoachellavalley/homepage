import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const org = JSON.parse(read('../src/data/org.json'));
const page = read('../src/pages/about.astro');
const pageDates = JSON.parse(read('../src/data/page-dates.json'));
const sitemap = read('../src/pages/sitemap.xml.ts');

/* /about/ renders identity from org.json; index.astro and get-agent-ready.astro
 * still carry the same facts as JSON-LD literals. Until those pages read the
 * file too, this is what stops the visible page and the structured data from
 * disagreeing about who AICV is. */
for (const file of ['index.astro', 'get-agent-ready.astro']) {
  test(`${file} Organization JSON-LD agrees with org.json`, () => {
    const src = read(`../src/pages/${file}`);
    assert.ok(src.includes(`"foundingDate": "${org.foundingDate}"`), 'foundingDate');
    assert.ok(src.includes(`"name": "${org.founder.name}"`), 'founder');
    assert.ok(src.includes(`"email": "${org.email}"`), 'email');
    assert.ok(src.includes(`"streetAddress": "${org.headquarters.streetAddress}"`), 'streetAddress');
    assert.ok(src.includes(`"name": "${org.sponsor.name}"`), 'sponsor');
    assert.doesNotMatch(src, /SunshineFM|#llc/, 'no former owner');
  });
}

test('one Organization description, read from org.json by every page that states it', () => {
  assert.match(org.description, /decision engine/);
  for (const file of ['index.astro', 'get-agent-ready.astro', 'about.astro']) {
    const src = read(`../src/pages/${file}`);
    assert.match(src, /"description": org\.description/, file);
    assert.doesNotMatch(src, /intelligence network AI uses to evaluate/, file);
  }
});

test('llms.txt and the footer carry the decision-engine identity', () => {
  assert.match(read('../src/pages/llms.txt.ts'), /> \$\{org\.description\}/);
  assert.match(read('../src/components/Footer.astro'), /Decision Engine · Est\. 2025/);
});

test('about page is dated and sitemapped from the single date source', () => {
  assert.match(pageDates['/about/'], /^\d{4}-\d{2}-\d{2}$/);
  // The page renders live brief/report counts, so both surfaces take the later
  // of the authored date and the newest counted publication (content-dates.cjs).
  assert.match(sitemap, /aicoachellavalley\.com\/about\/'.*maxDate\(\[pd\['\/about\/'\], countsDate\]\)/);
  assert.match(page, /const dateModified = latest\(\[pageDates\['\/about\/'\], countedSetDate\(briefsData, reportsData\)\]\)/);
  assert.match(page, /"dateModified": dateModified/);
});

test('key facts are a definition list and the FAQ has one source', () => {
  assert.match(page, /<dl class="ab-facts">/);
  assert.match(page, /"mainEntity": faq\.map/);
  assert.match(page, /\{faq\.map\(\(f\) =>/);
});

test('prices come from pricing.json, never a literal', () => {
  const body = page.split('---').slice(2).join('---');
  assert.doesNotMatch(body, /\$\d/, 'no hard-coded dollar figure in the rendered template');
  assert.doesNotMatch(page.match(/const faq = \[[\s\S]*?\n\];/)[0], /\$\d/);
});

test('no unbacked or retired identity claims', () => {
  assert.doesNotMatch(page, /non-?profit|501\(c\)|SunshineFM,? LLC/i);
  assert.match(page, /fiscally sponsored project of \{org\.sponsor\.name\}/);
  assert.equal(org.sponsor.name, 'Desert Community Foundation');
  assert.ok(!('owner' in org));
  assert.ok(!org.sameAs.some((u) => /aicv\.news|aicoachellavalley\.org|beehiiv/.test(u)), 'sameAs is only this organization');
  // Rendered template + FAQ only: the frontmatter comment names these rows to say why they are absent.
  const rendered = page.split('---').slice(2).join('---') + page.match(/const faq = \[[\s\S]*?\n\];/)[0];
  assert.doesNotMatch(rendered, /Notable Clients|Customers Served|Projects Delivered|founding member/i);
  assert.doesNotMatch(page, /\bmeasured\b.*businesses_mapped|businesses_mapped.*\bmeasured\b/);
});
