#!/usr/bin/env node
// Opens every link in jobs/ and says which ones fail, and which requirements are due for another look.
import { loadJobs, loadShared } from './jobs.js';

const jobs = loadJobs();
const links = new Map();
const inSteps = (steps = []) => steps.flatMap((s) => [
  ...(s.links ?? []).map((l) => l.url), ...(s.links32 ?? []).map((l) => l.url),
  // Addresses inside the commands too, except the ones on the reader's own network.
  ...(s.cmd ?? []).flatMap((c) => c.match(/https:\/\/[^\s"']+/g) ?? []),
]);
const inSetup = (s) => (s ? [s.official.url, ...inSteps(s.steps)] : []);
for (const url of inSteps(Object.values(loadShared()))) links.set(url, ['shared steps']);
for (const j of jobs) for (const url of [j.use.url, j.otherwise?.use?.url, ...inSetup(j.setup), ...inSetup(j.otherwise?.setup), ...j.sources.map((s) => s.url)]) if (url) links.set(url, [...(links.get(url) ?? []), j.id]);

async function open(url) {
  let status;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (old-laptop-new-job link check)' } });
      if (res.status < 500) return res.status;
      status = res.status;
    } catch (e) {
      status = e.cause?.code ?? e.name;
    }
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
  return status;
}

let bad = 0;
for (const [url, ids] of links) {
  const status = await open(url);
  if (status === 200) continue;
  // Some sites turn robots away or drop the connection. Only a page that is gone counts as broken.
  const gone = status === 404 || status === 410 || status === 'ENOTFOUND';
  if (gone) bad++;
  console.log(`${gone ? 'BROKEN' : 'look by hand'}  ${status}  ${url}  (${ids.join(', ')})`);
}
const old = jobs.filter((j) => j.sources.some((s) => Date.now() - Date.parse(s.checked) > 270 * 864e5));
if (old.length) console.log(`Not checked in nine months: ${old.map((j) => j.id).join(', ')}`);
console.log(`${links.size} links, ${bad} broken.`);
process.exitCode = bad ? 1 : 0;
