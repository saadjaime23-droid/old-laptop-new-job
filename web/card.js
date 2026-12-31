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
  const lines = wrap(t.cardHeadline(count, model), 10);
  // This typeface needs up to 0.76 em a letter, and the column is 384 wide.
  const fs = Math.min(54, 384 / (0.76 * Math.max(...lines.map((l) => l.length))), 400 / (1.16 * lines.length));
  const lid = lidSvg({ stuck, lang }).replace('<svg class="lid"', `<svg x="462" y="${(584 - 690 * (LID.height / LID.width)) / 2}" width="690" height="${690 * (LID.height / LID.width)}"`);
  const top = 278 - ((lines.length - 1) * fs * 1.16) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<style>${fonts ? `@font-face{font-family:"Dela Gothic One";src:url(${fonts.dela})}@font-face{font-family:"Familjen Grotesk";src:url(${fonts.familjen});font-weight:400 700}` : ''}</style>
<defs><pattern id="grid" width="42" height="42" patternUnits="userSpaceOnUse" x="6" y="10"><path d="M0 0H42M0 0V42" stroke="#fff" stroke-opacity=".17" stroke-width="2"/></pattern><radialGradient id="lamp" cx=".68" cy=".42" r=".62"><stop offset="0" stop-color="#74B4F5" stop-opacity=".55"/><stop offset="1" stop-color="#74B4F5" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="#185496"/><rect width="1200" height="630" fill="url(#lamp)"/><rect width="1200" height="630" fill="url(#grid)"/>
<rect y="598" width="1200" height="32" fill="#174D88"/><path d="${Array.from({ length: 151 }, (_, i) => `M${i * 8} 630v-${i % 10 ? 11 : 23}`).join('')}" stroke="#fff" stroke-width="1.500" stroke-opacity=".85"/>
<g font-family="Dela Gothic One, sans-serif" font-size="${fs}" fill="#fff">${lines.map((l, i) => `<text x="54" y="${(top + i * fs * 1.16).toFixed(1)}">${esc(l)}</text>`).join('')}</g>
<text x="54" y="548" font-family="Familjen Grotesk, sans-serif" font-size="25" font-weight="600" fill="#FFC531">old-laptop-new-job</text>
${lid}</svg>`;
}
