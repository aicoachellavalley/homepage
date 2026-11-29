import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const page = read('../src/pages/get-agent-ready.astro');
const tiers = JSON.parse(read('../src/data/pricing.json')).tiers;
const cta = JSON.parse(read('../src/data/cta.json'));
const body = page.split('\n---\n')[1];
const section = id => body.match(new RegExp(`<section[^>]*id="${id}"[^>]*>([\\s\\S]*?)</section>`))?.[1];
const faqSource = page.match(/const faq = (\[[\s\S]*?\n\]);/)[1];
const faq = vm.runInNewContext(`(${faqSource})`);

test('sensitivity control: section reader cannot mistake a sibling for the offer', () => {
  assert.equal(section('not-a-real-section'), undefined);
  assert.doesNotMatch(section('agent-access'), /Two free ways to start/);
});

test('technical access guidance follows the offer and network story', () => {
  assert.ok(body.indexOf('id="free-tools"') < body.indexOf('id="agent-access"'));
  assert.ok(body.indexOf('class="gr-why"') < body.indexOf('id="agent-access"'));
  assert.match(section('agent-access'), /<details>\s*<summary>/);
  assert.doesNotMatch(section('agent-access'), /<details[^>]*\bopen\b/);
});

test('shared FAQ stays plain text and renders visibly and in JSON-LD', () => {
  assert.ok(faq.length > 0);
  assert.equal(new Set(faq.map(item => item.q)).size, faq.length);
  for (const { q, a } of faq) {
    assert.ok(q && a);
    assert.doesNotMatch(q + a, /<[^>]+>/);
  }
  assert.match(page, /"mainEntity": faq\.map/);
  assert.match(section('faq'), /faq\.map/);
  assert.doesNotMatch(section('faq'), /<details/);
});

test('agent purchases depend on compatible systems and customer approval, not anything from AICV', () => {
  const answer = faq.find(item => item.q === 'Can customers book and pay through AI?').a;
  assert.match(answer, /where their assistant works with your booking or checkout system/);
  assert.match(answer, /doesn't manage availability, confirm appointments or take payments itself/);
  assert.match(answer, /Purchases still need the customer's approval/);
  assert.match(answer, /don't need anything from AICV/);
  assert.match(answer, /AICV never takes bookings or payments/);
  assert.doesNotMatch(answer, /Muse testing is planned, not yet completed/);
});

test('assistant-discovery FAQ names the current set without promising an outcome', () => {
  const answer = faq.find(item => item.q === 'Which AI assistants is AICV built for?').a;
  assert.match(answer, /ChatGPT, Claude from Anthropic, Google Gemini, Grok, Muse and Perplexity/);
  assert.match(answer, /The list keeps growing/);
  assert.doesNotMatch(answer, /guarantee|recommend|sale/);
});


/* PAID OFFERS LEFT AICV (founder ruling 2026-11-28). The page keeps the two
 * free modes working and adds one "I want to know more" button. */
test('the free tools section offers both free modes and the know-more button', () => {
  const tools = section('free-tools');
  assert.match(tools, /Two free ways to start\./);
  assert.match(tools, />Check Your Visibility</);
  assert.match(tools, /href="#diagnostic"/);
  assert.match(tools, />Do It Yourself ChatGPT Business Hub</);
  assert.match(tools, /href="\/chatgpt-business-hub\/"/);
  assert.match(tools, /href=\{cta\.know_more_url\}[^>]*>I want to know more/);
  assert.equal(section('tiers'), undefined);
});

test('the know-more destination is one config value, defaulting to the contact page', () => {
  assert.equal(cta.know_more_url, '/contact/');
  assert.match(page, /import cta from '\.\.\/data\/cta\.json';/);
  assert.doesNotMatch(body, /href="\/contact\/"[^>]*>I want to know more/);
});

test('the free check still runs as before', () => {
  assert.match(body, /<form\s+id="aio-analyzer"/);
  assert.match(body, /onsubmit="runAnalysis\(event\); return false;"/);
  assert.match(page, /const WORKER_BASE = 'https:\/\/aicv-api\.[a-z]+\.workers\.dev';/);
  assert.match(body, /FREE<\/div>[\s\S]*NO SIGNUP[\s\S]*NO DATA STORED/);
});

test('no price, payment link, consulting offer or paid terms remain', () => {
  assert.ok(tiers.every(t => t.price_main === 'Free'));
  assert.deepEqual(tiers.map(t => t.id), ['check-your-visibility', 'chatgpt-business-hub-diy', 'agent-visibility']);
  assert.doesNotMatch(page, /buy\.stripe\.com|calendar\.app\.google|\$\d|readyDescription|consultingDescription|Book a conversation/);
  assert.doesNotMatch(page, /"price":\s*"(?!0\.00")/);
  assert.doesNotMatch(body, /id="inc-ready"|id="inc-consulting"|Paid tiers|terms for buying|separate purchase/);
  assert.match(body, /<a class="aicv-cta" href="#free-tools">I want to know more →<\/a>/);
});

test('Cloudflare caveats stay in the access guide and the FAQ', () => {
  const access = section('agent-access');
  assert.match(access, /cannot verify private Cloudflare settings/);
  assert.match(access, /Keep WAF, DDoS protection, authentication and private areas protected/);
  const answer = faq.find(item => item.q.includes('Cloudflare')).a;
  assert.match(answer, /training is not a visibility requirement/);
  assert.doesNotMatch(answer, /\$\d|purchase/);
});

test('the removed paid examples redirect to the free tools page', () => {
  assert.match(read('../public/_redirects'), /^\/get-agent-ready\/examples\/\* \/get-agent-ready\/ 301$/m);
});
