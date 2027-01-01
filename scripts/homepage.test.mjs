import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const page = read('../src/pages/index.astro');
const nav = read('../src/components/CommercialNav.astro');

test('homepage leads with the commercial question and two visible service choices', () => {
  assert.match(page, /Your future customers will have AI assistants\./);
  assert.match(page, /Is your business ready\?/);
  assert.match(page, /Accuracy\. Accessibility\. Assistance\./);
  assert.equal([...page.matchAll(/<article class="home-service /g)].length, 2);
  for (const label of ['Get Agent Ready', 'ChatGPT Business Hub']) assert.ok(page.includes(label));
  assert.match(page, /href="\/get-agent-ready\/#diagnostic"/);
  assert.match(page, /href="\/chatgpt-business-hub\/#aicv-setup"/);
  assert.match(page, /href="\/contact\/#agent-ready"/);
  assert.match(page, /href="\/contact\/#business-hub"/);
  assert.doesNotMatch(page, /consulting|home-consulting/i);
  assert.doesNotMatch(page, /Stripe|<form|onclick=|\bAmy\b|PreShift|Team Retreat/);
});

test('primary navigation is commercial and the archive is in the footer', () => {
  assert.deepEqual([...nav.matchAll(/\['[^']+', '([^']+)'\]/g)].map(m => m[1]),
    ['Services', 'About', 'Contact']);
  assert.doesNotMatch(nav, /Research Archive|\/nodes|\/desks/);
  assert.match(read('../src/components/Footer.astro'), /href: '\/research-archive\/', label: 'Research Archive'/);
  assert.match(read('../src/components/Footer.astro'), /foot-cities-label">Coachella Valley cities/);
  assert.match(read('../src/components/Footer.astro'), /© <span data-copyright-year>\{new Intl\.DateTimeFormat\(.*?year: .numeric.*?\.format\(new Date\(\)\)\}<\/span> AICV/);
  assert.doesNotMatch(read('../src/components/Footer.astro'), /foot-cities-label">Nine incorporated cities/);
});

test('commercial site explains local services and makes no public report commitment', () => {
  assert.match(page, /We help Coachella Valley businesses get found by AI assistants/);
  const legacy = read('../src/pages/agent-visibility.astro');
  assert.match(legacy, /robots="noindex, follow"/);
  assert.doesNotMatch(page + nav + legacy, /Agent Visibility Report|#agent-visibility|findings will be published/);
  for (const content of [legacy, read('../src/pages/research-archive.astro'), read('../src/pages/desks/index.astro')]) {
    assert.ok(content.includes('href="/get-agent-ready/#diagnostic"'));
  }
});
