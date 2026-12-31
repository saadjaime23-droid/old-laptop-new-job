import { ramLimit } from './spec.js';

/**
 * Compares a laptop with what each job needs.
 *
 * status:
 *   'great'   meets everything, comfortably
 *   'fits'    meets the minimum
 *   'limited' works in a reduced way that the job itself describes
 *   'upgrade' would fit with more memory, or a bigger or faster drive
 *   'ask'     nothing rules it out, but something needed is unknown
 *   'no'      something that cannot be upgraded is missing
 */
const check = {
  arch: (need, s) => (s.arch === null ? null : need.includes(s.arch)),
  sse41: (need, s) => s.sse41,
  uefi: (need, s) => s.uefi,
  pc: (need, s) => !s.mac,
  win11: (need, s) => s.win11,
  year: (need, s) => (s.year === null ? null : s.year >= need),
  cores: (need, s) => (s.cores === null ? null : s.cores >= need),
  // 7.7 GB is what an 8 GB laptop reports.
  ram: (need, s) => (s.ram === null ? null : s.ram >= need * 0.93),
  disk: (need, s) => (s.disk === null ? null : s.disk >= need * 0.9),
  ssd: (need, s) => s.ssd,
};
const FIXABLE = new Set(['ram', 'disk', 'ssd']);

function weigh(needs, spec) {
  const failed = [];
  const unknown = [];
  for (const [key, need] of Object.entries(needs ?? {})) {
    const ok = check[key](need, spec);
    if (ok === null || ok === undefined) unknown.push(key);
    else if (!ok) failed.push(key);
  }
  return { failed, unknown };
}

export function judge(job, spec) {
  const { failed, unknown } = weigh(job.needs, spec);
  const hard = failed.filter((k) => !FIXABLE.has(k));
  const base = { job, failed, unknown };

  if (failed.length) {
    const spare = job.otherwise && weigh(job.otherwise.needs, spec);
    if (spare && !spare.failed.length && !spare.unknown.length) return { ...base, status: 'limited' };
    return { ...base, status: hard.length ? 'no' : 'upgrade' };
  }
  if (unknown.length) return { ...base, status: 'ask' };
  const better = weigh(job.better, spec);
  return { ...base, status: better.failed.length || better.unknown.length ? 'fits' : 'great', short: better.failed };
}

export const CAN = new Set(['great', 'fits', 'limited']);
const ORDER = { great: 0, fits: 1, limited: 2, ask: 3, upgrade: 4, no: 5 };

export function judgeAll(jobs, spec) {
  return jobs.map((job) => judge(job, spec)).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
}

export const countJobs = (results) => results.filter((r) => CAN.has(r.status)).length;

/** The cheapest single change that opens the most new jobs, or null. */
export function bestUpgrade(jobs, spec) {
  if (spec.ram === null && spec.ssd === null) return null;
  const now = countJobs(judgeAll(jobs, spec));
  const options = [];
  for (const ram of [2, 4, 8, 16]) {
    if (spec.ram !== null && ram > spec.ram * 1.2 && ram <= ramLimit(spec)) options.push({ kind: 'ram', ram, spec: { ...spec, ram } });
  }
  if (spec.ssd === false || (spec.disk !== null && spec.disk < 100)) options.push({ kind: 'ssd', spec: { ...spec, ssd: true, disk: Math.max(spec.disk ?? 0, 240) } });
  let best = null;
  for (const o of options) {
    const gain = countJobs(judgeAll(jobs, o.spec)) - now;
    if (gain > 0 && (!best || gain > best.gain)) best = { ...o, gain };
  }
  return best;
}
