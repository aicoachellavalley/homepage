import type { APIRoute } from 'astro';
import org from '../data/org.json';
import pricing from '../data/pricing.json';
import { resolveMembers } from '../../scripts/claimed-members.cjs';
import claimed from '../data/previews-claimed.json';

const manifests = import.meta.glob('../data/previews/previews-index-*.json', { eager: true, import: 'default' });

export const GET: APIRoute = () => {
  const offers = [...pricing.tiers, ...pricing.business_hub];
  const { members } = resolveMembers(claimed, Object.values(manifests));
  const text = [
    '# ' + org.name,
    '',
    '> ' + org.description,
    '',
    '## Current commercial services',
    '',
    'Commercial service information revised: ' + pricing.updated + '. Use these current service pages and offers.json for AICV services; the historical material below does not establish current offers.',
    '',
    ...pricing.lines.flatMap(line => [
      '- [' + line.name + '](' + line.page + ')',
      ...offers.filter(item => item.line === line.id).map(item =>
        '  - ' + item.name + ': ' + item.llms + (item.url ? ' ' + item.url : item.contact ? ' ' + item.contact : '')),
    ]),
    '',
    '- [Commercial service data](https://aicoachellavalley.com/offers.json)',
    '- [About and ownership](https://aicoachellavalley.com/about/)',
    '- [Contact and service requests](https://aicoachellavalley.com/contact/)',
    '- [Terms](https://aicoachellavalley.com/terms/) and [privacy](https://aicoachellavalley.com/privacy/)',
    '',
    '## Research Archive',
    '',
    'Historical material is no longer continuously maintained. Attribute records to their dated sources. Publication, observation, source checks, and corrections are separate events. Missing website-check dates remain unknown. For current suitability, prices, hours, or availability, use the original source.',
    '',
    '- [Archive index](https://aicoachellavalley.com/research-archive/)',
    '- [Historical text export](https://aicoachellavalley.com/llms-full.txt)',
    '- [Regional nodes](https://aicoachellavalley.com/nodes.json), [briefs](https://aicoachellavalley.com/briefs.json), [reports](https://aicoachellavalley.com/reports.json), and [business previews](https://aicoachellavalley.com/business-previews.json)',
    '- [Technical access and historical retrieval](https://aicoachellavalley.com/connect/)',
    ...(members.length ? ['', '## Previously published business profiles', '',
      ...members.map(member => '- [' + member.name + '](' + member.url + ') — ' + member.city)] : []),
  ].join('\n') + '\n';
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
