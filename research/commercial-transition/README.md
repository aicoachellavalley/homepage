# AICV commercial transition release notes

## Commercial identity and URL disposition

| Surface | Before | In this release candidate |
| --- | --- | --- |
| Homepage, About, contact, entity descriptions | Regional decision engine with public business profiles and research-led navigation | AI Coachella Valley helps valley businesses prepare for AI assistants through accurate information, accessible websites, and practical assistance. SunshineFM LLC remains the operator. |
| Get Agent Ready | Free desk card and $500 purchase for publishing and verifying control of a network profile | Free Agent Preview and DIY guidance. The proposed $500 assisted implementation is labeled inquiry only, with no checkout destination and no purchasable Offer in JSON-LD. |
| ChatGPT Business Hub | Free DIY guide and $500 professional setup | Both remain available, with eligibility confirmed before payment, owner-led verification, existing refund terms and no OpenAI affiliation or outcome guarantee. |
| Consulting | Individually scoped | The existing contact page and scheduling link lead to workshops, adoption and implementation. |
| Agent Visibility Report | No dedicated public results | Homepage introduction and reserved `/agent-visibility/` URL. The reserve page is noindex and omitted from the sitemap until validated findings exist. The nav points to the homepage introduction. One city and category for the first study, no published cadence or findings. |
| Existing research URLs | Mixed decision tools, research and merchant records | Original node, brief, report, desk, preview, methodology and demonstration paths are preserved. The Research Archive links to them and labels the managed records as historical. Live comparison and enrollment controls on Pages are retired. |
| `/mcp`, `/api/resolve-local-intent`, WebMCP and records | Local decision and historical lookup | Preserve existing endpoint and two historical business tools. Older resolver calls return an explicit archive result. The WebMCP archive bridge is available from technical documentation. Static feeds retain their array or object shapes and original dates. |

PreShift and Amy are independent. No pricing change, new subscription, automation, or report pipeline is part of this branch.

## Commercial decisions

- Approve the assisted implementation scope and terms separately. Proposed pilot cap is one location and one owner-controlled website, up to five factual prompts in each accessible assistant, up to three agreed corrections within two hours of website work, and one matched follow-up sample. Capture prompt, date, assistant, evidence, owner approval and change log. Where access, authority, or website constraints prevent a correction, agree on a handoff before accepting payment. DNS, crawler policy changes, third-party profiles and redesigns are outside this proposed scope.
- Agree on the final public desk snapshot before release. This branch holds the December 9 public overlay with 331 website observations, one enrolled record, and no published submissions or business claims. Confirm any commitments or correction activity after that snapshot and preserve existing purchase terms and support.

## Pre-release external actions

| Existing surface | Approval and release action |
| --- | --- |
| Stripe legacy Agent Ready Payment Link ending `8k801` | Link removal in this repository cannot stop previously copied links. Confirm the live link and any other account-only legacy destinations. Disable new legacy purchases with approval at cutover while retaining the payment ledger, webhook, refund and recovery handling. Keep Business Hub payment requests separate. |
| `aicv-previews` Worker, separate source repository | The historical preview fleet is served outside Pages. Its previous release record lists 241 pages with an old checkout CTA. Verify that count and prepare a companion release that replaces legacy sales controls on unclaimed pages with historical archive links and preserves approved claims, canonical URLs, dates, sales holds and robots directives. |
| `aicv-mcp`, separate research Worker | Direct legacy clients may still invoke current-decision tools. Prepare a companion release that keeps dated `get_node`, `get_regional_brief`, and `get_report`, constrains economic summaries to dated source material, and returns an archive response for `ask_the_desk`, `route_query`, and decision-oriented `query_venues`. This PR withdraws discovery of that host; it does not change the Worker. |
| `aicv-desks` external Worker | After snapshot and contractual review, close direct application and correction writes, retire the hourly website-check slices (`:07` UTC) and the daily 12:20 UTC Pages hook. Keep a dated read-only overlay only if needed for existing integrations. |
| Cloudflare AI Search | An earlier receipt shows scheduled indexing about every six hours. Verify current dashboard settings and owner dependencies; retire automatic indexing or scope it to archival retrieval only after approval. Existing semantic MCP is no longer advertised by this branch. |
| Weekly `aicv-surface-health`, analytics archive, activation recovery | Update retired discovery checks after cutover while retaining security monitoring and coverage of active surfaces. Keep the analytics retention job, activation outbox recovery and unmatched-payment alerts. |
| Search and crawler controls | Keep the same domain and robots.txt. Existing operations records show Search, Agent and Training allowed. Reconfirm the zone settings through authorized read access and retain them. |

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
- Production verification follows release approval. Run the existing official SDK check against the deployed commit and verify the legacy checkout is disabled without a real charge. Verify preview-Worker and external MCP changes independently, including older connected clients.
- Roll back by reverting the transition or selecting the prior approved Pages build for commit `ad16b1e`, then rerun the route, metadata and connector checks. Cloudflare Worker changes have separate rollback versions. Keep disabled legacy purchase links paused unless the owner explicitly authorizes reopening and verifies pre-existing payment obligations.
