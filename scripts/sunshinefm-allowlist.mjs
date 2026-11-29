// The ONLY SunshineFM mentions allowed on .com (founder ruling 2026-11-28, item 5:
// remaining strings are listed and kept, never changed). Read by check-ownership.mjs.
/* ALLOWED — strings kept on purpose. Matched case-insensitively and removed
 * before MENTION runs. Keep each one narrow; never add an ownership phrase. */
export const ALLOWED = [
  [/[a-z0-9-]+\.sunshinefm\.workers\.dev/gi, 'Cloudflare account subdomain: the free check API and preview services run on it. A hostname, not an ownership claim; moving it needs a custom domain.'],
  [/sunshinefm\.beehiiv\.com/gi, "The founder's newsletter: a visible link on /about/ only. Never in sameAs."],
  [/founder of SunshineFM/gi, 'Founder bio (about page; one report author line).'],
  [/SunshineFM Startup Studios/gi, 'A valley company covered in published research (node, brief).'],
  [/SunshineFM,? broadcasting from Rancho Mirage/gi, 'Published research: the radio station as a valley media fact.'],
  [/SunshineFM broadcast archive/gi, 'Published research: a cited source.'],
  [/SunshineFM (?:Launches|launched|represents)/gi, 'Published brief about the station launch (2026-01-11).'],
  [/inquiry to SunshineFM/gi, 'Published brief (2026-02-23): who received an inquiry.'],
  [/signals from SunshineFM/gi, 'Published brief (2026-03-04): where the signals came from.'],
  [/lives on SunshineFM/gi, '/founding-111/ holding notice: the curated list moved to sunshine.fm/list.'],
  [/sunshinefm-(?:launch|startup-studios)/gi, 'URL slugs of published records and their redirects.'],
  [/AICV and SunshineFM thesis/gi, 'Published brief (2026-02-17): an argument attributed to both.'],
  [/pattern SunshineFM has observed/gi, 'Published brief (2026-02-17): an observation attributed to the station.'],
  [/AI Coachella Valley and SunshineFM operate as the valley's AI-forward/gi, 'Published brief (2026-03-13): editorial description of the valley media landscape.'],
  [/SunshineFM produces original AI-focused business/gi, 'Published brief (2026-03-13): what the station produces.'],
  [/is a SunshineFM product and is maintained there/gi, '/founding-111/ holding notice: where the curated list now lives.'],
  [/SunshineFM is tracking these Super PACs/gi, 'Published report (State of AI Q1 2026): attributed tracking.'],
  [/a SunshineFM Bluesky AT Protocol distribution worker/gi, 'Published node (AI economy): a valley tool, named.'],
  [/SunshineFM's daily radio show/gi, 'Published node (AI economy): the station as a valley media fact.'],
  [/SunshineFM broadcast records/gi, 'Published node (AI economy): a cited source.'],
];
