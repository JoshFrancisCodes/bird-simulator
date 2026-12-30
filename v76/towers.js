// The four towers of Waikīkī: real floors you can fly into, with glass you see through from both sides. Only shapes and
// places here. Who lives where, the elevator ride and the rest are in homes.js
import { THREE, Mesher, G, FLOORS, stick } from './kit.js';
import { addSolid, LIDS, put, lights, sign } from './isles.js';
import { LOOK } from './look.js';
import { mkPath, alongPath } from './paths.js';

export const W = 12, D = 10.5, FH = 4.8, GAP = 2.3, BAL = 2.4, LIFT = 3.2, PI = Math.PI; // width, depth, floor to floor, half the open door, balcony, where the elevator is
// plan, from the ground up: L lobby, s somebody else's floor, h a home, P a home two floors high, - the top half of it
export const TOWERS = [
  { id: 'palm', name: 'Little Palm', x: 1545, z: 75, y: 3.6, plan: 'Lhh', c: ['#cfe6e2'], c2: '#2fa39a', tint: '#d9f2ea', boss: 'nani' },
  { id: 'sunset', name: 'Sunset House', x: 1559, z: 75, y: 3, plan: 'Lshh', c: ['#ffe9c9', '#ffd9a8', '#ffc088', '#ffa06a'], c2: '#ff7a3c', tint: '#ffe3c4', boss: 'mahina' },
  { id: 'dollar', name: 'Sand Dollar Tower', x: 1536, z: 88, y: 3, plan: 'Lshsh', c: ['#f4f1ea'], c2: '#cfc4ac', tint: '#f6ecd8', boss: 'keoni' },
  { id: 'kieki', name: 'Kiʻekiʻe Tower', x: 1573, z: 75, y: 3.5, plan: 'LsshP-', c: ['#dfeaf2'], c2: '#3f6f9f', tint: '#dbe9f6', boss: 'ikaika' },
];
// tower, floor, price, what it is
export const HOMES = [
  [0, 1, 400, 'First floor studio', 'You can smell shave ice from here. Part of an ocean view, if you lean.'], [0, 2, 600, 'Top floor studio', 'The roof garden is one flap away.'],
  [1, 2, 900, 'Third floor home', 'You look right into the towers of the Pink Hotel, and they look right back.'], [1, 3, 1300, 'Top floor home', 'Over the pink roofs and out to sea. Orange all evening.'],
  [2, 2, 1600, 'Third floor beach home', 'The whole beach under your balcony.'], [2, 4, 2200, 'Top floor beach home', 'Nothing between you and the sunset.'],
  [3, 3, 3000, 'High floor home', 'Lēʻahi on one side, the sea on the other.'], [3, 4, 4500, 'The penthouse', 'Two floors high, with a loft, and the pool right above you. The highest home in Hawaiʻi.'],
];
for (const t of TOWERS) { t.top = t.y + t.plan.length * FH; t.rooms = [...t.plan].map((k, lv) => 's-'.includes(k) ? null : { t, lv, kind: k, i: HOMES.findIndex(q => TOWERS[q[0]] === t && q[1] === lv), x: t.x, z: t.z, y: t.y + lv * FH, h: k === 'P' ? FH * 2 - .4 : FH - .4 }); }
export const ROOMS8 = HOMES.map(q => TOWERS[q[0]].rooms[q[1]]);
// The home or lobby at a spot, balcony too. Null anywhere else
export function homeAt(x, y, z) {
  if (x < 1525 || x > 1585 || y > 40 || y < 2) return null; for (const t of TOWERS) { const a = Math.abs(x - t.x), b = z - t.z; if (a > W / 2 || b < -D / 2 || b > D / 2 + BAL || y >= t.top - .5) continue; let lv = Math.floor((y - t.y + .5) / FH); if (t.plan[lv] === '-') lv--; const r = t.rooms[lv]; return r && (b < D / 2 || r.kind !== 'L') ? r : null; } return null;
}
export const towerAt = (x, z, pad = 0) => TOWERS.find(t => Math.abs(x - t.x) < W / 2 + pad && Math.abs(z - t.z) < D / 2 + pad) || null;
// The elevator stops here: [floor number, height, name]
export const stops = t => [...t.rooms.filter(Boolean).map(r => [r.lv, r.y, r.kind === 'L' ? 'Lobby' : HOMES[r.i][3], r]), [t.plan.length, t.top, t.id === 'kieki' ? 'Rooftop pool' : 'Roof', null]];
const KT = TOWERS[3];
export const POOL = { x: KT.x - 2, z: KT.z - 1.7, hx: 3.4, hz: 2.6, y: KT.top }, ZIP = {};

export const GLASS = new THREE.MeshLambertMaterial({ color: '#c4ecf6', transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
const WATER = new THREE.MeshLambertMaterial({ color: '#4fd0e6', transparent: true, opacity: .72, emissive: '#1f8fb0', emissiveIntensity: .35 });

export function buildTowers(w, g, pts) {
  const m = new Mesher(), gl = new Mesher();
  TOWERS.forEach((t, ti) => {
    const X = t.x, Z = t.z, col = lv => t.c[Math.min(lv, t.c.length - 1)], b = (c, dx, y, dz, sx, sy, sz, o) => m.add(G.box, c, { at: [X + dx, y + sy / 2, Z + dz], s: [sx, sy, sz], ...o }), pane = (dx, y, dz, sx, sy, sz) => gl.add(G.box, '#ffffff', { at: [X + dx, y + sy / 2, Z + dz], s: [sx, sy, sz] });
    const solid = (dx, dz, hx, hz, a, c) => addSolid(X + dx, Z + dz, hx, hz, a, c);
    // the foot, two steps, and the walls that go all the way up
    b(t.c2, 0, t.y - 2.6, 0, W + .6, 2.58, D + .6); solid(0, 0, W / 2 + .3, D / 2 + .3, t.y - 3, t.y); b('#efe4d2', 0, t.y - 2.6, D / 2 + 1.2, 6.4, 2.6, 2.4); solid(0, D / 2 + 1.2, 3.2, 1.2, t.y - 3, t.y); b('#e0d2ba', 0, t.y - 2.6, D / 2 + 2.9, 7.4, 2.1, 1.4); solid(0, D / 2 + 2.9, 3.7, .7, t.y - 3, t.y - .5);
    for (const k of [1, -1]) solid(k * (W / 2 + .12), 0, .42, D / 2, t.y - 1, t.top); solid(0, -D / 2 - .12, W / 2, .42, t.y - 1, t.top); // thick, so that a fast bird does not end up on the other side
    [...t.plan].forEach((k, lv) => {
      const f = t.y + lv * FH, c = col(lv), H = FH - .4; if (k !== '-') { b('#f7f1e6', 0, f - .4, 0, W + .3, .4, D + .3); b(t.c2, 0, f - .36, D / 2 + .16, W + .36, .3, .06); b(t.c2, 0, f - .36, -D / 2 - .16, W + .36, .3, .06); for (const q of [1, -1]) b(t.c2, q * (W / 2 + .16), f - .36, 0, .06, .3, D + .36); solid(0, 0, W / 2, D / 2, f - .4, f); }
      if (k === 's') { // somebody else's home: painted windows, and a balcony with towels hung out to dry
        b(c, 0, f, 0, W, H, D); solid(0, 0, W / 2, D / 2, f, f + H); for (const q of [1, -1]) for (const a of [-4.4, -1.5, 1.5, 4.4]) b('#8fd2ee', a, f + 1, q * (D / 2 + .02), 2.4, 2.5, .08); for (const q of [1, -1]) for (const a of [-3, 0, 3]) b('#8fd2ee', q * (W / 2 + .02), f + 1, a, .08, 2.3, 2.2);
        b(t.c2, 0, f - .3, D / 2 + .7, W - .6, .3, 1.4); b(c, 0, f, D / 2 + 1.35, W - .6, .8, .1, { top: '#ffffff' }); solid(0, D / 2 + .7, W / 2 - .3, .7, f - .3, f + .1); for (let i = 0; i < 3; i++) b(['#ff7fa8', '#ffd23f', '#5cc8ea', '#8fd06a'][(i + lv + ti) % 4], -3.6 + i * 3.2, f + .1, D / 2 + 1.42, .9, .72, .06); return;
      }
      const home = k !== 'L', tall = k === 'P' ? FH * 2 - .4 : H, up = k === '-' ? 0 : 1;
      // back and sides: solid behind, glass in front
      b(c, 0, f - .4, -D / 2 + .15, W, FH, .3); for (const q of [1, -1]) { b(c, q * (W / 2 - .15), f - .4, -3, .3, FH, 4.5); b(c, q * (W / 2 - .15), f, 2.25, .3, .5, 6); pane(q * (W / 2 - .15), f + .5, 2.25, .06, H - .5, 6); b(t.c2, q * (W / 2 - .15), f, D / 2 - .15, .34, FH, .34); b(t.c2, q * (W / 2 - .15), f, 2.1, .2, H, .14); b('#8fd2ee', q * (W / 2 + .02), f + 1.2, -3, .06, 1.8, 2.4); }
      b('#8fd2ee', -2.6, f + 1.2, -D / 2 - .02, 4.4, 1.8, .06);
      for (const q of [1, -1]) { const wide = W / 2 - GAP; pane(q * (GAP + wide / 2), f, D / 2 - .15, wide, H, .06); for (const a of [GAP, GAP + wide / 2]) b(t.c2, q * a, f, D / 2 - .15, .14, H, .16); if (up) solid(q * (GAP + wide / 2), D / 2 - .1, wide / 2, .36, f - .3, f + tall); }
      if (k === '-') { pane(0, f, D / 2 - .15, GAP * 2, H, .06); b(t.c2, 0, f - .1, D / 2 - .15, W, .16, .2); solid(0, D / 2 - .1, W / 2, .36, f + .3, f + H); return; }
      if (k === 'P') { // the loft, and its own low wall
        b('#e8c9a0', 0, f + FH - .35, -3.1, W - .6, .35, 4.2, { top: '#d9b07c' }); solid(0, -3.1, W / 2 - .3, 2.1, f + FH - .35, f + FH); LIDS.push([X, Z - 3.1, W / 2, 2.1, f + 2.9, f + FH - .1]); pane(0, f + FH, -1.05, W - .8, .8, .05); b('#ffffff', 0, f + FH + .8, -1.05, W - .7, .08, .1); LIDS.push([X, Z, W / 2 + .2, D / 2 + .4, f + tall - 1.7, f + tall + .1]);
      } else LIDS.push([X, Z, W / 2 + .2, D / 2 + .4, f + 2.9, f + FH - .1]);
      // the elevator door inside
      const door = (y, dz) => { b('#6f7787', LIFT, y, dz, 2, 3, .14); for (const q of [1, -1]) b('#c9d2de', LIFT + q * .44, y, dz + .06, .84, 2.75, .14); b('#ffd35c', LIFT + 1.25, y + 1.2, dz + .06, .16, .3, .1); }; door(f, -D / 2 + .36);
      pts.push(X - 2.4, f + tall - .5, Z + 1, X + 2.6, f + tall - .5, Z + 1); for (const a of [-2.4, 2.6]) { m.add(G.ball, '#ffe9a8', { at: [X + a, f + tall - .45, Z + 1], s: [.3, .16, .3] }); }
      if (!home) return lobby(t, b, solid, m, f, w);
      // kitchen along the back wall
      const kz = -D / 2 + .95, wood = ['#e6c08c', '#f2efe8', '#c9d9cf', '#8fa3b8'][ti]; b(wood, -3.3, f, kz, 3.8, .95, 1.1, { top: '#fbf7ef' }); solid(-3.3, kz, 1.9, .55, f - .2, f + .98); b('#f4f6f8', -5.35, f, kz, .95, 2.3, 1.15); solid(-5.35, kz, .5, .55, f - .2, f + 2.3); b('#c9d2de', -4.95, f + 1, kz + .6, .06, .7, .06); b(wood, -2.9, f + 2.2, kz - .3, 3.6, .9, .5); b('#3a3a44', -2.2, f + .95, kz, 1, .05, .8); m.add(G.disc, '#ff6f61', { at: [X - 2.4, f + 1.16, Z + kz], s: [.26, .3, .26] }); m.add(G.disc, '#e8e2d6', { at: [X - 2.4, f + 1.33, Z + kz], s: [.27, .05, .27] }); b('#b9c4d0', -4.05, f + .94, kz, .8, .05, .6); stick(m, [X - 4.05, f + .95, Z + kz - .4], [X - 4.05, f + 1.4, Z + kz - .3], .04, '#9aa6b4', G.tube); w.perch(X - 3.2, f + 1, Z + kz + .25, 0);
      // the balcony: glass up to your belly, and a rail to sit on
      const bz = D / 2 + BAL; b(t.c2, 0, f - .3, D / 2 + BAL / 2, W - .5, .3, BAL, { top: '#e6d6bb' }); solid(0, D / 2 + BAL / 2, W / 2 - .25, BAL / 2, f - .3, f); pane(0, f, bz - .1, W - .7, .85, .05); b('#ffffff', 0, f + .85, bz - .1, W - .5, .1, .16); for (const q of [1, -1]) { pane(q * (W / 2 - .35), f, D / 2 + BAL / 2, .05, .85, BAL); b('#ffffff', q * (W / 2 - .33), f + .85, D / 2 + BAL / 2, .14, .1, BAL); } for (const a of [-4.2, 0, 4.2]) w.perch(X + a, f + .96, Z + bz - .1, 0);
    });
    // the glass elevator up the back
    { const z = -D / 2 - 1.25, H = t.top + 3.4 - (t.y - .6); for (const p of [1, -1]) { for (const q of [1, -1]) b(t.c2, LIFT + p * 1.1, t.y - 2, z + q * 1.1, .14, H + 1.4, .14); pane(LIFT + p * 1.1, t.y - .6, z, .05, H, 2.2); pane(LIFT, t.y - .6, z - 1.1, 2.2, H, .05); } b(t.c2, LIFT, t.top + 2.8, z, 2.6, .3, 2.6); solid(LIFT, z, 1.15, 1.2, t.y - 3, t.top + 3.1); w.perch(X + LIFT, t.top + 3.11, Z + z, PI); for (let lv = 1; lv <= t.plan.length; lv++) b(t.c2, LIFT, t.y + lv * FH - .25, z - 1.12, 2.3, .16, .1); b('#6f7787', LIFT, t.top, -D / 2 - .06, 1.9, 2.7, .1); for (const q of [1, -1]) b('#c9d2de', LIFT + q * .42, t.top, -D / 2 + .02, .8, 2.5, .1); }
    // the roof
    b('#f7f1e6', 0, t.top - .42, 0, W - .1, .1, D - .1); b(t.c2, 0, t.top - .36, 0, W + .8, .38, D + .8, { top: ti === 1 ? '#ff9a5a' : '#e9dfcc' }); solid(0, 0, W / 2 + .3, D / 2 + .3, t.top - .4, t.top + .02); w.perch(X - W / 2, t.top + .1, Z + D / 2, 0); w.perch(X + W / 2, t.top + .1, Z + D / 2, 0); roof[t.id](t, b, solid, m, w, g, pts, pane); sign(g, w, t.name, X, t.top + (ti === 1 ? 5.6 : 4.6), Z);
  });
  put(g, m, FLOORS); const o = new THREE.Mesh(gl.geometry(), GLASS); o.renderOrder = 2; g.add(o);
}

function lobby(t, b, solid, m, f, w) {
  const X = t.x, Z = t.z, back = -D / 2; b(t.tint, 0, f, back + .33, W - .6, FH - .45, .06); for (const q of [1, -1]) b(t.tint, q * (W / 2 - .33), f, -3, .06, FH - .45, 4.4); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) b((i + j) % 2 ? '#f6efe2' : t.tint, -4.8 + i * 1.92, f - .01, -4 + j * 1.98, 1.92, .03, 1.98);
  b('#b98350', -3.2, f, -1.6, 3.6, 1.05, .8, { top: '#fff6e6' }); solid(-3.2, -1.6, 1.8, .4, f - .2, f + 1.05); b(t.c2, -3.2, f + .2, -1.18, 3.3, .5, .05); m.add(G.ball, '#ffc93c', { at: [X - 2, f + 1.13, Z - 1.6], s: [.13, .09, .13] }); m.add(G.taper, '#8fd4d4', { at: [X - 4.5, f + 1.3, Z - 1.6], s: [.16, .5, .16] }); for (let i = 0; i < 5; i++) m.add(G.small, ['#ff7fa8', '#ffffff', '#ffb52e'][i % 3], { at: [X - 4.5 + Math.cos(i * 1.26) * .2, f + 1.65 + (i % 2) * .12, Z - 1.6 + Math.sin(i * 1.26) * .2], s: .14 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { b(i % 2 ^ j % 2 ? '#e8b45a' : '#d99f45', W / 2 - .5, f + .9 + j * .55, -4 + i * .72, .4, .5, .66); b('#8d5c33', W / 2 - .72, f + 1.2 + j * .55, -4 + i * .72, .05, .05, .4); } // the mailboxes
  b('#ffffff', -4.2, f, 3.2, 1.2, .42, 3); b(t.c2, -4.75, f + .3, 3.2, .4, .95, 3); b(t.tint, -4.05, f + .4, 2.5, .95, .2, 1.3); b(t.tint, -4.05, f + .4, 3.9, .95, .2, 1.3); solid(-4.3, 3.2, .7, 1.5, f - .2, f + .6); w.perch(X - 4, f + .62, Z + 3.2, 1.57); m.add(G.disc, t.c2, { at: [X, f + .03, Z + 1.4], s: [1.9, .05, 1.9] }); m.add(G.disc, '#fff6e6', { at: [X, f + .05, Z + 1.4], s: [1.5, .05, 1.5] });
  pot(m, X + 4.9, f, Z + 4, 1.3); pot(m, X - 5, f, Z - 4.3, 1.2);
}
export function pot(m, x, y, z, s = 1, c = '#ffffff') { m.add(G.taper, c, { at: [x, y + .3 * s, z], rot: [PI, 0, 0], s: [.36 * s, .6 * s, .36 * s] }); for (let i = 0; i < 9; i++) { const a = i * 2.4; m.add(G.small, '#3f9a4f', { top: '#9adf6a', at: [x + Math.cos(a) * .42 * s, y + (.95 + (i % 4) * .22) * s, z + Math.sin(a) * .42 * s], rot: [0, -a, .5], s: [.5 * s, .04, .17 * s] }); } }
const shade = (m, w, x, y, z, c) => { stick(m, [x, y, z], [x, y + 2.5, z], .05, '#f4efe6', G.tube); for (let i = 0; i < 8; i++) m.add(G.cone5, i % 2 ? c : '#ffffff', { at: [x + Math.cos(i * .785) * .8, y + 2.45, z + Math.sin(i * .785) * .8], rot: [0, -i * .785, -.22], s: [.85, .24, .5] }); w.perch(x, y + 2.7, z, 0); };
const roof = {
  palm(t, b, solid, m, w, g, pts) { const y = t.top; for (const [x, z] of [[-3.4, -3], [-3.4, 0], [-3.4, 3]]) { b('#8d5c33', x, y, z, 3.4, .7, 1.5, { top: '#5a3a26' }); solid(x, z, 1.7, .75, y - .2, y + .7); for (let i = 0; i < 5; i++) m.add(z ? G.cone5 : G.ball, z ? '#5fb85a' : ['#e8483c', '#ff9a3c'][i % 2], { at: [t.x + x - 1.3 + i * .65, y + .95, t.z + z + (i % 2 ? .25 : -.25)], s: z ? [.24, .7, .24] : .2, top: z ? '#b6ef7a' : '#ffd0a0' }); } for (let i = 0; i < 9; i++) { const k = i / 8, X = t.x - 5 + k * 10, Y = y + 3 - Math.sin(k * PI) * .7; m.add(G.small, '#ffe9a8', { at: [X, Y, t.z + 4.4], s: .11 }); pts.push(X, Y, t.z + 4.4); } for (const q of [-5, 5]) stick(m, [t.x + q, y, t.z + 4.4], [t.x + q, y + 3.1, t.z + 4.4], .06, '#8d5c33', G.tube); b('#c98f57', 2.6, y, 2, 2.6, .5, .9); solid(2.6, 2, 1.3, .45, y - .1, y + .5); w.perch(t.x + 2.6, y + .52, t.z + 2, 0); },
  sunset(t, b, solid, m, w) { const y = t.top; for (let i = 0; i < 9; i++) { const a = i / 8 * PI; m.add(G.cone5, i % 2 ? '#ffd23f' : '#ff9a3c', { at: [t.x - 1.6 + Math.cos(a) * 3, y + .2 + Math.sin(a) * 3, t.z - 4.4], rot: [0, 0, a - PI / 2], s: [.42, 1.5, .16] }); } m.add(new THREE.SphereGeometry(1, 16, 8, 0, 2 * PI, 0, PI / 2), '#ff7a3c', { at: [t.x - 1.6, y, t.z - 4.4], s: [2.1, 2.2, .3], top: '#ffd23f' }); w.perch(t.x - 1.6, y + 2.22, t.z - 4.4, 0); shade(m, w, t.x + 3.4, y, t.z + 2.6, '#ff7a3c'); },
  dollar(t, b, solid, m, w) { const y = t.top; m.add(G.disc, '#fffaf0', { at: [t.x - 1.4, y + 2.3, t.z - 4.2], rot: [PI / 2, 0, 0], s: [2.2, .3, 2.2] }); for (let i = 0; i < 5; i++) { const a = i * 1.257 + PI / 2; m.add(G.ball, '#d9c9a8', { at: [t.x - 1.4 + Math.cos(a) * .95, y + 2.3 + Math.sin(a) * .95, t.z - 4.03], rot: [0, 0, a], s: [.62, .24, .06] }); } w.perch(t.x - 1.4, y + 4.5, t.z - 4.2, 0); // and the laundry of the whole house
    for (const z of [0, 3]) { for (const q of [-4.6, 3]) stick(m, [t.x + q, y, t.z + z], [t.x + q, y + 2.2, t.z + z], .06, '#8d8d98', G.tube); stick(m, [t.x - 4.6, y + 2.1, t.z + z], [t.x + 3, y + 2.1, t.z + z], .02, '#5b5b66', G.tube); for (let i = 0; i < 6; i++) b(['#ff8fa8', '#ffffff', '#ffd23f', '#7fc4ff', '#b7e08a', '#d9c2ff'][(i + z) % 6], -4 + i * 1.2, y + 1 + (i % 2) * .3, z, .85, 1.05 - (i % 2) * .3, .05); w.perch(t.x - .8, y + 2.13, t.z + z, 0); } },
  kieki(t, b, solid, m, w, g, pts) {
    const y = t.top, { x, z, hx, hz } = POOL, dx = x - t.x, dz = z - t.z; b('#fff6e6', dx, y, dz, hx * 2, .32, hz * 2, { top: '#4fc4da' }); solid(dx, dz, hx, hz, y - .2, y + .33); for (const q of [1, -1]) { b('#fff6e6', dx + q * (hx + .15), y, dz, .4, .95, hz * 2 + .7, { top: '#3f9fc0' }); solid(dx + q * (hx + .15), dz, .2, hz + .35, y - .2, y + .95); b('#fff6e6', dx, y, dz + q * (hz + .15), hx * 2 + .7, .95, .4, { top: '#3f9fc0' }); solid(dx, dz + q * (hz + .15), hx + .35, .2, y - .2, y + .95); }
    const s = new THREE.Mesh(new THREE.PlaneGeometry(hx * 2, hz * 2, 10, 8).rotateX(-PI / 2), WATER); s.position.set(x, y + .8, z); s.renderOrder = 1; g.add(s); const p = s.geometry.attributes.position; w.movers.push(T => { if (!g.visible) return; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 2 + T * 2) * .03 + Math.cos(p.getZ(i) * 2.4 + T * 1.7) * .03); p.needsUpdate = true; });
    for (const [a, c] of [[dx - 1.4, '#ff7fa8'], [dx + 1.6, '#ffd23f']]) { m.add(new THREE.TorusGeometry(1, .3, 8, 18), c, { at: [t.x + a, y + .84, z + (a > dx ? -.8 : .7)], rot: [PI / 2, 0, 0], s: [.72, .72, .6] }); } shade(m, w, t.x - 5.2, y, t.z + 3.4, '#3f8fd0'); shade(m, w, t.x + 1.2, y, t.z + 4.6, '#ff7fa8'); pot(m, t.x + 5.3, y, t.z - 2, 1.5); pot(m, t.x + 5.3, y, t.z + .4, 1.3);
    for (let i = 0; i < 10; i++) { const X = t.x - 5.6 + i * 1.24; m.add(G.small, '#ffe9a8', { at: [X, y + .15, t.z + 5.1], s: .12 }); pts.push(X, y + .3, t.z + 5.1); }
    // the zip line, all the way over the beach to the little peninsula
    const A = [t.x + 3.6, y + 1.2, t.z + 4.6], B = [1530.6, 3.4, 128], pin = Array.from({ length: 11 }, (_, i) => { const k = i / 10; return [A[0] + (B[0] - A[0]) * k + Math.sin(k * PI) * 5, A[1] + (B[1] - A[1]) * k - Math.sin(k * PI) * 3.2, A[2] + (B[2] - A[2]) * k]; }), path = mkPath(pin, 160); for (let i = 0; i < 40; i++) { const p = path.P[i * 4], q = path.P[i * 4 + 4]; stick(m, [p.x, p.y + 1.5, p.z], [q.x, q.y + 1.5, q.z], .045, '#4f4338', G.tube); }
    for (const [p, h] of [[A, 1.2], [B, 3.6]]) { for (const q of [1, -1]) stick(m, [p[0] + q * 1.2, p[1] - h, p[2]], [p[0] + q * .15, p[1] + 1.8, p[2]], .12, '#3f6f9f', G.tube); w.perch(p[0], p[1] + 1.95, p[2], 0); }
    const f = new Mesher(); for (let i = 0; i < 5; i++) f.add(G.small, '#ff9ab8', { at: [Math.cos(i * 1.257) * .24, Math.sin(i * 1.257) * .24, 0], rot: [0, 0, i * 1.257], s: [.22, .13, .06] }); f.add(G.small, '#ffd84d', { s: [.1, .1, .1] }); const geo = f.geometry(), mat = new THREE.MeshBasicMaterial({ vertexColors: true }), stars = alongPath(path, 14, 1.25, 4); for (const o of stars) { const q = path.at(o.s), l = Math.hypot(q.t.x, q.t.z); o.g = new THREE.Mesh(geo, mat); o.g.position.set(q.p.x - q.t.z / l * o.o, q.p.y + .45, q.p.z + q.t.x / l * o.o); g.add(o.g); } w.movers.push(T => { if (g.visible) for (const o of stars) o.g.rotation.y = T * 2; }); Object.assign(ZIP, { path, stars, a: new THREE.Vector3(...A) }); sign(g, w, 'Zip line', A[0], y + 4, A[2]);
  },
};
// It is lighter in there than in the shade outside, and in the homes where on(room) says so the lamps are lit at night
const ALL = TOWERS.flatMap(t => t.rooms.filter(Boolean));
export function lamps(on) { LOOK.uHomes.value.forEach((v, i) => { const r = ALL[i]; v.set(r.x, r.z, r.y - .3, r.y + r.h + .05 + (on(r) ? 0 : 1000)); }); }
