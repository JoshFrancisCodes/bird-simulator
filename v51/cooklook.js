// How the Hungry Nēnē looks: every ingredient and dish, the counters, the open kitchen by the bay, and the house outside.
// Leaf file for hirooms.js, hawaii.js and pics.js. The rules are in cook.js, the shift in kitchen.js.
import { THREE, Mesher, G, SOFT, stick } from './kit.js';
import { ING, DISHES, CELL, SEATS, SEAT_Z, stations, dishOf, isPlate, onPlate } from './cook.js';
import { ROOM_Y as Y } from './more.js';

const PI = Math.PI, { cos, sin } = Math, KOA = '#c98f57', KOA2 = '#e2b27a', WHITE = '#fffaf0', TEAL = '#3fb5b0';
// A small box for drawing on something: b(color, x, y, z, w, h, d), o for round things
const LOW = new THREE.SphereGeometry(1, 6, 4), RING = new THREE.TorusGeometry(1, .28, 4, 9), TUBE = new THREE.CylinderGeometry(1, 1, 1, 6); // for the small things in the crates and the flowers, there are hundreds
const pen = (m, s = 1, X = 0, Yy = 0, Z = 0, far = 0) => ({
  b: (c, x, y, z, w, h, d, ry = 0, top, rx = 0, rz = 0) => m.add(G.box, c, { at: [X + x * s, Yy + (y + h / 2) * s, Z + z * s], rot: [rx, ry, rz], s: [w * s, h * s, d * s], top }),
  o: (c, x, y, z, r, top, rot) => m.add(far ? LOW : G.small, c, { at: [X + x * s, Yy + y * s, Z + z * s], s: typeof r === 'number' ? r * s : r.map(v => v * s), top, rot }),
  t: (c, x, y, z, r, h, top, rot) => m.add(far ? TUBE : G.tube, c, { at: [X + x * s, Yy + y * s, Z + z * s], s: [r * s, h * s, r * s], top, rot }),
  d: (c, x, y, z, r, h, top) => m.add(G.disc, c, { at: [X + x * s, Yy + y * s, Z + z * s], s: [r * s, h * s, r * s], top }),
  c: (c, x, y, z, r, h, top, rot) => m.add(G.cone5, c, { at: [X + x * s, Yy + y * s, Z + z * s], s: [r * s, h * s, r * s], top, rot }),
  g: (c, x, y, z, r, rot) => m.add(far ? RING : G.ring, c, { at: [X + x * s, Yy + y * s, Z + z * s], s: r * s, rot }),
});
const pile = (n, f) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .3) / n) * .27; f(cos(a) * r, sin(a) * r, i, a); } };
const bowl = (p, c) => { p.d(c, 0, .06, 0, .2, .12); p.d(c, 0, .17, 0, .33, .14); };

// ---------- every ingredient, step by step. The middle of the bottom is 0,0,0, and it is about .6 wide ----------
const FOOD = {
  pine: [p => { p.o('#eba52b', 0, .26, 0, [.21, .29, .21], '#ffcf4a'); for (let i = 0; i < 16; i++) p.o('#c97f1e', cos(i * 2.4) * .19, .1 + i * .022, sin(i * 2.4) * .19, .035); for (let i = 0; i < 7; i++) p.c('#3f9a4a', cos(i * .9) * .07, .64, sin(i * .9) * .07, .06, .32, '#8fdc6a', [sin(i * .9) * .5, 0, -cos(i * .9) * .5]); },
    p => pile(8, (x, z, i, a) => p.b('#ffd23f', x, .02 + (i % 3) * .07, z, .17, .1, .14, a, '#ffe98a'))],
  papaya: [p => { p.o('#ff9d3a', 0, .2, 0, [.21, .2, .32], '#ffc14f'); p.o('#7fc04a', 0, .24, -.24, [.11, .11, .1]); p.t('#7a5a2e', 0, .24, -.36, .025, .1, 0, [PI / 2, 0, 0]); },
    p => pile(8, (x, z, i, a) => p.b('#ff7a45', x, .02 + (i % 3) * .07, z, .16, .1, .13, a, '#ffa56e'))],
  rice: [p => { p.d('#f4e3c4', 0, .15, 0, .25, .3, '#fff6e2'); p.o('#fff6e2', 0, .3, 0, [.24, .1, .24], '#ffffff'); p.b('#e8506a', 0, .08, .22, .22, .14, .06); p.t('#d9c09a', 0, .39, 0, .06, .08); }, p => { p.o('#ffffff', 0, .11, 0, [.29, .2, .29], '#ffffff'); pile(12, (x, z, i) => p.o('#f1efe8', x * .9, .22 - Math.hypot(x, z) * .3, z * .9, [.05, .03, .03], '#ffffff', [0, i, 0])); }],
  ahi: [p => { p.b('#d92e4c', 0, .02, 0, .56, .2, .34, .15, '#ff5f74'); for (let i = 0; i < 4; i++) p.b('#ff9aa6', -.18 + i * .12, .215, .02, .02, .015, .28, .3); p.b('#5a6f8f', 0, .02, -.19, .5, .17, .03, .15); }, p => pile(9, (x, z, i, a) => p.b('#e23350', x, .02 + (i % 3) * .08, z, .14, .13, .14, a, '#ff6a7e'))],
  loaf: [p => { p.b('#2f6fd0', 0, .02, 0, .5, .3, .3, .1, '#4f90ee'); p.b('#ffd23f', 0, .1, .005, .51, .1, .305, .1); p.b('#c9d2de', 0, .32, 0, .48, .03, .28, .1); }, p => { for (let i = 0; i < 4; i++) p.b('#ff9d9a', -.16 + i * .1, .03, 0, .06, .24, .3, .1, '#ffbcb5', 0, -.35); }, p => { for (let i = 0; i < 3; i++) { p.b('#d9604f', -.13 + i * .13, .03 + i * .04, 0, .22, .06, .34, .12, '#f08a6a'); p.b('#8a3428', -.13 + i * .13, .09 + i * .04, .06, .22, .012, .03, .12); p.b('#8a3428', -.13 + i * .13, .09 + i * .04, -.06, .22, .012, .03, .12); } }],
  nori: [p => { for (let i = 0; i < 4; i++) p.b(i % 2 ? '#1f4a3a' : '#2a5e48', i * .02, .02 + i * .025, i * .015, .46, .02, .4, i * .12, '#3a7a5e'); }],
  patty: [p => { p.d('#d9667a', 0, .08, 0, .26, .13, '#f08a98'); pile(8, (x, z) => p.o('#ffd0d0', x * .8, .145, z * .8, .025)); }, p => { p.d('#7a452c', 0, .08, 0, .26, .13, '#9c5f3a'); for (let i = -1; i < 2; i++) p.b('#4f2a1c', i * .13, .14, 0, .035, .015, .42, .3); }],
  gravy: [p => { p.o('#fffaf0', 0, .16, 0, [.2, .15, .28], '#ffffff'); p.o('#8a4f2a', 0, .24, 0, [.16, .07, .23], '#a9683a'); p.c('#fffaf0', 0, .23, .3, .07, .16, 0, [1.3, 0, 0]); p.g('#fffaf0', 0, .2, -.3, .09, [0, PI / 2, 0]); }],
  shrimp: [p => pile(5, (x, z, i, a) => { for (let k = 0; k < 4; k++) p.o('#8fa9b8', x + cos(a + k * .7) * .1, .08 + k * .02, z + sin(a + k * .7) * .1, .065 - k * .008, '#c9dbe4'); }), p => { pile(5, (x, z, i, a) => { for (let k = 0; k < 4; k++) p.o('#ff7a4a', x + cos(a + k * .7) * .1, .08 + k * .02, z + sin(a + k * .7) * .1, .07 - k * .008, '#ffb48a'); p.c('#ff5a3c', x + cos(a + 2.9) * .12, .15, z + sin(a + 2.9) * .12, .05, .1); }); pile(7, (x, z) => p.o('#fff2c4', x, .19, z, .025)); }],
  greens: [p => { for (let i = 0; i < 7; i++) { const a = i * .9; p.o(i % 2 ? '#4fb04a' : '#6cc95a', cos(a) * .13, .22, sin(a) * .13, [.11, .24, .11], '#b5ec7a', [sin(a) * .45, 0, -cos(a) * .45]); } p.t('#eaf6d4', 0, .07, 0, .09, .14); }, p => pile(14, (x, z, i, a) => p.b(i % 3 ? '#4fb04a' : '#a5e07a', x, .02 + (i % 4) * .045, z, .13, .04, .06, a, '#c4f08a'))],
  noodles: [p => { for (let i = 0; i < 9; i++) p.o('#f4d98a', cos(i * .7) * .14, .1 + (i % 2) * .05, sin(i * .7) * .14, [.13, .07, .1], '#fff0b8', [0, i, 0]); }, p => { bowl(p, '#e8506a'); p.d('#f0b95a', 0, .235, 0, .3, .02); for (let i = 0; i < 6; i++) p.g('#ffe9a0', cos(i * 1.05) * .1, .26, sin(i * 1.05) * .1, .09, [PI / 2, 0, i]); }],
  cake: [p => { p.t('#ff8fb8', 0, .15, 0, .15, .54, 0, [PI / 2, 0, 0]); for (const k of [-1, 1]) p.t('#ffffff', 0, .15, k * .275, .13, .02, 0, [PI / 2, 0, 0]); }, p => pile(5, (x, z, i) => { p.d('#ff8fb8', x, .05 + i * .035, z, .13, .035); p.d('#ffffff', x, .055 + i * .035, z, .11, .035); p.d('#ff8fb8', x, .06 + i * .035, z, .04, .035); })],
  dough: [p => pile(3, (x, z, i) => p.o('#fbeecb', x * 1.1, .12, z * 1.1, [.17, .13, .17], '#fff8e4')), p => pile(4, (x, z, i) => p.o('#d98a3a', x * 1.1, .12 + (i === 3 ? .13 : 0), z * 1.1, [.16, .13, .16], '#f4b45a'))],
  sugar: [p => { p.t('#cfe6ea', 0, .16, 0, .17, .3, '#eefafc'); p.t('#ffffff', 0, .13, 0, .175, .2); p.t('#ff8a6a', 0, .33, 0, .18, .06); p.o('#ffffff', .22, .04, .14, [.1, .05, .1]); }],
  pork: [p => { p.o('#f08a94', 0, .18, 0, [.31, .19, .24], '#ffb8b8'); p.b('#fff2ea', 0, .32, 0, .4, .06, .22, .2, '#ffffff'); p.t('#fff6e6', .3, .2, 0, .045, .2, 0, [0, 0, PI / 2]); }, p => pile(13, (x, z, i, a) => p.b(i % 3 ? '#b9694a' : '#d98f66', x, .02 + (i % 4) * .055, z, .19, .06, .07, a, '#e8a57a'))],
  cabbage: [p => { p.o('#8fcf6a', 0, .23, 0, [.26, .23, .26], '#d9f4a8'); for (let i = 0; i < 5; i++) p.o('#a5dc7a', cos(i * 1.26) * .17, .17, sin(i * 1.26) * .17, [.13, .18, .13], '#e8fac4'); }, p => pile(14, (x, z, i, a) => p.b(i % 3 ? '#c4ec9a' : '#eefad4', x, .02 + (i % 4) * .045, z, .17, .035, .045, a, '#f4ffe0'))],
  lau: [p => { p.b('#4f9a4a', 0, .02, 0, .4, .24, .4, .2, '#7fca5a'); p.b('#e8d8a4', 0, .025, 0, .42, .245, .05, .2); p.b('#e8d8a4', 0, .025, 0, .05, .245, .42, .2); p.o('#e8d8a4', 0, .29, 0, .06); }, p => { p.b('#35633a', 0, .02, 0, .42, .2, .42, .2, '#4f8a4a'); p.b('#1f4428', .06, .21, .04, .26, .03, .2, .5, '#3a6a40'); p.b('#e8a57a', .1, .22, .08, .16, .06, .1, .5, '#ffc49a'); p.b('#e8d8a4', -.12, .025, 0, .04, .2, .43, .2); }],
  kalo: [p => { p.o('#8a6248', 0, .2, 0, [.21, .22, .21], '#a97f62'); for (let i = 0; i < 3; i++) p.g('#6b4a36', 0, .12 + i * .09, 0, .17, [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) p.t('#c98fb0', (i - 1) * .06, .48, 0, .025, .18, '#7fc05a'); }, p => pile(4, (x, z, i, a) => p.b('#c9a9d4', x * 1.1, .02 + (i === 3 ? .16 : 0), z * 1.1, .2, .16, .2, a, '#e4d0ea')), p => { p.d('#a9713f', 0, .08, 0, .23, .14); p.d('#c98f57', 0, .17, 0, .31, .1); p.o('#a583bd', 0, .2, 0, [.27, .09, .27], '#c9aede'); p.g('#d4bfe4', .03, .28, .02, .08, [PI / 2, 0, 0]); }],
};
// Finished dishes on their plate. This is also the picture on the order
const ON = (p, id, step, x, z, s, y = .08) => FOOD[id][step ?? ING[id].steps.length](pen(p.raw, s, x, y, z));
const plate = p => { p.d('#dfe9ee', 0, .025, 0, .34, .04); p.d('#ffffff', 0, .045, 0, .46, .035); p.d('#e6f0f2', 0, .066, 0, .34, .01); }, leaf = p => { for (let i = -2; i < 3; i++) p.o('#4fae4a', 0, .07, i * .09, [.42 - Math.abs(i) * .06, .015, .08], '#7fd05f'); }, deep = (p, c) => { p.d(c, 0, .08, 0, .24, .14); p.d(c, 0, .19, 0, .42, .14); };
const MADE = {
  fruit(p) { p.d('#ffcf4a', 0, .09, 0, .28, .14); p.d('#eba52b', 0, .19, 0, .43, .12); pile(14, (x, z, i, a) => p.b(i % 2 ? '#ffd23f' : '#ff7a45', x * 1.25, .22 + (i % 4) * .06, z * 1.25, .16, .12, .14, a, i % 2 ? '#fff09a' : '#ffa56e')); p.o('#5fbf4a', .1, .5, .05, [.09, .02, .05]); },
  poke(p) { deep(p, '#2f8f9a'); p.o('#ffffff', 0, .22, 0, [.37, .12, .37]); pile(12, (x, z, i, a) => p.b('#e23350', x * .85, .28 + (i % 3) * .06, z * .85, .13, .12, .13, a, '#ff6a7e')); pile(7, (x, z, i) => p.g('#7fd05f', x * 1.1, .48 - Math.hypot(x, z) * .5, z * 1.1, .035, [1.2, i, 0])); },
  musubi(p) { plate(p); for (const [x, z, a] of [[-.13, -.08, .3], [.13, .1, .3]]) { p.b('#ffffff', x, .08, z, .42, .16, .24, a, '#ffffff'); p.b('#d9604f', x, .24, z, .42, .07, .24, a, '#f08a6a'); p.b('#1f4a3a', x, .075, z, .14, .245, .255, a, '#2f6a52'); } },
  loco(p) { deep(p, '#ff8a6a'); p.o('#ffffff', 0, .22, 0, [.37, .12, .37]); p.d('#7a452c', 0, .36, 0, .27, .1, '#9c5f3a'); p.o('#8a4f2a', .02, .42, .02, [.23, .05, .22], '#b0703c'); for (const a of [0, 1.6, 3, 4.4]) p.o('#8a4f2a', cos(a) * .25, .34, sin(a) * .25, [.07, .06, .07], '#a9683a'); p.o('#5fbf4a', .08, .48, 0, [.05, .015, .05]); },
  shrimp(p) { plate(p); ON(p, 'rice', 1, -.18, -.1, .75); ON(p, 'shrimp', 1, .14, .04, .9); ON(p, 'greens', 1, -.12, .25, .5); p.o('#ffe45a', .3, .13, -.2, [.09, .05, .07]); },
  saimin(p) { deep(p, '#e8506a'); p.d('#f0c06a', 0, .26, 0, .38, .02); for (let i = 0; i < 9; i++) p.g('#fff0b0', cos(i * .7) * .17, .28, sin(i * .7) * .17, .1, [PI / 2, 0, i]); for (const [x, z] of [[-.12, .14], [.1, .2], [-.02, -.02]]) { p.d('#ff8fb8', x, .33, z, .1, .04); p.d('#ffffff', x, .335, z, .075, .04); } pile(7, (x, z, i, a) => p.b('#4fb04a', x * .6 + .1, .32, z * .6 - .16, .12, .04, .05, a, '#a5e07a')); stick(p.raw, [.1, .3, -.3], [.62, .5, -.1], .018, '#a9713f', G.tube); },
  malasada(p) { p.b('#ff9ac0', 0, .02, 0, .8, .1, .62, 0, '#ffc4da'); pile(5, (x, z, i) => { const y = .2 + (i === 0 ? .17 : 0), X = i ? x * 1.1 : 0, Z = i ? z * .9 : 0; p.o('#d98a3a', X, y, Z, [.17, .13, .17], '#f7bd62'); for (let k = 0; k < 9; k++) p.o('#ffffff', X + cos(k * 2.4) * .1, y + .1, Z + sin(k * 2.4) * .1, .022); }); },
  kalua(p) { plate(p); leaf(p); ON(p, 'pork', 1, .1, -.12, .85); ON(p, 'cabbage', 1, .1, .2, .55); ON(p, 'rice', 1, -.25, .04, .6); },
  laulau(p) { p.d(KOA, 0, .04, 0, .47, .07, KOA2); leaf(p); ON(p, 'lau', 1, -.16, .02, .85); ON(p, 'kalo', 2, .23, .04, .62); },
  luau(p) { p.d(KOA, 0, .04, 0, .52, .07, KOA2); leaf(p); ON(p, 'pork', 1, -.18, -.2, .65); ON(p, 'lau', 1, .2, -.18, .6); ON(p, 'kalo', 2, .2, .2, .55); ON(p, 'pine', 1, -.2, .2, .6); for (let i = 0; i < 5; i++) p.o('#ff5f8a', cos(i * 1.257) * .06, .32, sin(i * 1.257) * .06, [.06, .02, .06]); p.o('#ffd23f', 0, .34, 0, .035); },
};
const SPOTS = [[0, 0], [-.17, .04], [.17, .05], [0, -.18], [0, .2]];
const tools = m => Object.assign(pen(m), { raw: m });
export function drawItem(m, i) {
  const p = tools(m); if (i.startsWith('clean')) { for (let k = 0; k < +i.split(':')[1]; k++) p.d(k % 2 ? '#dfe9ee' : '#ffffff', 0, .03 + k * .05, 0, .42, .035); return; } if (i.startsWith('dirty')) { const n = +i.split(':')[1] || 1; for (let k = 0; k < Math.min(5, n); k++) { p.d('#c9d4d8', 0, .03 + k * .07, 0, .4, .035); p.d('#eef2f0', 0, .05 + k * .07, 0, .45, .03); } const y = .07 + (Math.min(5, n) - 1) * .07; pile(6, (x, z, k) => p.o(k % 2 ? '#8a4f2a' : '#d9a05a', x, y, z, [.06, .015, .05])); return; }
  if (isPlate(i)) { const d = dishOf(i); if (d) return MADE[d](p); plate(p); const l = onPlate(i); l.forEach((q, k) => { const [x, z] = l.length > 1 ? SPOTS[k + 1] : SPOTS[0]; ON(p, q, null, x, z, l.length > 1 ? .72 : .95, .07); }); return; }
  const [id, st] = i.split(':'), n = st === 'x' ? 0 : +st; FOOD[id][Math.min(n, FOOD[id].length - 1)](p); if (st === 'x') for (let k = 0; k < m.c.length; k += 3) { const v = (m.c[k] + m.c[k + 1] + m.c[k + 2]) / 3; m.c[k] = .03 + v * .06; m.c[k + 1] = .025 + v * .05; m.c[k + 2] = .03 + v * .05; }
}
const geos = new Map();
export function itemMesh(i) { let g = geos.get(i); if (!g) { const m = new Mesher(); drawItem(m, i); g = m.geometry(); if (geos.size > 160) geos.clear(); geos.set(i, g); } const o = new THREE.Mesh(g, SOFT); o.userData.shared = 1; return o; }
export const COOK_PICS = { ...Object.fromEntries(Object.keys(DISHES).map(d => ['dish:' + d, m => MADE[d](tools(m))])), ...Object.fromEntries(Object.keys(ING).map(i => ['ing:' + i, m => FOOD[i][0](pen(m))])) };

// ---------- the counters ----------
export const TOP = .86, HOTTOP = { pot: 1.02, grill: .98, fry: 1.0, imu: .62 }; // how high things lie
export const topOf = S => S.k === 'K' ? HOTTOP[S.hot] : S.k === 'S' ? .8 : S.k === 'B' ? .93 : TOP;
export function buildCounters(s) { // one thing to draw, however many counters there are
  const m = new Mesher(), l = stations(s), solids = [];
  for (const S of l) {
    const { x, z, k } = S, p = pen(m, 1, x, 0, z), wide = k === 'W' ? 2.5 : CELL; solids.push([x, z, wide / 2, CELL / 2, 0, k === 'T' ? 1.6 : .9]);
    if (k === 'W') { p.b('#e9c48f', 0, 0, 0, 2.5, .76, 1); for (let i = 0; i < 10; i++) p.t(i % 2 ? '#f0d29c' : '#d9ae72', -1.125 + i * .25, .38, .5, .115, .74); p.b(KOA, 0, .74, 0, 2.52, .12, 1.24, 0, KOA2); for (let i = -2; i < 3; i++) p.o('#4fae4a', 0, .865, i * .1, [.52 - Math.abs(i) * .07, .012, .085], '#8fdc6a'); continue; }
    if (k === 'T') { p.t('#4a7f8a', 0, .3, 0, .56, .6, '#6fa9b0'); p.d('#5b3a2a', 0, .6, 0, .5, .04); stick(m, [x, .6, z], [x + .1, 1.1, z], .08, '#8a6248', G.tube); for (let i = 0; i < 7; i++) p.o(i % 2 ? '#3f9a50' : '#5fbf5a', cos(i * .9) * .3, 1.2 + (i % 3) * .12, sin(i * .9) * .3, [.27, .2, .27], '#a5e07a'); for (let i = 0; i < 8; i++) p.o(i % 2 ? '#ff5f8a' : '#ffffff', cos(i * .785) * .42, 1.36 + (i % 2) * .12, sin(i * .785) * .42, .08, '#ffd23f'); continue; }
    if (k === 'K' && S.hot === 'imu') { p.b('#d9b98a', 0, 0, 0, 1.25, .3, 1.25, 0, '#e8cfa4'); for (let i = 0; i < 11; i++) m.add(G.rock, i % 2 ? '#7a7380' : '#928a98', { at: [x + cos(i * .571) * .5, .36, z + sin(i * .571) * .5], rot: [i, i, 0], s: [.17, .15, .17], top: '#b9b0be' }); p.d('#4a2f28', 0, .34, 0, .42, .08); pile(6, (a, b, i) => p.o(i % 2 ? '#ff7a2e' : '#ffb347', a * .9, .39, b * .9, .06)); for (let i = 0; i < 6; i++) p.o('#4fae4a', cos(i * 1.05) * .2, .46, sin(i * 1.05) * .2, [.26, .02, .1], '#7fd05f', [0, -i * 1.05, .1]); continue; }
    const body = { C: '#ffb27a', K: '#57606e', B: '#ffd98a', P: '#8fdcd4', S: '#7fc4e4', X: '#9fd87a', '#': '#ffe4b8' }[k]; p.b(body, 0, 0, 0, CELL - .02, .74, CELL - .02, 0); p.b('#ffffff', 0, .1, CELL / 2, CELL - .2, .5, .02, 0); p.b(body, 0, .16, CELL / 2 + .008, CELL - .34, .38, .02, 0); p.b(k === 'K' ? '#3a414d' : '#e8d9c2', 0, .74, 0, CELL, .12, CELL, 0, k === 'K' ? '#4a5260' : '#f3e7d4');
    if (k === 'C') { p.b(KOA, 0, .84, 0, 1.08, .1, 1.08, 0); for (const q of [-1, 1]) { p.b(KOA2, q * .52, .86, 0, .07, .24, 1.1, 0, '#f0cf9a'); p.b(KOA2, 0, .86, q * .52, 1.1, .24, .07, 0, '#f0cf9a'); } for (const [a, b, ry] of [[-.24, -.24, .4], [.25, -.18, 1.8], [-.2, .24, 3.1], [.24, .27, 5]]) { const q = new Mesher(); FOOD[S.ing][0](pen(q, 1, 0, 0, 0, 1)); const g = q.geometry(), c = g.attributes.color; g.rotateY(ry).scale(.86, .86, .86).translate(x + a, .94, z + b); const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { m.p.push(P.getX(i), P.getY(i), P.getZ(i)); m.n.push(N.getX(i), N.getY(i), N.getZ(i)); m.c.push(c.getX(i), c.getY(i), c.getZ(i)); } g.dispose(); } }
    if (k === 'B') { p.b(KOA, 0, .86, 0, .95, .07, .74, 0, KOA2); p.b('#dfe8ee', .52, .87, .05, .07, .02, .36, 0, '#ffffff'); p.b('#e8506a', .52, .87, .32, .08, .04, .2, 0); }
    if (k === 'P') p.b('#4fb0a8', 0, .86, 0, .98, .015, .98); // the plates on it are counted
    if (k === 'S') { p.b('#5a8fae', 0, .845, 0, .98, .03, .98, 0); p.b('#4fc4e8', 0, .855, 0, .86, .03, .86, 0, '#8fe4f4'); p.t('#c9d2de', 0, 1.08, -.5, .05, .44); p.t('#c9d2de', 0, 1.28, -.36, .045, .3, 0, [PI / 2, 0, 0]); for (const [a, b] of [[-.25, .2], [.2, .26], [.28, -.1]]) p.o('#ffffff', a, .89, b, .09); }
    if (k === 'X') { p.t('#4f9a4a', 0, .9, 0, .46, .16, '#6fbf5a'); p.d('#2f4a30', 0, .985, 0, .4, .02); pile(5, (a, b, i) => p.o(['#8a4f2a', '#c4ec9a', '#ffcf4a'][i % 3], a, 1, b, .08)); }
    if (k === 'K' && S.hot === 'pot') { p.g('#ff8a4a', 0, .87, 0, .34, [PI / 2, 0, 0]); p.t('#d4dbe4', 0, 1, 0, .44, .28, '#eef2f6'); p.d('#5fc4e0', 0, 1.13, 0, .39, .03, '#a4e4f2'); for (const q of [-1, 1]) p.b('#e8506a', q * .5, 1.04, 0, .14, .06, .18, 0); }
    if (k === 'K' && S.hot === 'grill') { p.b('#e8602e', 0, .86, 0, .98, .04, .9, 0, '#ff9a3c'); for (let i = -4; i < 5; i++) p.b('#23262e', i * .115, .9, 0, .035, .05, .98, 0); p.b('#23262e', 0, .89, .46, 1.04, .06, .05, 0); p.b('#23262e', 0, .89, -.46, 1.04, .06, .05, 0); }
    if (k === 'K' && S.hot === 'fry') { p.b('#c9d2de', 0, .86, 0, .98, .16, .9, 0, '#e4e9ef'); p.b('#f4b53a', 0, .97, 0, .8, .055, .72, 0, '#ffd96a'); for (const [a, b] of [[-.25, .15], [.2, -.2], [.28, .2], [-.1, -.24]]) p.o('#fff3c4', a, 1.03, b, .05); p.b('#23262e', .3, 1, .52, .1, .06, .36, 0); }
  }
  const o = m.mesh(SOFT); o.castShadow = false; o.receiveShadow = true; return { mesh: o, solids };
}

// ---------- the open kitchen by the bay ----------
const palm = (m, x, z, s, a) => { let P = [x, 0, z]; for (let i = 1; i < 5; i++) { const q = [x + cos(a) * i * i * .09 * s, i * 1.05 * s, z + sin(a) * i * i * .09 * s]; stick(m, P, q, .17 * s, i % 2 ? '#b58a5e' : '#a87c52', G.tube); P = q; } for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) { const b = i * .785, r = (.35 + k * .5) * s; m.add(G.small, i % 2 ? '#3f9f56' : '#57b85c', { top: '#a6e383', at: [P[0] + cos(b) * r, P[1] + (.22 + k * .1 - k * k * .13) * s, P[2] + sin(b) * r], rot: [0, -b, .3 - k * .34], s: [.36 * s, .04, (.22 - k * .035) * s] }); } };
export function grillShell(s) { // instead of walls and a ceiling: a tiled floor, a lānai for the guests, sand, the bay and a garden
  s.add(G.box, '#86cf6a', { at: [0, -.32, 4], s: [90, .3, 26] }); s.add(G.box, '#ffe9bf', { at: [0, -.3, -9], s: [90, .3, 5] }); s.add(G.box, '#fff3d6', { at: [0, -.28, -10.9], s: [90, .28, 1.2] });
  for (const [z, d, c] of [[-13, 4, '#9ff0e6'], [-16, 5, '#5fdcdc'], [-22, 9, '#2fbcd4'], [-40, 30, '#1f9ac4']]) s.add(G.box, c, { at: [0, -.36, z], s: [90, .3, d] });
  s.add(G.box, '#c99a66', { at: [0, -.17, 0], s: [12.7, .3, 11.4] }); for (let j = 0; j < 8; j++) for (let i = 0; i < 10; i++) s.add(G.box, (i + j) % 2 ? '#c4ebe4' : '#fff8ea', { at: [(i - 4.5) * CELL, -.02, -3.15 + j * CELL], s: [CELL, .04, CELL] });
  s.add(G.box, '#dba96c', { at: [0, -.12, -6.35], s: [13.4, .24, 2.9] }); for (let i = 0; i < 9; i++) s.add(G.box, i % 2 ? '#e8bc82' : '#f0c993', { at: [0, .012, -5.05 - i * .31], s: [13.4, .02, .285] });
  for (let i = 0; i < 6; i++) s.add(G.disc, i % 2 ? '#d9cdb8' : '#c9bca6', { at: [(i % 2 - .5) * .5, -.14, 6.5 + i * 1.1], s: [.7, .06, .5] });
}
export function grillRoom(q) { // what grows and hangs around it. The counters come later, they change from shift to shift
  const m = new Mesher(), r = q.r, add = m.add.bind(m); q.still = 1; m.add = (g, ...o) => add(g === G.small ? LOW : g, ...o);
  for (const k of [-1, 1]) { for (let i = 0; i < 8; i++) { const z = -4 + i * 1.32; m.add(G.blob, i % 2 ? '#4aa552' : '#5cb85a', { top: '#a6e07a', at: [k * 6.75, .2, z], s: [.62, .62, .8] }); for (let j = 0; j < 4; j++) { const a = r() * 6.3, c = ['#ff5f7a', '#ffffff', '#ffd23f', '#ff8ac0'][(i + j) % 4]; m.add(G.small, c, { at: [k * 6.75 + cos(a) * .42, .66 + r() * .15, z + sin(a) * .5], s: [.13, .07, .13] }); m.add(G.small, '#ffe45a', { at: [k * 6.75 + cos(a) * .42, .74 + r() * .1, z + sin(a) * .5], s: .04 }); } } palm(m, k * 9.4, -7.6, 1, k > 0 ? 2.4 : .6); palm(m, k * 12.5, -2, .9, k > 0 ? 3 : .1); palm(m, k * 11, 4.6, .8, k > 0 ? 3.6 : -.5); }
  for (const k of [-1, 1]) { stick(m, [k * 6.3, -.1, -7.6], [k * 6.3, 2.5, -7.6], .08, KOA, G.tube); m.add(G.cone, '#ff7a2e', { at: [k * 6.3, 2.75, -7.6], s: [.12, .5, .12], top: '#ffe45a' }); }
  for (let i = 0; i <= 14; i++) { const t = i / 14, x = -6.3 + t * 12.6, y = 2.45 - sin(t * PI) * .6; if (i < 14) stick(m, [x, y, -7.6], [x + .9, 2.45 - sin((i + 1) / 14 * PI) * .6, -7.6], .018, '#fff6e6', G.tube); m.add(G.small, ['#ffd23f', '#ff8a6a', '#8fe0d4', '#ff9ac0'][i % 4], { at: [x, y - .14, -7.6], s: [.14, .17, .14], top: '#fffbe0' }); }
  for (const x of SEATS) { m.add(G.tube, '#ff8f7d', { at: [x, .16, SEAT_Z], s: [.1, .32, .1] }); m.add(G.disc, '#ffd23f', { at: [x, .34, SEAT_Z], s: [.42, .1, .42], top: '#ffe98a' }); }
  for (const [x, z, c] of [[-10.6, -9.4, '#ff6f7f'], [10.4, -9.7, '#ffd23f']]) { m.add(G.box, c, { at: [x, -.1, z], rot: [0, .3, 0], s: [1.3, .06, 2.2] }); stick(m, [x + 1.2, -.1, z], [x + 1.3, 2, z], .05, '#ffffff', G.tube); m.add(G.cone, c, { at: [x + 1.3, 2.1, z], s: [1.5, .6, 1.5], top: '#ffffff' }); }
  for (let i = 0; i < 26; i++) { const x = (r() - .5) * 34, z = 7 + r() * 8; if (Math.abs(x) < 2) continue; m.add(G.small, ['#ffffff', '#ffd23f', '#ff9ac0', '#b48bff'][i % 4], { at: [x, -.1, z], s: [.12, .06, .12] }); }
  for (let i = 0; i < 7; i++) m.add(G.box, '#ffffff', { at: [-14 + i * 4.6 + (i % 2), -.2, -13.4 - (i % 3) * 1.6], s: [1.9, .03, .09] });
  const o = m.mesh(SOFT); o.castShadow = false; q.g.add(o);
}

// ---------- from the outside: a thatched roof, a counter to the bay, smoke from the imu ----------
export function grillHouse(g, m, w, X, Z, y, { addSolid, door, sign }) {
  const B = (c, x, h, z, a, b, d, top, rot) => m.add(G.box, c, { at: [X + x, y + h, Z + z], s: [a, b, d], top, rot });
  B('#fff0d4', 0, 1.5, 0, 7.6, 3.4, 5.4, '#fffaf0'); addSolid(X, Z, 3.8, 2.7, y - 1, y + 3.2); B('#ff8f6d', 0, .45, 0, 7.7, 1.1, 5.5, '#ffab8a'); B(KOA2, 0, .06, 0, 9, .2, 7.2, '#f0d29c');
  for (let i = 0; i < 4; i++) B(i % 2 ? '#c9a25c' : '#dcb970', 0, 3.4 + i * .42, 0, 9.4 - i * 1.9, .5, 7 - i * 1.6, '#e8cb86'); addSolid(X, Z, 3.4, 2.4, y + 3, y + 4.4);
  for (const [a, b] of [[-4.2, 3.1], [4.2, 3.1], [-4.2, -3.1], [4.2, -3.1]]) stick(m, [X + a, y, Z + b], [X + a, y + 3.4, Z + b], .14, KOA, G.tube); for (const k of [-2.6, 2.6]) { B('#ffffff', k, 1.75, 2.72, 1.8, 1.5, .1); B('#8fd2ee', k, 1.75, 2.76, 1.5, 1.2, .1); B('#4fae4a', k, .86, 3, 1.8, .26, .4, '#8fdc6a'); for (let i = 0; i < 5; i++) m.add(G.small, i % 2 ? '#ff5f7a' : '#ffd23f', { at: [X + k - .7 + i * .35, y + 1.04, Z + 3.05], s: .1 }); }
  B('#3fb5b0', 0, 2.95, -2.9, 6.4, .2, 1.4, '#7fdcd4', [.25, 0, 0]); B(KOA, 0, 1.1, -2.95, 6, .14, .9, KOA2); for (const x of [-2, 0, 2]) { m.add(G.disc, '#ff8f7d', { at: [X + x, y + .7, Z - 4], s: [.34, .1, .34] }); m.add(G.tube, KOA, { at: [X + x, y + .33, Z - 4], s: [.07, .7, .07] }); w.perch(X + x, y + .78, Z - 4, 0); }
  for (let i = 0; i < 9; i++) m.add(G.rock, i % 2 ? '#7a7380' : '#928a98', { at: [X + 6 + cos(i * .7) * .8, y + .12, Z + 1 + sin(i * .7) * .8], rot: [i, i, 0], s: .3 }); m.add(G.blob, '#8a5f42', { at: [X + 6, y + .12, Z + 1], s: [.75, .3, .75], top: '#4fae4a' }); for (let i = 0; i < 4; i++) m.add(G.small, '#ffffff', { at: [X + 6 + sin(i) * .2, y + .8 + i * .45, Z + 1], s: .14 + i * .06 });
  door(m, 'grill', 0); sign(g, w, 'The Hungry Nēnē', X, y + 6.1, Z); w.perch(X, y + 5.2, Z, 0); w.perch(X - 3, y + 3.95, Z + 2.6, 0); w.perch(X + 3, y + 3.95, Z + 2.6, 0);
}
// A little grill for your own nest
export function hibachi(q, x, z) { const p = pen(q.m, 1, x, 0, z); p.b('#3a414d', 0, .3, 0, 1.5, .5, .85, 0, '#57606e'); for (const a of [-.6, .6]) for (const b of [-.3, .3]) p.t('#23262e', a, .15, b, .05, .3); p.b('#ff7a2e', 0, .78, 0, 1.36, .06, .7, 0, '#ffb347'); for (let i = -5; i < 6; i++) p.b('#23262e', i * .125, .84, 0, .03, .04, .82, 0); for (const [i, a, b] of [['loaf', -.42, .05], ['shrimp', .05, 0], ['patty', .48, .04]]) { const n = FOOD[i].length - 1; FOOD[i][n](pen(q.m, .7, x + a, .88, z + b)); } q.solids.push([q.R.x + x, q.R.z + z, .75, .42, Y, Y + .88]); }
