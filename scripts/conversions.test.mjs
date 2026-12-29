import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installConversions } from '../src/scripts/conversions.js';
import { onRequest } from '../functions/api/usage.js';

test('commercial intent is distinct from successful diagnostics and carries no user data', async () => {
  const intake = readFileSync('src/components/ServiceIntake.astro','utf8');
  const clicks = ['agent_ready_email_clicked','business_hub_email_clicked'];
  for (const action of clicks) assert.ok(intake.includes(action));
  const handlers = {}, calls = [], saved = globalThis.fetch;
  globalThis.fetch = async (path, options) => { calls.push({ path, options }); };
  try {
    installConversions({addEventListener(name, handler) { handlers[name] = handler; }});
    const click = (conversion,isTrusted=true) => handlers.click({ isTrusted, target: { closest: () => ({dataset:{conversion}}) } });
    click('unknown'); click(clicks[0], false);
    assert.equal(calls.length,0);
    for (const action of clicks) click(action);
    handlers.submit({isTrusted: true, target: {dataset: {conversion: clicks[0]}}});
    handlers.submit({isTrusted: true, target: {dataset: {conversion: clicks[1]}}});
    handlers.submit({isTrusted: false, target: {dataset: {conversion: clicks[0]}}});
    handlers.submit({isTrusted: true, target: {dataset: {conversion: 'unknown'}}});
    handlers['aicv:diagnostic-complete']({ detail: { url: 'https://example.org/private' } });
    assert.equal(calls.length,5);
    const points = [];
    for (const [i, { path,options }] of calls.entries()) {
      const event = [...clicks,...clicks,'agent_preview_completed'][i];
      assert.equal(path, '/api/usage');
      assert.equal(options.credentials, 'omit');
      assert.equal(options.referrerPolicy, 'no-referrer');
      assert.deepEqual(JSON.parse(options.body), {event});
      const origin = 'https://aicoachellavalley.com';
      const request = new Request(origin + path, { ...options, headers:{...options.headers, Origin:origin} });
      const response = await onRequest({ request, env: { AICV_CONVERSIONS: { writeDataPoint: p => points.push(p) } } });
      assert.equal(response.status,204);
      assert.deepEqual(points[i], {blobs:[event],doubles:[1]});
    }
  } finally { globalThis.fetch = saved; }
});
