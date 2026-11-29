import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const section = page.match(/<section class="agent-use-wrap"[\s\S]*?<\/section>/)?.[0];

test('homepage connects the four founder decisions to local businesses in visible HTML', () => {
  assert.ok(section);
  assert.match(section, /aria-labelledby="agent-use-title"/);
  assert.match(section, /id="agent-use-title"/);
  for (const title of ['Team Retreat', 'Satellite Base', 'Research a Startup Move', 'Build, Invest, and Belong']) {
    assert.ok(section.includes(`<h3>${title}</h3>`));
  }
  assert.equal([...section.matchAll(/class="agent-use-scenario"/g)].length, 4);
  assert.equal([...section.matchAll(/class="agent-use-relevance"/g)].length, 4);
  assert.equal([...section.matchAll(/class="agent-use-cta"/g)].length, 4);
  assert.match(section, /<ol class="agent-use-scenarios">/);
  assert.match(section, /href="\/choose-workspace\/">Compare workspaces for a satellite base/);
  assert.match(section, /href="\/nodes\/coachella-valley-intelligence-index\/">Start with regional research/);
  assert.match(section, /not a relocation service/);
  assert.doesNotMatch(section, /<script|<details|<iframe|\shidden(?:\s|=|>)|role="tab/);
});

test('illustrative questions are not presented as customer testimonials or guaranteed leads', () => {
  assert.match(section, /For example, someone might ask their assistant/);
  assert.equal([...section.matchAll(/class="agent-use-question"/g)].length, 4);
  assert.doesNotMatch(section, /<em>|guarantee|will recommend|will cite/);
});

test('human reading path leads to the service explanation, not a payment action', () => {
  const serviceExplanation = page.indexOf('id="what-agents-use"');
  const newsBand = page.indexOf('<!-- ─── LATEST FROM AICV NEWS');
  assert.ok(serviceExplanation >= 0 && newsBand > serviceExplanation);
  assert.match(section, /href="\/get-agent-ready\/"/);
  assert.match(section, /Explore Get Agent Ready/);
  assert.match(section, /[Ss]tart with the free check/);
  assert.doesNotMatch(section, /buy\.stripe\.com|<form|onclick=/);
});
