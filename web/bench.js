// Everything on the repair mat that is not the laptop: spare parts, tools, and the stickers of the warnings.
const INK = '#10233A';
const heavy = 'font-family="Dela Gothic One, sans-serif" text-anchor="middle"';
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

export const ramPart = (gb) => `<svg viewBox="0 0 150 66" aria-hidden="true"><path d="M4 6h142v20a6 6 0 0 0 0 12v22H86v-7a4 4 0 0 0-8 0v7H4V38a6 6 0 0 0 0-12z" fill="#0A3B2C" transform="translate(0 4)"/><path d="M4 6h142v20a6 6 0 0 0 0 12v22H86v-7a4 4 0 0 0-8 0v7H4V38a6 6 0 0 0 0-12z" fill="#14805E"/><g fill="#14201D"><rect x="14" y="13" width="22" height="28" rx="2"/><rect x="114" y="13" width="22" height="28" rx="2"/></g><rect x="42" y="12" width="66" height="30" rx="2" fill="#fff"/><text x="75" y="33" font-size="18" fill="${INK}" ${heavy}>${gb} GB</text><g fill="#F0C75A">${row(11, (i) => `<rect x="${9 + i * 6.2}" y="49" width="4" height="11"/>`)}${row(9, (i) => `<rect x="${89 + i * 6.2}" y="49" width="4" height="11"/>`)}</g></svg>`;

export const ssdPart = () => `<svg viewBox="0 0 104 74" aria-hidden="true"><rect x="3" y="7" width="98" height="64" rx="6" fill="#050D17"/><rect x="3" y="3" width="98" height="64" rx="6" fill="#28384C"/><path d="M12 14h80v30H12z" fill="#FFC531"/><path d="M12 44h80v12H12z" fill="#fff"/><text x="52" y="37" font-size="22" fill="${INK}" ${heavy}>SSD</text><g fill="#10233A"><path d="M17 48h2v5h-2zM21 48h4v5h-4zM27 48h1.500v5H27zM31 48h3v5h-3zM36 48h1.500v5H36zM40 48h4v5h-4zM46 48h2v5h-2z"/></g><g fill="#8FA0B3"><circle cx="8" cy="8" r="2.200"/><circle cx="96" cy="8" r="2.200"/><circle cx="8" cy="62" r="2.200"/><circle cx="96" cy="62" r="2.200"/></g></svg>`;

const screw = (x, y, turn, r = 9) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${r / 9})"><circle cy="2.500" r="9" fill="#071322" opacity=".35"/><circle r="9" fill="#C3CCD6"/><circle r="9" fill="none" stroke="#8795A5" stroke-width="1.500"/><path d="M-5 0H5M0-5V5" stroke="#55657A" stroke-width="2.600" stroke-linecap="round"/></g>`;

/** A screwdriver that lies across the edge of the mat. */
export const driver = () => `<svg class="driver" viewBox="0 0 520 120" aria-hidden="true"><g transform="translate(0 7)" fill="#071322" opacity=".3"><rect x="20" y="40" width="196" height="46" rx="23"/><rect x="216" y="56" width="262" height="13"/></g><path d="M236 57h238l24 3v6l-24 3H236z" fill="#B9C4D0"/><path d="M236 57h238l24 3v2H236z" fill="#E8EDF2"/><path d="M200 46h26l14 9v16l-14 9h-26z" fill="#8795A5"/><rect x="18" y="38" width="190" height="50" rx="25" fill="#F0503C"/><rect x="18" y="38" width="190" height="20" rx="10" fill="#FF7E69"/><g stroke="#A92C1C" stroke-width="5" stroke-linecap="round"><path d="M58 52h110M58 63h110M58 74h110"/></g><rect x="176" y="38" width="14" height="50" fill="#FFC531"/></svg>`;

export const screws = () => `<svg class="screws" viewBox="0 0 200 150" aria-hidden="true">${screw(34, 30, 20)}${screw(88, 58, -14)}${screw(48, 96, 38)}${screw(150, 34, 5, 7)}${screw(132, 112, -30, 7)}</svg>`;

/* The warnings, in the order of STRINGS.tips. Same die-cut look as the jobs. */
const WARNINGS = [
  ['<path d="M8 26h30l8 9h46v52H8z"/>', `<path d="M8 26h30l8 9h46v52H8z" fill="#2F7DE1"/><path d="M8 46h84v41H8z" fill="#7DB8FF"/><path d="M26 66h38M52 53l15 13-15 13" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`],
  ['<path d="M12 36q-6-8 6-12 32-9 62 0 9 4 6 12v5h8v20h-8v5q3 8-6 12-30 9-62 0-12-4-6-12z"/>', `<path d="M84 41h10v20H84z" fill="${INK}"/><path d="M12 36q-6-8 6-12 32-9 62 0 9 4 6 12v30q3 8-6 12-30 9-62 0-12-4-6-12z" fill="#F0503C"/><path d="M46 32h8l-2 23h-4z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="67" r="5" fill="#fff"/>`],
  ['<g transform="rotate(-38 50 50)"><rect x="6" y="31" width="58" height="38" rx="8"/><rect x="62" y="37" width="32" height="26"/></g>', `<g transform="rotate(-38 50 50)"><rect x="62" y="37" width="32" height="26" fill="#C3CCD6"/><rect x="74" y="42" width="7" height="6" fill="${INK}"/><rect x="74" y="52" width="7" height="6" fill="${INK}"/><rect x="6" y="31" width="58" height="38" rx="8" fill="#6C4BD8"/><rect x="16" y="41" width="32" height="18" rx="2" fill="#fff"/><path d="M21 47h22M21 53h14" stroke="${INK}" stroke-width="3"/></g>`],
  ['<circle cx="50" cy="50" r="43"/>', '<circle cx="50" cy="50" r="43" fill="#17704A"/><path d="M57 13L26 56h20l-5 31 33-45H53z" fill="#FFC531" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>'],
];
export const warningSvg = (i) => (WARNINGS[i] ? `<svg viewBox="-4 -4 108 108" aria-hidden="true"><g fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round">${WARNINGS[i][0]}</g>${WARNINGS[i][1]}</svg>` : '');

/** Three bars, like phone signal: how comfortable the job is. */
export const meter = (level) => `<svg class="meter" viewBox="0 0 30 22" aria-hidden="true">${row(3, (i) => `<rect x="${1 + i * 10}" y="${14 - i * 6}" width="7" height="${7 + i * 6}" rx="1.500" fill="currentColor"${i < level ? '' : ' opacity=".25"'}/>`)}</svg>`;
