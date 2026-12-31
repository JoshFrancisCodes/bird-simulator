// Cloth you design yourself: how a design is written down as one short word, and how its cloth is drawn.
// Leaf file for wear.js. A design travels to other phones, so everything read here is checked and kept inside its list.
import { THREE } from './kit.js';
import { INKS, CLOTHS, SHAPES, NECKS, SLEEVES, LENGTHS, FITS, HEMS, FRONTS, EXTRAS, PATTERNS, LINES, SIZES, REPEATS, HAS } from './sewdata.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos, B36 = '0123456789abcdefghijklmnopqrstuvwxyz', B64 = B36 + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
const disc = (x, a, b, r, c, ry = r, rot = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, r, ry, rot, 0, 7); x.fill(); };
const poly = (x, l, c) => { x.fillStyle = c; x.beginPath(); l.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
const line = (x, l, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); l.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
const curve = (x, l, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(l[0], l[1]); x.bezierCurveTo(...l.slice(2)); x.stroke(); };
const rnd = (i, k) => { const v = sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return v - Math.floor(v); };

// ---------- pictures to print. Each fills -1 to 1, in a main color and a second one. Only ever add to the end ----------
export const MOTIFS = [
  ['feather', 'Feather', (x, a, b) => { x.rotate(.35); x.fillStyle = a; x.beginPath(); x.moveTo(0, -.95); x.quadraticCurveTo(.62, -.3, .1, .62); x.lineTo(-.1, .62); x.quadraticCurveTo(-.62, -.3, 0, -.95); x.fill(); line(x, [[0, -.7], [0, .95]], .07, b); for (let i = 0; i < 4; i++) for (const k of [1, -1]) line(x, [[0, -.2 + i * .2], [k * .24, -.36 + i * .2]], .05, b); }],
  ['egg', 'Egg', (x, a, b) => { x.fillStyle = a; x.beginPath(); x.ellipse(0, .1, .6, .78, 0, 0, 7); x.fill(); for (const [p, q, r] of [[-.2, -.2, .11], [.22, .02, .14], [-.12, .4, .12], [.28, .46, .08], [.1, -.42, .08]]) disc(x, p, q, r, b); }],
  ['foot', 'Bird feet', (x, a) => { for (const [p, q] of [[-.42, -.1], [.42, .3]]) { for (const k of [-.62, 0, .62]) line(x, [[p, q + .25], [p + sin(k) * .55, q + .25 - cos(k) * .62]], .13, a); line(x, [[p, q + .25], [p, q + .5]], .13, a); } }],
  ['bird', 'Little bird', (x, a, b) => { disc(x, -.05, .15, .58, a, .44, -.15); disc(x, .42, -.28, .32, a); poly(x, [[.68, -.34], [.98, -.2], [.68, -.12]], b); poly(x, [[-.5, .05], [-.98, -.3], [-.8, .3]], a); disc(x, -.12, .12, .34, b, .2, .3); disc(x, .5, -.34, .055, '#2a2632'); for (const k of [-.1, .12]) line(x, [[k, .55], [k, .85]], .06, b); }],
  ['hibiscus', 'Hibiscus', (x, a, b) => { for (let i = 0; i < 5; i++) disc(x, cos(i * 1.257 - 1.57) * .46, sin(i * 1.257 - 1.57) * .46, .46, a, .34, i * 1.257 - 1.57); disc(x, 0, 0, .17, b); line(x, [[0, 0], [.46, -.42]], .1, b); for (const [p, q] of [[.5, -.56], [.6, -.44], [.44, -.38]]) disc(x, p, q, .07, b); }],
  ['plumeria', 'Plumeria', (x, a, b) => { for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * 1.257); disc(x, .12, -.5, .3, a, .48, .35); x.restore(); } for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * 1.257); disc(x, .04, -.2, .13, b, .22, .3); x.restore(); } }],
  ['daisy', 'Daisy', (x, a, b) => { for (let i = 0; i < 9; i++) disc(x, cos(i * .698) * .56, sin(i * .698) * .56, .36, a, .155, i * .698); disc(x, 0, 0, .25, b); }],
  ['monstera', 'Monstera leaf', (x, a, b) => { x.rotate(.4); x.fillStyle = a; x.beginPath(); x.moveTo(0, .92); x.bezierCurveTo(-1.2, .7, -1.1, -.7, 0, -.9); x.bezierCurveTo(1.1, -.7, 1.2, .7, 0, .92); x.save(); x.fill(); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 3; i++) for (const k of [1, -1]) line(x, [[k * .42, -.3 + i * .36], [k * 1.1, -.62 + i * .4]], .13, '#000'); x.restore(); line(x, [[0, -.7], [0, .98]], .08, b); }, 1],
  ['palm', 'Palm tree', (x, a, b) => { curve(x, [.1, .95, .15, .4, -.05, 0, -.1, -.35], .15, b); for (let i = 0; i < 7; i++) { const t = i * .62 - 3.45; x.strokeStyle = a; x.lineWidth = .16; x.lineCap = 'round'; x.beginPath(); x.moveTo(-.1, -.38); x.quadraticCurveTo(-.1 + cos(t) * .5, -.7 + sin(t) * .3, -.1 + cos(t) * .82, -.3 + sin(t) * .34 + .16); x.stroke(); } }],
  ['pine', 'Pineapple', (x, a, b) => { for (let i = -2; i < 3; i++) poly(x, [[i * .1 - .1, -.25], [i * .26, -.98 + Math.abs(i) * .16], [i * .1 + .1, -.25]], b); disc(x, 0, .3, .44, a, .6); x.save(); x.beginPath(); x.ellipse(0, .3, .44, .6, 0, 0, 7); x.clip(); for (let i = -3; i < 4; i++) { line(x, [[-.5, i * .26], [.5, i * .26 + .6]], .045, b); line(x, [[.5, i * .26], [-.5, i * .26 + .6]], .045, b); } x.restore(); }],
  ['cherry', 'Cherries', (x, a, b) => { curve(x, [-.38, .4, -.3, -.2, 0, -.6, .2, -.85], .08, b); curve(x, [.4, .5, .4, 0, .3, -.5, .2, -.85], .08, b); disc(x, -.4, .5, .34, a); disc(x, .42, .58, .34, a); disc(x, -.5, .4, .09, 'rgba(255,255,255,.7)'); disc(x, .32, .48, .09, 'rgba(255,255,255,.7)'); disc(x, .5, -.72, .3, b, .15, .3); }],
  ['berry', 'Strawberry', (x, a, b) => { x.fillStyle = a; x.beginPath(); x.moveTo(0, .95); x.bezierCurveTo(-.95, .3, -.85, -.5, 0, -.4); x.bezierCurveTo(.85, -.5, .95, .3, 0, .95); x.fill(); for (let i = -2; i < 3; i++) disc(x, i * .19, -.48 + Math.abs(i) * .05, .1, b, .22, i * .55); for (const [p, q] of [[-.32, 0], [0, -.05], [.32, 0], [-.18, .3], [.18, .3], [0, .58]]) disc(x, p, q, .045, '#fff3c4', .07); }],
  ['fish', 'Fish', (x, a, b) => { disc(x, .12, 0, .62, a, .38); poly(x, [[-.4, 0], [-.95, -.42], [-.8, 0], [-.95, .42]], a); for (const k of [-.1, .18]) curve(x, [k, -.33, k + .14, -.1, k + .14, .1, k, .33], .09, b); disc(x, .5, -.08, .08, '#2a2632'); }],
  ['wave', 'Wave', (x, a, b) => { x.fillStyle = a; x.beginPath(); x.moveTo(-1, .7); x.bezierCurveTo(-.7, .1, -.4, -.7, .3, -.6); x.bezierCurveTo(.85, -.5, .85, .15, .4, .15); x.bezierCurveTo(.6, -.1, .4, -.32, .15, -.2); x.bezierCurveTo(-.2, 0, .1, .6, 1, .7); x.closePath(); x.fill(); for (const [p, q, r] of [[.5, -.68, .1], [.74, -.5, .08], [.24, -.8, .07]]) disc(x, p, q, r, b); curve(x, [-.72, .52, -.5, .1, -.3, -.2, .02, -.36], .08, b); }],
  ['shell', 'Shell', (x, a, b) => { x.fillStyle = a; x.beginPath(); x.moveTo(0, .8); x.lineTo(-.85, -.1); x.quadraticCurveTo(-.8, -.85, 0, -.85); x.quadraticCurveTo(.8, -.85, .85, -.1); x.closePath(); x.fill(); for (let i = -2; i < 3; i++) line(x, [[i * .07, .62], [i * .32, -.66 + Math.abs(i) * .12]], .07, b); poly(x, [[-.32, .85], [.32, .85], [.14, .5], [-.14, .5]], a); }],
  ['star', 'Star', (x, a) => poly(x, Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .42 : .95, t = i * PI / 5 - PI / 2; return [cos(t) * r, sin(t) * r + .06]; }), a)],
  ['moon', 'Moon', (x, a, b) => { x.fillStyle = a; x.beginPath(); x.arc(0, 0, .8, .7, 5.0); x.quadraticCurveTo(-.32, -.1, .61, .52); x.fill(); disc(x, .5, -.18, .13, b); disc(x, .3, -.5, .07, b); }],
  ['cloud', 'Cloud', (x, a, b) => { for (const [p, q, r] of [[-.5, .15, .34], [0, -.12, .46], [.5, .12, .36]]) disc(x, p, q, r, a); x.fillStyle = a; x.fillRect(-.52, .1, 1.04, .38); for (const p of [-.4, 0, .4]) line(x, [[p, .66], [p - .08, .86]], .1, b); }],
  ['heart', 'Heart', (x, a) => { x.fillStyle = a; x.beginPath(); x.moveTo(0, .85); x.bezierCurveTo(-1.3, 0, -.75, -.95, 0, -.38); x.bezierCurveTo(.75, -.95, 1.3, 0, 0, .85); x.fill(); }],
  ['bolt', 'Lightning', (x, a) => poly(x, [[.2, -.95], [-.5, .15], [-.06, .15], [-.24, .95], [.52, -.22], [.06, -.22]], a)],
  ['shroom', 'Mushroom', (x, a, b) => { x.fillStyle = '#fff3dd'; x.beginPath(); x.roundRect(-.22, 0, .44, .85, .18); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(0, .12, .82, PI, 0); x.closePath(); x.fill(); for (const [p, q, r] of [[-.42, -.16, .14], [.05, -.42, .16], [.45, -.14, .12]]) disc(x, p, q, r, b); }],
  ['worm', 'Worm', (x, a, b) => { x.strokeStyle = a; x.lineWidth = .34; x.lineCap = 'round'; x.beginPath(); x.moveTo(-.75, .3); x.bezierCurveTo(-.4, -.8, -.05, .95, .3, 0); x.quadraticCurveTo(.45, -.4, .7, -.4); x.stroke(); disc(x, .66, -.46, .06, '#2a2632'); disc(x, .84, -.42, .06, '#2a2632'); line(x, [[-.3, -.08], [-.12, .08]], .06, b); line(x, [[.02, .34], [.26, .24]], .06, b); }],
  ['sun', 'Sun', (x, a, b) => { for (let i = 0; i < 12; i++) { const t = i * PI / 6; line(x, [[cos(t) * .62, sin(t) * .62], [cos(t) * (i % 2 ? .82 : .94), sin(t) * (i % 2 ? .82 : .94)]], .1, b); } disc(x, 0, 0, .48, a); }],
  ['rainbow', 'Rainbow', (x, a, b) => { [a, b, '#fff3dd', a].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = .17; x.lineCap = 'butt'; x.beginPath(); x.arc(0, .5, .85 - i * .17, PI, 0); x.stroke(); }); }],
  ['leaf', 'Leaves', (x, a, b) => { line(x, [[0, .95], [0, -.7]], .07, b); for (let i = 0; i < 3; i++) for (const k of [1, -1]) disc(x, k * .36, .42 - i * .42, .36, a, .16, k * -.6); disc(x, 0, -.72, .15, a, .26); }],
  ['lehua', 'Lehua', (x, a, b) => { for (let i = 0; i < 22; i++) { const t = -PI + i * PI / 21, r = .72 + (i % 3) * .1; line(x, [[0, .25], [cos(t) * r, .25 + sin(t) * r]], .055, a); disc(x, cos(t) * r, .25 + sin(t) * r, .05, b); } for (const k of [1, -1]) disc(x, k * .4, .5, .4, b, .17, k * .35); }],
];
export const OWN = 35, NONE = 34; // instead of a number in MOTIFS: your own drawing, and nothing
export const FLOWERS = ['hibiscus', 'plumeria', 'daisy', 'lehua'];
export const motifId = n => n === OWN ? 'own' : MOTIFS[n]?.[0] || '';

// ---------- your own drawing: strokes on a square of 64 by 64 ----------
// One stroke is: tool, how many points, then two letters for each point. tool = ink (0 to 2) + 3 x (thin, thick, filled) + 9 if it is mirrored
export const MOST = 240;
export const packDrawing = l => { let s = ''; for (const { t, p } of l) { const q = B64[t] + B64[p.length] + p.map(([a, b]) => B64[a] + B64[b]).join(''); if (s.length + q.length > MOST) break; s += q; } return s; };
export const openDrawing = s => { const l = [], n = c => B64.indexOf(c); for (let i = 0; i + 1 < s.length;) { const t = n(s[i]), k = n(s[i + 1]), p = []; if (t < 0 || t > 17 || k < 1 || i + 2 + k * 2 > s.length) break; for (let j = 0; j < k; j++) p.push([n(s[i + 2 + j * 2]), n(s[i + 3 + j * 2])]); l.push({ t, p }); i += 2 + k * 2; } return l; };
// The sign on your label can be your own too: two more inks, one letter each, and then the drawing. The first ink is the label's color
export const packLabel = (inks, strokes) => { const s = packDrawing(strokes); return s && B64[inks[0]] + B64[inks[1]] + s; };
export const openLabel = s => { s = typeof s === 'string' ? s : ''; const n = i => Math.max(0, B64.indexOf(s[i])) % INKS.length; return { inks: s ? [n(0), n(1)] : [12, 5], strokes: openDrawing(s.slice(2)) }; };
export const slim = (p, most = 14) => { // fewer points, same line
  let e = .6, out = p; const keep = l => { if (l.length < 3) return l; const [a, b] = [l[0], l.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let m = 0, at = 0; for (let i = 1; i < l.length - 1; i++) { const d = L < .5 ? Math.hypot(l[i][0] - a[0], l[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - l[i][1]) - (a[0] - l[i][0]) * (b[1] - a[1])) / L; if (d > m) { m = d; at = i; } } return m > e ? [...keep(l.slice(0, at + 1)).slice(0, -1), ...keep(l.slice(at))] : [a, b]; };
  for (let i = 0; i < 12; i++) { out = keep(p); if (out.length <= most) break; e *= 1.45; } return out.slice(0, 63);
};
export function drawOwn(x, strokes, inks) { // fills -1 to 1
  for (const { t, p } of strokes) for (const m of t > 8 ? [1, -1] : [1]) {
    const c = inks[t % 3], tool = (t % 9) / 3 | 0, q = p.map(([a, b]) => [m * (a / 31.5 - 1), b / 31.5 - 1]); if (q.length < 2) { disc(x, ...q[0], tool ? .16 : .07, c); continue; }
    x.strokeStyle = x.fillStyle = c; x.lineCap = x.lineJoin = 'round'; x.lineWidth = [.09, .24, .05][tool]; x.beginPath(); x.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) x.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); x.lineTo(...q.at(-1)); if (tool === 2) { x.closePath(); x.fill(); } x.stroke();
  }
}

// ---------- a design as a word ----------
// [name, how many there are]. The order is fixed: finished clothes are saved like this
const PARTS = [['sh', SHAPES.length], ['nk', NECKS.length], ['sl', SLEEVES.length], ['ln', LENGTHS.length], ['ft', FITS.length], ['hm', HEMS.length], ['fr', FRONTS.length], ['ex', EXTRAS.length], ['tc', INKS.length], ['fb', CLOTHS.length], ['c0', INKS.length], ['pt', PATTERNS.length], ['c1', INKS.length], ['c2', INKS.length], ['sz', SIZES.length], ['rp', REPEATS.length], ['m1', 36], ['m2', 36], ['q', 6], ['lg', 36], ['lc', INKS.length]];
export const freshDesign = () => ({ sh: 0, nk: 0, sl: 1, ln: 1, ft: 1, hm: 0, fr: 0, ex: 0, tc: 0, fb: 0, c0: 12, pt: 8, c1: 18, c2: 0, sz: 1, rp: 1, m1: 3, m2: NONE, q: 5, lg: 0, lc: 24, dr: '', ldr: '' });
export const sewCode = d => 'sew.' + PARTS.map(([k, n]) => B36[Math.min(n - 1, Math.max(0, d[k] | 0))]).join('') + (d.dr && (d.m1 === OWN || d.m2 === OWN) ? '~' + d.dr : '') + (d.ldr && d.lg === OWN && d.ex === 4 ? '~~' + d.ldr : ''); // the sign only travels along where it can be seen
const SHAPE = new RegExp(`^sew\\.[0-9a-z]{${PARTS.length}}(?:~([0-9A-Za-z_-]{2,${MOST}}))?(?:~~([0-9A-Za-z_-]{4,${MOST + 2}}))?$`), known = new Map();
export const isSewn = k => typeof k === 'string' && k.length < 540 && SHAPE.test(k);
export function designOf(k) { let d = known.get(k); if (d) return d; if (!isSewn(k)) return null; d = {}; PARTS.forEach(([n, len], i) => { d[n] = B36.indexOf(k[4 + i]) % len; }); const own = SHAPE.exec(k); d.dr = own[1] || ''; d.ldr = own[2] || ''; d.strokes = openDrawing(d.dr); if (!HAS[d.sh][0]) d.nk = 0; if (!HAS[d.sh][1]) d.sl = 0; if (!HAS[d.sh][2]) d.fr = 0; if (known.size > 200) known.clear(); known.set(k, d); return d; }
export const inkOf = n => INKS[n % INKS.length][1];
export function oneWay(d) { if (CLOTHS[d.fb].pile) return 'pile'; const up = n => n !== NONE && !/^(egg|foot|hibiscus|plumeria|daisy|star|feather)$/.test(motifId(n)); return d.pt === 8 && d.rp !== 4 && (up(d.m1) || up(d.m2)) ? 'print' : ''; } // does every piece have to lie the same way round?
// What a piece is called when nobody gives it a name
export function plainName(d) {
  const c = INKS[d.c0][0], f = CLOTHS[d.fb], knit = f.made === 'Knitted', warm = /woolknit|fleece/.test(f.id), s = d.sh, what = s === 0 ? d.nk === 5 ? 'Hoodie' : warm && d.sl > 2 ? 'Sweater' : d.sl === 0 ? 'Tank' : d.fr === 1 && d.nk === 3 ? 'Shirt' : knit && d.sl < 3 ? 'Tee' : 'Top' : s === 5 && f.id === 'waxed' ? 'Raincoat' : SHAPES[s][0]; return `${c} ${f.name.replace(/^(Cotton|Silk) /, '').toLowerCase()} ${what.toLowerCase()}`;
}

// ---------- drawing the cloth ----------
// W is half way around the body. Everything has to meet itself again at the right edge
function pattern(x, W, H, d) {
  const [a, b, c] = [d.c0, d.c1, d.c2].map(inkOf), n = [2, 4, 6, 8][d.sz], s = W / n, N = n * 2; x.fillStyle = a; x.fillRect(0, 0, W, H); x.save();
  const turn = () => { if (d.rp % 3 === 1) x.transform(0, 1, 1, 0, 0, 0); if (d.rp % 3 === 2) x.transform(1, 1, 0, 1, 0, 0); }, L = Math.max(W, H) * 2.2, bar = (at, w, k) => { x.fillStyle = k; x.fillRect(-L, at, L * 3, w); }, rows = Math.ceil(L / s);
  if (d.pt === 1) { turn(); for (let i = -rows; i < rows; i++) bar(i * s, s / 2, b); }
  if (d.pt === 2) { turn(); for (let i = -rows * 2; i < rows * 2; i++) bar(i * s / 2, Math.max(1.6, s * .07), b); }
  if (d.pt === 3) { x.globalAlpha = .55; for (let i = 0; i < N; i += 2) { x.fillStyle = b; x.fillRect(i * s / 2, 0, s / 2, H); } for (let j = 0; j * s < H; j++) { x.fillStyle = b; x.fillRect(0, j * s, W, s / 2); } }
  if (d.pt === 4) { const set = [[0, .34, b, .6], [.5, .14, c, .75], [.7, .05, b, .9], [.86, .04, c, .9]]; for (const [p, w, k, o] of set) { x.globalAlpha = o * .8; x.fillStyle = k; for (let i = 0; i < n; i++) x.fillRect((i + p) * s, 0, w * s, H); for (let j = 0; j * s < H; j++) x.fillRect(0, (j + p) * s, W, w * s); } }
  if (d.pt === 5) for (let j = 0; j * s / 2 < H + s; j++) for (let i = 0; i <= n; i++) disc(x, (i + (j % 2 ? .5 : 0)) * s, j * s / 2, s * .17, b);
  if (d.pt === 6) for (let j = -1; j * s < H + s; j++) line(x, Array.from({ length: N + 3 }, (_, i) => [(i - 1) * s / 2, j * s + (i % 2 ? s * .5 : 0)]), s * .26, b);
  if (d.pt === 7) { const q = s / 4; for (let j = -1; j * s < H + s; j++) for (let i = -1; i <= n; i++) { x.save(); x.translate(i * s, j * s); x.fillStyle = b; x.fillRect(q, q, q * 2, q * 2); poly(x, [[q * 3, q], [q * 4, 0], [q * 4, q], [q * 3, q * 2]], b); poly(x, [[q, q * 3], [q, q * 2], [0, q * 3], [0, q * 4]], b); poly(x, [[q, 0], [q * 2, 0], [q * 2, q], [q, q]], b); poly(x, [[q * 2, q * 3], [q * 3, q * 3], [q * 3, q * 4], [q * 2, q * 4]], b); x.restore(); } }
  if (d.pt === 8) print(x, W, H, d, n, s, a, b, c);
  if (d.pt === 9) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(.28, a); g.addColorStop(.42, mix(a, b, .35)); g.addColorStop(.6, mix(a, b, .8)); g.addColorStop(.75, b); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { x.globalAlpha = .28; const X = rnd(i, 1) * W; x.fillStyle = b; x.fillRect(X, H * (.36 + rnd(i, 2) * .2), 2 + rnd(i, 3) * 6, H * .3); } }
  if (d.pt === 10) { const k = Math.max(1, n / 2), R = W / k; for (let j = 0; j * R < H + R; j++) for (let i = -1; i <= k; i++) { x.save(); x.beginPath(); x.rect(i * R, j * R, R, R); x.clip(); x.translate((i + .5) * R, (j + .5) * R); for (let r = 14; r > 0; r--) for (let q = 0; q < 14; q++) { const t = q / 14 * 2 * PI + r * .24, z = r / 14 * R * .78; x.globalAlpha = .75; disc(x, cos(t) * z, sin(t) * z, R * .062, [b, c, a, b, a, c, a][q % 7], R * .045, t); } x.restore(); } }
  if (d.pt === 11) { x.fillStyle = b; x.fillRect(0, H * .52, W, H); }
  x.restore();
}
const mix = (a, b, t) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), u = p(a), v = p(b); return `rgb(${u.map((k, i) => Math.round(k + (v[i] - k) * t))})`; };
export function motif(x, n, a, b, own, third) { if (n === OWN) return own?.length ? drawOwn(x, own, [a, b, third || a]) : disc(x, 0, 0, .5, a); MOTIFS[n]?.[2](x, a, b); }
const stamps = new Map();
export function stampOf(px, n, a, b, own, third, dr) { // one motif, drawn once and then only copied
  const k = [px, n, a, b, n === OWN ? dr + third : ''].join(); let c = stamps.get(k); if (c) return c; c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.translate(px / 2, px / 2); x.scale(px * .47, px * .47); motif(x, n, a, b, own, third); if (stamps.size > 80) stamps.clear(); stamps.set(k, c); return c;
}
function print(x, W, H, d, n, s, a, b, c) {
  const px = Math.max(16, Math.round(s * 1.5)), big = d.m1 === NONE ? null : stampOf(px, d.m1, b, c, d.strokes, inkOf(d.tc), d.dr), small = d.m2 === NONE ? null : stampOf(Math.round(px * .6), d.m2, c, b, d.strokes, inkOf(d.tc), d.dr), put = (im, X, Y, r, z, flip = 1) => { for (const o of X < s ? [0, W] : X > W - s ? [0, -W] : [0]) { x.save(); x.translate(X + o, Y); x.rotate(r); x.scale(flip, 1); x.drawImage(im, -z / 2, -z / 2, z, z); x.restore(); } };
  for (let j = -1; j * s < H + s; j++) for (let i = 0; i < n; i++) {
    let X = (i + .5) * s, Y = (j + .5) * s, r = 0, f = 1; if (d.rp === 1) Y += i % 2 ? s / 2 : 0; if (d.rp === 2) X = (X + (j & 1 ? s / 2 : 0)) % W; if (d.rp === 3) f = (i + j) & 1 ? -1 : 1; if (d.rp === 4) { const q = i + (j + 1) * 17; X = (X + (rnd(q, 1) - .5) * s * .4 + W) % W; Y += (rnd(q, 2) - .5) * s * .4; r = rnd(q, 3) * 6.28; }
    if (big) put(big, X, Y, r, s * (d.rp === 4 ? .74 : .86) * (small ? .86 : 1), f); if (small) put(small, (X + s / 2) % W, Y + (d.rp === 2 ? 0 : s / 2), r * 1.7, s * .36, f);
  }
}
// What the cloth itself looks like: threads, ridges, shine
const LOOK = {
  plain(x, W, H) { x.globalAlpha = .05; for (let i = 0; i < H; i += 4) { x.fillStyle = i % 8 ? '#000' : '#fff'; x.fillRect(0, i, W, 2); } },
  jersey(x, W, H) { x.globalAlpha = .05; for (let i = 0; i < W; i += 6) { x.fillStyle = '#000'; x.fillRect(i, 0, 2, H); x.fillStyle = '#fff'; x.fillRect(i + 3, 0, 1.5, H); } },
  linen(x, W, H) { for (let i = 0; i < 300; i++) { x.globalAlpha = .06 + rnd(i, 1) * .13; x.fillStyle = i % 2 ? '#6b5634' : '#fff'; const l = 14 + rnd(i, 2) * 70, X = rnd(i, 3) * W, Y = rnd(i, 4) * H; if (i % 3) { x.fillRect(X, Y, l, 1.4); x.fillRect(X - W, Y, l, 1.4); } else x.fillRect(X, Y, 1.4, l); } },
  denim(x, W, H) { x.lineWidth = 1.5; for (let i = -Math.ceil(H / 6); i < W / 6; i++) { x.globalAlpha = .22; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(i * 6, H); x.lineTo(i * 6 + H, 0); x.stroke(); } for (let i = 0; i < 50; i++) { x.globalAlpha = .07; x.fillStyle = i % 2 ? '#fff' : '#101a3a'; x.fillRect(rnd(i, 1) * W, 0, 2 + rnd(i, 2) * 8, H); } },
  knit(x, W, H) { const s = W / 24; for (let j = 0; j < H / s + 1; j++) for (let i = 0; i < 24; i++) { x.globalAlpha = .2; line(x, [[(i + .1) * s, j * s], [(i + .5) * s, (j + .62) * s], [(i + .9) * s, j * s]], s * .2, '#000'); x.globalAlpha = .16; line(x, [[(i + .16) * s, (j + .3) * s], [(i + .5) * s, (j + .86) * s], [(i + .84) * s, (j + .3) * s]], s * .13, '#fff'); } },
  fleece(x, W, H) { for (let i = 0; i < 620; i++) { x.globalAlpha = .1; const X = rnd(i, 1) * W, Y = rnd(i, 2) * H, r = 4 + rnd(i, 3) * 9; x.strokeStyle = i % 2 ? '#fff' : '#000'; x.lineWidth = 2; for (const o of [0, X < 14 ? W : -W]) { x.beginPath(); x.arc(X + o, Y, r, rnd(i, 4) * 6, rnd(i, 4) * 6 + 2.6); x.stroke(); } } },
  silky(x, W, H) { sheen(x, W, H, 4, .16); },
  cord(x, W, H) { const s = W / 32; for (let i = 0; i < 32; i++) { const g = x.createLinearGradient(i * s, 0, (i + 1) * s, 0); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(.45, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(0,0,0,.34)'); x.fillStyle = g; x.fillRect(i * s, 0, s, H); } },
  satin(x, W, H) { sheen(x, W, H, 5, .46); },
  waxed(x, W, H) { for (let i = 0; i < 70; i++) { x.globalAlpha = .09; const r = 14 + rnd(i, 3) * 44, X = rnd(i, 1) * W, Y = rnd(i, 2) * H; for (const o of [0, X < W / 2 ? W : -W]) disc(x, X + o, Y, r, i % 2 ? '#fff' : '#000', r * .5, rnd(i, 4) * 3); } for (let i = 0; i < 16; i++) { x.globalAlpha = .16; line(x, [[rnd(i, 5) * W, rnd(i, 6) * H], [rnd(i, 7) * W, rnd(i, 8) * H]], 1.2, '#fff'); } },
  tweed(x, W, H) { const s = W / 48; for (let j = 0; j < H / s; j++) for (let i = 0; i < 48; i++) { x.globalAlpha = .2; const up = (i >> 2) % 2; line(x, [[i * s, (j + (up ? 0 : 1)) * s], [(i + 1) * s, (j + (up ? 1 : 0)) * s]], s * .3, (i + j) % 2 ? '#fff' : '#000'); } for (let i = 0; i < 260; i++) { x.globalAlpha = .75; x.fillStyle = ['#ffd98a', '#e2704a', '#7fc0a0', '#fff6e6', '#5a7fc0'][i % 5]; x.fillRect(rnd(i, 1) * (W - 5), rnd(i, 2) * H, 2 + rnd(i, 3) * 4, 2); } },
  velvet(x, W, H) { for (let i = 0; i < 8; i++) { const g = x.createLinearGradient(i * W / 8, 0, (i + 1) * W / 8, 0); g.addColorStop(0, 'rgba(0,0,0,.24)'); g.addColorStop(.5, 'rgba(0,0,0,.02)'); g.addColorStop(.6, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,.24)'); x.fillStyle = g; x.fillRect(i * W / 8, 0, W / 8 + 1, H); } },
  swim(x, W, H) { sheen(x, W, H, 3, .2); x.globalAlpha = .06; x.fillStyle = '#000'; for (let i = 0; i < W; i += 4) x.fillRect(i, 0, 1, H); for (let i = 0; i < H; i += 4) x.fillRect(0, i, W, 1); },
  chiffon(x, W, H) { sheen(x, W, H, 6, .22); },
  puff(x, W, H) { const s = H / 5; for (let j = 0; j < 5; j++) { const g = x.createLinearGradient(0, j * s, 0, (j + 1) * s); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(.3, 'rgba(255,255,255,.3)'); g.addColorStop(.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = g; x.fillRect(0, j * s, W, s); } },
  sequin(x, W, H) { const s = W / 34; for (let j = 0; j < H / (s * .8) + 1; j++) for (let i = 0; i <= 34; i++) { const v = rnd(i % 34 + j * 40, 9), X = (i + (j % 2 ? .5 : 0)) * s, Y = j * s * .8; x.globalAlpha = .2 + v * .55; disc(x, X, Y, s * .52, v > .62 ? '#fff' : v < .28 ? '#000' : 'rgba(255,255,255,.25)'); } },
};
const sheen = (x, W, H, n, o) => { for (let i = 0; i < n; i++) { const g = x.createLinearGradient(i * W / n, 0, (i + 1) * W / n, 0); g.addColorStop(0, `rgba(0,0,0,${o * .4})`); g.addColorStop(.45, `rgba(255,255,255,${o})`); g.addColorStop(.6, `rgba(255,255,255,${o * .8})`); g.addColorStop(1, `rgba(0,0,0,${o * .4})`); x.fillStyle = g; x.fillRect(i * W / n, 0, W / n + 1, H); } };
export function paintCloth(x, W, H, d) { x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip(); pattern(x, W, H, d); x.save(); (LOOK[CLOTHS[d.fb].look] || LOOK.plain)(x, W, H); x.restore(); x.restore(); }
export const SPAN = { 0: 1, 1: 1.25, 2: .62, 3: .8, 4: 1.05, 5: 1.3, 6: 1.15, 7: 1.05 }; // how long the cloth is on each shape, next to half way around
export function sewnCloth(d, W = 384) { const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * .58 * SPAN[d.sh]); paintCloth(c.getContext('2d'), W, c.height, d); return c; }
export function sewnMat(d, map) {
  const look = CLOTHS[d.fb].look, o = { map, side: THREE.DoubleSide }; if (/satin|sequin|swim|puff|waxed|silky|velvet/.test(look)) return new THREE.MeshPhongMaterial({ ...o, specular: { satin: '#8a8a8a', sequin: '#ffffff', swim: '#555555', puff: '#444444', waxed: '#333333', silky: '#333333', velvet: '#2a2a30' }[look], shininess: { satin: 38, sequin: 90, swim: 40, puff: 24, waxed: 30, silky: 22, velvet: 8 }[look] });
  return new THREE.MeshLambertMaterial(look === 'chiffon' ? { ...o, transparent: true, opacity: .74 } : o);
}
// Your badge: a round label in your color, with your sign on it
export function badge(lg, lc, ldr = '', px = 128) { const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.translate(px / 2, px / 2); if (lg === OWN) { const o = openLabel(ldr); ownBadge(x, px, lc, o.inks, o.strokes); return c; } const k = ring(x, px, lc), z = Math.round(px * .58); x.drawImage(stampOf(z, lg, k, mix(k, '#fffaf0', .55)), -z / 2, -z / 2); return c; }
const ring = (x, px, lc) => { const k = inkOf(lc); disc(x, 0, 0, px * .5, k); disc(x, 0, 0, px * .435, '#fffaf0'); x.save(); x.setLineDash([px * .035, px * .035]); x.strokeStyle = k; x.lineWidth = px * .014; x.beginPath(); x.arc(0, 0, px * .4, 0, 7); x.stroke(); x.restore(); return k; };
// a sign you drew fills the whole label, so what you draw is what you get
export function ownBadge(x, px, lc, inks, strokes) { const k = ring(x, px, lc); x.save(); x.beginPath(); x.arc(0, 0, px * .435, 0, 7); x.clip(); x.scale(px * .435, px * .435); drawOwn(x, strokes, [k, ...inks.map(inkOf)]); x.restore(); }
