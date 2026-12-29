import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildIntakeMailto } from '../src/scripts/service-intake.js';
const fields = { business: 'Example & Co', website: 'https://example.com/?x=1&y=2',
  city: 'Palm Desert', email: 'owner@example.com', scope: 'Check hours & contact',
  eligibility: 'Not sure' };
test('service drafts contain the right minimal request data with safe encoding', () => {
  for (const kind of ['agent-ready','business-hub']) {
    const url = new URL(buildIntakeMailto(kind, fields));
    assert.equal(url.protocol, 'mailto:');
    assert.equal(url.pathname, 'sat@aicv.co');
    assert.equal([...url.searchParams.keys()].length, 2);
    const body = url.searchParams.get('body');
    for (const field of ['Business: Example & Co', 'Website: https://example.com/?x=1&y=2', 'City/location: Palm Desert', 'Contact email: owner@example.com']) assert.ok(body.includes(field));
    assert.ok(body.includes(kind === 'agent-ready' ? 'Information to check: Check hours & contact' : 'Can you claim your listing? Not sure'));
    assert.equal(body.includes(kind === 'agent-ready' ? 'Can you claim' : 'Information to check'), false);
  }
  assert.throws(() => buildIntakeMailto('consulting', fields));
});
test('request forms have no live checkout, no auto-submit, and safe email fallback', () => {
  const component = readFileSync('src/components/ServiceIntake.astro','utf8');
  const script = readFileSync('src/scripts/service-intake.js','utf8');
  assert.match(component, /<form hidden data-service-intake=/);
  assert.match(component, /<fieldset disabled>/);
  assert.match(component, /Review the message and send it yourself/);
  assert.match(component, /href=\{fallback\}/);
  assert.match(script, /event.preventDefault\(\)/);
  assert.doesNotMatch(component + script, /fetch\(|buy\.stripe\.com|<form[^>]+action=/);
  const contact = readFileSync('src/pages/contact.astro','utf8');
  assert.match(contact, /<ServiceIntake kind="agent-ready"/);
  assert.match(contact, /<ServiceIntake kind="business-hub"/);
  assert.match(contact, /id="consulting"/); // preserve legacy anchor
});
