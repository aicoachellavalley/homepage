// Captures the final desk overlay once, on the approved production cutover date.
// Website builds use the committed snapshot and never invoke this command.
import { writeFileSync } from 'node:fs';
const target = new URL('../src/data/desks/overlay.json', import.meta.url);
const [flag, cutoverDate] = process.argv.slice(2);
const localDate = new Intl.DateTimeFormat('en-CA', { dateStyle: 'short', timeZone: 'America/Los_Angeles' }).format(new Date());
if (flag !== '--archive-cutover' || cutoverDate !== localDate) {
  throw new Error(`Use --archive-cutover ${localDate} on the approved production cutover date (Pacific time).`);
}

const res = await fetch('https://aicoachellavalley.com/api/desks/overlay.json', { signal: AbortSignal.timeout(15000), cache: 'no-store' });
if (!res.ok) throw new Error(`Desk overlay HTTP ${res.status}`);
const { observations, supplied, claims, submissions, archive_status } = await res.json();
const object = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
if (archive_status !== 'historical' || !object(observations) || !Object.keys(observations).length ||
    !Array.isArray(supplied) || !object(claims) || !object(submissions)) {
  throw new Error('Expected the production desk overlay from the archived Worker. The existing snapshot was kept.');
}
writeFileSync(target, JSON.stringify({ archive_snapshot_date: cutoverDate, observations, supplied, claims, submissions }) + '\n');
console.log(`Desk snapshot ${cutoverDate}: ${Object.keys(observations).length} observations, ${supplied.length} enrolled, ${Object.keys(claims).length} claims.`);
