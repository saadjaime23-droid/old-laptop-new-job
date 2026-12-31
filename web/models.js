/**
 * What the model alone tells us: the year it came out. Only families whose names follow a rule, or models we are sure of.
 * Latitude: en.wikipedia.org/wiki/Dell_Latitude and Purdue's list of Dell model years (service.purdue.edu, article 1982).
 * ThinkPad: en.wikipedia.org/wiki/ThinkPad_T_series. EliteBook: en.wikipedia.org/wiki/HP_EliteBook.
 *
 * Each rule: a pattern and what it means. `years` with two entries: the maker used the same number twice.
 * `core`: sold with Intel Core processors, which settles what they can run.
 */
const RULES = [
  // Dell
  [/\blatitude\s*(?:1[1-7]\s+)?(e?)([3-9])([1-6])(\d)0\b/i, (m) => latitude(Boolean(m[1]), Number(m[2]), Number(m[3]), Number(m[4]))],
  [/\blatitude\s*d[4-8]([0-3])0\b/i, (m) => ({ years: [[2003, 2005, 2006, 2007][m[1]]] })],
  [/\bprecision\s*m(?:4|6)([5-8])00\b/i, (m) => ({ years: [{ 5: 2010, 6: 2011, 7: 2012, 8: 2013 }[m[1]]], core: true })],
  [/\bprecision\s*(?:1[3-7]\s+)?(?:3[45]|5[4-7]|7[5-7])([1-8])0\b/i, (m) => ({ years: [[2015, 2017, 2018, 2019, 2020, 2021, 2022, 2023][m[1] - 1]], core: true })],
  [/\bxps\s*(?:1[3-7]\s+)?(\d{4})\b/i, (m) => exact(m[1], { 2013: [9333], 2015: [9343, 9550], 2016: [9360], 2017: [9365, 9560], 2018: [9370, 9570], 2019: [9380, 7390, 7590], 2020: [9300, 9310, 9500, 9700], 2021: [9305, 9510, 9710], 2022: [9315, 9320, 9520, 9720], 2023: [9730], 2024: [9340] }, true) ?? { 9350: { years: [2015, 2024], core: true }, 9530: { years: [2013, 2023], core: true } }[m[1]]],
  [/\binspiron\s*(?:1[1-7][a-z]*\s+)?n?(\d{4})\b/i, (m) => exact(m[1], { 2007: [1520, 1521], 2008: [1525, 1526], 2009: [1440, 1545], 2010: [1564, 4010, 5010], 2011: [4110, 5110], 2013: [3421, 3437, 3521, 3537, 5521, 5537], 2014: [3441, 3442, 3541, 3542, 5547], 2015: [3443, 3543, 3558, 5548, 5558], 2016: [3567, 5567], 2018: [3573, 3576, 5570, 5575], 2019: [3493, 3580, 3583, 3593] })],
  // Lenovo and IBM
  // "T430" is a ThinkPad whether or not they say so, but the "HP Pavilion x360" and the "Asus X550LA" are not.
  [/\b(?:thinkpad\s*)?[tx]([2-5])(\d)0[a-z]{0,2}\b/i, (m) => ((OTHER_BRAND.test(m.input) && !/\b(?:thinkpad|lenovo)\b/i.test(m.input)) || THINKPAD_NEVER.has(m[1] + m[2]) ? null : { years: [THINKPAD[m[2]]], core: true })],
  [/\b(?:thinkpad\s*x201|x201\w?\s*thinkpad)/i, () => ({ years: [2010], core: true })],
  [/\bthinkpad\s*[lew][345](\d)0[a-z]{0,2}\b/i, (m) => ({ years: [THINKPAD[m[1]]] })],
  [/\bthinkpad\s*p5([0-3])s?\b/i, (m) => ({ years: [2016 + Number(m[1])], core: true })],
  [/\bx1 carbon\b(?:\W*(?:gen\W*)?(\d{1,2})(?:st|nd|rd|th)?\b)?/i, (m) => (m[1] ? { years: [[2012, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024][m[1] - 1]], core: true } : null)],
  [/\b(?:thinkpad\s*)?(?:t14s?|t15|x13|l14|l15|p14s|p15s)\b(?:\W*gen\W*(\d))?/i, (m) => ({ years: [2019 + Number(m[1] ?? 1)] })],
  [/\bthinkpad\s*[trx]6([01])[psi]?\b/i, (m) => ({ years: [2006 + Number(m[1])] })],
  // HP
  [/\b(?:elitebook|probook|zbook|elite)\b.{0,24}?\bg(\d{1,2})\b/i, (m) => ({ years: [[2013, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024][m[1] - 1]] })],
  [/\bhp\s*2[45][05]\s*g(\d{1,2})\b/i, (m) => ({ years: [[2013, 2013, 2014, 2015, 2016, 2017, 2019, 2021, 2022, 2023][m[1] - 1]] })],
  [/\b(?:hp|elitebook|probook)\b\D{0,24}\b[2-9]\d([3-7])\d([pwb])\b/i, (m) => ({ years: [{ 3: 2008, 4: 2010, 5: 2010, 6: 2011, 7: 2012 }[m[1]]], core: m[1] > 3 && m[2] !== 'b' })],
  [/\b(?:hp|probook)\b\D{0,24}\b4[3-7]([1-4])[015]s\b/i, (m) => ({ years: [2008 + Number(m[1])] })],
  // Others
  [/\bsurface pro (\d)\b/i, (m) => ({ years: [{ 2: 2013, 3: 2014, 4: 2015, 6: 2018, 7: 2019, 8: 2021, 9: 2022 }[m[1]]], core: true })],
  [/\b(?:eee ?pc|aspire one|hp mini|dell mini|inspiron mini|ideapad s10)\b/i, () => ({ years: [2009], netbook: true })],
];

const OTHER_BRAND = /\b(?:hp|hewlett|pavilion|envy|spectre|compaq|presario|asus|acer|aspire|toshiba|satellite|dynabook|sony|vaio|samsung|dell|inspiron|gateway|msi|fujitsu|lifebook|huawei|lg|packard|emachines|gigabyte|razer|alienware|xiaomi|chuwi|medion|surface|macbook|ge?force|radeon|gtx?|rtx|quadro)\b/i;
/** Numbers after a T or an X that Lenovo never put on a ThinkPad: the X360, the T300. */
const THINKPAD_NEVER = new Set(['36', '35', '34', '33', '32', '30', '31', '37', '38', '39']);
const THINKPAD = { 0: 2008, 1: 2010, 2: 2011, 3: 2012, 4: 2013, 5: 2015, 6: 2016, 7: 2017, 8: 2018, 9: 2019 };

function exact(number, table, core = false) {
  const year = Object.keys(table).find((y) => table[y].includes(Number(number)));
  return year ? { years: [Number(year)], core } : null;
}

/** Dell went round the same numbers twice: the E7440 is from 2013 and the 7440 from 2023, and people leave out the E. */
function latitude(e, series, screen, tens) {
  const first = { 0: 2008, 1: 2010, 2: 2011, 3: 2012, 4: 2013, 5: 2015, 7: 2016 }[tens];
  const second = { 7: 2016, 8: 2017, 9: 2018, 0: 2019, 1: 2020, 2: 2021, 3: 2022, 4: 2023, 5: 2024 }[tens];
  const core = tens !== 0 || !e;
  const of = (...years) => (years.every(Boolean) ? { years, core } : null);
  if (series === 4 || series === 6) return of(first);
  if (series === 8) return null;
  if (screen === 6) return series === 7 && (tens === 4 || tens === 5) ? of(second) : null;
  if (e) return of(tens >= 8 ? second : first);
  if (series === 9) return screen >= 3 && tens >= 1 && tens <= 5 ? of(second) : null;
  if (tens >= 7 || tens === 6) return of(second);
  if (screen === 2) return of(tens === 4 || tens === 5 ? first : second);
  const twice = { 3: [3, 4, 5], 5: [0, 1, 2, 3, 4, 5], 7: [4, 5] }[series].includes(tens);
  // The first round had no 13-inch 5000, and in the 3000 and 7000 it started later.
  if (!twice || (series === 5 && screen === 3) || (series === 7 && screen === 3 && tens === 4) || (series === 3 && screen !== 3 && tens === 3)) return of(second);
  return of(first, second);
}

/** @returns {{at: number, text: string, years: number[], core?: boolean, netbook?: boolean}|null} */
export function decodeModel(text) {
  for (const [pattern, make] of RULES) {
    const m = String(text ?? '').match(pattern);
    const found = m && make(m);
    if (found?.years.every(Boolean)) return { ...found, at: m.index, text: m[0] };
  }
  return null;
}
