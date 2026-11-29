# Regional node review — November 29, 2026

Base: main `55f4475ccb8e9649d12a3844172dd96d5fc257fb`.
Focused factual review. Sat authorized applying the suggested corrections on November 29 after the preview below. Release is limited to the four factual corrections in PR #13; broader journey work, submissions and outreach are not included.

## Proposal and staged corrections

1. Palm Valley School: stop recommending an operating school or admissions/tours. CDE's official indexed directory lists closure June 30, 2026 (directory updated July 8). Detail retrieval was blocked after redirect; this limitation is stated in the node. The school homepage still advertises old enrollment; the recorded admissions URL returns 404. Keep historical campus and academic observations explicitly historical, remove the admissions handoff, and set the editorial verification flag false. Preserve the September 25 research date. No successor operator, sale, Alpha school or reopening is inferred.
2. Education Corridor and Workforce/Talent: remove universal current free-tuition claims. COD's own plEDGE for All page describes phased eligibility and a March 1, 2027 application opening. Retain unrelated institutional research and original dates; add a targeted tuition-source note.
3. PSP Airport: replace the false absence-of-transit claim with official airport transportation and SunLine schedule links. Nearby stops require a walk; the correction promises neither a direct bus to every destination nor particular travel times. No flight or traffic measurements renewed.
4. Workspace catalog: CVWBC now lists Palm Desert alongside Indio and Cathedral City rather than Beaumont. Update only the geography fact and its field evidence check dates; preserve aggregate October 7 research dates and all other fields.

Full receipts: `regional-node-source-checks-2026-11-29.json`. These are targeted desk checks, not facility inspections, operator attestations or a census remeasurement. Web-reader results may be cached; an accessible landing page does not prove a form can be submitted or a booking completed. No hours, menu, inventory or promotional offer maintenance was performed. No assistant-citation outcomes are promised.

## Journey assessment and separate follow-up decisions

| Stage | Observed destination | Recommendation / decision |
| --- | --- | --- |
| Team Retreat | `/plan-team-retreat/`; six sampled resort meeting/inquiry pages retrieved | Keep comparison and direct operator handoffs. No venue capacity or availability refresh is claimed. |
| Satellite Base | Homepage now uses `/choose-workspace/`; seven dated records | Previous routing gap is fixed on main. Keep workspace choice separate from housing, connectivity performance and live access confirmation. |
| Relocate the Startup | Homepage calls this “Research a Startup Move” and points to the broad intelligence index | Prioritize a focused relocation research destination with explicit school operating status and tuition eligibility. Dedicated page, naming and scope need Sat's decision. |
| Build, Invest, and Belong | Homepage links Palm Desert Economic Development | Decide whether to retain this city-specific destination or commission a valley-wide business/community pathway. Do not silently substitute broad unsupported recommendations. |

Six overdue nodes still have July 29 review dates: Coachella Valley Economic Development, Node Zero, Indian Wells Economic Development, Riverside County Economic Development, North Palm Desert Development Zone, AI Economy Coachella Valley. All remain unverified in generated nodes.json under the existing 90-day safeguard. Recommend prioritizing the economic-development and infrastructure records before any broader destination expansion; this run does not claim those nodes were reverified.

The separate Palm Valley business preview remains a dated identity/measurement record (July 22, 2026), not present suitability. Decide whether to commission an explicit closure amendment across historical preview surfaces; this draft corrects the regional node and does not alter historical measurement data or counts.

## Existing work and limits

Open PR #4 already proposes arrival/Indio/2027 giving changes from October 30. Some arrival copy and the giving record have since changed on main; compare/rebase and remove superseded hunks before considering it. Do not merge #4 wholesale. PR #11 separately covers Date Festival naming and booking corrections; not duplicated here.

Canonical external Claude Project/playbook and journal paths referenced by repository guidance were unavailable. No schema, architecture or enum changes were made. `status: live` continues to describe the published PVS record, not an operating school; its text and verification flag state the closure. Existing source review dates remain; `last_modified` records the edits. No new node or brief was added, so counts remain 79 nodes, 178 briefs, 15 reports.

## Validation

- `npm audit --audit-level=low`: zero reported vulnerabilities.
- `AICV_NO_INDEXNOW=1 AICV_NO_OVERLAY=1 npm run build`: 203 tests passed, one skipped; zero failed. Ownership, entity, amendment, node-content, page-structure and preview-safety gates passed; 654 generated HTML files and 10,023 internal links checked.
- Generated nodes.json, per-node pages and llms-full content agree through the existing node-content gate. Targeted assertions confirmed original last_updated values, PVS verification false, and all six overdue records unverified. Freshness implementation unchanged.
- Homepage's unrelated live news feed timed out during build; the local band is empty. This is not a production deployment.
- Immutable Cloudflare preview succeeded: https://2b37efe4.aicoachellavalley-homepage.pages.dev (commit 36bbc50); both GitHub Actions checks passed. The original SDK verifier stopped after four retreat cases because it requires every action check date to equal its retained research date (November 24 versus October 7). A temporary verifier changing only that assertion to require an ISO action-check date passed all 18 retreat and 14 workspace cases, plus identity, clarification and negative controls. This is a qualified supplemental result, not a pass of the unchanged verifier. No application/date logic was altered. See regional-node-preview-check-2026-11-29.json. No merge or production release before Sat's approval.
