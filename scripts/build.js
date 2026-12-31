#!/usr/bin/env node
// Builds the whole page as one HTML file. It also works from a USB stick, without internet.
import fs from 'node:fs';
import path from 'node:path';
import { loadJobs, loadShared } from './jobs.js';
import { KEY as INDEXNOW } from './indexnow.js';
import { LANGS, guidePage, guidePath, homeBody, homeHead, homePath, sitemap } from './pages.js';

const root = new URL('../', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, root), 'utf8');
const data = (f) => `data:font/woff2;base64,${fs.readFileSync(new URL(f, root)).toString('base64')}`;

export const readers = { windows: read('read/windows.ps1').trim(), unix: read('read/linux-mac.sh').trim() };

/** Puts each module in its own scope and passes on what the others import. */
function bundle(files) {
  return files.map((f) => {
    const code = read(`web/${f}`);
    const names = [...code.matchAll(/^export (?:const|function|async function) (\w+)/gm)].map((m) => m[1]);
    const body = code.replace(/^import .*;$/gm, '').replace(/^export /gm, '');
    return names.length ? `const {${names}} = (() => {${body}\nreturn {${names}};})();` : `(() => {${body}})();`;
  }).join('\n');
}

const icon = `data:image/svg+xml,${encodeURIComponent(read('web/icon.svg').trim())}`;

/** The front page. The Spanish one is the same page at another address, with its own title. */
export function build(lang = 'en') {
  const fonts = { dela: data('web/fonts/dela-gothic-one.woff2'), familjen: data('web/fonts/familjen-grotesk.woff2') };
  // The page carries the fonts inside, so it carries their licence too: people copy this one file to USB sticks.
  const licence = `/*\n${['dela-gothic-one', 'familjen-grotesk'].map((f) => read(`web/fonts/${f}-LICENSE.txt`).trim()).join('\n\n')}\n*/\n`;
  const css = licence + read('web/style.css').replace('fonts/dela-gothic-one.woff2', fonts.dela).replace('fonts/familjen-grotesk.woff2', fonts.familjen);
  const jobs = loadJobs().map(({ file, ...job }) => job);
  const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
  return read('web/index.html')
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<title>old-laptop-new-job</title>', () => homeHead(lang))
    .replace('href="icon.svg"', `href="${icon}"`)
    .replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`)
    .replace('<div id="app"></div>', () => `<div id="app">${homeBody(lang, jobs)}</div>`)
    .replace('<script type="module" src="app.js"></script>', () => `<script>\nglobalThis.OLD_LAPTOP = ${json({ jobs, shared: loadShared(), readers, fonts })};\n${bundle(['strings.js', 'models.js', 'spec.js', 'judge.js', 'stickers.js', 'bench.js', 'guide.js', 'card.js', 'app.js']).replace(/<\/script/g, '<\\/script')}\n</script>`);
}

/** Every file of the site: path and content. */
export function files() {
  const jobs = loadJobs();
  const shared = loadShared();
  const out = new Map(LANGS.map((lang) => [`${homePath(lang)}index.html`, build(lang)]));
  const card = (job) => (fs.existsSync(new URL(`docs/cards/${job.id}.png`, root)) ? `cards/${job.id}.png` : 'social-preview.png');
  for (const job of jobs) for (const lang of LANGS) out.set(`${guidePath(job, lang)}index.html`, guidePage(job, lang, { jobs, shared, icon, image: card(job) }));
  out.set('assets/style.css', `${read('web/style.css')}\n${read('web/page.css')}`);
  out.set('assets/page.js', read('web/page.js'));
  out.set('sitemap.xml', sitemap(jobs));
  out.set(`${INDEXNOW}.txt`, INDEXNOW);
  // Google Search Console checks this file to know who owns the site. Keep it.
  out.set('google08c8985f578916e9.html', 'google-site-verification: google08c8985f578916e9.html');
  return out;
}

if (process.argv[1] && import.meta.url === new URL(`file://${fs.realpathSync(process.argv[1])}`).href) {
  const out = process.argv[2] ?? 'site';
  const pages = files();
  for (const [name, content] of pages) {
    fs.mkdirSync(path.dirname(`${out}/${name}`), { recursive: true });
    fs.writeFileSync(`${out}/${name}`, content);
  }
  for (const [from, to] of [['web/fonts', 'assets/fonts'], ['docs/cards', 'cards'], ['docs/social-preview.png', 'social-preview.png']]) {
    const source = new URL(from, root);
    if (fs.existsSync(source)) fs.cpSync(source, `${out}/${to}`, { recursive: true });
  }
  console.log(`${pages.size} files in ${out}. index.html is ${(pages.get('index.html').length / 1024).toFixed(0)} KB.`);
}
