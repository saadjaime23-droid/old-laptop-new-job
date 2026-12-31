// Turns a job's "setup" into steps for this laptop: its brand's keys, its 32 or 64 bits, its address.

/** brand, pattern in the model, key for the boot menu, key for the setup. From kb.wisc.edu/58779 and neosmart.net/wiki/boot-usb-drive. */
export const BRANDS = [
  ['Mac', /\b(mac|macbook|imac|apple)/i, 'Option', null],
  ['Lenovo', /\b(lenovo|thinkpad|ideapad|thinkbook|yoga|legion)/i, 'F12', 'F1'],
  ['Dell', /\b(dell|inspiron|latitude|vostro|xps|precision|alienware)/i, 'F12', 'F2'],
  ['Compaq', /\b(compaq|presario)/i, 'F9', 'F10'],
  ['HP', /\b(hp\b|hewlett|pavilion|elitebook|probook|envy|omen)/i, 'F9', 'F10'],
  ['Acer', /\b(acer|aspire|travelmate|extensa|swift)/i, 'F12', 'F2'],
  ['Asus', /\b(asus|eee\b|vivobook|zenbook)/i, 'Esc', 'F2'],
  ['Toshiba', /\b(toshiba|satellite|tecra|port[eé]g[eé]|dynabook|qosmio)/i, 'F12', 'F2'],
  ['Sony', /\b(sony|vaio)/i, 'F11', 'F2'],
  ['Samsung', /\bsamsung/i, 'Esc', 'F2'],
  ['Fujitsu', /\b(fujitsu|lifebook)/i, 'F12', 'F2'],
  ['MSI', /\bmsi\b|micro-star/i, 'F11', 'Del'],
  ['eMachines', /\bemachines/i, 'F12', 'Del'],
];

export const brandOf = (model) => BRANDS.find(([, pattern]) => pattern.test(model ?? ''))?.[0] ?? null;

/**
 * @param {object} job one file of jobs/
 * @param {{shared: object, spec: object, lang: string, words: object, limited?: boolean, brand?: string|null}} options
 * @returns {{need: string[], official: object, steps: object[]}} text already in one language; {user} and {ip} stay in the commands
 */
export function guideFor(job, { shared, spec, lang, words, limited = false, brand = null }) {
  const setup = (limited && job.otherwise?.setup) || job.setup;
  const [name, , key, setupKey] = BRANDS.find(([b]) => b === brand) ?? [];
  const old = spec.arch === 'x86';
  const steps = setup.steps.map((step) => {
    const id = typeof step === 'string' ? step : step.step;
    const own = typeof step === 'string' ? {} : step;
    const s = { ...(id ? shared[id] : {}), ...own };
    const fill = (text) => text
      ?.replace('{what}', () => (old && s.what32 ? s.what32 : s.what)?.[lang])
      .replace('{key}', () => words.bootKey(name, key))
      .replace('{setup}', () => words.noMenu(name, setupKey))
      .replace('{setupkey}', () => words.setupKey(name, setupKey));
    return {
      id: id ?? null,
      title: s.title[lang],
      text: fill(s.text[lang]),
      note: fill(s.note?.[lang]) ?? null,
      cmd: s.cmd ?? [],
      links: [...((old && own.links32) || own.links || []), ...(id ? shared[id].links ?? [] : [])],
      fill: s.fill ?? null,
      brand: id === 'boot',
    };
  });
  return { need: setup.need.map((n) => n[lang]), official: setup.official, steps };
}
