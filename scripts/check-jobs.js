#!/usr/bin/env node
// Opens every link in jobs/ and says which ones fail, and which requirements are due for another look.
import { loadJobs } from './jobs.js';

const jobs = loadJobs();
const links = new Map();
for (const j of jobs) for (const url of [j.use.url, ...j.sources.map((s) => s.url)]) links.set(url, [...(links.get(url) ?? []), j.id]);

let bad = 0;
for (const [url, ids] of links) {
  let status;
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (old-laptop-new-job link check)' } });
    status = res.status;
  } catch (e) {
    status = e.cause?.code ?? e.name;
  }
  // Some sites refuse robots with 403 or 429. That is not a dead link.
  if (status !== 200 && status !== 403 && status !== 429) { bad++; console.log(`${status}  ${url}  (${ids.join(', ')})`); }
}
const old = jobs.filter((j) => j.sources.some((s) => Date.now() - Date.parse(s.checked) > 270 * 864e5));
if (old.length) console.log(`Not checked in nine months: ${old.map((j) => j.id).join(', ')}`);
console.log(`${links.size} links, ${bad} broken.`);
process.exitCode = bad ? 1 : 0;
