#!/usr/bin/env node
// Builds the whole page as one HTML file. It also works from a USB stick, without internet.
import fs from 'node:fs';
import { loadJobs, loadShared } from './jobs.js';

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

export function build(site = 'https://saadjaime23-droid.github.io/old-laptop-new-job/') {
  const fonts = { dela: data('web/fonts/dela-gothic-one.woff2'), familjen: data('web/fonts/familjen-grotesk.woff2') };
  const css = read('web/style.css').replace('fonts/dela-gothic-one.woff2', fonts.dela).replace('fonts/familjen-grotesk.woff2', fonts.familjen);
  const jobs = loadJobs().map(({ file, ...job }) => job);
  const about = 'Type what you know about an old laptop and see which jobs it can still do: photo backup, retro console, smart home, first computer for a kid and more.';
  const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
  return read('web/index.html')
    .replace('<title>old-laptop-new-job</title>', `<title>old-laptop-new-job: what is this laptop still good for?</title>\n<meta name="description" content="${about}">\n<meta property="og:title" content="What is this laptop still good for?">\n<meta property="og:description" content="${about}">\n<meta property="og:image" content="${site}social-preview.png">\n<meta name="twitter:card" content="summary_large_image">`)
    .replace('href="icon.svg"', `href="data:image/svg+xml,${encodeURIComponent(read('web/icon.svg').trim())}"`)
    .replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`)
    .replace('<script type="module" src="app.js"></script>', () => `<script>\nglobalThis.OLD_LAPTOP = ${json({ jobs, shared: loadShared(), readers, fonts })};\n${bundle(['strings.js', 'models.js', 'spec.js', 'judge.js', 'stickers.js', 'bench.js', 'guide.js', 'card.js', 'app.js']).replace(/<\/script/g, '<\\/script')}\n</script>`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${fs.realpathSync(process.argv[1])}`).href) {
  const out = process.argv[2] ?? 'site';
  fs.mkdirSync(out, { recursive: true });
  const html = build();
  fs.writeFileSync(`${out}/index.html`, html);
  const preview = new URL('docs/social-preview.png', root);
  if (fs.existsSync(preview)) fs.copyFileSync(preview, `${out}/social-preview.png`);
  console.log(`${out}/index.html  ${(html.length / 1024).toFixed(0)} KB`);
}
