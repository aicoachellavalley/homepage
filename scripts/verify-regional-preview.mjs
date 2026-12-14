#!/usr/bin/env node
// The previous decision benchmarks remain in the archived resolver tests.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, token, i, all) =>
  token.startsWith('--') ? [...pairs, [token.slice(2), all[i + 1]]] : pairs, []));
if (!args.endpoint || !args['sdk-path']) {
  console.error('Use --endpoint https://<host>/mcp --sdk-path /path/to/@modelcontextprotocol/sdk');
  process.exit(2);
}
const sdk = resolve(args['sdk-path']);
const { McpError, ErrorCode } = await import(pathToFileURL(resolve(sdk, 'dist/esm/types.js')));
const { Client } = await import(pathToFileURL(resolve(sdk, 'dist/esm/client/index.js')));
const { StreamableHTTPClientTransport } = await import(pathToFileURL(resolve(sdk, 'dist/esm/client/streamableHttp.js')));
const endpoint = new URL(args.endpoint);
const client = new Client({ name: 'aicv-archive-release-check', version: '1.0.0' });
const transport = new StreamableHTTPClientTransport(endpoint);
let revision;
async function lookup(name, input) {
  const response = await client.callTool({ name, arguments: input });
  assert.equal(response.isError, false);
  const result = response.structuredContent;
  assert.deepEqual(JSON.parse(response.content.find(part => part.type === 'text').text), result);
  const next = response._meta?.['aicoachellavalley.com/catalog'];
  assert.match(next?.sha256 ?? '', /^[a-f0-9]{64}$/);
  if (args.commit) assert.equal(next.source_commit, args.commit, 'Wrong deployed source commit');
  if (revision) assert.deepEqual(next, revision);
  revision = next;
  return result;
}

try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name), ['search_business_previews', 'get_business_preview']);
  assert.ok(tools.every(tool => tool.annotations?.readOnlyHint && !tool.annotations?.openWorldHint));
  const cardResponse = await fetch(new URL('/.well-known/mcp/server-card.json', endpoint));
  assert.equal(cardResponse.status, 200);
  const card = await cardResponse.json();
  assert.deepEqual(card.tools, tools.map(({ name, description }) => ({ name, description })));
  const results = await lookup('search_business_previews', { query: 'Bionic Properties', segment: 'home-real-estate' });
  const { record } = await lookup('get_business_preview', { id: 'home-real-estate/bionic-properties' });
  assert.equal(record.archive_status, 'historical');
  assert.deepEqual(results.results.find(item => item.id === record.id), record);
  const held = await lookup('get_business_preview', { id: 'wellness-healthcare/mirage-wellness-centers' });
  assert.equal(held.status, 'under_review');
  assert.equal(held.record.measurement_date, null);
  assert.deepEqual(held.record.official_actions, []);
  const node = await lookup('get_business_preview', { id: 'node/palm-valley-school' });
  assert.equal(node.record.archive_status, 'historical');
  assert.equal(node.record.verified_until, undefined);
  assert.match(node.record.summary, /closed June 30, 2026/i);
  assert.equal((await lookup('get_business_preview', { id: 'local/nonexistent' })).status, 'not_found');
  const query = { query: 'Compare a coworking day pass near Palm Springs', decision: 'workspace' };
  const retired = await lookup('resolve_local_intent', query);
  assert.equal(retired.status, 'archived');
  assert.deepEqual(retired.results, []);
  assert.match(retired.archive_url, /research-archive/);
  const direct = await fetch(new URL('/api/resolve-local-intent', endpoint), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(query),
  });
  assert.equal(direct.status, 200);
  assert.equal(direct.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await direct.json(), retired);
  for (const [name, input] of [
    ['book_and_pay_for_retreat', {}],
    ['resolve_local_intent', { query: 'Leadership retreat', rooms: 0 }],
  ]) await assert.rejects(client.callTool({ name, arguments: input }),
    error => error instanceof McpError && error.code === ErrorCode.InvalidParams);
  console.log(JSON.stringify({ endpoint: endpoint.href, revision, tools: card.tools.map(tool => tool.name), passed: true }, null, 2));
} finally {
  await client.close().catch(() => {});
}
