// The project map. Stations place themselves: LLM on top, backend in the middle, vision at the bottom.
// A project on two lines pulls its outer line down (or up) to the backend line.
const { Picture, width, motion } = require('./svg');
const LINES = { llm: 'LLM and agents', vision: 'Computer vision', backend: 'Backend' };
const MAX_COLUMNS = 7;

// n stations spread evenly over the given columns
const spread = (n, cols) => Array.from({ length: n }, (_, i) => cols[Math.round((i + .5) * cols.length / n - .5)]);
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

function group(projects) {
  const on = (p, ...l) => p.lines.length === l.length && l.every(x => p.lines.includes(x));
  return { llm: projects.filter(p => on(p, 'llm')), llmB: projects.filter(p => on(p, 'llm', 'backend')), backend: projects.filter(p => on(p, 'backend')), visB: projects.filter(p => on(p, 'vision', 'backend')), vision: projects.filter(p => on(p, 'vision')) };
}

function columns(g) {
  const nl = g.llmB.length, nv = g.visB.length;
  const extra = Math.max(0, g.llm.length - nv, g.vision.length - nl, g.backend.length, 2 - nl - nv);
  const left = Math.floor(extra / 2), right = extra - left, total = left + nl + nv + right;
  if (total > MAX_COLUMNS) throw new Error(`The map has room for about ${MAX_COLUMNS} projects on each line. Remove one from the longest line, or put a project on two lines.`);
  const split = (n, L, R, half) => { if (!L.length || !R.length) return spread(n, [...L, ...R]); let r = Math.min(R.length, half(n / 2)), l = n - r; if (l > L.length) { l = L.length; r = n - l; } return [...spread(l, L), ...spread(r, R)]; };
  const all = range(0, total), llmB = range(left, left + nl), visB = range(left + nl, left + nl + nv);
  const outer = (list, mid) => mid.length ? split(list.length, all.filter(c => c < mid[0]), all.filter(c => c > mid[mid.length - 1]), Math.floor) : spread(list.length, all);
  return { total, llmB, visB, llm: outer(g.llm, llmB), vision: outer(g.vision, visB), backend: split(g.backend.length, range(0, left), range(total - right, total), Math.ceil) };
}

// break a name into at most two lines, shrinking the text if it still does not fit
function label(name, f, max) {
  for (let size = 17; size >= 12; size -= .5) {
    const parts = name.replace(/-/g, '-\u0000').split(/\u0000|(?<= )/), rows = [''];
    for (const p of parts) { const next = rows[rows.length - 1] + p; if (rows[rows.length - 1] && width(f, next.trimEnd(), size) > max) rows.push(p); else rows[rows.length - 1] = next; }
    const out = rows.map(r => r.trim());
    if (out.length <= 2 && out.every(r => width(f, r, size) <= max)) return { rows: out, size };
  }
  throw new Error(`The project name "${name}" is too long for the map. Please shorten it.`);
}

// a coloured line with a train that stops at every station
function line(pic, id, points, stops, colour, train, thick, seconds) {
  const d = 'M' + points.map(p => p.map(n => +n.toFixed(1)).join(' ')).join('L');
  pic.add(`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${thick}" stroke-linejoin="round" stroke-linecap="round"/>`);
  let total = 0; const at = [];
  points.forEach((p, i) => {
    if (i) total += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]);
    if (stops.some(s => Math.hypot(s[0] - p[0], s[1] - p[1]) < .5)) at.push(total);
  });
  if (at.length < 2) return;
  const len = 12, hold = .55, trip = seconds - hold * at.length, dist = at[at.length - 1] - at[0]; let t = 0; const keys = [];
  at.forEach((a, i) => {
    if (i) t += trip * (a - at[i - 1]) / dist;
    const off = -(a - len / 2);
    keys.push(`${(t / seconds * 100).toFixed(2)}%{stroke-dashoffset:${off.toFixed(1)}}`); t += hold;
    keys.push(`${Math.min(100, t / seconds * 100).toFixed(2)}%{stroke-dashoffset:${off.toFixed(1)}}`);
  });
  pic.add(`<path class="train" d="${d}" fill="none" stroke="${train}" stroke-width="${thick * .5}" stroke-linecap="round" stroke-linejoin="round" style="stroke-dasharray:${len} ${Math.ceil(total * 2)};animation-name:${id};animation-duration:${seconds.toFixed(1)}s"/>`);
  pic.css.push(motion(`@keyframes ${id}{${keys.join('')}}`));
}
const trainCss = '.train{opacity:0}' + motion('.train{opacity:1;animation:6s ease-in-out infinite alternate}');

function wide(projects, c) {
  const g = group(projects), col = columns(g), W = 840, H = 462, pic = new Picture(W, H, 'Project map'), Y = { llm: 96, backend: 226, vision: 356 };
  const unit = 660 / (col.total - 1), X = i => 90 + i * unit;
  pic.css.push(trainCss); pic.add(`<rect width="${W}" height="${H}" rx="12" fill="${c.bg}"/>`);
  const colour = { llm: c.orange, vision: c.blue, backend: c.slate };
  const outer = (id, singles, sCols, inter, iCols, near) => {
    const st = [...singles.map((p, i) => [X(sCols[i]), Y[id]]), ...inter.map((p, i) => [X(iCols[i]), near])].sort((a, b) => a[0] - b[0]);
    if (!st.length) return;
    const pts = [[st[0][0] - 12, st[0][1]]];
    st.forEach((s, i) => {
      const p = st[i - 1];
      if (p && p[1] !== s[1]) { const dx = Math.min(Math.abs(p[1] - s[1]), s[0] - p[0] - 40), x = s[1] === near ? s[0] - 20 - dx : p[0] + 20; pts.push([x, p[1]], [x + dx, s[1]]); } // slopes stay next to the two-line station, away from other labels
      pts.push(s);
    });
    const last = st[st.length - 1]; pts.push([last[0] + 12, last[1]]);
    line(pic, id, pts, st, colour[id], c.station, 11, 3 + st.length * 1.5);
  };
  outer('llm', g.llm, col.llm, g.llmB, col.llmB, Y.backend - 12);
  const mids = [...col.backend, ...col.llmB, ...col.visB].sort((a, b) => a - b).map(i => [X(i), Y.backend]);
  if (mids.length) line(pic, 'backend', [[mids[0][0] - 12, Y.backend], ...mids, [mids[mids.length - 1][0] + 12, Y.backend]], mids, colour.backend, c.station, 11, 3 + mids.length * 1.5);
  outer('vision', g.vision, col.vision, g.visB, col.visB, Y.backend + 12);

  const name = (x, y, p, f, above) => { const l = label(p.name, f, Math.min(unit - 12, 150)); l.rows.forEach((r, i) => pic.text(x, above ? y - (l.rows.length - 1 - i) * 20 : y + i * 20, r, { f, size: l.size, fill: c.ink, anchor: 'middle' })); };
  const dot = (x, y) => pic.add(`<circle cx="${x.toFixed(1)}" cy="${y}" r="8.5" fill="${c.station}" stroke="${c.ink}" stroke-width="4"/>`);
  const pill = (x, y) => pic.add(`<rect x="${(x - 10).toFixed(1)}" y="${y}" width="20" height="32" rx="10" fill="${c.station}" stroke="${c.ink}" stroke-width="4"/>`);
  g.llm.forEach((p, i) => { const x = X(col.llm[i]); dot(x, Y.llm); name(x, Y.llm - 22, p, 'hank500', true); });
  g.llmB.forEach((p, i) => { const x = X(col.llmB[i]); pill(x, Y.backend - 22); name(x, Y.backend + 34, p, 'hank700'); });
  g.visB.forEach((p, i) => { const x = X(col.visB[i]); pill(x, Y.backend - 10); name(x, Y.backend - 26, p, 'hank700', true); });
  g.vision.forEach((p, i) => { const x = X(col.vision[i]); dot(x, Y.vision); name(x, Y.vision + 32, p, 'hank500'); });
  g.backend.forEach((p, i) => { const k = col.backend[i], up = k > Math.max(-1, ...col.llmB); dot(X(k), Y.backend); name(X(k), up ? Y.backend - 22 : Y.backend + 32, p, 'hank500', up); });
  let x = 40; for (const id in LINES) { pic.add(`<path d="M${x} 432h34" stroke="${colour[id]}" stroke-width="11" stroke-linecap="round"/>`).text(x + 48, 438, LINES[id], { f: 'hank500', size: 17, fill: c.ink }); x += 82 + width('hank500', LINES[id], 17); }
  return pic;
}

function phone(projects, c) {
  const g = group(projects), rows = [...g.llm, ...g.llmB, ...g.backend, ...g.visB, ...g.vision], X = { llm: 36, backend: 62, vision: 88 }, colour = { llm: c.orange, vision: c.blue, backend: c.slate };
  const y = i => 126 + i * 40, H = y(rows.length - 1) + 32, pic = new Picture(380, H, 'Project map');
  pic.css.push(trainCss); pic.add(`<rect width="380" height="${H}" rx="12" fill="${c.bg}"/>`);
  Object.keys(LINES).forEach((id, i) => pic.add(`<path d="M26 ${32 + i * 25}h26" stroke="${colour[id]}" stroke-width="9" stroke-linecap="round"/>`).text(66, 38 + i * 25, LINES[id], { f: 'hank500', size: 16.5, fill: c.ink }));
  for (const id of ['llm', 'backend', 'vision']) { const st = rows.map((p, i) => p.lines.includes(id) ? [X[id], y(i)] : 0).filter(Boolean); if (st.length > 1) line(pic, id, st, st, colour[id], c.station, 9, 3 + st.length * 1.5); }
  rows.forEach((p, i) => {
    const xs = p.lines.map(l => X[l]), a = Math.min(...xs), b = Math.max(...xs), f = xs.length > 1 ? 'hank700' : 'hank500'; let size = 17.5; while (width(f, p.name, size) > 244) size -= .5;
    pic.add(`<rect x="${a - 8}" y="${y(i) - 8}" width="${b - a + 16}" height="16" rx="8" fill="${c.station}" stroke="${c.ink}" stroke-width="3.5"/>`).text(116, y(i) + 6, p.name, { f, size, fill: c.ink });
  });
  return pic;
}
module.exports = { wide, phone, LINES };
