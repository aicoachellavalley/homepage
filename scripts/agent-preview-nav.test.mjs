import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

const navFiles = [
  '../src/pages/briefs/index.astro',
  '../src/pages/briefs/[slug].astro',
  '../src/pages/how-we-do-this.astro',
  '../src/pages/minimum-viable-agent.astro',
  '../src/pages/reports/[slug].astro',
  '../src/pages/nodes/index.astro',
  '../src/pages/nodes/[slug].astro',
  '../src/pages/nodes/category/[category].astro',
  '../src/pages/nodes/city/[city].astro',
];

test('nav links labeled Agent Preview go to the Agent Preview index', () => {
  for (const file of navFiles) {
    const src = read(file);
    const navLinks = [...src.matchAll(/<a\b[^>]*>\s*Agent Preview(?:\s*[→↓])?\s*<\/a>/g)];
    assert.ok(navLinks.length >= 1, `${file} should contain a nav Agent Preview link`);
    for (const [tag] of navLinks) {
      assert.match(tag, /href="\/agent-preview\/"/, `${file}: ${tag}`);
      assert.doesNotMatch(tag, /get-agent-ready/, `${file}: ${tag}`);
    }
  }
});

test('diagnostic Agent Preview links stay on the free check', () => {
  assert.match(read('../src/pages/contact.astro'), /href="\/get-agent-ready\/#diagnostic">Agent Preview</);
  assert.match(read('../src/pages/how-we-do-this.astro'), /href="\/get-agent-ready\/#diagnostic" class="hwd-cta-btn">See how an agent reads you/);
  assert.match(read('../src/pages/minimum-viable-agent.astro'), /href="\/get-agent-ready\/#diagnostic">Try the current free website diagnostic/);
  assert.match(read('../src/pages/index.astro'), /href="\/get-agent-ready\/#diagnostic">Agent Preview &amp; DIY guidance/);
});
