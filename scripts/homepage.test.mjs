import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const page = read('../src/pages/index.astro');
const nav = read('../src/components/CommercialNav.astro');

test('homepage leads with the commercial question and three visible service choices', () => {
  assert.match(page, /Your future customers will have AI assistants\./);
  assert.match(page, /Is your business ready\?/);
  assert.match(page, /Accuracy\. Accessibility\. Assistance\./);
  assert.equal([...page.matchAll(/<article class="home-service /g)].length, 3);
  for (const label of ['Get Agent Ready', 'Your Business in ChatGPT', 'consulting.name']) assert.ok(page.includes(label));
  assert.match(page, /href="\/get-agent-ready\/#diagnostic"/);
  assert.match(page, /href="\/chatgpt-business-hub\/#aicv-setup"/);
  assert.match(page, /href="\/contact\/#consulting"/);
  assert.doesNotMatch(page, /Stripe|<form|onclick=|\bAmy\b|PreShift|Team Retreat/);
});

test('primary navigation is commercial and the archive is in the footer', () => {
  assert.deepEqual([...nav.matchAll(/\['[^']+', '([^']+)'\]/g)].map(m => m[1]),
    ['Services', 'Agent Visibility', 'About', 'Contact']);
  assert.doesNotMatch(nav, /Research Archive|\/nodes|\/desks/);
  assert.match(read('../src/components/Footer.astro'), /href: '\/research-archive\/', label: 'Research Archive'/);
});

test('report is reserved without findings, a publication schedule, or a live findings link', () => {
  assert.match(page, /<h2>The Agent Visibility Report<\/h2>/);
  assert.doesNotMatch(page, /href="\/agent-visibility\/|Explore the latest findings|published monthly/);
  const report = read('../src/pages/agent-visibility.astro');
  assert.match(report, /robots="noindex, follow"/);
  assert.match(report, /Inclusion and findings are independent of payments/);
  assert.doesNotMatch(report, /most recommended business is|the best|every month/);
});
