import { decodeModel } from './models.js';

/**
 * Turns whatever people know about a laptop into a spec:
 * { model, cpu, year, arch: 'x64'|'x86'|'arm', sse41, uefi, win11, cores, ram, disk, ssd, maxRam, slots, usedSlots }
 * Anything we cannot tell is null. assume() fills those with what is usual for the year, and says which ones it filled.
 */

const CORE_YEARS = { 1: 2010, 2: 2011, 3: 2012, 4: 2013, 5: 2015, 6: 2015, 7: 2016, 8: 2017, 9: 2019, 10: 2019, 11: 2020, 12: 2022, 13: 2023, 14: 2024 };
const APPLE_YEARS = { 1: 2020, 2: 2022, 3: 2023, 4: 2024, 5: 2025 };
const RYZEN_YEARS = { 2: 2018, 3: 2019, 4: 2020, 5: 2021, 6: 2022, 7: 2023, 8: 2024, 9: 2025 };

const ORDINALS = ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', '[sz][eé]ptima', 'octava', 'novena', 'd[eé]cima', '(?:und[eé]cima|onceava)', '(?:duod[eé]cima|doceava)'];
const GEN = 'gen(?:eraci[oó]n|eration)?\\b';
const NTH = new RegExp(`\\b(\\d{1,2})\\s?(?:st|nd|rd|th|[aªº°]|[nrtvmd]a|er[ao]?|\\.ª)?\\s*${GEN}`, 'i');
const AFTER = new RegExp(`\\bi[3579]\\b\\W*(?:de\\s+)?${GEN}\\W*(\\d{1,2})\\b`, 'i');

/** "i5 8va gen", "8th Gen i5", "octava generación": how people and shops say which Core it is. */
function generation(text) {
  const said = Number((text.match(NTH) ?? text.match(AFTER))?.[1] ?? ORDINALS.findIndex((w) => w && new RegExp(`\\b${w}\\s+${GEN}`, 'i').test(text)));
  return CORE_YEARS[said] ? said : null;
}

const x64 = (name, year, extra = {}) => ({ name, year, arch: 'x64', sse41: null, win11: false, cores: null, ...extra });

/** Each rule: a pattern, and what that family of processors is known to have. First match wins. */
const RULES = [
  [/\bapple m(\d)\b|\bm([1-5]) (?:pro|max|chip)\b/i, (m) => ({ name: `Apple M${m[1] ?? m[2]}`, year: APPLE_YEARS[m[1] ?? m[2]] ?? null, arch: 'arm', sse41: false, win11: false, cores: 8 })],
  [/\b(?:macbook|imac|mac mini|mac)\b.*?\bm([1-5])\b(?!-)/i, (m) => ({ name: `Apple M${m[1]}`, year: APPLE_YEARS[m[1]] ?? null, arch: 'arm', sse41: false, win11: false, cores: 8 })],
  [/\bsnapdragon\b|\bqualcomm\b/i, () => ({ name: 'Qualcomm Snapdragon', year: null, arch: 'arm', sse41: false, win11: null, cores: null })],
  [/\bcore\W*(?:\(tm\))?\W*ultra\b/i, () => x64('Intel Core Ultra', 2024, { sse41: true, win11: true, cores: 8 })],
  [/\bi([3579])[-\s]*(\d{3,5})\s?([a-z]{0,2}\d?)\b/i, core],
  [/\bi([3579])\b/i, (m) => {
    const gen = generation(m.input);
    return x64(`Intel Core i${m[1]}${gen ? ` (gen ${gen})` : ''}`, CORE_YEARS[gen] ?? null, { sse41: true, win11: gen ? gen >= 8 : null, cores: 2 });
  }],
  [/\bm([357])[-\s]*(\d)y\d{2}\b/i, (m) => x64(`Intel Core m${m[1]}`, Number(m[2]) >= 8 ? 2018 : Number(m[2]) === 7 ? 2016 : 2015, { sse41: true, win11: Number(m[2]) >= 8, cores: 2 })],
  [/\bcore\W*(?:\(tm\))?\W*2\b.*?\b([a-z]{1,2})(\d)(\d{3})\b/i, (m) => core2(m[1], m[2], m[3])],
  // People often type the number alone: "T7250", "P8600". ThinkPad models such as T430 have three digits.
  [/\b(t|p|su|sl|sp)([5-9])(\d{3})\b/i, (m) => core2(m[1], m[2], m[3])],
  [/\bcore\W*(?:\(tm\))?\W*2\b/i, () => x64('Intel Core 2', 2008, { cores: 2 })],
  [/\bcore\W*(?:\(tm\))?\W*(duo|solo)\b/i, (m) => ({ name: `Intel Core ${m[1]}`, year: 2006, arch: 'x86', sse41: false, win11: false, cores: /duo/i.test(m[1]) ? 2 : 1 })],
  [/\bpentium\W*(?:\(r\))?\W*(m|iii|4)\b/i, (m) => ({ name: `Intel Pentium ${m[1].toUpperCase()}`, year: 2004, arch: 'x86', sse41: false, win11: false, cores: 1 })],
  [/\batom\b.*?\b(n2[78]\d|z5\d\d)\b|\b(n2[78]0|z5[1-6]0)\b/i, (m) => ({ name: `Intel Atom ${(m[1] ?? m[2]).toUpperCase()}`, year: 2008, arch: 'x86', sse41: false, win11: false, cores: 1 })],
  [/\b(n4[57][05]|n5[57]0|d[45][12]0|d525|n2[68]00|d2[57]\d0)\b/i, (m) => x64(`Intel Atom ${m[1].toUpperCase()}`, 2010, { sse41: false, cores: /^n4/i.test(m[1]) ? 1 : 2 })],
  [/\b(?:atom\W*(?:\(tm\))?\W*)?(z3[67]\d\d|x[57]-?z8\d\d\d)/i, (m) => x64(`Intel Atom ${m[1]}`, /z3/i.test(m[1]) ? 2014 : 2016, { sse41: true, cores: 4 })],
  [/\b(?:celeron|pentium)\b.*?\b([nj]\d{4})\b|\b([nj][2-6]\d{3})\b/i, (m) => lowPower(m[1] ?? m[2])],
  [/\bintel\b.*?\bn(95|97|100|150|200|300|305)\b|\b(?:processor|cpu) n(95|100|150|200)\b/i, (m) => x64(`Intel N${m[1] ?? m[2]}`, 2023, { sse41: true, win11: true, cores: 4 })],
  [/\bceleron\W*(?:\(r\))?\W*m\b/i, () => ({ name: 'Intel Celeron M', year: 2006, arch: null, sse41: false, win11: false, cores: 1 })],
  [/\b(?:celeron|pentium)\b/i, (m) => ({ name: `Intel ${m[0][0].toUpperCase()}${m[0].slice(1).toLowerCase()}`, year: null, arch: null, sse41: null, win11: false, cores: null })],
  [/\bryzen\b\D{0,16}\d?\D{0,8}?\b(\d)(\d{3})[a-z]{0,2}\b/i, (m) => x64(`AMD Ryzen ${m[1]}${m[2]}`, RYZEN_YEARS[m[1]] ?? null, { sse41: true, win11: Number(m[1]) >= 3 ? true : null, cores: 2 })],
  [/\bryzen\b/i, () => x64('AMD Ryzen', null, { sse41: true, win11: null, cores: 2 })],
  [/\bathlon\W*(?:\(tm\))?\W*(silver|gold)\b/i, () => x64('AMD Athlon', 2020, { sse41: true, win11: true, cores: 2 })],
  [/\ba(4|6|8|10|12)[-\s]?(\d)(\d{3})[a-z]*\b/i, (m) => x64(`AMD A${m[1]}-${m[2]}${m[3]}`, { 3: 2011, 4: 2012, 5: 2013, 6: 2014, 7: 2014, 8: 2015, 9: 2016 }[m[2]] ?? null, { sse41: m[2] !== '3', cores: 2 })],
  [/\ba9[-\s]?9\d{3}\b/i, () => x64('AMD A9', 2016, { sse41: true, cores: 2 })],
  [/\b(e-?[2-4]\d0|c-?[567]0|e[12]-1\d00|z-?01)\b/i, (m) => x64(`AMD ${m[1].toUpperCase()}`, 2011, { sse41: false, cores: 2 })],
  [/\b(e[12]-[2-9]\d{3})\b/i, (m) => x64(`AMD ${m[1].toUpperCase()}`, 2014, { sse41: true, cores: 2 })],
  [/\b(turion|athlon 64|athlon ii|phenom|sempron)\b/i, (m) => x64(`AMD ${m[1]}`, 2008, { sse41: false })],
];

function core([, tier, digits, suffix]) {
  let gen;
  if (digits.length === 3) gen = 1;
  else if (digits.length === 5) gen = Number(digits.slice(0, 2));
  // i7-1065G7, i5-1135G7, i5-1235U: four digits, but the first two are the generation.
  else gen = digits[0] === '1' ? Number(digits.slice(0, 2)) : Number(digits[0]);
  const quad = /^(hq|mq|qm|hk|xm|mx|h|hx)$/i.test(suffix);
  return x64(`Intel Core i${tier}-${digits}${suffix.toUpperCase()}`, CORE_YEARS[gen] ?? null, { gen, sse41: true, win11: gen >= 8, cores: quad ? 4 : 2 });
}

function core2(series, first, rest) {
  const s = series.toUpperCase();
  // 65 nm parts have no SSE4.1, 45 nm parts do. T6xxx was sold as both.
  const sse41 = s === 'T' ? { 5: false, 7: false, 8: true, 9: true }[first] ?? null : /^(P|SP|SL|SU|QX?)$/.test(s) ? true : null;
  return x64(`Intel Core 2 ${s}${first}${rest}`, sse41 ? 2008 : 2007, { sse41, cores: 2 });
}

/** Celeron and Pentium N/J: first two digits, year, and whether Windows 11 lists the family. */
const LOW_POWER = { 28: 2013, 29: 2013, 35: 2013, 30: 2015, 31: 2015, 37: 2015, 33: 2016, 34: 2016, 42: 2016, 40: 2018, 41: 2018, 50: 2018, 45: 2021, 51: 2021, 60: 2021 };

function lowPower(id) {
  const family = Number(id.slice(1, 3));
  return x64(`Intel ${id.toUpperCase()}`, LOW_POWER[family] ?? null, { sse41: true, win11: [40, 41, 45, 50, 51, 60].includes(family), cores: 2 });
}

export function decodeCpu(text) {
  const clean = String(text ?? '').replace(/\((r|tm|c)\)/gi, ' ').replace(/\s+/g, ' ');
  for (const [pattern, make] of RULES) {
    const m = clean.match(pattern);
    if (m) return { ...make(m), at: m.index };
  }
  return null;
}

const GB = (n, unit) => Math.round(Number(String(n).replace(',', '.')) * (/^t/i.test(unit) ? 1000 : 1) * 10) / 10;
const MEMORY = '(?:ram|memory|memoria|ddr\\d?l?|lpddr\\dx?)';
const FLASH = '(?:ssd|nvme|emmc|m\\.2|solid state|(?:estado|disco) s[oó]lido)';
const UNIT = '([gt])(?:b|igas?|eras?|ib)';
const SIZES = '(\\d+(?:[.,]\\d)?)\\s*' + UNIT + '\\b';
const SPIN = '(?:hdd|hard ?drive|hard ?disk|disco duro|sata|rpm)';
const STORE = `(?:${FLASH}|${SPIN}|storage|almacenamiento|disk|disco|drive)`;

/** The most memory it is worth asking about: what the laptop reports, or a careful figure for its age. */
export const ramLimit = (spec) => spec.maxRam ?? (spec.arch === 'x86' || (spec.year ?? 2012) <= 2009 ? 4 : (spec.year ?? 2012) <= 2012 ? 8 : 16);

/** Slips of the finger and of the space bar in the names people type most. */
const SLIPS = [[/\bl+at+it+ud?e?\b/gi, 'Latitude'], [/\binspi?ri?on\b/gi, 'Inspiron'], [/\bthin[kc]\s?pa?d\b/gi, 'ThinkPad'], [/\bdel(?= (?:latitude|inspiron|vostro|precision|xps)\b)/gi, 'Dell'], [/\bmacbo+c?k\b/gi, 'MacBook'], [/\belite book\b/gi, 'EliteBook'], [/\bpro book\b/gi, 'ProBook'], [/\bmac book\b/gi, 'MacBook'], [/\bidea pad\b/gi, 'IdeaPad'], [/\b(thinkpad )([tx]) (\d{3})\b/gi, '$1$2$3']];
const tidy = (text) => SLIPS.reduce((t, [slip, name]) => t.replace(slip, name), text);

/**
 * The year somebody wrote. "HP 2000", "Intel HD 2000" and "RTX 2050" are names, and no laptop is older than its processor.
 */
function saidYear(text, cpuYear) {
  return [...text.matchAll(/\b(199\d|20[0-3]\d)\b/g)].find((m) => !(m[1] === '2000' && /\b(?:hp|compaq|presario)\s*$/i.test(text.slice(0, m.index))) && !/\b(?:hd|uhd|iris|graphics|gtx?|rtx|mx|quadro|radeon|geforce|armada)\s*$/i.test(text.slice(0, m.index)) && !(cpuYear && Number(m[1]) < cpuYear - 1)) ?? null;
}

/** Reads free text: a sticker, an ad, or "ThinkPad T430 i5-3320M 8GB 500GB HDD". */
export function parseText(text) {
  const t = ` ${tidy(String(text ?? '').replace(/\((r|tm|c)\)/gi, ' ').replace(/,(?!\d)|[|;/\n\t]+/g, ' ').replace(/ +/g, ' '))} `;
  const known = decodeModel(t);
  // "Inspiron N5110" and "Latitude D520" are not processors, so the model is out of sight while we look for one.
  const cpu = decodeCpu(known ? t.slice(0, known.at) + '_'.repeat(known.text.length) + t.slice(known.at + known.text.length) : t);
  const spec = blank();
  if (cpu) Object.assign(spec, fromCpu(cpu));

  let m = t.match(new RegExp(`(\\d+(?:[.,]\\d)?)\\s*(g)(?:b|igas?|ib)?\\s*(?:de |of )?${MEMORY}`, 'i')) ?? t.match(new RegExp(`${MEMORY}\\D{0,4}(\\d+(?:[.,]\\d)?)\\s*(g)b?`, 'i'));
  if (m) spec.ram = GB(m[1], m[2]);
  else if ((m = t.match(new RegExp(`(\\d{3,4})\\s*mb\\s*(?:de |of )?${MEMORY}`, 'i')))) spec.ram = Math.round(Number(m[1]) / 102.4) / 10;

  // "16 de ram", "8 ram", "ram 8": nobody says GB out loud.
  else if ((m = t.match(/\b(1|2|3|4|6|8|12|16|20|24|32|64)\s*(?:de |of )?(?:ram|memoria)\b/i) ?? t.match(/\b(?:ram|memoria)\W{1,3}(?:de )?(1|2|3|4|6|8|12|16|20|24|32|64)\b(?!\s*[mgt])/i))) spec.ram = Number(m[1]);
  // "512mb" on its own can only be memory.
  else if ((m = t.match(/\b(256|512|1024|1536|2048|3072|4096)\s*(?:mb|megas?)\b/i))) spec.ram = Math.round(Number(m[1]) / 102.4) / 10;

  const near = t.match(new RegExp(`(\\d+(?:[.,]\\d)?)\\s*${UNIT}?\\s*(?:de |of )?${STORE}`.replace(`${UNIT}?`, '([gt])(?:b|igas?|eras?|ib)?'), 'i')) ?? t.match(new RegExp(`${STORE}\\D{0,4}${SIZES}`, 'i'));
  if (near) spec.disk = GB(near[1], near[2]);
  // "ssd 480", "500 de disco".
  else if ((m = t.match(new RegExp(`${STORE}\\W{1,3}(?:de )?(\\d{3,4})\\b(?!\\s*(?:rpm|[mgt]))`, 'i')) ?? t.match(new RegExp(`\\b(\\d{3,4})\\s*(?:de |of )?${STORE}`, 'i'))) && [120, 128, 160, 240, 250, 256, 320, 480, 500, 512, 640, 750, 960, 1000, 1024, 2000].includes(Number(m[1]))) spec.disk = Number(m[1]);
  if (new RegExp(`\\b${FLASH}\\b`, 'i').test(t)) spec.ssd = true;
  else if (new RegExp(`\\b${SPIN}\\b`, 'i').test(t)) spec.ssd = false;

  // Bare sizes: "8GB 256GB". Up to 64 is memory, more is storage.
  for (const [, n, u] of t.matchAll(new RegExp(SIZES, 'gi'))) {
    const size = GB(n, u);
    if (spec.ram === null && size <= 64 && size !== spec.disk) spec.ram = size;
    else if (spec.disk === null && size >= 16 && size !== spec.ram) spec.disk = size;
  }

  // "16GB SSD 512GB": the word between two sizes belongs to the big one.
  if (spec.disk !== null && spec.disk <= 64) {
    const bigger = [...t.matchAll(new RegExp(SIZES, 'gi'))].map(([, n, u]) => GB(n, u)).find((x) => x >= 100);
    if (bigger && (spec.ram === null || spec.ram === bigger)) [spec.ram, spec.disk] = [spec.disk, bigger];
  }

  const said = saidYear(t, cpu?.year);
  spec.mac = /\bmac(book)?\b/i.test(t);
  Object.assign(spec, withModel(spec, known));
  if (said) spec.year = Number(said[1]);
  Object.assign(spec, guessFromYear(spec));

  // What is written before the first number we understood is usually the model.
  const cut = [cpu?.at, t.search(/\d+(?:[.,]\d)?\s*(?:[mgt]b|gigas?|teras?|megas?|de ram|de memoria|de disco)\b/i), said?.index].filter((i) => i > 0);
  const model = t.slice(0, cut.length ? Math.min(...cut) : undefined).replace(/\b(intel|amd|core|with|con|procesador|processor|cpu)\b\W*/gi, '').replace(/[\s\-:(]+$/, '').replace(/^\s*(?:se vende|vendo|remato|cambio|for sale|selling)\b\W*/i, '').replace(/\b(?:my old|mi vieja|works (?:great|well|fine|perfectly)|(?:in )?(?:good|great|excellent) condition|(?:en )?(?:buen|excelente) estado|funciona(?:ndo)?(?: bien| perfecto| al 100)?|usad[ao]|used|barata)\b[\s!.]*/gi, ' ').replace(/\s+/g, ' ').trim().replace(/(?:\s+(?:disco s[oó]lido|disco duro|disco|ssd|hdd|nvme|hard drive|ram|memoria|de|del|con|with|from|y|and|en|modelo|a[nñ]o|early|mid|late|mediados|finales|principios))+$/i, '').trim();
  if (model.length > 2 && model.length < 40 && !/^(an? |mi |my |una? )?(old |vieja? )?(laptop|notebook|computer|computadora|compu|pc)( vieja?)?$/i.test(model)) spec.model = model;
  return spec;
}

export const blank = () => ({ model: null, cpu: null, year: null, arch: null, sse41: null, uefi: null, win11: null, cores: null, ram: null, disk: null, ssd: null, maxRam: null, slots: null, usedSlots: null, mac: false });

/** The year from the model. When two models share a number, the processor says which one it is. */
function withModel(spec, known) {
  if (!known) return {};
  const { years, core: intel } = known;
  const near = spec.year ? [...years].sort((a, b) => Math.abs(a - spec.year) - Math.abs(b - spec.year))[0] : null;
  const year = near ?? (years.length === 1 ? years[0] : null);
  return { year, sse41: spec.sse41 ?? (intel && years[0] >= 2010 ? true : null) };
}

/** The same laptop with another year, or with the processor the person has just told us. */
export const withYear = (spec, year) => {
  const next = { ...spec, year, ...(spec.cpu ? {} : { arch: null, sse41: null, uefi: null, win11: null }) };
  const known = decodeModel(spec.model);
  if (!spec.cpu && known?.core && year >= 2010) next.sse41 = true;
  return { ...next, ...guessFromYear(next) };
};
export const withCpu = (spec, text) => {
  const cpu = decodeCpu(text);
  if (!cpu) return null;
  const next = { ...spec, ...fromCpu(cpu), year: cpu.year ?? spec.year };
  return { ...next, ...guessFromYear(next) };
};

/** What laptops usually had: [until this year, memory, drive, is it an SSD]. On the low side, so nobody is promised too much. */
const USUAL = [[2005, 0.5, 40, false], [2008, 2, 160, false], [2012, 4, 320, false], [2016, 4, 500, false], [Infinity, 8, 256, true]];

/**
 * Fills what the person did not say with what is usual for that year.
 * @returns {{spec: object, guess: Set<string>, ask: null|'windows'|'mac'|number[]}} `ask`: without the year there is nothing to go on
 */
export function assume(known) {
  const spec = { ...known };
  const guess = new Set();
  const put = (key, value) => { if (spec[key] === null && value !== null) { spec[key] = value; guess.add(key); } };
  if (spec.arch === 'arm') return { spec, guess, ask: null };
  const model = decodeModel(spec.model);
  if (!spec.year) return { spec, guess, ask: spec.mac ? 'mac' : model?.years.length > 1 ? model.years : 'windows' };
  const [, ram, disk, ssd] = model?.netbook ? [0, 1, 160, false] : USUAL.find(([until]) => spec.year <= until);
  // These never had a spinning drive.
  const flash = spec.year >= 2010 && /\bmacbook air\b|\bmacbook\b.*\bretina\b|\bsurface (?:pro|laptop|book|go)\b|\bx1 carbon\b|\bxps\s*13\b/i.test(spec.model ?? '');
  put('ram', ram);
  put('disk', flash ? Math.min(disk, 128) : disk);
  put('ssd', flash || ssd);
  put('arch', model?.netbook ? 'x86' : spec.year >= 2007 ? 'x64' : 'x86');
  if (spec.year >= 2010 && !model?.netbook) put('cores', 2);
  if (spec.year >= 2019) put('win11', true);
  return { spec, guess, ask: null };
}

const fromCpu = ({ name, year, arch, sse41, win11, cores }) => ({ cpu: name, year, arch, sse41, win11, cores });

/** Fills what the year alone settles, and only that. */
function guessFromYear({ year, arch, sse41, uefi, win11 }) {
  if (!year) return {};
  return {
    arch: arch ?? (year >= 2012 ? 'x64' : year <= 2005 ? 'x86' : null),
    sse41: sse41 ?? (year >= 2013 ? true : year <= 2006 ? false : null),
    // Business laptops had UEFI from about 2011; everything had it by 2013.
    uefi: uefi ?? (year >= 2013 ? true : year <= 2009 ? false : null),
    win11: win11 ?? (year <= 2016 ? false : null),
  };
}

const NUMBERS = ['ram', 'disk', 'cores', 'maxram', 'slots', 'used', 'year'];

/** Reads the line the reader scripts produce: "cpu=...&ram=8&disk=256&ssd=1&uefi=1". */
export function parseCode(code) {
  const q = new URLSearchParams(String(code).trim().replace(/^.*#/, ''));
  if (!['cpu', 'ram', 'model', 'year'].some((k) => q.has(k))) return null;
  const n = Object.fromEntries(NUMBERS.map((k) => [k, q.get(k) && Number.isFinite(Number(q.get(k))) ? Number(q.get(k)) : null]));
  const yes = (k) => (q.get(k) === '1' ? true : q.get(k) === '0' ? false : null);
  const text = (k) => (q.get(k) ?? '').replace(/\s+/g, ' ').trim().slice(0, 60) || null;
  const cpu = decodeCpu(q.get('cpu'));
  const spec = { ...blank(), ...(cpu ? fromCpu(cpu) : { cpu: text('cpu') }) };
  spec.model = text('model');
  spec.ram = n.ram || null;
  spec.disk = n.disk || null;
  spec.year = n.year ?? spec.year;
  spec.cores = n.cores ?? spec.cores;
  spec.ssd = yes('ssd');
  spec.uefi = yes('uefi');
  // What the machine says about itself beats what we know about its family.
  if (q.get('bits') === '64' && spec.arch !== 'arm') spec.arch = 'x64';
  if (q.get('bits') === '32') spec.arch = 'x86';
  spec.sse41 = yes('sse41') ?? spec.sse41;
  spec.mac = /\bmac/i.test(spec.model ?? '');
  spec.maxRam = n.maxram && n.ram && n.maxram >= n.ram ? n.maxram : null;
  spec.slots = n.slots;
  spec.usedSlots = n.used;
  const { uefi } = spec;
  if (!spec.cpu && spec.sse41 === null) Object.assign(spec, withModel(spec, decodeModel(spec.model)));
  Object.assign(spec, guessFromYear(spec));
  spec.uefi = uefi ?? spec.uefi;
  return spec;
}

/** The other way round, to keep a laptop in the address bar. Stays in the browser: a # is never sent. */
export function toCode(spec) {
  const q = new URLSearchParams();
  const put = (k, v) => v !== null && v !== undefined && q.set(k, v === true ? '1' : v === false ? '0' : v);
  put('model', spec.model);
  put('cpu', spec.cpu);
  put('year', spec.year);
  if (spec.arch) put('bits', spec.arch === 'x86' ? 32 : 64);
  put('sse41', spec.sse41);
  put('uefi', spec.uefi);
  put('cores', spec.cores);
  put('ram', spec.ram);
  put('disk', spec.disk);
  put('ssd', spec.ssd);
  put('maxram', spec.maxRam);
  put('slots', spec.slots);
  put('used', spec.usedSlots);
  return q.toString();
}

export const read = (input) => (/(^|[#&])(cpu|ram|model|year)=/.test(input) ? parseCode(input) : null) ?? parseText(input);
