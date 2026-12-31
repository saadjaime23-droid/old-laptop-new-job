import { STRINGS } from './strings.js';
import { LID, lidSvg } from './stickers.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function wrap(text, max) {
  const lines = [''];
  for (const word of text.split(' ')) {
    if ((lines.at(-1) + word).length > max && lines.at(-1)) lines.push('');
    lines[lines.length - 1] += `${word} `;
  }
  return lines.map((l) => l.trim());
}

/** A 1200 x 630 picture of the lid with the stickers it earned. fonts: optional data URLs, needed to turn it into a PNG. */
export function cardSvg({ stuck, count, model, lang = 'en', fonts = null }) {
  const t = STRINGS[lang];
  const lines = wrap(t.cardHeadline(count, model), 13);
  // This typeface needs about 0.62 em a letter, and the column is 384 wide.
  const fs = Math.min(52, 384 / (0.62 * Math.max(...lines.map((l) => l.length))), 400 / (1.16 * lines.length));
  const lid = lidSvg({ stuck, lang }).replace('<svg class="lid"', `<svg x="462" y="${(630 - 690 * (LID.height / LID.width)) / 2}" width="690" height="${690 * (LID.height / LID.width)}"`);
  const top = 300 - ((lines.length - 1) * fs * 1.16) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<style>${fonts ? `@font-face{font-family:"Dela Gothic One";src:url(${fonts.dela})}@font-face{font-family:"Familjen Grotesk";src:url(${fonts.familjen});font-weight:400 700}` : ''}</style>
<rect width="1200" height="630" fill="#1D5FA6"/>
<g font-family="Dela Gothic One, sans-serif" font-size="${fs}" fill="#fff">${lines.map((l, i) => `<text x="54" y="${(top + i * fs * 1.16).toFixed(1)}">${esc(l)}</text>`).join('')}</g>
<text x="54" y="576" font-family="Familjen Grotesk, sans-serif" font-size="25" font-weight="600" fill="#FFC531">old-laptop-new-job</text>
${lid}</svg>`;
}
