# AICV — aicoachellavalley.com repo

## Canonical workflow reference

The canonical schema, voice rules, and workflow documentation
for AICV live at ~/AICV/core/playbook/. When working on AICV
content here, that's where the rules come from. Live content
lives here in src/content/; rules live there.

### Stack
Astro + Cloudflare Pages. Mintlify as a hosted doc site was retired
April 2026. The former docs/ folder has been restructured into
~/AICV/core/playbook/ as the canonical workflow/schema store
(content-free).

### CRITICAL: Source of Truth
All schemas, workflows, content type definitions, and strategic
decisions live in the AICV Claude Project (Claude.ai). This file
is a repo orientation only. For architectural changes, schema
questions, or anything beyond file execution — consult the
Claude Project first.

## What this repo is

Astro source for aicoachellavalley.com, the commercial AI services site and
historical Research Archive for AI Coachella Valley.

GitHub: https://github.com/aicoachellavalley/homepage
Live: https://aicoachellavalley.com

**GitHub repo name vs local directory name.** This local directory is named `com/` for ergonomic parity with `org/`, but the GitHub remote is `aicoachellavalley/homepage` — not `aicoachellavalley/com`. Any code or prompt that hardcodes GitHub raw URLs, clones from GitHub, or references the repo by name must use `homepage`.

Verify with: `git remote -v`

Surfaced 2026-04-20 when aicv-mcp's GITHUB_RAW constant pointed at the non-existent `aicoachellavalley/com` repo, causing get_node to fail silently for ~2 weeks. The trap fires anywhere in the codebase that infers the remote name from the local directory.

## Repo structure

src/content/briefs/   — Intelligence Brief MDX files
src/content/nodes/    — Node MDX files
src/content/reports/  — Report MDX files
public/               — Static assets
scripts/              — Build scripts
  build-static-json.cjs — Run after every brief or node session

## Key commands

Build static JSON (run after every content session):
  node scripts/build-static-json.cjs
  from ~/AICV/core/com/

Deploy:
  Push to main — Cloudflare auto-deploys com on push (git push origin main).
  Never `wrangler pages deploy` com — a direct upload diverges production from
  origin/main. (See playbook ARCHITECTURE.md → Deployment notes.)

Org site deploy (after an approved org source change):
  Build and push core/org to origin/main; Cloudflare builds and deploys it.
  Never upload the repository root with Wrangler. Deployment mechanics are
  canonical in playbook/ARCHITECTURE.md.

## Companion files (in Claude Project)

- CLAUDE.md — full schemas, workflows, MDX rules, strategy
- STATE.md — live counts, active month, last commit
- ARCHITECTURE.md — infra, workers, deployment details
- NODES.md — full node plan with status
- VOICE.md — @CoachellaAI tone brief

## MCP discovery

The existing Pages MCP endpoint at `/mcp` retrieves dated preview records.
Legacy local decision calls return an explicit archive response. The
discovery cards, plugin package, and WebMCP technical page advertise
historical retrieval. The separate research, preview, and desk Workers are
outside this repository. See
[commercial transition notes](research/commercial-transition/README.md)
for the external cutover and rollback gates.

## Side effects (required after every session)

Every brief filed → 📡 journal line item in ~/AICV/sunshine-fm/journal/index.html
Every node added → 📓 journal line item in ~/AICV/sunshine-fm/journal/index.html
Every session → update STATE.md counts and last commit hash
