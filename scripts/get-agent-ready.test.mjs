import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const page = read('../src/pages/get-agent-ready.astro');
const { tiers, business_hub: businessHub } = JSON.parse(read('../src/data/pricing.json'));

test('free diagnostic remains available before the proposal and states its limits', () => {
  assert.match(page, /id="diagnostic"[\s\S]+id="aio-analyzer"[\s\S]+id="tiers"/);
  assert.match(page, /content clarity and observable agent-access signals/);
  assert.match(page, /A factual accuracy review needs an owner-confirmed reference/);
  assert.match(page, /cannot verify private Cloudflare settings/);
  assert.match(page, /Keep WAF, DDoS protection, authentication and private areas protected/);
  assert.match(page, /Training is not a visibility requirement/);
  assert.match(page, /"mainEntity": faq\.map/);
  assert.match(page, /\{faq\.map/);
});

test('revised assisted implementation is scoped and has no payment destination or Offer schema', () => {
  assert.deepEqual(tiers.map(tier => tier.id), ['agent-preview', 'agent-ready']);
  const assisted = tiers[1];
  assert.equal(assisted.kind, 'inquiry-only');
  assert.equal(assisted.status, 'inquiry');
  assert.equal(assisted.onetime, 500);
  assert.equal(assisted.url, null);
  assert.equal(assisted.contact, 'https://aicoachellavalley.com/contact/#agent-ready');
  assert.match(page, /const assistedContact = new URL\(assisted.contact\)/);
  assert.match(page, /href=\{assistedContact.pathname \+ assistedContact.hash\}/);
  assert.match(page, /one location and one website you control/);
  assert.match(page, /agree on the scope before accepting payment/);
  assert.match(page, /Google AI Mode and ChatGPT/);
  assert.match(page, /up to five factual prompts per accessible assistant/);
  assert.match(page, /up to three agreed website corrections within two hours/);
  assert.match(page, /before-and-after assessment/);
  assert.equal([...page.matchAll(/"@type": "Offer"/g)].length, 1);
  assert.match(page, /"@type": "Offer", price: preview.onetime/);
  assert.doesNotMatch(page, /buy\.stripe\.com|client_reference_id|agentReadyPurchase/);
});

test('Business Hub still confirms eligibility and preserves verification and refund commitments', () => {
  const [guide, setup] = businessHub;
  assert.equal(guide.onetime, 0);
  assert.equal(setup.onetime, 500);
  assert.equal(setup.eligibility_check_first, true);
  assert.equal(setup.contact, "https://aicoachellavalley.com/contact/#business-hub");
  assert.equal(setup.kind, "inquiry-only");
  assert.equal(setup.status, "inquiry");
  assert.equal(setup.url, null);
  assert.match(setup.refund, /full refund/);
  const hub = read('../src/pages/chatgpt-business-hub.astro');
  assert.match(hub, /verify it yourself/);
  assert.match(hub, /eligibility before you pay/);
  assert.match(hub, /not affiliated with OpenAI/);
  assert.match(read('../src/pages/terms.astro'), /id="agent-ready"/);
  assert.match(read('../src/pages/terms.astro'), /existing|previous|former/i);
});

test('historical sales examples remain fictional, index-protected, and non-actionable', () => {
  const manifest = JSON.parse(read('../public/get-agent-ready/examples/provenance.json'));
  assert.equal(manifest.synthetic, true);
  for (const name of ['published.html', 'preview.html', 'review.html']) {
    const html = read('../public/get-agent-ready/examples/' + name);
    assert.equal(createHash('sha256').update(html).digest('hex'), manifest.files[name]);
    assert.match(html, /fictional business/);
    assert.match(html, /noindex,nofollow/);
    assert.doesNotMatch(html, /<script\b|<form\b|<a\b|application\/ld\+json|rel="canonical"|buy\.stripe\.com|[?&]token=/);
  }
  assert.match(read('../public/_headers'), /\/get-agent-ready\/examples\/\*\n  X-Robots-Tag: noindex, nofollow/);
});

test('current service discovery distinguishes freshness, inquiry and historical research', () => {
  const pricing = JSON.parse(read('../src/data/pricing.json'));
  const dates = JSON.parse(read('../src/data/page-dates.json'));
  assert.match(pricing.updated, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(dates['/get-agent-ready/'] >= pricing.updated);
  assert.match(pricing.tiers[1].llms, /information freshness/);
  assert.match(page, /Identify outdated or inaccurate information/);
  assert.match(page, /dateModified: pageDates\['\/get-agent-ready\/'\]/);
  assert.match(page, /"#service-assisted", name: assisted.name, description: assisted.llms/);
  assert.match(read('../src/pages/sitemap.xml.ts'), /lastmod: pd\['\/get-agent-ready\/'\]/);
  assert.match(read('../src/pages/llms.txt.ts'), /Commercial service information revised: ' \+ pricing.updated/);
  assert.match(read('../public/robots.txt'), /Current commercial service data: https:\/\/aicoachellavalley.com\/offers.json/);
  assert.match(read('../public/robots.txt'), /Historical research text export: https:\/\/aicoachellavalley.com\/llms-full.txt/);
  assert.match(read('../public/_headers'), /<\/offers.json>; rel="describedby"/);
  const catalog = JSON.parse(read('../public/.well-known/api-catalog')).linkset[0];
  for (const line of pricing.lines) {
    assert.ok(catalog['service-doc'].some(entry => entry.href === line.page && entry.title.startsWith('Current commercial service')));
  }
  assert.ok(catalog['service-doc'].some(entry => entry.href.endsWith('/llms-full.txt') && entry.title.startsWith('Historical research')));
});
