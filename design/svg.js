// Small SVG helper: measures text, embeds only the letters each picture uses, and writes the file.
const fs = require('fs'), path = require('path');
const opentype = require('opentype.js'), subsetFont = require('subset-font');

const FAMILY = { hank: 'hanken-grotesk', jb: 'jetbrains-mono' };
const cache = {};
function font(key) { // "hank700" = Hanken Grotesk, weight 700
  if (cache[key]) return cache[key];
  const [, family, weight] = key.match(/^([a-z]+)(\d+)$/), name = FAMILY[family];
  const dir = path.dirname(require.resolve(`@fontsource/${name}/package.json`));
  const buf = fs.readFileSync(path.join(dir, 'files', `${name}-latin-${weight}-normal.woff`));
  return cache[key] = { buf, ot: opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)) };
}
const width = (key, text, size, ls = 0) => font(key).ot.getAdvanceWidth(text, size) + ls * text.length;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const motion = css => `@media (prefers-reduced-motion:no-preference){${css}}`;

class Picture {
  constructor(w, h, label) { Object.assign(this, { w, h, label, body: [], css: [], defs: [], used: {} }); }
  add(...s) { this.body.push(...s); return this; }
  use(key, text) { const set = this.used[key] = this.used[key] || new Set(); for (const c of text) set.add(c); }
  text(x, y, s, { f, size, fill, anchor, ls = 0 }) {
    this.use(f, s);
    return this.add(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="${f}" font-size="${size.toFixed(1)}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}${ls ? ` letter-spacing="${ls}"` : ''}>${esc(s)}</text>`);
  }
  async save(file) {
    let faces = '';
    for (const key in this.used) {
      const woff = await subsetFont(font(key).buf, [...this.used[key]].join(''), { targetFormat: 'woff2' });
      faces += `@font-face{font-family:${key};src:url(data:font/woff2;base64,${woff.toString('base64')}) format("woff2")}`;
    }
    const defs = this.defs.length ? `<defs>${this.defs.join('')}</defs>` : '';
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${esc(this.label)}"><title>${esc(this.label)}</title><style>${faces}${this.css.join('')}</style>${defs}${this.body.join('')}</svg>\n`);
  }
}
module.exports = { Picture, font, width, esc, motion };
