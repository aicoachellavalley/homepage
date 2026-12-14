import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const about = read('../src/pages/about.astro');
const org = JSON.parse(read('../src/data/org.json'));
const dates = JSON.parse(read('../src/data/page-dates.json'));

test('visible and machine-readable identity originate from the same organization record', () => {
  assert.match(org.description, /Coachella Valley businesses prepare for AI assistants and agents/);
  assert.doesNotMatch(org.description, /decision engine|regional intelligence network/);
  assert.equal(org.owner, 'SunshineFM LLC');
  assert.equal(org.founder.name, 'Sat Singh');
  assert.equal(org.foundingDate, '2025-01-19');
  assert.match(about, /<p>\{org.description\}<\/p>/);
  for (const path of ['index.astro', 'about.astro', 'llms.txt.ts']) {
    assert.match(read('../src/pages/' + path), /org\.description/);
  }
  for (const field of ['foundingDate', 'email', 'owner']) assert.match(about, new RegExp('org\\.' + field));
  assert.match(about, /streetAddress: hq.streetAddress/);
  assert.match(about, /name: founder.name/);
});

test('About keeps its canonical address, date, key facts, and historical research link', () => {
  assert.match(dates['/about/'], /^\d{4}-\d{2}-\d{2}$/);
  assert.match(about, /org\.url \+ 'about\/'/);
  assert.match(about, /dateModified: pageDates\['\/about\/'\]/);
  assert.match(about, /<dl class="ab-facts">/);
  assert.match(about, /href="\/research-archive\/">Research Archive/);
  assert.match(read('../src/pages/sitemap.xml.ts'), /https:\/\/aicoachellavalley\.com\/about\//);
  assert.doesNotMatch(about, /\$\d|non-?profit|fiscal(ly)? sponsor|Notable Clients|Customers Served|Projects Delivered/i);
});
