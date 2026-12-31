#!/usr/bin/env node
// Prints what a guide asks people to type on the laptop, in order. The workflow "Guides" runs it on a clean Debian.
// Usage: node scripts/guide-commands.js photos 4   (the job, and the memory in GB)
import { loadJobs, loadShared } from './jobs.js';

const [id, ram] = process.argv.slice(2);
const job = loadJobs().find((j) => j.id === id);
const shared = loadShared();
if (!job) throw new Error(`There is no job called ${id}`);

// Typed on another computer, opened in a browser, or for editing by hand.
const elsewhere = /^(hostname|ssh |scp |nano |https?:|smb:|\\\\|\{ip\})/;
for (const step of job.setup.steps) {
  const s = typeof step === 'string' ? shared[step] : { ...shared[step.step], ...step };
  if (/^Only if it has/.test(s.title.en) && Number(ram) > job.otherwise.needs.ram) continue;
  const lines = (s.cmd ?? []).filter((c) => !elsewhere.test(c));
  // The lid step ends with a restart, which would cut the connection in the middle of the list.
  if (lines.length) console.log(`echo '== ${s.title.en.replace(/'/g, '')}'\n${lines.join('\n').replace(/^sudo reboot$/m, 'touch ~/restart-please').replaceAll('{user}', 'mary')}`);
}
