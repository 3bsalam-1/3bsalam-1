// Draws every picture in the README from edit-me.yml. Run: npm install, then npm run build
const fs = require('fs'), path = require('path'), yaml = require('js-yaml');
const { Picture, font, width, esc, motion } = require('./svg'), map = require('./map');
const here = f => path.join(__dirname, f), OUT = path.join(__dirname, '..', 'assets', 'profile');

const THEME = {
  light: { bg: '#EDF1FB', border: '#C9D3EC', ink: '#111B33', soft: '#46536F', blue: '#1F3FFF', orange: '#E8480C', label: '#BF3A06', slate: '#66738F', station: '#FFFFFF', dots: '#93A0BF', button: '#FFFFFF', onBlue: '#FFFFFF' },
  dark: { bg: '#101A33', border: '#2A3860', ink: '#E8ECF8', soft: '#AEB9D4', blue: '#6C8CFF', orange: '#FF8A5C', label: '#FF8A5C', slate: '#93A1C2', station: '#101A33', dots: '#4A5A86', button: '#101A33', onBlue: '#0B1228' },
};

function read() {
  let d; try { d = yaml.load(fs.readFileSync(here('edit-me.yml'), 'utf8')) || {}; } catch (e) { throw new Error(`Line ${e.mark ? e.mark.line + 1 : '?'} cannot be read. Check the spaces at the start, and put the value in quotes if it contains a colon.`); }
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };
  for (const k of ['name', 'name_on_phone', 'headline', 'about', 'builds_with', 'projects']) need(d[k], `"${k}" is missing.`);
  need(Array.isArray(d.name_on_phone) && d.name_on_phone.length === 2, '"name_on_phone" needs exactly two lines.');
  need(Array.isArray(d.projects) && d.projects.length > 1, '"projects" needs at least two projects.');
  const pairs = (o, k) => { need(typeof o === 'object' && !Array.isArray(o), `"${k}" lines must look like "Label: value".`); return Object.entries(o).map(([a, b]) => { need(b !== null && typeof b !== 'object', `"${a}" in "${k}" has no value. If the value contains a colon, put it in quotes.`); return [a, String(b)]; }); };
  const projects = d.projects.map(p => {
    need(p && p.name && p.line, 'Every project needs a name and a line.');
    const lines = String(p.line).toLowerCase().split('+').map(s => s.trim());
    lines.forEach(l => need(map.LINES[l], `"${p.name}" has the line "${l}". Use llm, vision or backend.`));
    need(new Set(lines).size === lines.length && (lines.length === 1 || (lines.length === 2 && lines.includes('backend'))), `"${p.name}" can be on one line, or on backend plus one other line.`);
    return { name: String(p.name), lines };
  });
  const data = { name: String(d.name), short: d.name_on_phone.map(String), headline: String(d.headline), about: pairs(d.about, 'about'), builds: pairs(d.builds_with, 'builds_with'), projects };
  const all = [data.name, ...data.short, data.headline, ...data.about.flat(), ...data.builds.flat(), ...projects.map(p => p.name)].join('');
  for (const ch of all) need(font('hank500').ot.charToGlyphIndex(ch) && font('jb400').ot.charToGlyphIndex(ch), `The pictures cannot show the character "${ch}". Use English letters, numbers and simple punctuation.`);
  return data;
}

const fit = (f, s, size, max, ls = 0) => { while (width(f, s, size, ls) > max) { size -= .5; if (size < 9) throw new Error(`"${s}" is too long. Please shorten it.`); } return size; };
function paragraph(pic, x, y, s, o, max, step) { let row = ''; for (const w of s.split(' ')) { const n = row ? row + ' ' + w : w; if (row && width(o.f, n, o.size) > max) { pic.text(x, y, row, o); y += step; row = w; } else row = n; } pic.text(x, y, row, o); return y; }

// 1. photo from the Screw Detector test set, with its labelled outlines
function photo(d, phone) {
  const INK = '#111B33', BLUE = '#1F3FFF', ORANGE = '#E8480C', img = `data:image/jpeg;base64,${fs.readFileSync(here('img/photo.jpg')).toString('base64')}`;
  const w = phone ? 380 : 840, h = phone ? 424 : 452, pw = phone ? 450 : 840, ph = phone ? 266 : 497, pic = new Picture(w, h, `${d.name}. ${d.headline}`);
  pic.defs.push(`<clipPath id="c"><rect width="${w}" height="${h}" rx="12"/></clipPath><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c3c7d0" stop-opacity="0"/><stop offset="1" stop-color="#c3c7d0"/></linearGradient>`);
  pic.add(`<g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="#c3c7d0"/><g transform="translate(${phone ? '-35 0' : '0 -28'})"><image href="${img}" width="${pw}" height="${ph}" preserveAspectRatio="xMidYMid slice"/>${phone ? '<rect y="200" width="450" height="67" fill="url(#g)"/>' : ''}`);
  let i = 0;
  for (const row of fs.readFileSync(here('img/outlines.txt'), 'utf8').trim().split(/\r?\n/)) { // YOLO polygons: 0 bolt, 1 bottle, 2 washer
    const [kind, ...n] = row.trim().split(/\s+/).map(Number); if (kind === 1) continue;
    const pts = []; for (let k = 0; k < n.length; k += 2) pts.push([(n[k] * 1920 - 440) / 1160 * pw, (n[k + 1] * 1080 - 275) / 686 * ph]);
    if (pts.some(([x, y]) => x < 0 || x > pw || y < 0 || y > ph)) continue;
    const c = kind ? ORANGE : BLUE;
    pic.add(`<path class="o" style="animation-delay:${(.1 + i++ * .03).toFixed(2)}s" pathLength="1" d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-width="${phone ? 1.4 : 1.8}" stroke-linejoin="round"/>`);
  }
  pic.css.push(motion('.o{stroke-dasharray:1;animation:draw .7s ease-out both}@keyframes draw{from{stroke-dashoffset:1;fill-opacity:0}}'));
  pic.add('</g></g>');
  if (phone) { d.short.forEach((s, k) => pic.text(22, 304 + k * 38, s, { f: 'hank800', size: fit('hank800', s, 39, 336, -1), fill: INK, ls: -1 })); paragraph(pic, 22, 374, d.headline, { f: 'hank600', size: 17, fill: INK }, 340, 23); }
  else pic.text(40, 394, d.name, { f: 'hank800', size: fit('hank800', d.name, 50, 760, -1.4), fill: INK, ls: -1.4 }).text(42, 428, d.headline, { f: 'hank600', size: fit('hank600', d.headline, 19.5, 756), fill: INK });
  return pic;
}

// 2. card: portrait in characters, facts next to it
function card(d, c, dark, phone) {
  const rows = [['#', d.name], ...d.about, ['#', 'Builds with'], ...d.builds], GW = 78, GH = 66, grey = fs.readFileSync(here('img/me.gray')), mask = fs.readFileSync(here('img/me.mask'));
  const step = phone ? 25 : Math.min(28.4, 341 / (rows.length - 1)), W = phone ? 380 : 840, H = phone ? 448 + step * (rows.length - 1) + 20 : 412, pic = new Picture(W, H, `${d.name}: profile card`);
  if (!phone && step < 20) throw new Error('The card has too many lines. Keep "about" and "builds_with" to about 14 lines in total.');
  pic.add(`<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="12" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>`);
  const cw = phone ? 4.3 : 4.2, ch = phone ? 5.95 : 5.81, x0 = phone ? 22 : 24, y0 = phone ? 26 : 24;
  pic.css.push(`.a{font-family:jb700;font-size:${phone ? 7.1 : 6.95}px;fill:${c.ink};white-space:pre;font-variant-ligatures:none;font-feature-settings:'liga' 0,'calt' 0}`);
  for (let y = 0; y < GH; y++) {
    let s = '';
    for (let x = 0; x < GW; x++) { if (mask[y * GW + x] <= 120) { s += ' '; continue; } let v = Math.min(1, Math.max(0, (grey[y * GW + x] / 255 - .06) / .62)); v = dark ? .14 + .86 * v ** .8 : 1 - .9 * v ** .9; s += ' .:-=+*#%@'[Math.min(9, Math.max(1, Math.round(v * 9)))]; }
    const lead = s.length - s.trimStart().length, t = s.trim(); if (!t) continue; pic.use('jb700', t);
    pic.add(`<text class="a" x="${(x0 + lead * cw).toFixed(1)}" y="${(y0 + y * ch).toFixed(1)}" textLength="${(t.length * cw).toFixed(1)}" xml:space="preserve">${esc(t)}</text>`);
  }
  const X = phone ? 22 : 384, R = W - (phone ? 20 : 28), size = phone ? 14 : 14.8; let y = phone ? 448 : 44;
  for (const [k, v] of rows) {
    if (k === '#') { const s = fit('jb700', v, y < 50 || y === 448 ? size + 2 : size, R - X); pic.text(X, y, v, { f: 'jb700', size: s, fill: c.blue }); const a = X + width('jb700', v, s) + 12; if (a < R) pic.add(`<path d="M${a.toFixed(1)} ${(y - 5).toFixed(1)}H${R}" stroke="${c.border}" stroke-width="1.5"/>`); }
    else {
      const kw = width('jb700', k, size), s = fit('jb400', v, size, R - X - kw - 22), vw = width('jb400', v, s), a = X + kw + 9, b = R - vw - 9;
      pic.text(X, y, k, { f: 'jb700', size, fill: c.label }).text(R - vw, y, v, { f: 'jb400', size: s, fill: c.ink });
      if (b > a + 4) pic.add(`<path d="M${a.toFixed(1)} ${(y - 4).toFixed(1)}H${b.toFixed(1)}" stroke="${c.dots}" stroke-width="1.5" stroke-dasharray="1.5 6"/>`);
    }
    y += step;
  }
  return pic;
}

// 3. JobIN's AI engine in 3D
function system(t, dark, phone) {
  const c = dark ? { edge: '#8FA6F5', top: '#3450B8', left: '#243A8E', right: '#1A2C70', hot: ['#FF8A5C', '#D9683C', '#B9532B'], floor: '#18264A' } : { edge: '#2A45C8', top: '#FFFFFF', left: '#CBD6FA', right: '#A6B8F4', hot: ['#FF7A45', '#E0602E', '#C24D1F'], floor: '#DCE4F8' };
  const W = phone ? 380 : 840, H = phone ? 352 : 486, S = phone ? 18.6 : 30, ox = phone ? 50 : 226, oy = phone ? 104 : 126, pic = new Picture(W, H, "JobIN's AI engine");
  const at = (x, y, z = 0) => [ox + (x - y) * S * .866, oy + (x + y) * S * .5 - z * S], P = a => a.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L');
  const face = (a, f) => pic.add(`<path d="M${P(a)}Z" fill="${f}" stroke="${c.edge}" stroke-width="${phone ? 1 : 1.4}" stroke-linejoin="round"/>`);
  const box = (x, y, a, b, z, h, hot) => { const [T, L, R] = hot ? c.hot : [c.top, c.left, c.right]; face([at(x, y + b, z), at(x + a, y + b, z), at(x + a, y + b, z + h), at(x, y + b, z + h)], L); face([at(x + a, y, z), at(x + a, y + b, z), at(x + a, y + b, z + h), at(x + a, y, z + h)], R); face([at(x, y, z + h), at(x + a, y, z + h), at(x + a, y + b, z + h), at(x, y + b, z + h)], T); };
  const route = (a, delay, time) => { const s = 'M' + P(a.map(p => at(...p))); pic.add(`<path d="${s}" fill="none" stroke="${t.blue}" stroke-width="${phone ? 1.6 : 2.4}" stroke-linejoin="round"/><circle class="k" r="${phone ? 3 : 4.6}" fill="${c.hot[0]}" style="offset-path:path('${s}');animation-delay:${delay}s;animation-duration:${time}s"/>`); };
  pic.add(`<rect width="${W}" height="${H}" rx="12" fill="${t.bg}"/><path d="M${P([at(-1, -3.4), at(18.6, -3.4), at(18.6, 4.6), at(-1, 4.6)])}Z" fill="${c.floor}"/>`);
  pic.css.push('.k{opacity:0}', motion('.k{animation:go 5s linear infinite}@keyframes go{0%{offset-distance:0%;opacity:0}8%{opacity:1}92%{opacity:1}100%{offset-distance:100%;opacity:0}}'));
  route([[1.6, .6], [4.6, .6]], 0, 2.4);
  [-2.2, .6, 3.4].forEach((y, i) => { route([[7.6, .6], [8.2, .6], [8.2, y], [10, y]], .5 + i * .6, 3); route([[11.4, y], [13, y], [13, .6], [14.4, .6]], 1.2 + i * .6, 3); });
  route([[15, .6], [17.4, .6]], 2, 2.4);
  box(0, -.4, 2, 2, 0, 1.5); for (let i = 0; i < 4; i++) box(4.4 + i * .85, -.2, .55, 1.6, 0, .9, i === 3);
  box(9.4, -3, 1.7, 1.6, 0, 2.1); box(9.4, -.2, 1.7, 1.6, 0, 2.1, 1); box(9.4, 2.6, 1.7, 1.6, 0, 2.1);
  for (let i = 0; i < 5; i++) box(13.6, -.3, 1.8, 1.8, i * .42, .24, i === 4); box(16.7, -.3, 1.6, 1.8, 0, 1);
  const tag = (p, name, note, dx, dy, anchor = 'middle') => { const [x, y] = at(...p); pic.text(x + dx, y + dy, name, { f: 'hank700', size: phone ? 13 : 16.5, fill: t.ink, anchor }); if (!phone) pic.text(x + dx, y + dy + 18, note, { f: 'hank500', size: 14.5, fill: t.soft, anchor }); };
  const m = phone ? [[4, -34], [12, -32], [10, -28], [26, -20], [-6, 40]] : [[-6, -60], [20, -63], [10, -44, 'start'], [34, -32, 'start'], [-12, 48]];
  tag([1, .6, 1.5], 'FastAPI', 'inference service', ...m[0]); tag([5.9, .6, .9], 'Redis', 'job queue', ...m[1]); tag([10.2, -2.2, 2.1], 'Three workers', 'LLM, BGE-M3 and Whisper', ...m[2]); tag([14.5, .6, 2], 'Faiss', 'vector search', ...m[3]); tag([17.5, .6, 0], 'MySQL', 'index snapshots', ...m[4]);
  return pic;
}

// 4. link buttons
function button(name, icon, c, main) {
  const w = Math.ceil(width('hank700', name, 16) + 62), pic = new Picture(w, 40, name), fg = main ? c.onBlue : c.ink, k = 18 / icon.box;
  return pic.add(`<rect x="1" y="1" width="${w - 2}" height="38" rx="8" fill="${main ? c.blue : c.button}" stroke="${main ? c.blue : c.dots}" stroke-width="1.5"/><path transform="translate(15 11) scale(${k.toFixed(4)})" fill="${fg}" d="${icon.d}"/>`).text(42, 25.6, name, { f: 'hank700', size: 16, fill: fg });
}

(async () => {
  const d = read(), icons = JSON.parse(fs.readFileSync(here('icons.json'), 'utf8')), jobs = [];
  const save = (pic, name) => jobs.push(pic.save(path.join(OUT, name + '.svg')));
  save(photo(d, false), 'photo'); save(photo(d, true), 'photo-phone');
  for (const theme of ['light', 'dark']) {
    const c = THEME[theme], dark = theme === 'dark';
    for (const phone of [false, true]) { const end = `${phone ? '-phone' : ''}-${theme}`; save(card(d, c, dark, phone), 'card' + end); save(system(c, dark, phone), 'system' + end); save((phone ? map.phone : map.wide)(d.projects, c), 'map' + end); }
    for (const n in icons) save(button(n, icons[n], c, n === 'Portfolio'), `button-${n.toLowerCase()}-${theme}`);
  }
  await Promise.all(jobs); console.log(`Done: ${jobs.length} pictures in assets/profile`);
})().catch(e => { console.error(`\nThe pictures were not changed. Problem in design/edit-me.yml:\n  ${e.message}\n`); process.exit(1); });
