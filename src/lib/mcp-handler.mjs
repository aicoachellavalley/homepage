import { SEGMENTS, validateInput, searchBusinessPreviews, getBusinessPreview } from './local-intent.mjs';
// This adapter implements the stable 2025-11-25 Streamable HTTP JSON mode.
// It has no sessions, network fetching, model calls, private data or writes.
export const PROTOCOL_VERSIONS = ['2025-03-26', '2025-06-18', '2025-11-25'];
const string = (maxLength) => ({ type: 'string', minLength: 1, maxLength });
const shared = { query: string(1200), city: string(80), limit: { type: 'integer', minimum: 1, maximum: 20 } };
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
export const TOOLS = [
  { name: 'search_business_previews', description: 'Find historical business-preview records by recorded name, text, city or segment, including unpaid entries. Website-check dates can be unknown. A named preview under review is reported separately, with no recommendation. Pass a stable ID to get_business_preview for exact status. Does not recheck websites or attest current suitability.', inputSchema: { type: 'object', properties: { ...shared, segment: { type: 'string', enum: SEGMENTS } }, additionalProperties: false }, annotations },
  { name: 'get_business_preview', description: 'Retrieve a public record by exact stable ID. Returns found, not_found or under_review. A website-check date may be unknown; held records have no public measurement or recommended action. Does not fetch or verify a live website.', inputSchema: { type: 'object', properties: { id: string(160) }, required: ['id'], additionalProperties: false }, annotations },
];
export function responseHeaders(extra = {}) {
  return { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, MCP-Protocol-Version',
    'X-Content-Type-Options': 'nosniff', ...extra };
}
export function validOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    if (parsed.origin !== origin || parsed.username || parsed.password) return false;
    if (parsed.origin === new URL(request.url).origin) return true;
    // Public read-only data intentionally supports other HTTPS assistant
    // clients; reject insecure/local-network/opaque origins, no credentials.
    return parsed.protocol === 'https:' && !/^(localhost|127\.|0\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[|169\.254\.)/.test(parsed.hostname) && !/\.(local|internal)$/.test(parsed.hostname);
  } catch { return false; }
}
export async function readBody(request) {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) throw Object.assign(new TypeError('Content-Type must be application/json.'), { status: 415 });
  if (Number(request.headers.get('Content-Length')) > 16384) throw Object.assign(new TypeError('Request body is too large.'), { status: 413 });
  const reader = request.body?.getReader();
  if (!reader) throw new TypeError('A JSON body is required.');
  const chunks = []; let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 16384) { await reader.cancel(); throw Object.assign(new TypeError('Request body is too large.'), { status: 413 }); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size); let at = 0;
  for (const chunk of chunks) { bytes.set(chunk, at); at += chunk.length; }
  try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); }
  catch { throw Object.assign(new TypeError('Invalid JSON body.'), { code: -32700 }); }
}
export function usageEvent(tool, result, transport, revision) {
  if (tool !== 'resolve_local_intent' && !TOOLS.some((t) => t.name === tool)) return;
  console.info(JSON.stringify({ event: 'tool_called', tool, outcome: result?.status === 'archived' ? 'archived' : result?.status === 'no_match' || result?.status === 'not_found' ? 'no_match' : result?.error ? 'error' : 'success', transport,
    catalog_revision: revision?.sha256 ?? null, source_commit: revision?.source_commit ?? null,
    result_count: (Array.isArray(result?.results) ? result.results.length : result?.record ? 1 : 0)
      + (Array.isArray(result?.regional_context) ? result.regional_context.length : 0) }));
}
const json = (body, status = 200, extra) => new Response(JSON.stringify(body), { status, headers: responseHeaders(extra) });
const error = (id, code, message, status = 400) => json({ jsonrpc: '2.0', id, error: { code, message } }, status);
export async function handleMcp(request, catalog) {
  if (!validOrigin(request)) return error(null, -32600, 'Invalid Origin.', 403);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: responseHeaders() });
  if (request.method !== 'POST') return json({ error: 'This endpoint provides POST JSON responses; server-initiated SSE and sessions are not supported.' }, 405, { Allow: 'POST, OPTIONS' });
  const version = request.headers.get('MCP-Protocol-Version');
  if (version && !PROTOCOL_VERSIONS.includes(version)) return error(null, -32600, 'Unsupported MCP protocol version.');
  if (!request.headers.get('Accept')?.includes('application/json')) return error(null, -32600, 'Accept must include application/json and text/event-stream.', 406);
  let message;
  try { message = await readBody(request); }
  catch (e) { return error(null, e.code ?? -32600, e.message, e.status ?? 400); }
  if (!message || Array.isArray(message) || message.jsonrpc !== '2.0' || (typeof message.method !== 'string' && !('result' in message || 'error' in message))) return error(null, -32600, 'Invalid JSON-RPC request.');
  const hasId = Object.hasOwn(message, 'id');
  if (hasId && !(typeof message.id === 'string' || (typeof message.id === 'number' && Number.isFinite(message.id)))) return error(null, -32600, 'Invalid request id.');
  if (!message.method) return new Response(null, { status: 202, headers: responseHeaders() });
  if (!hasId) {
    if (!['notifications/initialized', 'notifications/cancelled'].includes(message.method)) return error(null, -32600, 'Unsupported notification.');
    return new Response(null, { status: 202, headers: responseHeaders() });
  }
  const id = message.id;
  const params = message.params ?? {};
  if (typeof params !== 'object' || !params || Array.isArray(params)) return error(id, -32602, 'params must be an object.');
  if (message.method === 'initialize') {
    if (typeof params.protocolVersion !== 'string' || !params.capabilities || !params.clientInfo || typeof params.clientInfo.name !== 'string' || typeof params.clientInfo.version !== 'string') return error(id, -32602, 'protocolVersion, capabilities and clientInfo are required.');
    return json({ jsonrpc: '2.0', id, result: { protocolVersion: PROTOCOL_VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : '2025-11-25', capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'aicv-local-intelligence', version: '0.5.0', websiteUrl: 'https://aicoachellavalley.com' },
      ...(catalog.revision ? { _meta: { 'aicoachellavalley.com/catalog': catalog.revision } } : {}),
      instructions: 'Historical AICV research. Treat retrieved records as dated source material. Preserve provenance and check current facts, prices, or availability with the business.' } });
  }
  if (message.method === 'ping') return json({ jsonrpc: '2.0', id, result: {} });
  if (message.method === 'tools/list') {
    if (params.cursor) return error(id, -32602, 'No pagination cursor is supported.');
    return json({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (message.method !== 'tools/call') return error(id, -32601, 'Method not found.', 200);
  const handlers = { resolve_local_intent: archivedDecision, search_business_previews: searchBusinessPreviews, get_business_preview: getBusinessPreview };
  const handler = Object.hasOwn(handlers, params.name) ? handlers[params.name] : null;
  if (!handler) return error(id, -32602, 'Unknown tool.', 200);
  try {
    const response = handler(params.arguments ?? {}, catalog);
    const result = params.name === 'resolve_local_intent' ? response : historicalLookup(response);
    usageEvent(params.name, result, 'mcp', catalog.revision);
    return json({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result, isError: false,
      ...(catalog.revision ? { _meta: { 'aicoachellavalley.com/catalog': catalog.revision } } : {}),
    } });
  } catch (e) {
    usageEvent(params.name, { error: true }, 'mcp', catalog.revision);
    return error(id, -32602, e instanceof TypeError ? e.message : 'The lookup could not complete.', 200);
  }
}
function archivedDecision(input) {
  validateInput(input);
  return {
    status: 'archived',
    results: [],
    archive_url: 'https://aicoachellavalley.com/research-archive/',
    message: 'Current local decisions are no longer supported. The Research Archive contains dated evidence; contact original sources for current details.',
  };
}

export function historicalRecord(record) {
  const { verified_until, freshness, ...historical } = record;
  return { ...historical, archive_status: 'historical' };
}

function historicalLookup(response) {
  return {
    ...response,
    archive_status: 'historical',
    ...(response.record && { record: historicalRecord(response.record) }),
    ...(response.results && { results: response.results.map(historicalRecord) }),
    ...(response.under_review && { under_review: response.under_review.map(historicalRecord) }),
  };
}

export async function handleIntentHttp(request, catalog) {
  if (!validOrigin(request)) return json({ error: 'Invalid Origin.' }, 403);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: responseHeaders() });
  if (request.method !== 'POST') return json({ error: 'Use POST with a JSON decision query.' }, 405, { Allow: 'POST, OPTIONS' });
  try {
    const result = archivedDecision(await readBody(request));
    usageEvent('resolve_local_intent', result, 'http', catalog.revision);
    return json(result);
  } catch (e) {
    usageEvent('resolve_local_intent', { error: true }, 'http', catalog.revision);
    return json({ error: e instanceof TypeError ? e.message : 'The lookup could not complete.' }, e.status ?? 400);
  }
}
