import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { files } from '../scripts/build.js';
import { loadJobs } from '../scripts/jobs.js';
import { KEY, recent } from '../scripts/indexnow.js';
import { SITE } from '../web/strings.js';

const jobs = loadJobs();
const site = files();
const pages = [...site].filter(([name]) => name.endsWith('index.html'));
const guides = pages.filter(([name]) => !['index.html', 'es/index.html'].includes(name));
const fileOf = (url) => `${url.slice(SITE.length)}index.html`;

test('Every job has a page of its own in both languages', () => {
  assert.equal(guides.length, jobs.length * 2);
  for (const [name, html] of guides) {
    assert.ok(!/undefined|\[object|\{(user|ip|what|key|setup)\w*\}/.test(html), `${name}: a hole in the text`);
    assert.equal(html.match(/<h1>/g).length, 1, name);
    assert.ok(html.includes('data-step="0"'), `${name}: no steps`);
  }
});

test('Nobody with a 32-bit laptop is told to install something that needs 64 bits', () => {
  for (const job of jobs.filter((j) => j.needs.arch && !j.needs.arch.includes('x86'))) {
    for (const s of [...job.setup.steps, ...(job.otherwise?.setup?.steps ?? [])]) assert.ok(!s.what32 && !s.links32, job.id);
  }
});

test('Without scripts, what somebody types is not sent anywhere', () => {
  for (const [name, html] of guides) assert.ok(!/<(?:input|select|textarea)[^>]* name=/.test(html), name);
});

test('The page that people copy carries the licence of its fonts', () => {
  for (const name of ['index.html', 'es/index.html']) assert.equal(site.get(name).match(/SIL OPEN FONT LICENSE Version 1\.1/g).length, 2, name);
});

test('Titles and descriptions are different on every page and fit in a result', () => {
  const titles = pages.map(([, html]) => html.match(/<title>(.*?)<\/title>/)[1]);
  assert.equal(new Set(titles).size, pages.length);
  for (const t of titles) assert.ok(t.length <= 82, `${t.length}: ${t}`);
  const about = pages.map(([, html]) => html.match(/name="description" content="(.*?)"/)[1]);
  assert.equal(new Set(about).size, pages.length);
});

test('The two languages point at each other, and every address in the sitemap exists', () => {
  for (const [name, html] of pages) {
    assert.equal(fileOf(html.match(/rel="canonical" href="(.*?)"/)[1]), name);
    const alternates = [...html.matchAll(/hreflang="(en|es)" href="(https.*?)"/g)].map(([, lang, url]) => [lang, fileOf(url)]);
    assert.equal(alternates.length, 2);
    for (const [lang, file] of alternates) assert.ok(site.get(file)?.includes(`<html lang="${lang}">`), `${name}: ${file}`);
  }
  const map = [...site.get('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => fileOf(url));
  assert.deepEqual(map.sort(), pages.map(([name]) => name).sort());
});

test('Links between pages lead somewhere', () => {
  const extra = new Set(['assets/style.css', 'assets/page.js']);
  for (const [name, html] of guides) {
    for (const [, to] of html.matchAll(/(?:href|src|action)="(\.\.\/[^"#]*)"/g)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(name), to));
      const file = to.endsWith('/') ? path.posix.join(target, 'index.html') : target;
      assert.ok(site.has(file) || extra.has(file), `${name}: ${to}`);
    }
  }
});

test('Only pages with a recent date are announced', () => {
  const xml = '<url><loc>https://a/1</loc><lastmod>2026-12-30</lastmod></url><url><loc>https://a/2</loc><lastmod>2026-11-01</lastmod></url>';
  assert.deepEqual(recent(xml, 3, Date.parse('2026-12-31')), ['https://a/1']);
  assert.equal(site.get(`${KEY}.txt`), KEY);
  assert.match(site.get('google08c8985f578916e9.html'), /^google-site-verification: /);
});
