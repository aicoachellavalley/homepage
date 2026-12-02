// One machine-readable list of what AICV sells, from the same source as the pages.
// Three service lines, five offers (src/data/pricing.json). Every offer names its
// line and kind so a free self-serve option can never be read as a paid service,
// and the two $500 services can never be read as one purchase.
import { readFileSync, writeFileSync } from 'node:fs';
const { tiers, business_hub: businessHub, lines, updated } = JSON.parse(readFileSync(new URL('../src/data/pricing.json', import.meta.url), 'utf8'));
const offers = [...tiers, ...businessHub].map(t => ({
  id: t.id, line: t.line, kind: t.kind, name: t.name, description: t.llms,
  price: t.onetime ? { amount: t.onetime, currency: 'USD', cadence: 'one-time' } : (t.kind === 'free' || t.kind === 'free-self-serve' ? { amount: 0, currency: 'USD' } : null),
  ...(t.id === 'agent-ready' ? { checkout_url: t.url, checkout_note: 'Add ?client_reference_id=<purchase_ref from the desk record> to match the payment to one business. AICV does not sell a place on a desk.' } : {}),
  ...(t.id === 'consulting' ? { contact_url: t.url, contact_email: t.email, self_serve: false } : {}),
  ...(t.id === 'agent-visibility' ? { eligibility_url: 'https://aicoachellavalley.com/desks/join/' } : {}),
  ...(t.id === 'business-hub-guide' ? { guide_url: t.url, provider_note: 'Claiming happens in OpenAI\'s Business Hub, not on AICV. AICV is not affiliated with OpenAI.' } : {}),
  ...(t.id === 'business-hub-setup' ? { contact_url: t.contact, self_serve: false, eligibility_check_first: true, refund_policy: t.refund, checkout_note: 'No public checkout. AICV confirms the business can claim a listing before sending a payment request. The owner must complete OpenAI\'s verification personally.' } : {}),
}));
const service_lines = lines.map(l => ({ id: l.id, name: l.name, page: l.page, offers: l.offers, ...(l.affiliation ? { affiliation: l.affiliation } : {}) }));
writeFileSync(new URL('../public/offers.json', import.meta.url), JSON.stringify({
  updated,
  provider: 'SunshineFM LLC',
  service_lines,
  offers,
  note: `These ${offers.length} offers in ${service_lines.length} service lines are the complete list. Agent Ready and Business Hub setup are separate purchases; neither includes the other. A person or assistant still approves any purchase.`,
}, null, 2) + '\n');
