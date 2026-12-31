import test from 'node:test';
import assert from 'node:assert/strict';
import { assume, read, withYear } from '../web/spec.js';
import { CAN, bestUpgrade, countJobs, judgeAll } from '../web/judge.js';
import { BRANDS, brandOf, guideFor } from '../web/guide.js';
import { STICKERS, TILES, lidSvg } from '../web/stickers.js';
import { cardSvg } from '../web/card.js';
import { STRINGS } from '../web/strings.js';
import { loadJobs, loadShared } from '../scripts/jobs.js';

const jobs = loadJobs();
const of = (text) => Object.fromEntries(judgeAll(jobs, read(text)).map((r) => [r.job.id, r.status]));

test('A 32-bit netbook keeps the jobs made for it, and only those', () => {
  const r = of('HP Mini Atom N270 1GB RAM 160GB HDD');
  assert.deepEqual(Object.keys(r).filter((k) => CAN.has(r[k])).sort(), ['ads', 'wall', 'writing']);
});

test('Photos: full with 6 GB, limited with 4, upgrade with 2', () => {
  assert.equal(of('i5-3320M 8GB 256GB SSD').photos, 'great');
  assert.equal(of('i5-3320M 6GB 256GB HDD').photos, 'fits');
  assert.equal(of('i5-3320M 4GB 256GB SSD').photos, 'limited');
  assert.equal(of('i5-3320M 2GB 256GB SSD').photos, 'upgrade');
});

test('Films need SSE4.1: early Core 2 is out, late Core 2 is in', () => {
  assert.equal(of('Core 2 Duo T7250 4GB 160GB').movies, 'no');
  assert.equal(of('Core 2 Duo P8600 4GB 160GB').movies, 'fits');
});

test('Windows: 11 if listed, 10 for now if not, never on a Mac', () => {
  assert.equal(of('i5-8250U 8GB 256GB SSD').windows, 'great');
  assert.equal(of('i5-7200U 8GB 256GB SSD').windows, 'limited');
  assert.equal(of('MacBook Pro 2012 i7 16GB 512GB SSD').windows, 'no');
});

test('A missing detail asks, it does not refuse', () => {
  assert.equal(of('i5-3320M 4GB 256GB').home, 'ask');
  assert.equal(countJobs(judgeAll(jobs, read('Sony Vaio'))), 0);
  assert.ok(judgeAll(jobs, read('Sony Vaio')).every((r) => r.status === 'ask'));
});

test('A model or a year is enough to get an answer, whatever the laptop', () => {
  for (let year = 2004; year <= 2024; year += 1) {
    const { spec, ask } = assume(withYear(read('Some Brand 123'), year));
    assert.equal(ask, null);
    assert.ok(countJobs(judgeAll(jobs, spec)) >= 1, String(year));
  }
  // What a person typed on a phone, field by field. Nothing is left waiting for a detail.
  const typed = { ...withYear(read('Dell latitude 7690'), 2023), ram: 16, disk: 256, ssd: true };
  assert.equal(countJobs(judgeAll(jobs, assume(typed).spec)), jobs.length);
});

test('The best upgrade is the smallest one that opens the most jobs', () => {
  const best = bestUpgrade(jobs, read('Core 2 Duo T7250 2GB 160GB HDD'));
  assert.deepEqual([best.kind, best.ram, best.gain], ['ram', 4, 2]);
  assert.equal(bestUpgrade(jobs, read('i5-8250U 16GB 512GB SSD')), null);
});

test('More memory never takes a job away', () => {
  for (const cpu of ['Atom N270', 'T7250', 'i5-3320M', 'i5-8250U', 'A6-6310']) {
    let last = 0;
    for (const ram of [0.5, 1, 2, 4, 6, 8, 16]) {
      const n = countJobs(judgeAll(jobs, { ...read(`${cpu} 160GB HDD`), ram }));
      assert.ok(n >= last, `${cpu} with ${ram} GB`);
      last = n;
    }
  }
});

test('Every job is complete, bilingual and has a sticker', () => {
  const needs = ['arch', 'sse41', 'uefi', 'win11', 'pc', 'year', 'cores', 'ram', 'disk', 'ssd'];
  for (const j of jobs) {
    for (const k of ['name', 'pitch', 'catch']) for (const l of ['en', 'es']) assert.ok(j[k]?.[l], `${j.file}: ${k}.${l}`);
    assert.ok(STICKERS[j.id], `${j.file}: no sticker`);
    assert.equal(j.file, `${j.id}.json`);
    assert.match(j.use.url, /^https:\/\//);
    assert.ok(j.sources.length > 0 && j.sources.every((s) => /^https:\/\//.test(s.url) && /^\d{4}-\d\d-\d\d$/.test(s.checked) && s.what), `${j.file}: sources`);
    for (const k of Object.keys({ ...j.needs, ...j.better, ...j.otherwise?.needs })) assert.ok(needs.includes(k), `${j.file}: unknown need ${k}`);
  }
});

test('Both languages have the same texts', () => {
  const shape = (o) => Object.entries(o).map(([k, v]) => (v && typeof v === 'object' ? `${k}{${shape(v)}}` : `${k}:${typeof v}`)).sort().join();
  assert.equal(shape(STRINGS.en), shape(STRINGS.es));
});

test('Pictures: names cannot inject markup, and every job has its place', () => {
  assert.ok(!cardSvg({ stuck: new Set(), count: 3, model: '<image href=x onerror=1>' }).includes('<image'));
  const all = lidSvg({ stuck: new Set(jobs.map((j) => j.id)) });
  for (const j of jobs) assert.ok(all.includes(`data-job="${j.id}"`), j.id);
});

test('Every job has a block of colour with text that can be read', () => {
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (const j of jobs) {
    const [a, b] = TILES[j.id].map(light);
    const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(contrast >= 4.5, `${j.id}: ${contrast.toFixed(1)}`);
  }
});

test('Every job has a guide without holes, in both languages, for old and new laptops', () => {
  const shared = loadShared();
  for (const job of jobs) for (const limited of [false, true]) for (const lang of ['en', 'es']) for (const arch of ['x64', 'x86']) for (const brand of [null, ...BRANDS.map(([b]) => b)]) {
    const g = guideFor(job, { shared, spec: { arch }, lang, words: STRINGS[lang], limited, brand });
    assert.ok(g.steps.length >= 3 && g.need.length && g.official.url.startsWith('https://'), job.id);
    assert.ok(g.need.every(Boolean), job.id);
    for (const s of g.steps) {
      const all = [s.title, s.text, s.note ?? ''].join(' ');
      assert.ok(s.title && s.text, `${job.id}: ${s.title}`);
      assert.ok(!/undefined|null|\{\w+\}/.test(all), `${job.id} ${lang} ${arch} ${brand}: ${all}`);
      for (const c of s.cmd) assert.ok(!/\{(?!user\}|ip\})\w+\}/.test(c), `${job.id}: ${c}`);
      for (const link of s.links) assert.ok(link.name && link.url.startsWith('https://'), `${job.id}: ${link.url}`);
    }
    // Where a command needs an address, some step before it has to ask for it.
    const asks = g.steps.findIndex((s) => s.fill);
    const uses = g.steps.findIndex((s) => s.cmd.some((c) => /\{(user|ip)\}/.test(c)));
    assert.ok(uses === -1 || (asks !== -1 && asks <= uses), `${job.id}: nobody asked for the address`);
  }
});

test('Whatever erases the drive comes after saving the files', () => {
  for (const job of jobs) {
    const ids = job.setup.steps.map((s) => (typeof s === 'string' ? s : s.step ?? s.note?.en ?? ''));
    const erases = ids.findIndex((s) => s === 'debian' || /step that erases the drive/.test(s));
    if (erases !== -1) assert.ok(ids.indexOf('save') !== -1 && ids.indexOf('save') < erases, job.id);
  }
});

test('The model says which key opens the boot menu', () => {
  const brands = { 'ThinkPad T430': 'Lenovo', 'LENOVO 2347G2U': 'Lenovo', 'Dell Inspiron 1525': 'Dell', 'HP Mini 110': 'HP', 'Hewlett-Packard ProBook': 'HP', 'Compaq Presario': 'Compaq', 'Acer Aspire One': 'Acer', 'ASUSTeK X555': null, 'Asus Eee PC': 'Asus', 'MacBook Pro': 'Mac', 'TOSHIBA Satellite': 'Toshiba', 'VAIO': 'Sony' };
  for (const [model, brand] of Object.entries(brands)) if (brand) assert.equal(brandOf(model), brand, model);
  assert.equal(brandOf('Some laptop'), null);
  assert.equal(brandOf(null), null);
});
