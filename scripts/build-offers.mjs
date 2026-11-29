// One machine-readable list of AICV's free tools for businesses (AICV sells nothing), from the same source as the page.
import { readFileSync, writeFileSync } from 'node:fs';
const { tiers, updated } = JSON.parse(readFileSync(new URL('../src/data/pricing.json', import.meta.url), 'utf8'));
const offers = tiers.map(t => ({ id: t.id, name: t.name, description: t.llms, price: { amount: 0, currency: 'USD' }, url: t.url }));
writeFileSync(new URL('../public/offers.json', import.meta.url), JSON.stringify({ updated, offers, note: 'AICV sells nothing. These free tools are the complete list.' }, null, 2) + '\n');
