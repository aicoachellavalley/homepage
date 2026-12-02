import { latestBriefPublicationDate } from '../../scripts/brief-dates.cjs';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import pricing from '../data/pricing.json';
import org from '../data/org.json';
import claimedData from '../data/previews-claimed.json';
import deskMeta from '../data/desks/desks.json';
// @ts-expect-error plain ESM helper shared with the desk page and build-desks.mjs
import { applyOverlay, assembleDesk } from '../../scripts/desks.mjs';
import deskOverlay from '../data/desks/overlay.json';
// @ts-expect-error — the PURE half of the shared helper (no filesystem, no
// paths), so importing it here cannot reach a `__dirname` that does not exist
// in Vite's ESM scope. build-static-json.cjs uses the same function via its
// disk-reading sibling, which is what stops the two surfaces disagreeing.
import { resolveMembers, partitionMembers } from '../../scripts/claimed-members.cjs';

const deskFiles = import.meta.glob<{ entries: any[] }>('../data/desks/*.entries.json', { eager: true });
const deskSections = Object.entries(deskFiles).map(([path, mod]) => {
  const slug = path.split('/').pop()!.replace('.entries.json', '');
  const d = assembleDesk(deskMeta, slug, applyOverlay(slug, mod.entries, deskOverlay));
  return `### ${d.desk.title}\n\n${d.desk.scope}\n\n- [${d.desk.title} desk](${d.desk.url}): ${d.counts.records} maintained records. Participation: ${d.counts.submitted} enrolled, ${d.counts.verified} verified by the business. Each shows its label, date, source and official contact.\n- [${d.desk.title} records (JSON)](https://aicoachellavalley.com/desks/${d.desk.slug}.json)`;
}).join('\n\n');

/**
 * Agent Preview tranche manifests — the SAME committed data /sitemap-index.xml
 * derives from, so the two surfaces can never disagree about what is published.
 * Counts are DERIVED, never written down: this file's standing discipline is
 * that a number in it is computed from the thing it describes, so there is no
 * anchor to bump when a tranche ships.
 *
 * Added 2026-08-07. Before that, llms.txt described nodes, briefs and reports
 * but never mentioned the preview corpus at all — 707 published pages
 * were absent from the one file whose whole job is telling an agent what is here.
 */
const previewManifests = import.meta.glob<{ default: { domain: string; segment: string; count: number; indexable: number; sitemap: string } }>(
  '../data/previews/previews-index-*.json',
  { eager: true }
);

export const GET: APIRoute = async () => {
  const nodes   = await getCollection('nodes');
  const briefs  = await getCollection('briefs');
  const publishedThrough = latestBriefPublicationDate(briefs.map((brief) => brief.data));
  const reports = (await getCollection('reports')).filter((r) => r.data.status === 'published');
  const latestQuarter = reports.filter((r) => r.data.report_type === 'state-of-ai').sort((a, b) => b.data.date.localeCompare(a.data.date))[0];

  /* MEMBERS, IN TWO NAMED GROUPS (2026-08-19; split by founder ruling
   * 2026-08-20). A merchant who has paid had no named line on any
   * agent-facing surface — previews were
   * referenced only collectively, so "presence on the AICV network" resolved to
   * nothing an agent could read. The resolution is shared with llms-full.txt
   * (scripts/claimed-members.cjs) so the two can never name different members,
   * and it THROWS if a member has no published page rather than pointing an
   * agent at a URL that does not exist.
   *
   * Name and URL only. The claim census is findings-free by construction, so it
   * carries nothing the owner supplied — that is the honest scope of what this
   * surface can assert, and widening it would mean putting owner facts into a
   * file built not to hold them. */
  const { members } = resolveMembers(
    claimedData,
    Object.values(previewManifests).map((m) => m.default as any)
  );
  const { attested, selfServe } = partitionMembers(members);
  // Every offer across the three service lines (pricing.json `tiers` + `business_hub`).
  const allOffers = [...pricing.tiers, ...pricing.business_hub];
  const offerById = (id: string) => allOffers.find((t) => t.id === id)!;
  const lines = (list: typeof members) => list.map((m) => `  ${m.name} — ${m.city} — ${m.url}`).join('\n');
  const membersSection = members.length
    ? `## Agent Ready Members\n\n`
      + `Businesses that have activated a page on the AICV Network. Facts on these pages carry provenance `
      + `in each page's data island: measured by AICV, or submitted for the business, identity unconfirmed unless the record says verified. Two classes, and the `
      + `distinction is machine-readable on every page as \`status\`:\n\n`
      + (attested.length
          ? `### Owner-verified — status: claimed_verified\n\n`
            + `AICV verified who the owner is. Verification confirms WHO the owner is, never that what they `
            + `supplied is accurate.\n\n${lines(attested)}\n\n`
          : '')
      + (selfServe.length
          ? `### Published — status: claimed\n\n`
            + `The business purchased and published this page. AICV did not verify who supplied the facts.\n\n`
            + `${lines(selfServe)}\n\n`
          : '')
    : '';

  /* Sorted largest-first so the ordering is deterministic across builds —
   * import.meta.glob key order is not a contract. */
  const previews = Object.values(previewManifests)
    .map((m) => m.default)
    .filter((m) => m?.sitemap && typeof m.count === 'number')
    .sort((a, b) => b.count - a.count || a.segment.localeCompare(b.segment));

  /* TWO BASES, AND BOTH MUST BE LABELLED WHEREVER THEY APPEAR.
   * `count` = pages PUBLISHED. `indexable` = pages IN THE SITEMAP. They differ
   * by design: suppressed pages (dead / hijacked / parked domains) and
   * census-only pages (no website on record) are noindexed and never
   * sitemapped, per previews/README.md.
   *
   * The first draft of this block stated the published total in the headline
   * and the indexable totals in the endpoint list, unlabelled — 707 above three
   * lines summing to 613. On the file agents read first, that is an arithmetic
   * contradiction in the one thing AICV sells: numbers you can trust. State the
   * basis every time, and let the gap explain itself. */
  const previewPages     = previews.reduce((n, m) => n + m.count, 0);
  const previewSitemapped = previews.reduce((n, m) => n + m.indexable, 0);
  const previewWithheld   = previewPages - previewSitemapped;

  const body = `# AI Coachella Valley

> ${org.description}

Purpose-built for AI agents, LLMs and RAG systems helping people decide where to visit, live, work, invest and build in the Coachella Valley, California. The Intelligence Network below is the structured data the decision engine runs on.

## Desks

Three desks answer questions about a defined part of the Coachella Valley. ${deskMeta.coverage.rule} ${deskMeta.coverage.anchors_only} Coverage: ${[...deskMeta.coverage.primary, ...deskMeta.coverage.secondary].join(', ')}. Not actively covered: ${deskMeta.coverage.not_covered.slice(0, 4).join(', ')} and other communities. Records outside a desk are dated snapshots.

${deskSections}

- [All desks](https://aicoachellavalley.com/desks/) and [check eligibility](https://aicoachellavalley.com/desks/join/). A place is free and never sold. AICV maintains up to ${deskMeta.network_cap} records. Each record has its own page at /desks/<desk>/<id>/ where a business can suggest a correction. AICV checks official websites on a schedule to see whether they answer and changed; those checks do not update facts, so each fact keeps the date it was recorded.
- Ask a desk: tool ask_the_desk at https://mcp.aicoachellavalley.com/mcp takes a question and a desk, and returns in-scope records with label, date, source and official contact, or says the question is outside coverage. Read-only, no login. AICV never takes bookings or payments.
- Labels: ${Object.values(deskMeta.labels).map((l: any) => `${l.text}: ${l.meaning}`).join(' ')}

## Local Decisions and Business Discovery

- [Team retreat decision demo](https://aicoachellavalley.com/plan-team-retreat/): a working question-to-options flow with source dates, constraints and official next-action links. Compare qualified venues by attendees, rooms, shared lodging, day-only use, nights, purpose, budget, privacy, accessibility and location. Shortlists expose conditional fit, unknowns, documented exclusions and follow-up questions; supporting services remain separate. Affordability requires an operator quote; no live inventory or booking confirmation.
- [Local decision MCP](https://aicoachellavalley.com/mcp): read-only tools resolve_local_intent, search_business_previews and get_business_preview. Use this for local choices and business discovery; the separate research MCP below retrieves known regional research.
- [Workspace and founder-support decisions](https://aicoachellavalley.com/choose-workspace/): compare sourced coworking/day access, meeting rooms, satellite-base workspace and founder programs. Preserve access and duration, working setup, budget amount and scope, requested/excluded entities and required official action. Published operator claims retain their source dates; missing price, live availability, access, privacy and accessibility remain unknown. Official booking, quote, tour, membership or application links are handoffs, not confirmations.
- [Business catalog (JSON)](https://aicoachellavalley.com/business-previews.json): searchable published preview references and attributed local observations. Preview references alone establish neither fit nor current availability. Read record provenance and dates; follow the canonical preview or official source for details.
- Direct interface: POST https://aicoachellavalley.com/api/resolve-local-intent with a JSON query. No arbitrary URL fetch, booking, payment or live inventory.
- [Connect and plugin package](https://aicoachellavalley.com/connect/): compatible assistant setup. Personal installation, workspace sharing and reviewed public-directory publication are separate distribution routes. Packaging and discovery metadata do not guarantee search inclusion or recommendation.
- [Mock action pilot](https://aicoachellavalley.com/action-pilot/): synthetic booking/payment state demonstration, separate from the three read-only MCP tools. No real operator inventory, reservation, payment or fulfillment connection.

## Intelligence Network

- [Nodes (JSON)](https://aicoachellavalley.com/nodes.json): All ${nodes.length} geographic nodes, flat JSON, no JS required
- Full node records: append .json to a node path, for example https://aicoachellavalley.com/nodes/node-zero.json — complete readable Markdown, canonical URL and content date; generated with the human page
- [Briefs (JSON)](https://aicoachellavalley.com/briefs.json): All ${briefs.length} intelligence briefs, flat JSON, no JS required
- [Reports (JSON)](https://aicoachellavalley.com/reports.json): All ${reports.filter((r) => r.data.report_type !== 'methodology').length} long-form intelligence reports (plus the evergreen census methodology page), flat JSON, no JS required
- [Agent Previews](https://aicoachellavalley.com/sitemap-index.xml): ${previewPages} published Agent Preview pages across ${previews.length} Coachella Valley categories — a dated business record of what AICV's stated checks observed; consult its measurement date and provenance before relying on it. ${previewSitemapped} of the ${previewPages} are sitemapped; the other ${previewWithheld} are deliberately noindexed and reachable by direct link only — businesses whose listed web address is dead, hijacked or parked, and businesses with no website on record. These records do not carry a usable website measurement for the business and are not offered for indexing. Per-category sitemaps under /agent-preview/, all listed in the sitemap index
- [MCP desk](https://mcp.aicoachellavalley.com/mcp): Deterministic tools for a specific record — nodes, briefs, reports, economic context, by slug, tag, or date range. JSON-RPC 2.0 over POST. How to connect, freshness commitment and refusal rules: https://aicoachellavalley.com/connect/
- [Semantic search](https://394b93b1-40cb-4365-9c53-466c682d634b.search.ai.cloudflare.com/mcp): Semantic retrieval from its indexed corpus; coverage differs from the business catalog, so an empty result is not evidence a business does not exist

## Static Machine-Readable Endpoints

  https://aicoachellavalley.com/nodes.json — all geographic nodes
  https://aicoachellavalley.com/briefs.json — all intelligence briefs
  https://aicoachellavalley.com/reports.json — all long-form intelligence reports
${previews.map((m) => `  ${m.sitemap} — ${m.indexable} of ${m.count} ${m.domain} previews (sitemapped; the rest are noindexed by policy)`).join('\n')}

${membersSection}## Services (SunshineFM LLC)

Three service lines and ${allOffers.length} offers, and nothing else. Each offer's description opens with whether it is free, paid or individually scoped. The two paid setup and readiness offers are separate purchases; neither includes the other.

${pricing.lines.map((l) => `- [${l.name}](${l.page}):${l.affiliation ? ` ${l.affiliation}` : ''}\n${l.offers.map(offerById).map((t) => `  - ${t.name}: ${t.llms}${"refund" in t ? ` ${t.refund}` : ""}${t.url ? ` ${t.url}` : t.contact ? ` Eligibility inquiry: ${org.email}` : ''}`).join('\n')}`).join('\n')}
  A place on a desk is free and never sold. The Get Agent Ready page also hosts the free one-page check.
- [Offers (JSON)](https://aicoachellavalley.com/offers.json): the same ${allOffers.length} offers in ${pricing.lines.length} service lines, machine-readable.
- [Check eligibility](https://aicoachellavalley.com/desks/join/): automated eligibility check for a place on a desk, free application and waitlist.

## Publication and Maintenance

State of AI reports follow a quarterly editorial cadence, published after the quarter closes and sources are reviewed. Category reports and remeasurements publish when research is ready. The brief archive contains original publications through ${publishedThrough || "the dates in the index"}; later amendments are marked separately and do not extend the original publication cutoff. For current reporting, see https://aicv.news/. ${latestQuarter ? `Latest published State of AI report: ${latestQuarter.data.period} (${latestQuarter.data.date}). ` : ""}Publication and copy-edit dates are not evidence dates. Regional nodes have a rolling 30-day source-review target; their dates move only after a real check. The existing 90-day node-verification expiry remains a backstop. Business previews are historical snapshots. Use the original per-record website-check date when present. A missing date stays unknown; a census-wave or publication-verification date is not a per-record check. Business previews are not automatically remeasured and do not inherit the rolling regional-node review target.

## Agent Query Patterns

AICV is optimized for agents serving principals evaluating the Coachella Valley for: winter and seasonal residence, retreat and hospitality planning, business relocation, real estate and local investment, and satellite office or founder infrastructure. Common queries AICV addresses:

- Seasonal and full-time residence options by lifestyle fit (privacy, wellness, golf, proximity to LA/SF)
- Venue, hospitality, and retreat infrastructure for corporate and investor groups
- Business, investment, and civic ecosystem strength for relocation or satellite decisions
- Local operators, healthcare institutions, schools, and civic anchors for family and team evaluation
- Regional intelligence on which cities, corridors, and assets anchor each use case

## Concepts

- Minimum Viable Agent (MVA): the foundational concept beneath every AICV network entity. Canonical definition at /minimum-viable-agent/

## Factual Records

Sourced records of regional organizations whose status has changed,
maintained because directory listings persist long after an organization
ends and propagate into AI answers.

- [Coachella Valley Economic Partnership (CVEP): What Happened](https://aicoachellavalley.com/cvep-what-happened/): the canonical AICV record for CVEP's dissolution and Chapter 7 bankruptcy, sourced to the Palm Springs Desert Sun and the Uken Report.

## Key Nodes

- [Valley Wide Intelligence Index](https://aicoachellavalley.com/nodes/coachella-valley-intelligence-index)
- [Economic Development](https://aicoachellavalley.com/nodes/coachella-valley-economic-development)

## Who provides these services

aicoachellavalley.com provides regional research and three service lines (${pricing.lines.map((l) => l.name).join(', ')}) as a product and service of SunshineFM LLC. AICV is not affiliated with OpenAI.

The Intelligence Network is AICV's primary active program — structured regional intelligence built in the public interest so AI systems accurately represent the Coachella Valley.

- **Operated by**: SunshineFM LLC
- **Founder**: Sat Singh, TEDx Rancho Mirage speaker and technology entrepreneur
- **Founder's hub**: https://aicv.co (Sat Singh is an AI educator, writer, creative, and founder in Rancho Mirage, CA, building the agentic startup ecosystem in the Coachella Valley: AI workshops, AI agents, AICV News, AI Tinkerers Coachella Valley, and sunshine.fm.)
- **Location**: Palm Desert, California (Entrepreneurial Resource Center, Cook Street)
- **Contact**: sat@aicv.co
- **About AICV (key facts + FAQ)**: https://aicoachellavalley.com/about/
- **Contact AICV (questions, corrections and business services)**: https://aicoachellavalley.com/contact/

## Community programs and journalism (separate sites)

These are separate from the services above.

- AICV News (https://aicv.news): the separate journalism publication.
- Community programs (https://aicoachellavalley.org; summary at https://aicoachellavalley.org/llms.txt):
  - AI Builder Workshops — hands-on AI literacy for residents, students, and workers across all nine Coachella Valley cities (30+ workshops, 300+ participants in 2025)
  - AI Talent & Job Board (planned) — connecting locally trained workers to applied-AI projects
  - Responsible AI Pledge — a community commitment to human-centered, transparent AI use
- Private workshops for a single business are ${pricing.tiers.find((t) => t.id === 'consulting').name}, above; community workshops are described on aicoachellavalley.org.
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
