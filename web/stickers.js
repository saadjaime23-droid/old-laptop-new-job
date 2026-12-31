/**
 * One sticker per job, each in a 100 x 100 box.
 * cut: the outline, drawn once in white behind the art, like a die-cut sticker.
 */
const INK = '#10233A';
const heavy = 'font-family="Dela Gothic One, sans-serif" text-anchor="middle"';

export const STICKERS = {
  everyday: {
    cut: '<rect x="8" y="16" width="84" height="68" rx="9"/>',
    art: () => `<rect x="8" y="16" width="84" height="68" rx="9" fill="#FFC531"/><path d="M8 34V25a9 9 0 0 1 9-9h66a9 9 0 0 1 9 9v9z" fill="${INK}"/><g fill="#fff"><circle cx="19" cy="25" r="3"/><circle cx="28" cy="25" r="3"/><circle cx="37" cy="25" r="3"/></g><g fill="${INK}"><circle cx="37" cy="51" r="4.500"/><circle cx="63" cy="51" r="4.500"/></g><path d="M32 61q18 17 36 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  },
  web: {
    cut: '<circle cx="50" cy="50" r="41"/><path d="M56 54l34 13-14 6-6 14z"/>',
    art: () => `<circle cx="50" cy="50" r="41" fill="#2EB8A6"/><g fill="none" stroke="#fff" stroke-width="4"><ellipse cx="50" cy="50" rx="18" ry="41"/><path d="M9 50h82M15 29h70M15 71h70"/></g><path d="M56 54l34 13-14 6-6 14z" fill="${INK}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`,
  },
  windows: {
    cut: '<rect x="17" y="8" width="66" height="72" rx="4"/><rect x="8" y="78" width="84" height="13" rx="3"/>',
    art: () => `<rect x="17" y="8" width="66" height="72" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><g fill="#7CC7F2"><path d="M24 15h23v27H24zM53 15h23v27H53zM24 48h23v29H24zM53 48h23v29H53z"/></g><rect x="8" y="78" width="84" height="13" rx="3" fill="#C8553D"/><path d="M63 62V48" stroke="#2E9E6B" stroke-width="4"/><path d="M54 60h18l-3 18H57z" fill="#F0503C"/><g fill="#fff"><circle cx="63" cy="34" r="6"/><circle cx="71" cy="40" r="6"/><circle cx="68" cy="49" r="6"/><circle cx="58" cy="49" r="6"/><circle cx="55" cy="40" r="6"/></g><circle cx="63" cy="43" r="5.500" fill="#FFC531"/>`,
  },
  kids: {
    cut: '<rect x="8" y="49" width="41" height="41" rx="5"/><rect x="51" y="49" width="41" height="41" rx="5"/><rect x="29" y="8" width="41" height="41" rx="5"/>',
    art: () => `<rect x="8" y="49" width="41" height="41" rx="5" fill="#F0503C"/><rect x="51" y="49" width="41" height="41" rx="5" fill="#2F7DE1"/><rect x="29" y="8" width="41" height="41" rx="5" fill="#FFC531"/><g ${heavy} font-size="27"><text x="28.500" y="79" fill="#fff">B</text><text x="71.500" y="79" fill="#fff">C</text><text x="49.500" y="38" fill="${INK}">A</text></g>`,
  },
  photos: {
    cut: '<rect x="15" y="7" width="70" height="86" rx="3"/>',
    art: () => `<rect x="15" y="7" width="70" height="86" rx="3" fill="#fff"/><rect x="22" y="14" width="56" height="54" fill="#8FD3F4"/><circle cx="63" cy="29" r="8" fill="#FFC531"/><path d="M22 68V54l16-18 14 17 8-8 18 18v5z" fill="#2E9E6B"/><path d="M30 80q6-7 11 0t11 0 11 0" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/>`,
  },
  movies: {
    cut: '<path d="M21 42h58l-8 51H29z"/><circle cx="28" cy="35" r="12"/><circle cx="44" cy="25" r="14"/><circle cx="62" cy="27" r="13"/><circle cx="74" cy="37" r="10"/>',
    art: () => `<g fill="#FFE08A" stroke="#E2A93B" stroke-width="2"><circle cx="28" cy="35" r="11"/><circle cx="72" cy="36" r="10"/><circle cx="44" cy="25" r="13"/><circle cx="61" cy="28" r="12"/><circle cx="50" cy="38" r="10"/></g><path d="M21 42h58l-8 51H29z" fill="#fff"/><path d="M21 42h12l4 51h-8zM44 42h12l-1.500 51h-9zM67 42h12l-8 51h-8z" fill="#F0503C"/>`,
  },
  files: {
    cut: '<rect x="20" y="6" width="60" height="88" rx="6"/>',
    art: () => `<rect x="20" y="6" width="60" height="88" rx="6" fill="#2E9E6B"/><g fill="none" stroke="#176B45" stroke-width="3"><rect x="27" y="13" width="46" height="21" rx="2"/><rect x="27" y="39.500" width="46" height="21" rx="2"/><rect x="27" y="66" width="46" height="21" rx="2"/></g><g fill="#fff"><rect x="40" y="17" width="20" height="7"/><rect x="40" y="43.500" width="20" height="7"/><rect x="40" y="70" width="20" height="7"/></g><path d="M42 29h16M42 55.500h16M42 82h16" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/>`,
  },
  home: {
    cut: '<path d="M50 7l43 38H82v47H18V45H7z"/>',
    art: () => `<path d="M50 7l43 38H82v47H18V45H7z" fill="#FF8A3D"/><path d="M50 7l43 38H7z" fill="#B8421A"/><g fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round"><path d="M30 63q20-19 40 0M39 73q11-10 22 0"/></g><circle cx="50" cy="82" r="4.500" fill="#fff"/>`,
  },
  ads: {
    cut: '<path d="M33 7h34l26 26v34L67 93H33L7 67V33z"/>',
    art: (lang) => `<path d="M33 7h34l26 26v34L67 93H33L7 67V33z" fill="#D92B2B"/><path d="M35.500 13h29L87 35.500v29L64.500 87h-29L13 64.500v-29z" fill="none" stroke="#fff" stroke-width="3"/>${lang === 'es' ? `<g ${heavy} fill="#fff"><text x="50" y="48" font-size="20">SIN</text><text x="50" y="64" font-size="9.400">ANUNCIOS</text></g>` : `<g ${heavy} fill="#fff" font-size="20.500"><text x="50" y="48">NO</text><text x="50" y="70">ADS</text></g>`}`,
  },
  retro: {
    cut: '<rect x="4" y="27" width="92" height="48" rx="24"/>',
    art: () => `<rect x="4" y="27" width="92" height="48" rx="24" fill="#6C4BD8"/><path d="M22 45h6v-6h8v6h6v8h-6v6h-8v-6h-6z" fill="#fff"/><circle cx="68" cy="56" r="6.500" fill="#FFC531"/><circle cx="80" cy="45" r="6.500" fill="#F0503C"/><path d="M47 64h5M56 64h5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  },
  tv: {
    cut: '<rect x="8" y="29" width="84" height="58" rx="9"/><path d="M47 33L28.500 11.500l5-5L50 26l16.500-19.500 5 5L53 33z"/>',
    art: () => `<path d="M50 30L31 9M50 30L69 9" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><rect x="8" y="29" width="84" height="58" rx="9" fill="#14746F"/><rect x="16" y="37" width="52" height="42" rx="7" fill="#D6F5EC"/><path d="M36 47l18 11-18 11z" fill="${INK}"/><circle cx="80" cy="46" r="5" fill="#FFC531"/><circle cx="80" cy="60" r="5" fill="#fff"/><path d="M75 71h10M75 77h10" stroke="#fff" stroke-width="2.500"/>`,
  },
  library: {
    cut: '<rect x="8" y="67" width="82" height="21" rx="3"/><rect x="18" y="46" width="72" height="21" rx="3"/><rect x="10" y="25" width="68" height="21" rx="3"/>',
    art: () => `<rect x="8" y="67" width="82" height="21" rx="3" fill="#F0503C"/><rect x="18" y="46" width="72" height="21" rx="3" fill="#FFC531"/><rect x="10" y="25" width="68" height="21" rx="3" fill="#2F7DE1"/><g fill="#fff"><path d="M18 67h5v21h-5zM75 67h5v21h-5zM20 25h5v21h-5zM63 25h5v21h-5z"/></g><path d="M28 46h5v21h-5zM75 46h5v21h-5z" fill="${INK}"/><path d="M33 77.500h32M43 56.500h22M32 35.500h24" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  },
  writing: {
    cut: '<g transform="rotate(38 50 50)"><path d="M39 2h22v74L50 97 39 76z"/></g>',
    art: () => `<g transform="rotate(38 50 50)"><path d="M39 76h22L50 97z" fill="#F6D7A7"/><path d="M46 89.300h8L50 97z" fill="${INK}"/><rect x="39" y="20" width="22" height="56" fill="#FFC531"/><rect x="46" y="20" width="8" height="56" fill="#E79F16"/><rect x="39" y="13" width="22" height="8" fill="#AEB7C2"/><path d="M39 13V7a5 5 0 0 1 5-5h12a5 5 0 0 1 5 5v6z" fill="#F58CA5"/></g>`,
  },
  wall: {
    cut: '<rect x="11" y="13" width="78" height="76" rx="7"/>',
    art: () => `<rect x="11" y="13" width="78" height="76" rx="7" fill="#fff"/><path d="M11 37V20a7 7 0 0 1 7-7h64a7 7 0 0 1 7 7v17z" fill="#2F7DE1"/><path d="M31 7v14M69 7v14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><g fill="#C9D6E6"><path d="M20 45h12v11H20zM37 45h12v11H37zM54 45h12v11H54zM71 45h10v11H71zM20 62h12v11H20zM37 62h12v11H37zM71 62h10v11H71z"/></g><path d="M60 78c-9-6-10-11-7-14 3-2 6-1 7 2 1-3 4-4 7-2 3 3 2 8-7 14z" fill="#F0503C"/>`,
  },
};

/** Where each sticker goes on the lid: x, y, turn. Fixed, so a new job appears in its own place. */
const PLACES = {
  everyday: [128, 128, -7], retro: [318, 118, 5], photos: [508, 128, -5], movies: [694, 122, 6], web: [872, 130, 0],
  files: [214, 322, 4], ads: [406, 318, -4], home: [600, 324, 3], tv: [788, 322, -5],
  kids: [122, 520, 6], writing: [308, 524, -2], library: [502, 522, 5], wall: [694, 520, -6], windows: [876, 522, 4],
};
export const LID = { width: 1000, height: 742 };

/** Colour of the job's block on the page: background and text. Each one makes its own sticker stand out. */
export const TILES = {
  everyday: ['#5A3BC4', '#FFFFFF'], web: ['#FFD3B0', INK], windows: ['#17704A', '#FFFFFF'], kids: ['#A9E5C4', INK],
  photos: ['#F9A3B6', INK], movies: ['#1B57A0', '#FFFFFF'], files: ['#FFC531', INK], home: ['#3CC4B1', INK],
  ads: ['#8FD3F4', INK], retro: ['#FF9A52', INK], tv: ['#FF9484', INK], library: ['#CDBFFA', INK],
  writing: ['#10233A', '#FFFFFF'], wall: ['#FFE08A', INK],
};

export const sticker = (id, lang) => {
  const s = STICKERS[id];
  return s ? `<g class="die" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round">${s.cut}</g>${s.art(lang)}` : '';
};

export const stickerSvg = (id, lang, className = '') => `<svg class="${className}" viewBox="-4 -4 108 108" aria-hidden="true">${sticker(id, lang)}</svg>`;

/**
 * The open laptop seen from behind, the side that gets the stickers.
 * stuck: ids that fit. The rest leave only the mark of where they would go.
 */
export function lidSvg({ uid = 'lid', stuck, fresh = new Set(), ids = Object.keys(PLACES), lang = 'en', title = '', links = false, scale = 1.68 }) {
  const { width, height } = LID;
  const marks = [];
  const on = [];
  for (const id of ids) {
    if (!PLACES[id]) continue;
    const [x, y, turn] = PLACES[id];
    const at = `translate(${x} ${y}) rotate(${turn}) scale(${scale}) translate(-50 -50)`;
    if (stuck.has(id)) {
      const g = `<g transform="${at}"><g class="sticker${fresh.has(id) ? ' fresh' : ''}" data-job="${id}"><g class="shade" transform="translate(1 2.500)" fill="#10233A" opacity=".28" stroke="#10233A" stroke-width="9" stroke-linejoin="round">${STICKERS[id].cut}</g>${sticker(id, lang)}</g></g>`;
      on.push(links ? `<a href="#job-${id}" aria-label="${links[id] ?? id}">${g}</a>` : g);
    } else marks.push(`<g transform="${at}" fill="#8C98A6" fill-opacity=".28" stroke="#7F8B99" stroke-width="1.700" stroke-dasharray="4 3.500">${STICKERS[id].cut}</g>`);
  }
  return `<svg class="lid" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="${links ? 'group' : 'img'}" aria-label="${title}">
<defs><linearGradient id="${uid}-metal" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#E9EDF2"/><stop offset=".45" stop-color="#C9D0D9"/><stop offset="1" stop-color="#AEB7C3"/></linearGradient><linearGradient id="${uid}-base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#77828F"/><stop offset=".3" stop-color="#5B6675"/><stop offset="1" stop-color="#333D4A"/></linearGradient><linearGradient id="${uid}-shine" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".33" stop-color="#fff" stop-opacity=".12"/><stop offset=".335" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<ellipse cx="500" cy="724" rx="478" ry="17" fill="#071322" opacity=".38"/>
<path d="M14 662h972l-8 44a12 12 0 0 1-12 10H34a12 12 0 0 1-12-10z" fill="url(#${uid}-base)"/><path d="M60 716h70v8H60zM870 716h70v8h-70z" fill="#1C2530"/>
<rect x="70" y="646" width="150" height="26" rx="8" fill="#3D4856"/><rect x="780" y="646" width="150" height="26" rx="8" fill="#3D4856"/>
<g fill="#1C2530">${Array.from({ length: 11 }, (_, i) => `<rect x="${250 + i * 15}" y="677" width="8" height="26" rx="3"/>`).join('')}<rect x="52" y="680" width="34" height="22" rx="3"/><circle cx="119" cy="691" r="10"/></g><circle cx="119" cy="691" r="3.500" fill="#FFC531"/>
<path d="M462 679h74l-7 24h-60z" fill="#2F6FD0" stroke="#A9B4C1" stroke-width="3" stroke-linejoin="round"/><g fill="#0E2C5C">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${479 + i * 10}" cy="687" r="2.600"/><circle cx="${479 + i * 10}" cy="695" r="2.600"/>`).join('')}</g>
<g fill="#1C2530" stroke="#A9B4C1" stroke-width="2.500"><rect x="566" y="682" width="38" height="18" rx="2"/><rect x="618" y="682" width="38" height="18" rx="2"/></g><path d="M572 691h26M624 691h26" stroke="#D5DCE4" stroke-width="4"/>
<g fill="#1C2530">${Array.from({ length: 11 }, (_, i) => `<rect x="${690 + i * 15}" y="677" width="8" height="26" rx="3"/>`).join('')}</g>
<path d="M0 40a40 40 0 0 1 40-40h920a40 40 0 0 1 40 40v596a22 22 0 0 1-22 22H22a22 22 0 0 1-22-22z" fill="#8C97A5"/><path d="M0 38a38 38 0 0 1 38-38h924a38 38 0 0 1 38 38v592a20 20 0 0 1-20 20H20a20 20 0 0 1-20-20z" fill="url(#${uid}-metal)"/>
<path d="M9 40a31 31 0 0 1 31-31h920a31 31 0 0 1 31 31v588a13 13 0 0 1-13 13H22a13 13 0 0 1-13-13z" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.500"/>
<path d="M0 38a38 38 0 0 1 38-38h924a38 38 0 0 1 38 38v592a20 20 0 0 1-20 20H20a20 20 0 0 1-20-20z" fill="url(#${uid}-shine)"/>
${marks.join('')}${on.join('')}</svg>`;
}
