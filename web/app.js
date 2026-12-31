import { ERAS, REPO, SITE, STRINGS, pickLanguage, size } from './strings.js';
import { assume, blank, parseCode, ramLimit, read, toCode, withCpu, withYear } from './spec.js';
import { CAN, bestUpgrade, countJobs, judgeAll } from './judge.js';
import { TILES, lidSvg, stickerSvg } from './stickers.js';
import { driver, meter, ramPart, screws, ssdPart, warningSvg } from './bench.js';
import { BRANDS, brandOf, guideFor } from './guide.js';
import { cardSvg } from './card.js';

const { jobs, shared, readers, fonts } = globalThis.OLD_LAPTOP;
const EXAMPLE = 'Dell Inspiron 1525 Core 2 Duo T7250 2GB 160GB HDD 2008';

const $ = (sel) => document.querySelector(sel);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const remember = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } },
};

/** The guides send here what a person typed there, as #laptop=... */
const typedElsewhere = () => {
  const found = location.hash.match(/[#&]laptop=([^&]*)/)?.[1];
  if (!found) return '';
  try { return decodeURIComponent(found).slice(0, 300); } catch { return ''; }
};
const fromAddress = () => {
  const typed = typedElsewhere();
  if (typed) return read(typed) ?? blank();
  return location.hash.includes('=') ? parseCode(location.hash.slice(1)) : null;
};
const asked = new URLSearchParams(location.search).get('lang') ?? (/\/es\/(index\.html)?$/.test(location.pathname) ? 'es' : null);
/** Each language has its own address, which is the one to share. */
const homeOf = (lang) => `${SITE}${lang === 'es' ? 'es/' : ''}`;
const state = {
  lang: pickLanguage(asked ?? remember.get('lang') ?? navigator.language),
  spec: fromAddress() ?? read(EXAMPLE),
  example: !fromAddress(),
  typed: typedElsewhere(),
  extra: { ram: null, ssd: false },
  tab: /mac|linux/i.test(navigator.userAgent) && !/android/i.test(navigator.userAgent) ? 'unix' : 'windows',
  reader: false,
};
const t = () => STRINGS[state.lang];

/** state.spec is what we were told. This adds what is usual for its year, and keeps track of which is which. */
const usual = () => assume(state.spec);

/** The laptop with the what-if parts in it. */
const improved = (spec = usual().spec) => ({
  ...spec,
  ...(state.extra.ram ? { ram: state.extra.ram } : {}),
  ...(state.extra.ssd ? { ssd: true, disk: Math.max(spec.disk ?? 0, 240) } : {}),
});

/* ---------- pieces ---------- */
const option = (value, label, current) => `<option value="${value}"${String(current) === String(value) ? ' selected' : ''}>${esc(label)}</option>`;

function select(key, options, { spec, guess }) {
  const value = spec[key];
  const current = value === null ? '' : value;
  if (value !== null && !options.some(([v]) => String(v) === String(value))) options = [...options, [value, key === 'year' ? value : size(value, state.lang)]].sort((a, b) => a[0] - b[0]);
  const kind = value === null ? ' class="missing"' : guess.has(key) ? ' class="guess"' : '';
  return `<label><span>${t().fields[key]}${guess.has(key) ? ` <i>${t().guessed}</i>` : ''}</span><select data-field="${key}"${kind}>${option('', t().unsure, current)}${options.map(([v, l]) => option(v, l, current)).join('')}</select></label>`;
}

function fields(view) {
  const { spec } = view;
  const sizes = (list) => list.map((n) => [n, size(n, state.lang)]);
  const years = Array.from({ length: 21 }, (_, i) => 2024 - i).map((y) => [y, y === 2004 ? `2004 ${t().before}` : y]);
  const yesNo = [[true, t().yes], [false, t().no]];
  const cpu = `<label class="wide"><span>${t().fields.cpu}</span><input data-cpu value="${esc(state.cpuTyped ?? spec.cpu ?? '')}" placeholder="${t().cpuExample}" autocomplete="off" spellcheck="false"${state.cpuTyped ? ' aria-invalid="true" aria-describedby="cpu-hint"' : ''}>${state.cpuTyped ? `<small id="cpu-hint">${t().cpuUnknown}</small>` : ''}</label>`;
  const parts = [select('ram', sizes([0.5, 1, 2, 3, 4, 6, 8, 12, 16, 32]), view), select('disk', sizes([16, 32, 64, 128, 256, 320, 500, 1000, 2000]), view), select('ssd', [[true, t().ssd], [false, t().hdd]], view), select('year', years, view)];
  if (!state.spec.cpu || spec.arch === null) parts.push(select('arch', [['x64', t().yes], ['x86', t().no]], view));
  if (spec.arch !== 'x86' && (spec.uefi === null || state.asked?.has('uefi'))) parts.push(select('uefi', yesNo, view));
  return `<div class="fields">${cpu}${parts.join('')}</div>`;
}

/** One question with big answers, for when a model alone does not tell the year. */
function question(ask) {
  const w = t();
  const eras = Array.isArray(ask) ? ask.map((y) => [y, y]) : ERAS[ask];
  const [title, why] = Array.isArray(ask) ? [w.askYear, w.askYearWhy(state.spec.model)] : ask === 'mac' ? [w.askMac, w.askMacWhy] : [w.askWindows, w.askWindowsWhy(state.spec.model)];
  return `<h1>${esc(title)}</h1><p class="about">${esc(why)}</p>
<div class="eras">${eras.map(([name, year, span]) => `<button type="button" data-year="${year}"><b>${name}</b>${span ? `<span>${span.replace(/-$/, ` ${w.orLater}`).replace(/(\d)-(\d)/, `$1 ${w.to} $2`)}</span>` : ''}</button>`).join('')}<button type="button" class="dunno" data-dunno>${w.dontKnow}</button></div>`;
}

const assumed = ({ spec, guess }) => (guess.has('ram') || guess.has('disk') || guess.has('ssd') ? t().assumed({ ram: guess.has('ram') && spec.ram, disk: guess.has('disk') && spec.disk, ssd: guess.has('ssd'), flash: spec.ssd }) : '');

function whatIf(results, spec) {
  const { extra } = state;
  const base = judgeAll(jobs, spec);
  const rams = [4, 8, 16].filter((n) => n > (spec.ram ?? 99) * 1.2 && n <= ramLimit(spec));
  const ssd = spec.ssd === false;
  const best = bestUpgrade(jobs, spec);
  const changed = extra.ram || extra.ssd;
  const gain = countJobs(results) - countJobs(base);
  const line = changed ? (gain > 0 ? t().gain(gain) : t().noGain) : best ? t().best(best) : '';
  const buttons = rams.map((n) => `<button type="button" class="part" data-ram="${n}" aria-pressed="${extra.ram === n}">${ramPart(n)}<span>${t().withRam(n)}</span></button>`).join('') + (ssd ? `<button type="button" class="part ssd" data-ssd aria-pressed="${extra.ssd}">${ssdPart()}<span>${t().withSsd}</span></button>` : '');
  if (!buttons) return '';
  return `<div class="whatif"><fieldset><legend>${t().whatIf}</legend><div class="parts">${buttons}</div></fieldset><output>${line}</output></div>
${spec.maxRam ? `<p class="note">${t().maxRam(spec.maxRam, spec.usedSlots, spec.slots)}</p>` : rams.length ? `<p class="note">${t().soldered}</p>` : ''}`;
}

const say = (table, key, need) => (typeof table[key] === 'function' ? table[key](need) : table[key]);

function reason(r) {
  const { job, status, failed, unknown } = r;
  if (status === 'no' || status === 'upgrade') return failed.map((k) => say(t().needs, k, job.needs[k])).slice(0, 2).join(' ');
  if (status === 'ask') return t().unknown([...new Set(unknown.map((k) => t().unknownNames[k]))]);
  if (status === 'limited') return '';
  return (r.short ?? []).map((k) => say(t().better, k, job.better[k])).join(' ');
}

function jobRow(r, full) {
  const { job, status } = r;
  const l = state.lang;
  const text = { ...job, ...(status === 'limited' ? job.otherwise : {}) };
  const why = reason(r).replace(/(\d) (?=[MGT]B)/g, '$1\u00a0');
  if (!full) return `<article class="job" id="job-${job.id}">${stickerSvg(job.id, l)}<div><h3>${esc(job.name[l])}</h3><p>${esc(why)}</p></div></article>`;
  const [back, ink] = TILES[job.id] ?? ['#DCE6F1', '#10233A'];
  return `<article class="tile" id="job-${job.id}" style="--c:${back};--t:${ink}">${stickerSvg(job.id, l, 'big')}
<div class="what"><h3>${esc(job.name[l])}</h3><p class="pitch">${esc(text.pitch[l])}</p>
<p class="fit">${meter({ great: 3, fits: 2, limited: 1 }[status])}<span><b>${t().status[status]}.</b> ${esc(why)}${job.alwaysOn ? ` ${t().alwaysOn}.` : ''}</span></p></div>
<dl><div><dt>${t().use}</dt><dd class="use"><a href="${esc(text.use.url)}" target="_blank" rel="noreferrer">${esc(text.use.name)}</a></dd></div>
<div><dt>${t().catch}</dt><dd>${esc(text.catch[l])}</dd></div></dl>
<button type="button" class="setup" data-guide="${job.id}">${t().setup}<span>${t().steps(text.setup.steps.length)}</span></button>
<details class="sources"><summary>${t().sources}</summary><ul>${job.sources.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noreferrer">${esc(x.what)}</a>, ${t().checked(x.checked)}</li>`).join('')}</ul></details></article>`;
}

function group(name, rows, full, cls = '') {
  if (!rows.length) return '';
  const list = rows.map((r) => jobRow(r, full)).join('');
  // Some blocks are double so the last row is never left with a hole.
  if (full) return `<section class="can"><h2 class="wrap">${t().groups[name]}</h2><div class="quilt left${rows.length % 3}${rows.length % 2 ? ' odd' : ''}">${list}</div></section>`;
  return `<section class="wrap group small ${cls}"><h2>${t().groups[name]}</h2><div class="few">${list}</div></section>`;
}

/* ---------- page ---------- */
let shown = new Set();

function render({ keepFocus = false } = {}) {
  const l = state.lang;
  document.documentElement.lang = l;
  const focus = keepFocus && document.activeElement?.dataset ? { ...document.activeElement.dataset } : null;
  const view = usual();
  const { ask } = view;
  const spec = improved(view.spec);
  const arm = spec.arch === 'arm';
  const results = judgeAll(jobs, spec);
  const can = results.filter((r) => CAN.has(r.status));
  const stuck = new Set(can.map((r) => r.job.id));
  const fresh = new Set([...stuck].filter((id) => !shown.has(id)));
  shown = stuck;
  const open = results.some((r) => r.status === 'ask' || r.status === 'upgrade');
  const title = arm ? t().headlineArm : can.length || open ? t().headline(can.length) : t().headlineNone;
  const about = t().about(state.spec);
  const names = Object.fromEntries(jobs.map((j) => [j.id, esc(j.name[l])]));
  const code = readers[state.tab].replaceAll('SITE', SITE);

  $('#app').innerHTML = `<div class="mat"><div class="wrap">
<header><span class="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="4" width="30" height="22" rx="4" fill="#C6CCD4"/><rect x="5" y="27" width="22" height="3" rx="1" fill="#93A0AF"/><circle cx="10" cy="12" r="4.500" fill="#FFC531" stroke="#fff" stroke-width="1.500"/><rect x="17" y="7" width="9" height="8" rx="1.500" fill="#F0503C" stroke="#fff" stroke-width="1.500"/><rect x="11" y="17" width="11" height="6" rx="3" fill="#6C4BD8" stroke="#fff" stroke-width="1.500"/></svg>old-laptop-new-job</span>
<div class="langs" role="group" aria-label="Language / Idioma"><button type="button" data-lang="en" aria-pressed="${l === 'en'}">English</button><button type="button" data-lang="es" aria-pressed="${l === 'es'}">Español</button><a href="${REPO}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.580 0 0 3.580 0 8c0 3.540 2.290 6.530 5.470 7.590.4.070.550-.170.550-.380 0-.190-.010-.820-.010-1.490-2.010.370-2.530-.490-2.690-.940-.090-.230-.480-.940-.820-1.130-.280-.150-.680-.520-.010-.530.630-.010 1.080.580 1.230.820.720 1.210 1.870.870 2.330.660.070-.520.280-.870.510-1.070-1.780-.2-3.640-.890-3.640-3.950 0-.870.310-1.590.820-2.150-.080-.2-.360-1.020.080-2.120 0 0 .670-.210 2.200.820A7.640 7.640 0 0 1 8 3.870c.680 0 1.360.090 2 .270 1.530-1.040 2.200-.820 2.200-.820.440 1.100.160 1.920.080 2.120.510.560.820 1.270.820 2.150 0 3.070-1.870 3.750-3.650 3.950.290.250.540.730.540 1.480 0 1.070-.010 1.930-.010 2.200 0 .210.150.460.550.380A8.010 8.010 0 0 0 16 8c0-4.420-3.580-8-8-8Z"/></svg><span>GitHub</span></a></div></header>
<main>
<form class="asker"><label for="laptop">${t().ask}</label><p class="hint" id="hint">${t().hint}</p>
<div class="row"><input id="laptop" name="laptop" autocomplete="off" spellcheck="false" aria-describedby="hint" placeholder="${esc(t().placeholder)}" value="${esc(state.typed)}"><button class="btn">${t().go}</button></div></form>
<details class="reader"${state.reader ? ' open' : ''}><summary>${t().readSelf}</summary><div><div class="tabs" role="group">${['windows', 'unix'].map((k) => `<button type="button" data-tab="${k}" aria-pressed="${state.tab === k}">${t().tabs[k]}</button>`).join('')}</div>
<p>${t().readSteps[state.tab]}</p><pre tabindex="0"><code>${esc(code)}</code></pre><button type="button" class="btn" id="copy-reader">${t().copy}</button><p class="safe">${t().readSafe}</p></div></details>
<div class="bench${arm ? ' alone' : ''}"><div class="says">${ask ? question(ask) : `<h1>${esc(title)}</h1>
<p class="about">${state.example ? `<span class="example">${t().example}</span> ` : ''}${esc(arm ? t().arm : about)}</p>${assumed(view) ? `<p class="assumed">${esc(assumed(view))}</p>` : ''}`}</div>
${arm ? '' : `<div class="laptop">${lidSvg({ stuck, fresh, lang: l, title: esc(title), links: names })}${ask ? '' : `<button type="button" class="btn" id="open-share">${t().share}</button>`}</div>
<div class="knobs">${fields(view)}${ask ? '' : whatIf(results, view.spec)}</div>`}</div>
</main></div>${screws()}${driver()}</div>
<section class="sheet" aria-label="${t().rest}">
${arm || ask ? '' : group('can', can, true) + group('ask', results.filter((r) => r.status === 'ask'), false) + group('upgrade', results.filter((r) => r.status === 'upgrade'), false) + group('no', results.filter((r) => r.status === 'no'), false, 'off')}
<section class="before"><div class="wrap"><h2>${t().before_}</h2><dl class="tips">${t().tips.map(([a, b], i) => `<div>${warningSvg(i)}<dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
<section class="wrap group"><h2>${t().goodbye}</h2><p class="bye">${t().goodbyeText}</p></section>
<nav class="wrap group" aria-labelledby="all"><h2 id="all">${t().allGuides(jobs.length)}</h2><ul class="guides">${jobs.map((j) => `<li><a href="${homeOf(l)}${j.page[l].slug}/">${stickerSvg(j.id, l)}<span>${esc(j.page[l].title)}</span></a></li>`).join('')}</ul></nav>
<footer class="wrap foot"><span>${t().foot}</span><a href="${REPO}/issues/new/choose">${t().wrong}</a><a href="${REPO}">${t().project}</a></footer>
</section>`;

  if (focus) {
    const key = Object.keys(focus)[0];
    document.querySelector(`[data-${key}${focus[key] ? `="${CSS.escape(focus[key])}"` : ''}]`)?.focus();
  }
}

function setSpec(spec, { typed = state.typed } = {}) {
  Object.assign(state, { spec, typed, example: false, cpuTyped: null, extra: { ram: null, ssd: false } });
  try { history.replaceState(null, '', `#${toCode(spec)}`); } catch { /* a frame without its own address */ }
}

async function copy(text, button) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: text });
    ($('dialog[open]') ?? document.body).append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  const label = button.textContent;
  button.textContent = t().copied;
  setTimeout(() => (button.textContent = label), 1600);
}

async function png(svg) {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  // Fonts inside an image can arrive one frame late.
  await new Promise((done) => setTimeout(done, 80));
  const canvas = Object.assign(document.createElement('canvas'), { width: 2400, height: 1260 });
  canvas.getContext('2d').drawImage(img, 0, 0, 2400, 1260);
  return canvas.toDataURL('image/png');
}

async function share() {
  const results = judgeAll(jobs, improved());
  const stuck = new Set(results.filter((r) => CAN.has(r.status)).map((r) => r.job.id));
  const picture = await png(cardSvg({ stuck, count: stuck.size, model: state.spec.model, lang: state.lang, fonts }));
  const dialog = $('#share');
  dialog.innerHTML = `<h2>${t().shareTitle}</h2><img src="${picture}" width="1200" height="630" alt="${esc(t().cardHeadline(stuck.size, state.spec.model))}">
<div class="actions"><a class="btn" id="download" href="${picture}" download="old-laptop-new-job.png">${t().download}</a><button type="button" class="plain" id="copy-link">${t().copyLink}</button><button type="button" class="plain" id="close-share">${t().close}</button></div>`;
  dialog.showModal();
}

/* ---------- step by step ---------- */
const guide = { id: null, brand: undefined, user: remember.get('user') ?? '', ip: remember.get('ip') ?? '' };
const doneSteps = (id) => new Set((remember.get(`done:${id}`) ?? '').split(',').filter(Boolean).map(Number));

/** {user} and {ip} become what the person wrote, or a mark that something is missing. */
const filled = (cmd, html) => {
  const put = (value, word) => (value ? (html ? esc(value) : value) : html ? `<mark>${word}</mark>` : word);
  return (html ? esc(cmd) : cmd).replaceAll('{user}', put(guide.user, t().fillUser)).replaceAll('{ip}', put(guide.ip, t().fillIp));
};

function command(cmd, at) {
  const address = /^https?:/.test(cmd) && (guide.ip || !cmd.includes('{ip}'));
  const shownCmd = filled(cmd, true);
  return `<div class="cmd"><pre tabindex="0"><code>${address ? `<a href="${esc(filled(cmd))}" target="_blank" rel="noreferrer">${shownCmd}</a>` : shownCmd}</code></pre><button type="button" data-cmd="${at}">${t().copy}</button></div>`;
}

function drawGuide() {
  const l = state.lang;
  const job = jobs.find((j) => j.id === guide.id);
  const spec = improved();
  const limited = judgeAll([job], spec)[0].status === 'limited';
  if (guide.brand === undefined) guide.brand = spec.mac ? 'Mac' : brandOf(spec.model);
  const g = guideFor(job, { shared, spec, lang: l, words: t(), limited, brand: guide.brand });
  guide.steps = g.steps;
  const done = doneSteps(job.id);
  const count = g.steps.filter((_, i) => done.has(i)).length;
  const [back, ink] = TILES[job.id];
  const box = (key, label, hint) => `<label>${label}<input data-fill="${key}" value="${esc(guide[key])}" placeholder="${hint}" autocomplete="off" autocapitalize="none" spellcheck="false"></label>`;
  const dialog = $('#guide');
  dialog.style.cssText = `--c:${back};--t:${ink}`;
  dialog.setAttribute('aria-label', t().guideTitle(job.name[l]));
  dialog.innerHTML = `<div class="cover">${stickerSvg(job.id, l)}<div><h2>${esc(t().guideTitle(job.name[l]))}</h2><p class="count" role="status">${t().done(count, g.steps.length)}</p><progress max="${g.steps.length}" value="${count}" aria-hidden="true"></progress></div><button type="button" class="shut" data-shut>${t().close}</button></div>
<div class="phone"><p>${t().phone}</p><button type="button" class="plain" id="copy-guide">${t().copyGuide}</button><button type="button" class="plain" id="print-guide">${t().print}</button></div>
<section class="ready"><h3>${t().ready}</h3><ul>${g.need.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></section>
<ol class="steps">${g.steps.map((s, i) => `<li class="${done.has(i) ? 'did' : ''}"><label class="tick"><input type="checkbox" data-step="${i}" aria-label="${esc(t().tick(i + 1))}"${done.has(i) ? ' checked' : ''}><span aria-hidden="true">${i + 1}</span></label><div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>
${s.brand ? `<label class="which">${t().brand}<select id="brand"><option value="">${t().otherBrand}</option>${BRANDS.map(([b]) => `<option${b === guide.brand ? ' selected' : ''}>${b}</option>`).join('')}</select></label>` : ''}
${s.fill ? `<div class="fill">${s.fill === 'ip' ? '' : box('user', t().user, l === 'es' ? 'maria' : 'mary')}${box('ip', t().address, '192.168.1.50')}</div>` : ''}
${s.cmd.map((c, k) => command(c, `${i}-${k}`)).join('')}${s.note ? `<p class="aside">${esc(s.note)}</p>` : ''}${s.links.length ? `<p class="go">${s.links.map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noreferrer">${esc(x.name)}</a>`).join('')}</p>` : ''}</div></li>`).join('')}</ol>
<section class="stuck"><h3>${t().stuckTitle}</h3><dl>${t().stuck.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="go"><a href="${esc(g.official.url)}" target="_blank" rel="noreferrer">${t().official}: ${esc(g.official.name)}</a><a href="${REPO}/issues/new?template=tried-it.yml" target="_blank" rel="noreferrer">${t().tellUs}</a></p></section>`;
}

const address = (extra = '') => `${state.example ? '' : toCode(state.spec)}${extra}`.replace(/^&/, '');
const setAddress = (hash) => { try { history.replaceState(null, '', hash ? `#${hash}` : location.pathname + location.search); } catch { /* a frame without its own address */ } };

/** On the published site the address follows the language. A copy on a USB stick keeps its own. */
function goTo(lang) {
  if (location.origin !== new URL(SITE).origin) return;
  try { history.replaceState(null, '', new URL(homeOf(lang)).pathname + location.hash); } catch { /* a frame without its own address */ }
}

function openGuide(id) {
  if (!jobs.some((j) => j.id === id)) return;
  Object.assign(guide, { id, brand: undefined });
  drawGuide();
  const dialog = $('#guide');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.focus({ preventScroll: true });
  setAddress(address(`&setup=${id}`));
}
const asksForGuide = () => location.hash.match(/[#&]setup=(\w+)/)?.[1];

/* ---------- events ---------- */
$('#guide').addEventListener('close', () => setAddress(address()));

document.addEventListener('input', (e) => {
  const key = e.target.dataset?.fill;
  if (!key) return;
  guide[key] = e.target.value.trim().replace(/[^\w.:-]/g, '');
  remember.set(key, guide[key]);
  // Only the commands change, so the person can go on typing.
  guide.steps.forEach((s, i) => s.cmd.forEach((c, k) => { document.querySelector(`[data-cmd="${i}-${k}"]`).closest('.cmd').outerHTML = command(c, `${i}-${k}`); }));
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const typed = $('#laptop').value.trim();
  if (!typed) return $('#laptop').focus();
  setSpec(read(typed) ?? blank(), { typed });
  render();
  toAnswer();
});

// On a phone the answer is below the question.
function toAnswer(target = $('.says')) {
  if (matchMedia('(max-width: 860px)').matches) target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

document.addEventListener('change', (e) => {
  if (e.target.id === 'brand') {
    guide.brand = e.target.value || null;
    const { scrollTop } = $('#guide');
    drawGuide();
    $('#guide').scrollTop = scrollTop;
    return $('#brand').focus({ preventScroll: true });
  }
  if (e.target.dataset?.step) {
    const done = doneSteps(guide.id);
    done[e.target.checked ? 'add' : 'delete'](Number(e.target.dataset.step));
    remember.set(`done:${guide.id}`, [...done].join());
    e.target.closest('li').classList.toggle('did', e.target.checked);
    const count = document.querySelectorAll('#guide .did').length;
    $('#guide .count').textContent = t().done(count, guide.steps.length);
    $('#guide progress').value = count;
    return;
  }
  if ('cpu' in (e.target.dataset ?? {})) {
    const text = e.target.value.trim();
    const spec = text ? withCpu(state.spec, text) : withYear({ ...state.spec, cpu: null, cores: null }, state.spec.year);
    if (spec) setSpec(spec);
    else state.cpuTyped = text;
    return render();
  }
  const key = e.target.dataset?.field;
  if (!key) return;
  const raw = e.target.value;
  const value = raw === '' ? null : raw === 'true' ? true : raw === 'false' ? false : key === 'arch' ? raw : Number(raw);
  if (key === 'uefi') (state.asked ??= new Set()).add('uefi');
  // Without a processor, the year is the best clue we have.
  const spec = key === 'year' ? withYear(state.spec, value) : { ...state.spec, [key]: value };
  setSpec(spec);
  render({ keepFocus: true });
});

document.addEventListener('toggle', (e) => { if (e.target.matches?.('.reader')) state.reader = e.target.open; }, true);

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { lang, tab, ram, cmd } = b.dataset;
  if (b.dataset.guide) openGuide(b.dataset.guide);
  else if (b.dataset.year) { setSpec(withYear(state.spec, Number(b.dataset.year))); render(); toAnswer(); }
  else if ('dunno' in b.dataset) { state.reader = true; $('.reader').open = true; $('.reader').scrollIntoView({ block: 'start' }); $('.reader summary').focus({ preventScroll: true }); }
  else if ('shut' in b.dataset) $('#guide').close();
  else if (cmd) { const [i, k] = cmd.split('-'); copy(filled(guide.steps[i].cmd[k]), b); }
  else if (b.id === 'copy-guide') copy(`${homeOf(state.lang)}#${address(`&setup=${guide.id}`)}`, b);
  else if (b.id === 'print-guide') print();
  else if (lang) { state.lang = lang; remember.set('lang', lang); goTo(lang); render({ keepFocus: true }); }
  else if (tab) { state.tab = tab; render({ keepFocus: true }); }
  else if (ram) { state.extra.ram = state.extra.ram === Number(ram) ? null : Number(ram); render({ keepFocus: true }); }
  else if ('ssd' in b.dataset) { state.extra.ssd = !state.extra.ssd; render({ keepFocus: true }); }
  else if (b.id === 'copy-reader') copy(readers[state.tab].replaceAll('SITE', SITE), b);
  else if (b.id === 'open-share') share();
  else if (b.id === 'copy-link') copy(`${homeOf(state.lang)}#${toCode(state.spec)}`, b);
  else if (b.id === 'close-share') $('#share').close();
});

window.addEventListener('hashchange', () => {
  const spec = fromAddress();
  if (!spec) return asksForGuide() ? openGuide(asksForGuide()) : undefined; // or a sticker link, such as #job-photos
  Object.assign(state, { spec, typed: typedElsewhere() || state.typed, example: false, cpuTyped: null, extra: { ram: null, ssd: false } });
  render();
  if (asksForGuide()) openGuide(asksForGuide());
});

if (typedElsewhere()) setAddress(toCode(state.spec));
render();
if (asksForGuide()) openGuide(asksForGuide());
