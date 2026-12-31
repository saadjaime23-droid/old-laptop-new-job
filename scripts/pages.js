// One page per job and language, each at its own address, so that a guide can be linked, printed and found on its own.
import { BRANDS, guideFor } from '../web/guide.js';
import { judge } from '../web/judge.js';
import { assume, blank, withYear } from '../web/spec.js';
import { REPO, SITE, STRINGS, size } from '../web/strings.js';
import { TILES, stickerSvg } from '../web/stickers.js';

export const LANGS = ['en', 'es'];
export const homePath = (lang) => (lang === 'es' ? 'es/' : '');
export const guidePath = (job, lang) => `${homePath(lang)}${job.page[lang].slug}/`;

const TEXT = {
  en: {
    homeTitle: 'What to do with an old laptop: 14 uses, checked for your model',
    homeAbout: 'Type the model of your old laptop and see which of 14 jobs it can still do, from photo backup to retro console, with a step-by-step guide for each. Free.',
    homeH1: 'What to do with an old laptop',
    homeIntro: 'Type the model and this page tells you which of these 14 jobs it can still do, what each one needs, and what more memory or an SSD would add. Every requirement comes from the project’s own pages.',
    other: 'Español', back: 'All 14 uses',
    question: 'Can yours do it?', tryHint: 'Type your laptop: the model alone is enough.', go: 'Check my laptop',
    typical: (y, hard) => (y ? `A typical laptop from ${y} or later can. ${hard ? 'With an older one it depends on the model: check yours here.' : 'An older one may too, with more memory.'}` : 'Most laptops can, even very old ones.'),
    thing: 'What', min: 'At least', nice: 'More comfortable with',
    rows: { ram: 'Memory', disk: 'Drive', cpu: 'Processor', start: 'Start-up mode', age: 'Year' },
    x64: '64-bit Intel or AMD', x86: 'Intel or AMD, 32 or 64-bit', sse41: 'with SSE4.1 (2008 or later, in general)', cores: (n) => `with ${n} cores`, win11: 'on Microsoft’s list for Windows 11', uefi: 'UEFI (2012 or later, in general)', ssd: 'an SSD', from: (y) => `${y} or later`,
    installs: 'What you install', stays: 'The laptop has to stay on.',
    keys: 'Key for each brand', brand: 'Brand', menu: 'Boot menu', setup: 'Setup',
    old32: 'Is its processor 32-bit? Then download', plan: 'If Windows 11 will not run', less: 'With less memory',
    tick: (n) => `Step ${n} is done`,
    battery: 'Look at the battery first. If the laptop bulges, rocks on a table or the touchpad has lifted, stop using it and take it to an electronics recycler.',
    more: 'Other jobs for an old laptop', star: 'Did it help? A star on GitHub helps other people find it.', wrong: 'Something wrong or missing?', credit: 'Requirements come from each project’s own pages. “More comfortable with” is our opinion.',
    describe: (pitch, needs) => `${pitch} What it needs (${needs}) and how to set it up, step by step.`,
  },
  es: {
    homeTitle: 'Qué hacer con una laptop vieja: 14 usos según tu modelo',
    homeAbout: 'Escribe el modelo de tu laptop vieja y mira cuáles de 14 trabajos puede hacer todavía, de respaldo de fotos a consola retro, con guía paso a paso de cada uno. Gratis.',
    homeH1: 'Qué hacer con una laptop vieja',
    homeIntro: 'Escribe el modelo y esta página te dice cuáles de estos 14 trabajos puede hacer todavía, qué pide cada uno y qué ganarías con más memoria o un SSD. Sirve igual si le dices portátil o notebook. Cada requisito sale de la página del propio proyecto.',
    other: 'English', back: 'Los 14 usos',
    question: '¿La tuya puede?', tryHint: 'Escribe tu laptop: con el modelo basta.', go: 'Revisar mi laptop',
    typical: (y, hard) => (y ? `Una laptop típica de ${y} en adelante puede. ${hard ? 'Con una más vieja depende del modelo: revisa la tuya aquí.' : 'Una más vieja tal vez también, con más memoria.'}` : 'Casi todas pueden, hasta las muy viejas.'),
    thing: 'Qué', min: 'Mínimo', nice: 'Más cómodo con',
    rows: { ram: 'Memoria', disk: 'Disco', cpu: 'Procesador', start: 'Modo de arranque', age: 'Año' },
    x64: 'Intel o AMD de 64 bits', x86: 'Intel o AMD, de 32 o 64 bits', sse41: 'con SSE4.1 (en general, de 2008 o después)', cores: (n) => `con ${n} núcleos`, win11: 'en la lista de Microsoft para Windows 11', uefi: 'UEFI (en general, de 2012 o después)', ssd: 'un SSD', from: (y) => `${y} o después`,
    installs: 'Qué instalas', stays: 'La laptop tiene que quedarse encendida.',
    keys: 'Tecla de cada marca', brand: 'Marca', menu: 'Menú de arranque', setup: 'Configuración',
    old32: '¿Su procesador es de 32 bits? Entonces descarga', plan: 'Si Windows 11 no corre', less: 'Con menos memoria',
    tick: (n) => `El paso ${n} está listo`,
    battery: 'Primero mira la batería. Si la laptop está abombada, se balancea en la mesa o el touchpad se levantó, deja de usarla y llévala a reciclaje de electrónicos.',
    more: 'Otros trabajos para una laptop vieja', star: '¿Te sirvió? Una estrella en GitHub ayuda a que otros la encuentren.', wrong: '¿Algo está mal o falta?', credit: 'Los requisitos salen de las páginas de cada proyecto. “Más cómodo con” es nuestra opinión.',
    describe: (pitch, needs) => `${pitch} Qué pide (${needs}) y cómo dejarla lista, paso a paso.`,
  },
};

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const link = (url, text) => `<a href="${esc(url)}">${esc(text)}</a>`;
export const lastChecked = (job) => job.sources.map((s) => s.checked).sort().at(-1);

/** What more memory cannot fix. */
const HARD = ['win11', 'uefi', 'sse41', 'year'];
/** One line about the job that is true before knowing the laptop. */
const intro = (job, lang) => job.page[lang].intro ?? job.pitch[lang];

/** The oldest year whose usual laptop does the whole job, or null when all of them do. */
export function typicalYear(job) {
  const can = (y) => ['great', 'fits'].includes(judge(job, assume(withYear(blank(), y)).spec).status);
  const years = Array.from({ length: 17 }, (_, i) => 2006 + i);
  const first = years.find((y) => years.filter((z) => z >= y).every(can));
  return first === 2006 ? null : first;
}

/** <head> of a page, with the same page in the other language declared. paths: { en, es } without the site. */
export function head({ lang, paths, title, about, image }) {
  const url = SITE + paths[lang];
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${url}">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${paths[l]}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}${paths.en}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="old-laptop-new-job">
<meta property="og:locale" content="${lang === 'es' ? 'es_MX' : 'en_US'}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`;
}
const data = (object) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...object }).replace(/</g, '\\u003c')}</script>`;

export const homeHead = (lang) => {
  const w = TEXT[lang];
  return `${head({ lang, paths: { en: '', es: 'es/' }, title: w.homeTitle, about: w.homeAbout, image: 'social-preview.png' })}
${data({ '@type': 'WebApplication', name: 'old-laptop-new-job', url: SITE + homePath(lang), description: w.homeAbout, inLanguage: lang, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, sameAs: REPO })}`;
};

/** What is on the front page before the script runs, for readers that do not run it. */
export const homeBody = (lang, jobs) => {
  const w = TEXT[lang];
  return `<div class="mat"><div class="wrap"><h1>${w.homeH1}</h1><p class="about">${w.homeIntro}</p></div></div>
<div class="sheet"><section class="wrap"><ul>${jobs.map((j) => `<li>${link(SITE + guidePath(j, lang), j.page[lang].title)}. ${esc(intro(j, lang))}</li>`).join('')}</ul></section></div>`;
};

function requirements(job, lang) {
  const w = TEXT[lang];
  const { needs, better = {} } = job;
  const cpu = [needs.arch?.includes('x86') || !needs.arch ? w.x86 : w.x64, needs.cores && w.cores(needs.cores), needs.sse41 && w.sse41, needs.win11 && w.win11].filter(Boolean).join(', ');
  const rows = [
    [w.rows.ram, needs.ram && size(needs.ram, lang), better.ram && size(better.ram, lang)],
    [w.rows.disk, needs.disk && size(needs.disk, lang), [better.disk && size(better.disk, lang), better.ssd && w.ssd].filter(Boolean).join(', ')],
    [w.rows.cpu, cpu, ''],
    [w.rows.start, needs.uefi && w.uefi, ''],
    [w.rows.age, needs.year && w.from(needs.year), better.year && w.from(better.year)],
  ].filter(([, a, b]) => a || b);
  const nice = rows.some(([, , b]) => b);
  return `<table class="needs"><thead><tr><th>${w.thing}</th><th>${w.min}</th>${nice ? `<th>${w.nice}</th>` : ''}</tr></thead><tbody>${rows.map(([a, b, c]) => `<tr><th>${a}</th><td>${b || '-'}</td>${nice ? `<td>${c || '-'}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}

const keysTable = (w) => `<details class="keys"><summary>${w.keys}</summary><table><thead><tr><th>${w.brand}</th><th>${w.menu}</th><th>${w.setup}</th></tr></thead><tbody>${BRANDS.map(([name, , menu, setup]) => `<tr><th>${name}</th><td>${name === 'HP' ? 'Esc, F9' : menu}</td><td>${setup ?? '-'}</td></tr>`).join('')}</tbody></table></details>`;

function steps(job, lang, shared, { limited = false, from = 0 } = {}) {
  const w = TEXT[lang];
  const t = STRINGS[lang];
  const setup = (limited && job.otherwise?.setup) || job.setup;
  const g = guideFor(job, { shared, spec: { arch: 'x64' }, lang, words: t, limited });
  const put = (cmd) => esc(cmd).replaceAll('{user}', `<mark data-put="user" data-word="${t.fillUser}">${t.fillUser}</mark>`).replaceAll('{ip}', `<mark data-put="ip" data-word="${t.fillIp}">${t.fillIp}</mark>`);
  const box = (key, label, hint) => `<label>${label}<input data-fill="${key}" placeholder="${hint}" autocomplete="off" autocapitalize="none" spellcheck="false"></label>`;
  const list = g.steps.map((s, i) => {
    const own = typeof setup.steps[i] === 'string' ? {} : setup.steps[i];
    const old = own.what32 ? `<p class="aside">${w.old32} ${esc(own.what32[lang])}: ${(own.links32 ?? []).map((l) => link(l.url, l.name)).join(', ')}.</p>` : '';
    return `<li><label class="tick"><input type="checkbox" data-step="${from + i}" aria-label="${esc(w.tick(i + 1))}"><span aria-hidden="true">${i + 1}</span></label><div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${old}${s.brand ? keysTable(w) : ''}
${s.fill ? `<div class="fill">${s.fill === 'ip' ? '' : box('user', t.user, lang === 'es' ? 'maria' : 'mary')}${box('ip', t.address, '192.168.1.50')}</div>` : ''}${s.cmd.map((c) => `<div class="cmd"><pre tabindex="0"><code>${put(c)}</code></pre><button type="button" data-cmd>${t.copy}</button></div>`).join('')}${s.note ? `<p class="aside">${esc(s.note)}</p>` : ''}${s.links.length ? `<p class="go">${s.links.map((l) => link(l.url, l.name)).join('')}</p>` : ''}</div></li>`;
  }).join('\n');
  return { ready: `<section class="ready"><h2>${t.ready}</h2><ul>${g.need.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></section>`, list: `<ol class="steps">${list}</ol>`, official: g.official, usb: g.steps.some((s) => s.brand) };
}

export function guidePage(job, lang, { jobs, shared, icon, image }) {
  const w = TEXT[lang];
  const t = STRINGS[lang];
  const other = lang === 'en' ? 'es' : 'en';
  const root = '../'.repeat(lang === 'es' ? 2 : 1);
  const { title } = job.page[lang];
  const paths = Object.fromEntries(LANGS.map((l) => [l, guidePath(job, l)]));
  const needs = [job.needs.ram && `${size(job.needs.ram, lang)} ${lang === 'es' ? 'de memoria' : 'of memory'}`, job.needs.disk && `${lang === 'es' ? 'disco de' : 'a drive of'} ${size(job.needs.disk, lang)}`].filter(Boolean).join(', ');
  const [back, ink] = TILES[job.id];
  const main = steps(job, lang, shared);
  const o = job.otherwise;
  // Photos keep the same steps with less memory. Windows has a second plan with steps of its own.
  const plan = o?.setup ? steps(job, lang, shared, { limited: true, from: 100 }) : null;
  const second = !o ? '' : `<section class="plan"><h2>${plan ? w.plan : `${w.less}: ${size(o.needs.ram, lang)}`}</h2><p>${esc(o.pitch[lang])}${o.catch ? ` ${esc(o.catch[lang])}` : ''}</p>${plan ? plan.list : ''}</section>`;
  const y = typicalYear(job);
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head({ lang, paths, title: `${title} | old-laptop-new-job`, about: w.describe(intro(job, lang), needs), image })}
<link rel="icon" href="${icon}">
<link rel="stylesheet" href="${root}assets/style.css">
${data({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: w.homeH1, item: SITE + homePath(lang) }, { '@type': 'ListItem', position: 2, name: title, item: SITE + paths[lang] }] })}
</head>
<body class="page" data-job="${job.id}" data-copied="${t.copied}" style="--c:${back};--t:${ink}">
<header class="wrap bar"><a class="brand" href="${root}${homePath(lang)}"><img src="${icon}" width="32" height="32" alt="">old-laptop-new-job</a><nav><a href="${root}${homePath(lang)}">${w.back}</a><a href="${root}${paths[other]}" hreflang="${other}" lang="${other}">${w.other}</a></nav></header>
<main>
<div class="top"><div class="wrap">${stickerSvg(job.id, lang)}<div><h1>${esc(title)}</h1><p>${esc(intro(job, lang))}</p></div></div></div>
<article class="wrap">
<section class="fits"><h2>${w.question}</h2><p>${w.typical(y, HARD.some((k) => job.needs[k]))}</p>
<form class="try" action="${root}${homePath(lang)}"><label for="laptop">${w.tryHint}</label><div class="row"><input id="laptop" name="laptop" autocomplete="off" spellcheck="false" placeholder="Dell Latitude 7490"><button class="btn">${w.go}</button></div></form>
${requirements(job, lang)}</section>
<section class="what"><h2>${w.installs}</h2><p><b>${link(job.use.url, job.use.name)}</b>. ${esc(job.catch[lang])}${job.alwaysOn ? ` ${w.stays}` : ''}</p></section>
<div class="phone"><p>${t.phone}</p><button type="button" class="plain" id="copy-guide">${t.copyGuide}</button><button type="button" class="plain" id="print-guide">${t.print}</button></div>
<p class="aside battery">${w.battery}</p>
${main.ready}
<h2 class="how">${t.setup}</h2>
${main.list}
${second}
<section class="stuck"><h2>${t.stuckTitle}</h2>${main.usb ? `<dl>${t.stuck.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}<p class="go">${link(main.official.url, `${t.official}: ${main.official.name}`)}${link(`${REPO}/issues/new?template=tried-it.yml`, t.tellUs)}</p></section>
<section class="from"><h2>${t.sources}</h2><ul>${job.sources.map((s) => `<li><a href="${esc(s.url)}" lang="en">${esc(s.what)}</a>, ${t.checked(s.checked)}</li>`).join('')}</ul></section>
<nav class="others" aria-labelledby="others"><h2 id="others">${w.more}</h2><ul class="guides">${jobs.filter((j) => j !== job).map((j) => `<li><a href="${root}${guidePath(j, lang)}">${stickerSvg(j.id, lang)}<span>${esc(j.name[lang])}</span></a></li>`).join('')}</ul></nav>
</article>
</main>
<footer class="wrap foot"><span>${w.credit}</span><a href="${REPO}">${w.star}</a><a href="${REPO}/issues/new/choose">${w.wrong}</a></footer>
<script src="${root}assets/page.js" type="module"></script>
</body>
</html>
`;
}

export function sitemap(jobs) {
  const latest = jobs.map(lastChecked).sort().at(-1);
  const pages = [{ paths: { en: '', es: 'es/' }, date: latest }, ...jobs.map((j) => ({ paths: Object.fromEntries(LANGS.map((l) => [l, guidePath(j, l)])), date: lastChecked(j) }))];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.flatMap(({ paths, date }) => LANGS.map((l) => `<url><loc>${SITE}${paths[l]}</loc><lastmod>${date}</lastmod>${LANGS.map((o) => `<xhtml:link rel="alternate" hreflang="${o}" href="${SITE}${paths[o]}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`;
}
