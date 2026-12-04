#!/usr/bin/env node
/**
 * check-mcp-card.mjs — fails the build if the MCP discovery documents drift
 * from the live tool definitions. Runs in `prebuild`: everything it reads is
 * source, so there is no reason to wait for `dist/`.
 *
 * WHY THIS EXISTS.
 * src/lib/mcp-handler.mjs TOOLS is the only place tool descriptions are
 * authored; it is what `tools/list` returns at runtime. The two discovery
 * documents under public/.well-known/ are hand-maintained copies of the same
 * text, and nothing kept them in step. They drifted, and stayed drifted
 * through two consecutive external audits (2026-11-24 and 2026-11-28): the
 * card sat at version 0.3.0 carrying the older, shorter descriptions while
 * the live handler had been rewritten to disclose historical website checks,
 * unknown measurement dates and under_review status.
 *
 * WHY A STALE CARD IS WORSE THAN A STALE PAGE.
 * An agent reads .well-known discovery BEFORE it calls tools/list. The card
 * is therefore the first description of AICV any agent sees, and a stale card
 * misrepresents exactly the disclosures that were added on purpose. On a site
 * whose entire thesis is machine legibility, this is a canon surface, not
 * metadata.
 *
 * WHAT IS PINNED.
 *   server-card.json  tools[].name and tools[].description, in handler order,
 *                     byte-for-byte; supportedProtocolVersions.
 *   mcp.json          the aicv-decisions tool name list.
 * Rewording a description in mcp-handler.mjs fails the build until the cards
 * are regenerated in the same commit. That is intended. The fix is never to
 * edit the card by hand — regenerate it from TOOLS.
 *
 * NOT PINNED, and deliberately: the prose `description` on either document,
 * and the other two servers in mcp.json (aicv, aicv-search), which are hosted
 * elsewhere and have no definitions in this repo.
 */
import { readFileSync } from 'node:fs';
import { TOOLS, PROTOCOL_VERSIONS } from '../src/lib/mcp-handler.mjs';

const CARD = 'public/.well-known/mcp/server-card.json';
const MCPJ = 'public/.well-known/mcp.json';

const read = p => JSON.parse(readFileSync(p, 'utf8'));
const fail = [];

const card = read(CARD);
const expected = TOOLS.map(t => ({ name: t.name, description: t.description }));
const actual = (card.tools ?? []).map(t => ({ name: t.name, description: t.description }));

if (actual.length !== expected.length) {
  fail.push(`${CARD}: has ${actual.length} tools, mcp-handler.mjs defines ${expected.length}`);
} else {
  expected.forEach((e, i) => {
    if (actual[i].name !== e.name) {
      fail.push(`${CARD}: tools[${i}].name is "${actual[i].name}", handler says "${e.name}"`);
    } else if (actual[i].description !== e.description) {
      fail.push(`${CARD}: tools[${i}] (${e.name}) description does not match mcp-handler.mjs`);
    }
  });
}

const cardProtos = (card.supportedProtocolVersions ?? []).join(',');
if (cardProtos !== PROTOCOL_VERSIONS.join(',')) {
  fail.push(`${CARD}: supportedProtocolVersions is [${cardProtos}], handler says [${PROTOCOL_VERSIONS.join(',')}]`);
}

const decisions = read(MCPJ).mcpServers?.['aicv-decisions'];
if (!decisions) {
  fail.push(`${MCPJ}: aicv-decisions entry is missing`);
} else if ((decisions.tools ?? []).join(',') !== TOOLS.map(t => t.name).join(',')) {
  fail.push(`${MCPJ}: aicv-decisions tool list is [${(decisions.tools ?? []).join(',')}], handler says [${TOOLS.map(t => t.name).join(',')}]`);
}

if (fail.length) {
  console.error('check-mcp-card: FAIL');
  for (const f of fail) console.error('  - ' + f);
  console.error('\n  Regenerate the cards from TOOLS; do not hand-edit them.');
  process.exit(1);
}

console.log(`check-mcp-card: ok (${expected.length} tools, protocols ${PROTOCOL_VERSIONS.join(', ')}, card v${card.version})`);
