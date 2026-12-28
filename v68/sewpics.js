// The little pictures on the choices in the sewing studio. Clothes are drawn the way designers do it, lying flat, with
// the part you are choosing in pink. Cloth and prints are the real thing, painted small. Also the needles and the irons.
import { CLOTHS } from './sewdata.js';
import { NONE, sewnCloth, openDrawing } from './sewcloth.js';

const INK = '#3b1f3f', BODY = '#efe3d6', INSIDE = '#cdbccf', PINK = '#ff6f91', SEAM = '#a58ea9', PX = 72;
const path = (x, l, fill, edge = INK, w = 2.4) => { x.beginPath(); for (const p of l) p.length === 2 ? x.lineTo(...p) : x.quadraticCurveTo(...p); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); } };
const line = (x, l, c = INK, w = 2.4, dash = []) => { x.beginPath(); for (const p of l) p.length === 2 ? x.lineTo(...p) : x.quadraticCurveTo(...p); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.setLineDash(dash); x.stroke(); x.setLineDash([]); };
const dot = (x, a, b, r, c, edge) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = c; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = 1.8; x.stroke(); } };
const bow = (x, a, b, s, c) => { for (const k of [-1, 1]) { path(x, [[a, b], [a + k * 5 * s, b + 5 * s], [a + k * 5 * s, b + 15 * s], [a + k * 1 * s, b + 13 * s]], c, INK, 2); path(x, [[a, b], [a + k * 6 * s, b - 9 * s, a + k * 13 * s, b - 7 * s], [a + k * 15 * s, b, a + k * 13 * s, b + 7 * s], [a + k * 6 * s, b + 6 * s, a, b]], c, INK, 2); } dot(x, a, b, 3 * s, c, INK); };
const cache = new Map();
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; return c; };
// Drawn once, then copied: the same picture can be on a page twice
function pic(key, w, h, draw) { let m = cache.get(key); if (!m) { m = sheet(w, h); const x = m.getContext('2d'); x.scale(2, 2); draw(x); if (cache.size > 260) cache.clear(); cache.set(key, m); } const c = sheet(w, h); c.style.width = w + 'px'; c.getContext('2d').drawImage(m, 0, 0); return c; }

// ---------- clothes, on a sheet of 100 by 100 ----------
const HEMY = [[52, 65, 80], [66, 78, 90], [54, 70, 88], [68, 80, 92], [52, 63, 75], [72, 82, 92], [54, 68, 84], [64, 76, 90]];
function garment(x, d, part) {
  const s = d.sh, on = k => part === k ? PINK : BODY, fit = [0, 4, 10][d.ft], B = HEMY[s][d.ln], low = s === 2 || s === 3, top = low ? 34 : 22, tip = 17 + fit * .5, flare = [0, 6, 12, 5, 2, 5, 16, 5][s] + (d.hm === 1 ? 8 : d.hm === 2 ? 3 : 0), hip = 15 + fit + flare, neckW = d.nk === 1 ? 13 : 8, L = 50 - hip, R = 50 + hip;
  const hem = () => { // from right to left, along the bottom
    if (d.hm === 1) return Array.from({ length: 4 }, (_, i) => [R - (i + .5) * hip / 2, B + (i % 2 ? -5 : 7), R - (i + 1) * hip / 2, B]); return [[50, B + 3, L, B]]; };
  // ---- the sleeves lie behind the body ----
  if (!low && s !== 6 && s !== 7) for (const k of [-1, 1]) {
    const X = v => 50 + k * v; if (d.sl === 4) path(x, [[X(tip - 5), 24], [X(tip + 9), 17, X(tip + 15), 29], [X(tip + 17), 40, X(tip + 4), 42], [X(tip - 4), 40]], on('sl')), line(x, [[X(tip + 3), 41], [X(tip + 13), 37]], INK, 3.4);
    else if (d.sl) { const len = [0, 14, 25, 41, 0, 40][d.sl], w = d.sl === 5 ? 10 : 5.5, a = X(tip + len * .42), b = 27 + len * .9; path(x, [[X(tip - 5), 23], [X(tip), 24], [d.sl === 5 ? X(tip + 8) : (X(tip) + a + k * w) / 2, d.sl === 5 ? 42 : (24 + b - 3) / 2, a + k * w, b - 3], [a - k * w, b + 3], [X(tip - 5), 44]], on('sl')); }
  }
  if (!low && d.nk === 5) path(x, [[50 - 13, 25], [30, 2, 50, 1], [70, 2, 63, 25]], on('nk')), path(x, [[50 - 8, 25], [37, 8, 50, 8], [63, 8, 58, 25]], INSIDE, INK, 1.8);
  // ---- the body ----
  if (s === 3) { path(x, [[37, 38], [40, 22], [60, 22], [63, 38], [50 + 16 + fit, 48], [50 + 16 + fit, B], [54, B], [50, 62], [46, B], [50 - 16 - fit, B], [50 - 16 - fit, 48]], BODY); for (const k of [-1, 1]) { line(x, [[50 + k * 8, 24], [50 + k * 11, 6]], INK, 6); line(x, [[50 + k * 8, 24], [50 + k * 11, 6]], BODY, 2.6); dot(x, 50 + k * 8, 25, 2.4, '#ffc93c', INK); } line(x, [[50 - 15 - fit, 48], [50 + 15 + fit, 48]], SEAM, 1.8); }
  else if (s === 2) { path(x, [[50 - 14, 24], [64, 24], [R, B], ...hem()], BODY); path(x, [[35, 20], [65, 20], [65, 29], [35, 29]], BODY); }
  else if (s === 7) { line(x, [[42, 26], [50, -4, 58, 26]], INK, 3); for (const k of [-1, 1]) line(x, [[50 + k * 20, 47], [50 + k * 34, 44, 50 + k * 38, 56]], INK, 3); path(x, [[40, 26], [60, 26], [61, 40], [70 + fit * .5, 47], [70 + fit, B], [50, B + 3, 30 - fit, B], [30 - fit * .5, 47], [39, 40]], BODY); }
  else {
    const V = d.nk === 2 ? 42 : d.nk === 1 ? 30 : 31, nx = [50 - neckW, 20], neck = d.nk === 2 ? [nx, [50, V], [50 + neckW, 20]] : [nx, [50, V + 5, 50 + neckW, 20]]; if (d.nk !== 5) path(x, [nx, [50, 24, 50 + neckW, 20], ...neck.slice(1, 2), ...(d.nk === 2 ? [nx] : [])], INSIDE, null);
    const waist = s === 1 ? 12 + fit : s === 6 ? tip + 6 : 15 + fit; path(x, [...neck, [50 + tip, 25], ...(s === 6 ? [[R - 2, 36, R, B]] : [[50 + waist, 44], [R, B]]), ...hem(), ...(s === 6 ? [[L + 2, 36, 50 - tip, 25]] : [[50 - waist, 44], [50 - tip, 25]])], BODY); line(x, [nx, [50, 25, 50 + neckW, 20]], INK, 1.6);
    if (s === 1) line(x, [[50 - waist, 44], [50, 47, 50 + waist, 44]], SEAM, 1.8);
    if (part === 'nk' && d.nk < 3) line(x, neck, PINK, 4.4);
    // ---- the front ----
    const from = d.nk === 2 ? V : 27, fr = s === 4 || s === 5 ? d.fr || (part === 'fr' ? 0 : 1) : d.fr, c = part === 'fr' ? PINK : INK; if (s !== 6) {
      if (fr === 1) { line(x, [[50, from], [50, B + 1]], SEAM, 1.8); for (let i = 0, n = Math.round((B - from) / 10); i < n; i++) dot(x, 50, from + 5 + i * 10, part === 'fr' ? 3.2 : 2.2, c, INK); }
      if (fr === 2) { line(x, [[50, from], [50, B + 1]], c, 5); line(x, [[50, from + 1], [50, B]], '#fff', 2, [1.6, 3.4]); path(x, [[47.6, from + 3], [52.4, from + 3], [52.4, from + 12], [47.6, from + 12]], '#ffc93c', INK, 1.6); }
      if (fr === 3) { path(x, [[50, from - 2], [61, B + 1.5], [39, B + 1.5]], INSIDE, null); line(x, [[39, B + 1], [50, from], [61, B + 1]], c, part === 'fr' ? 4 : 2.4); }
    }
    // ---- what sits around the neck ----
    if (d.nk === 3) for (const k of [-1, 1]) path(x, [[50, 30], [50 + k * 8, 18], [50 + k * 15, 27], [50 + k * 8, 38]], on('nk'));
    if (d.nk === 4) path(x, [[41, 25], [41, 9], [50, 6, 59, 9], [59, 25], [50, 30, 41, 25]], on('nk')), line(x, [[41, 17], [50, 21, 59, 17]], INK, 1.8);
    if (d.nk === 6) for (let i = 0; i < 7; i++) { const t = i / 6 * Math.PI; dot(x, 50 - Math.cos(t) * 12, 22 + Math.sin(t) * 9, 5, on('nk'), INK); }
    if (d.nk === 7) bow(x, 50, 29, .8, on('nk'));
  }
  // ---- the hem ----
  if (s !== 7 && s !== 3) {
    const c = part === 'hm' ? PINK : SEAM; if (d.hm === 0) line(x, [[L + .5, B - 4], [50, B - 1, R - .5, B - 4]], c, part === 'hm' ? 4.4 : 1.8, part === 'hm' ? [] : [3, 3]); if (d.hm === 1 && part === 'hm') line(x, [[R, B], ...hem()], PINK, 4.4);
    if (d.hm === 2) for (let i = 0; i < 6; i++) { const w = (hip * 2 + 6) / 6, a = L - 3 + i * w; path(x, [[a + 1, B - 6], [a + w - 1, B - 6], [a + w, B + 3], [a + w / 2, B + 11, a, B + 3]], on('hm'), INK, 1.8); }
    if (d.hm === 3) for (let i = 1; i < 7; i++) line(x, [[lerp(L, R, i / 7), B], [lerp(50 - hip * .75, 50 + hip * .75, i / 7), Math.max(top + 20, B - 24)]], c, part === 'hm' ? 3 : 1.8);
    if (d.hm === 4) for (let i = 0; i <= 11; i++) line(x, [[lerp(L + 1, R - 1, i / 11), B], [lerp(L, R, i / 11), B + 9]], part === 'hm' ? PINK : INK, 2.2);
  } else if (s === 3 && d.hm && part === 'hm') for (const k of [-1, 1]) { const a = 50 + k * 4, b = 50 + k * (16 + fit); if (d.hm === 1) path(x, [[a, B - 14], [b, B - 14], [b + k * 5, B + 2], [a - k * 2, B + 2]], PINK); if (d.hm === 2) for (let i = 0; i < 3; i++) dot(x, lerp(a, b, (i + .5) / 3), B, 4.4, PINK, INK); if (d.hm === 3) for (let i = 0; i < 4; i++) line(x, [[lerp(a, b, (i + .5) / 4), B - 1], [lerp(a, b, (i + .5) / 4), B - 18]], PINK, 2.6); if (d.hm === 4) for (let i = 0; i < 5; i++) line(x, [[lerp(a, b, i / 4), B], [lerp(a, b, i / 4), B + 7]], PINK, 2.4); }
  else if (s === 3 && part === 'hm') for (const k of [-1, 1]) line(x, [[50 + k * 5, B - 2], [50 + k * (15 + fit), B - 2]], PINK, 4.4);
  // ---- extras ----
  const e = part === 'ex' ? d.ex : 0, my = low ? 50 : 46;
  if (e === 1) path(x, low ? s === 2 ? [[53, 34], [62, 34], [62, 44], [57.5, 48], [53, 44]] : [[53, 30], [61, 30], [61, 40], [57, 43], [53, 40]] : [[54, 33], [65, 33], [65, 44], [59.5, 48], [54, 44]], PINK);
  if (e === 2) path(x, [[40, B - 22], [60, B - 22], [64, B - 7], [36, B - 7]], PINK);
  if (e === 3) { path(x, [[50 - 16 - fit, my], [50 + 16 + fit, my], [50 + 16 + fit, my + 7], [50 - 16 - fit, my + 7]], PINK); path(x, [[45, my - 2], [55, my - 2], [55, my + 9], [45, my + 9]], '#ffc93c', INK, 2); }
  if (e === 4) { dot(x, 59, my - 6 + (low ? 10 : 0), 7.5, PINK, INK); dot(x, 59, my - 6 + (low ? 10 : 0), 3.4, '#fff'); }
  if (e === 5) for (const [a, b] of [[38, my + 8], [58, my], [50, my + 17], [62, my + 15]]) { for (let i = 0; i < 5; i++) dot(x, a + Math.cos(i * 1.257) * 3.6, b + Math.sin(i * 1.257) * 3.6, 2.9, PINK); dot(x, a, b, 2.2, '#ffc93c'); }
  if (e === 6) bow(x, 50, my + 4, 1.25, PINK);
  if (e === 7) for (let i = 0; i < 3; i++) { const b = my - 8 + i * 9 + (low ? 6 : 0); line(x, [[39, b], [61, b]], INK, 5.4); line(x, [[39, b], [61, b]], '#ffc93c', 3); for (const a of [39, 61]) dot(x, a, b, 2.8, '#ffc93c', INK); }
  // ---- how long, how wide ----
  const arrow = (a, b, c, e) => { line(x, [[a, b], [c, e]], PINK, 4); const t = Math.atan2(e - b, c - a); for (const [p, q, r] of [[a, b, t], [c, e, t + Math.PI]]) for (const k of [-.7, .7]) line(x, [[p, q], [p + Math.cos(r + k) * 7, q + Math.sin(r + k) * 7]], PINK, 4); };
  if (part === 'ln') arrow(93, top, 93, B); if (part === 'ft') { const b = low ? 54 : 52, w = (low ? 15 : 14) + fit + (s === 6 ? 12 : 0); arrow(50 - w, b, 50 + w, b); }
}
const lerp = (a, b, t) => a + (b - a) * t;
const WIDE = { sh: 84, sl: 94, ln: 94, ft: 74, fr: 62, ex: 62 };
// Which bit of the sheet to show: [middle, middle, how large]. The same for all choices in one row, so that long looks longer
function view(q, part) {
  if (part === 'nk') return [50, 26, 1.75]; const hip = 15 + [0, 4, 10][q.ft] + [0, 6, 12, 5, 2, 5, 16, 5][q.sh]; if (part === 'hm') return [50, HEMY[q.sh][q.ln] - 20, Math.min(1.3, 94 / (hip * 2 + 18))];
  const a = [18, 18, 18, 3, 18, 18, 18, 6][q.sh], b = HEMY[q.sh][part === 'ln' ? 2 : q.ln] + 4, w = Math.max(WIDE[part], hip * 2 + 6, q.sh === 7 ? 80 : 0); return [part === 'ln' ? 54 : 50, (a + b) / 2, Math.min(1.5, 96 / (b - a), 96 / w)];
}
// part: which choice it is about, n: which one. The rest is like the piece on the table
export function clothesPic(d, part, n) {
  const q = { ...d, [part]: n }; if (part === 'sh') Object.assign(q, { nk: 0, sl: [1, 0, 0, 0, 3, 3, 0, 0][n], ln: 1, ft: 1, hm: 0, fr: [0, 0, 0, 0, 2, 1, 0, 0][n], ex: 0 }); else for (const k of ['ex', 'hm', 'fr', 'nk', 'sl']) if (k !== part && !(part === 'nk' && k === 'fr' && d.fr === 3)) q[k] = k === 'sl' && part !== 'nk' ? d.sl : 0; if (part === 'ex' || part === 'fr') q.sl = Math.min(1, d.sl);
  const id = ['sh', 'nk', 'sl', 'ln', 'ft', 'hm', 'fr', 'ex'].map(k => q[k]).join(); return pic(`c${part}${id}`, PX, PX, x => { const v = view(q, part); x.translate(PX / 2, PX / 2); x.scale(PX / 100 * v[2], PX / 100 * v[2]); x.translate(-v[0], -v[1]); garment(x, q, part); });
}

// ---------- cloth and prints ----------
// A piece of the cloth as it would be with this one thing different
export function clothPic(d, more, dr, wide = 224) {
  const q = { ...d, sh: 0, ...more }; if (q.c1 === q.c0) q.c1 = q.c0 === 0 ? 12 : 0; if (q.c2 === q.c0) q.c2 = q.c1 === 18 ? 24 : 18; if (q.pt === 8 && q.m1 === NONE && q.m2 === NONE) q.m1 = 3;
  const id = ['fb', 'c0', 'pt', ...(q.pt ? ['c1', 'c2', 'sz', 'rp', 'tc', 'm1', 'm2'] : [])].map(k => q[k]).join() + (q.pt === 8 ? dr : ''); return pic(`f${wide}${id}`, PX, PX, x => { const c = sewnCloth({ ...q, dr, strokes: openDrawing(dr) }, wide), z = PX / Math.min(c.height, c.width); x.beginPath(); x.roundRect(0, 0, PX, PX, 11); x.clip(); if (CLOTHS[q.fb].id === 'chiffon') { x.fillStyle = '#fff'; x.fillRect(0, 0, PX, PX); dot(x, 46, 44, 20, INK); x.globalAlpha = .74; } x.drawImage(c, 0, 0, c.width * z, c.height * z); });
}

// ---------- tools ----------
export const penPic = n => { const c = pic('p' + n, 30, 26, x => { const l = [[4, 19], [10, 1, 15, 13], [20, 25, 26, 7]]; if (n < 2) line(x, l, INK, n ? 7 : 2.2); else if (n === 2) path(x, [[4, 14], [6, 2, 15, 4], [27, 5, 25, 14], [22, 25, 13, 22], [5, 22, 4, 14]], INK, INK, 1); else { line(x, [[15, 2], [15, 24]], SEAM, 1.6, [2, 3]); for (const k of [-1, 1]) path(x, [[15 + k * 4, 13], [15 + k * 6, 3, 15 + k * 12, 5], [15 + k * 13, 14, 15 + k * 4, 13], [15 + k * 11, 15, 15 + k * 9, 22], [15 + k * 5, 21, 15 + k * 4, 13]], INK, null); } }); c.className = 'pen'; return c; };
// The end of the needle, very close, and the cloth it is made for
export const needlePic = n => pic('n' + n, 60, 60, x => {
  const w = [6, 6, 3.6, 10][n], y = 38; x.save(); x.beginPath(); x.roundRect(0, 0, 60, 60, 12); x.clip(); x.fillStyle = '#fff'; x.fillRect(0, 0, 60, 60);
  if (n === 1) for (let i = 0; i < 6; i++) { const a = i * 12; line(x, [[a - 6, 60], [a - 9, 46, a, 46], [a + 9, 46, a + 6, 60]], PINK, 2.6); } else if (n === 2) { line(x, [[0, 48], [15, 43, 30, 48], [45, 53, 60, 48]], PINK, 2.4); } else if (n === 3) for (const b of [44, 51, 58]) line(x, [[0, b], [60, b]], PINK, 5); else for (let i = 0; i < 6; i++) line(x, [[i * 12 - 3, 47], [i * 12 + 5, 47]], PINK, 4), line(x, [[i * 12 + 3, 54], [i * 12 + 11, 54]], PINK, 4);
  const c = '#8d95aa'; if (n === 1) { path(x, [[30 - w, -4], [30 + w, -4], [30 + w * .8, 30], [30 + w, y + 4, 30, y + 5], [30 - w, y + 4, 30 - w * .8, 30]], c, INK, 2); } else path(x, [[30 - w, -4], [30 + w, -4], [30 + w, 22], [30, y + (n === 3 ? 4 : 7)], [30 - w, 22]], c, INK, 2);
  x.beginPath(); x.ellipse(30, 16, Math.max(1.1, w * .36), 5, 0, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = 1.6; x.stroke(); x.restore(); });
// How the threads lie, very close: over and under each other, or in loops
export const threadPic = knit => pic('t' + knit, 60, 60, x => {
  x.beginPath(); x.roundRect(0, 0, 60, 60, 12); x.clip(); x.fillStyle = '#fff'; x.fillRect(0, 0, 60, 60); const two = (l, c) => { line(x, l, INK, 8.4); line(x, l, c, 5.4); };
  if (knit) { for (let j = 0; j < 5; j++) for (let i = -1; i < 4; i++) { const a = i * 20 + 10, b = j * 15 + 1; two([[a - 10, b + 9], [a - 3, b + 8, a - 5, b], [a - 6, b - 9, a, b - 9], [a + 6, b - 9, a + 5, b], [a + 3, b + 8, a + 10, b + 9]], j % 2 ? '#ffb3c6' : PINK); } return; }
  for (let j = 0; j < 5; j++) two([[-6, j * 13 + 4], [66, j * 13 + 4]], PINK); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) { const a = i * 13 + 4, b = j * 13 + 4; x.save(); x.beginPath(); x.rect(a - 5, b - 7.5, 10, 15); x.clip(); two([[a, b - 14], [a, b + 14]], '#ffd3de'); x.restore(); } else { const a = i * 13 + 4, b = j * 13 + 4; x.save(); x.beginPath(); x.rect(a - 5, b - 7.5, 10, 3.4); x.rect(a - 5, b + 4.1, 10, 3.4); x.clip(); two([[a, b - 14], [a, b + 14]], '#ffd3de'); x.restore(); }
});
// The sign on a care label: an iron with one, two or three dots
export const ironPic = n => pic('i' + n, 64, 46, x => { path(x, [[4, 40], [8, 17, 30, 17], [54, 17], [60, 40]], ['#bfe6e2', '#ffd9a8', '#ffb3a8'][n]); line(x, [[22, 17], [24, 6, 34, 6], [50, 6], [54, 17]], INK, 3.4); for (let i = 0; i <= n; i++) dot(x, 34 + (i - n / 2) * 10, 29.5, 3, INK); });
