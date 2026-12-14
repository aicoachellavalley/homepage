# AICV commercial transition release notes

## Commercial identity and URL disposition

| Surface | Before | In this release candidate |
| --- | --- | --- |
| Homepage, About, contact, entity descriptions | Regional decision engine with public business profiles and research-led navigation | AI Coachella Valley helps valley businesses prepare for AI assistants through accurate information, accessible websites, and practical assistance. SunshineFM LLC remains the operator. |
| Get Agent Ready | Free desk card and $500 purchase for publishing and verifying control of a network profile | Free Agent Preview and DIY guidance. The approved $500 pilot starts with an inquiry. Scope and authorization are agreed before payment. There is no checkout destination or purchasable Offer in JSON-LD. |
| ChatGPT Business Hub | Free DIY guide and $500 professional setup | Both remain available, with eligibility confirmed before payment, owner-led verification, existing refund terms and no OpenAI affiliation or outcome guarantee. |
| Consulting | Individually scoped | The existing contact page and scheduling link lead to workshops, adoption and implementation. |
| Agent Visibility Report | No dedicated public results | Homepage introduction and reserved `/agent-visibility/` URL. The reserve page is noindex and omitted from the sitemap until validated findings exist. The nav points to the homepage introduction. One city and category for the first study, no published cadence or findings. |
| Existing research URLs | Mixed decision tools, research and merchant records | Original node, brief, report, desk, preview, methodology and demonstration paths are preserved. The Research Archive links to them and labels the managed records as historical. Live comparison and enrollment controls on Pages are retired. |
| `/mcp`, `/api/resolve-local-intent`, WebMCP and records | Local decision and historical lookup | Preserve existing endpoint and two historical business tools. Older resolver calls return an explicit archive result. The WebMCP archive bridge is available from technical documentation. Static feeds retain their array or object shapes and original dates. |

PreShift and Amy are independent. No pricing change, new subscription, automation, or report pipeline is part of this branch.

## Commercial decisions

- The approved pilot covers one location and one owner-controlled website, up to five factual prompts in each accessible assistant, up to three agreed corrections within two hours of website work, and one matched follow-up sample. Capture prompt, date, assistant, evidence, owner approval and change log. Agree a written scope and handoff before accepting payment if access or authorization prevents a correction. DNS, crawler policy, third-party profiles and redesigns are outside the pilot.
- The desk overlay was frozen on December 13, 2026 Pacific, after public desk writes were closed. The snapshot contains 331 observations and one enrolled record. Original observation dates, correction and removal support, and legacy payment recovery are preserved.

## Pre-release external actions

| Existing surface | Approval and release action |
| --- | --- |
| Stripe legacy Agent Ready Payment Link ending `8k801` | Stripe readback confirmed it is active, is the only active Payment Link in AICV Network, and has the legacy review redirect. Deactivate this link after approval. Preserve the payment ledger, redirect target, webhooks, refund and recovery handling, and separate Business Hub invoicing. |
| `aicv-previews` | The [companion branch](https://github.com/aicoachellavalley/aicv-mva/tree/codex/commercial-cutover) replaces checkout and enrollment CTAs in archived HTML. The tracked bundle has 241 legacy checkout pages. Local Worker checks cover ordinary and noindex pages, aliases, sale holds and sitemap bytes. Production authorization is needed for the existing predeploy gates and version rollout. |
| `aicv-mcp` and `aicv-desks` | The [companion branch](https://github.com/aicoachellavalley/aicv-mcp/tree/codex/commercial-cutover) retains four dated research tools, returns an archive result for legacy decisions, closes desk submissions, and retains a historical read-only overlay for compatibility. Account authorization is needed for versions, routes, and the separate cron change. |
| `.org` discovery and weekly health check | The [.org card branch](https://github.com/aicoachellavalley/aicoachellavalley-org/tree/codex/commercial-cutover) and [monitor branch](https://github.com/aicoachellavalley/docs/tree/codex/commercial-cutover) match the four research tools without changing site pages or alert delivery. Publish with the connector cutover. Keep the Monday health check, analytics retention, activation outbox, and unmatched-payment alerts. |
| Crawler access and Cloudflare AI Search | Keep normal search indexing, sitemap destinations, robots.txt, and zone crawler settings. Reconfirm the live settings and rollback versions with an authorized Cloudflare session. Keep existing AI Search retrieval and cadence unless the live account check identifies an unsupported current-decision claim or an unused desk-specific job. |

## Search and AI preservation

- Pre-change Google Search Console and Bing windows align on November 10–December 7, 2026. Detailed account baseline is saved privately with the user’s review artifacts. Search Console indexed coverage and top landing pages, Bing performance, a sampled URL inspection cohort, and archived public sitemap and crawler policies were recorded. The Bing backlinks view returned no rows. GA4 and crawler visit tracking were not connected, and separate generative performance data was unavailable in the connector.
- Public, signed-out Google AI Mode and AI Overview samples answered the same question about what AICV is and what it offers. Both reflected the previous regional-network positioning; AI Mode also described the legacy $500 product and the separate Business Hub offer. These are dated samples. No ChatGPT sample was collected.
- Base build compared with branch build: 623 prior primary sitemap URLs are retained; the archive hub is the only addition. All seven sitemap-index destinations are unchanged. The robots.txt file is byte-identical. Retest the CVEP case record, Stagecoach node, representative briefs and previously linked preview paths after release.
- After the authorized release, compare the same public URLs and indexed states, re-run the identical prompt in the same signed-out mode, and compare equivalent settled 28-day provider windows. A spot check cannot establish lasting rankings or AI citation retention.

## Test inventory

The original source contains 204 cases. The comparison run on a clean source export passed 203 and skipped the full-history date check because the export had no Git history. The feature branch runs all 183 cases, including that date check.

| Suite | Before → after | Reconciliation |
| --- | --- | --- |
| About | 8 → 2 | Consolidated identity checks into canonical organization data, consistent public descriptions, stable URLs, ownership, footer and key facts. Retired assertions about the decision-engine description, literal copies of organization fields, and layout of the removed About FAQ and price list. Pricing and structured-data safeguards still run in the commercial checks and existing build gates. |
| Get Agent Ready | 19 → 4 | Retired tests for the removed desk listing, live checkout and matching UI, MVA activation and comparison cards, and former sales copy layout. Consolidated assertions for the free diagnostic and its limits, the scoped inquiry with no checkout or purchasable Offer, independent Business Hub eligibility and refund terms, and archived fictional-example integrity and indexing protections. This suite still checks WAF, DDoS, authentication and private-area guidance. |
| All remaining suites | 177 → 177 | Replaced obsolete homepage and desk checkout expectations with current navigation, archive/no-checkout and report-reservation checks. Archived resolver tests retain their decision fixtures, while transport tests now check the historical retrieval and explicit archival response. WebMCP availability is limited to technical access. Publication holds, CORS/protocol validation, body limits, date/provenance checks, escape handling and preview safeguards remain tested. |

## Validation and rollback

- 183 local tests and all existing build gates pass with `AICV_NO_INDEXNOW=1 npm run build` to avoid notifying indexes while validating this branch. Resolver benchmarks now test the preserved research algorithm offline. Transport tests assert the public archive response, dated retrieval, and preserved protocol and validation protections. Commercial tests assert the replacement navigation, inquiry-only state, refund terms, and existing fictional-example protections.
- Local browser checks at desktop and mobile widths cover the homepage, Agent Preview, Business Hub, archive hub, Stagecoach node and CVEP case record. [Desktop capture](./homepage-desktop.jpg) · [Mobile capture](./homepage-mobile.jpg).
- The existing `aicv-api` Worker returned a verdict, readability dimensions, and agent-access data for the public AICV homepage. Its browser CORS response permits the production origin. A Cloudflare Pages preview can show the form but cannot submit it. Retain the allowlist and recheck the diagnostic from the production site after approval.

### Coordinated production cutover

1. Wait for production approval. Confirm GitHub merge access, Cloudflare production access, and Stripe Payment Link write authorization. Record the active Pages deployments for `.com` and `.org`, the active Worker version IDs, desk trigger list, and search policy. Run the existing preview corpus and read-only D1 seed gates. Record in-flight desk corrections and legacy payments through the established operator tools.
2. Deactivate only `…8k801`. Verify the link is inactive and shows Stripe’s expiration response without a charge. Keep paid review URLs, the payment ledger, refunds, signed webhooks, recovery and Business Hub payments working. Publish the desk code version with archived mode enabled. Use version deployment to leave the configured schedule untouched until the snapshot is captured. The archived handler ignores already queued cron events.
3. Confirm desk writes return an archive response and the overlay is readable. On the actual Pacific cutover date run `node scripts/fetch-desk-overlay.mjs --archive-cutover "$(TZ=America/Los_Angeles date +%F)"` from the homepage checkout. Review the overlay against the last build and outstanding corrections. Commit it to PR #18, rerun the build and preview checks, and confirm the machine-readable and displayed archive date agree. A failed capture is a release stop.
4. Merge the confirmed homepage candidate and publish the preview Worker, research MCP, `.org` discovery card and weekly monitor in the same window. Once the snapshot is frozen, apply the desk trigger configuration to remove the hourly `7 * * * *` UTC check and `20 12 * * *` UTC Pages rebuild. Verify the route remains configured and both schedules are absent. Keep the weekly health check and all payment and security jobs.
5. Verify live desktop and mobile pages, inquiry-only pilot and independent Business Hub, free Agent Preview from the production origin, archive labels and dates, pre-change sitemap coverage, crawler policy, structured data, historical preview routes, and the official SDK check against the live commit. Check both MCP endpoints, old callers, Stripe’s inactive link and legacy review and recovery. Compare search and AI visibility with the saved baseline when equivalent reporting data settles.

### Rollback

- Stop the rollout at the first failed gate and retain the snapshot and payment records. Restore the affected Pages deployment or revert the release commit. The pre-cutover `.com` source is `4888f2b`, which includes the December node re-verification. Restore the recorded previous Worker versions and revert the `.org` machine card and health-check expectations together when rolling back the research connector.
- Preserve D1, KV, claim records, checkout sessions and refunds. Worker version rollback does not revert connected data or schedule configuration. Restore either desk cron separately only if that job and its earlier write behavior are explicitly approved for restoration. Keep the Stripe link inactive unless the owner explicitly approves reopening it after reconciling all legacy payment obligations. Recheck crawler settings, debt recovery and previously paid review access after rollback.
