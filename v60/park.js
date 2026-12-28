// Turnstone Skatepark on the north shore of Maui. Its shape is plain arithmetic, so that wheels, feet and
// cameras all agree on it: parkAt() says how high the concrete is and how steep. The same numbers draw it (buildPark).
import { THREE, Mesher, G, FLOORS, SOFT, stick, clamp, lerp, smooth } from './kit.js';
import { HX, PARK, PARK_BY } from './hiland.js';

// Everything below is in metres: x east, z south, and height above the slab. The numbers are from the place on Oʻahu where the
// park was first drawn; BX and BZ carry it to where it stands, and only what other files see has that added
const [BX, BZ] = PARK_BY, { x0: X0, x1: X1, z0: Z0, z1: Z1, y: Y0 } = PARK, PI = Math.PI, D = Math.hypot, EDGE = 1.2;
// Ramps with a curved face: which way they run, where the lip is, which way the face falls, height, radius, from, to, how deep the deck behind is, stripes
const QUARTERS = [['x', -42.5, 1, 2.6, 3.4, 49, 63, 2, ['#ff6f7d', '#ff9a5c', '#ffd05c', '#fff0c4']], ['x', -19.2, -1, 2.6, 3.4, 56.4, 61.7, 2.2, ['#5a63d2', '#8a7ae6', '#c79bf2', '#f3dcff']], ['x', -31, 1, 1.5, 2.1, 63.6, 71.4, 1.5, ['#ff7ab0', '#ffa3c7', '#ffd0e2']], ['x', -20.5, -1, 1.5, 2.1, 63.6, 71.4, 1.5, ['#38b7c4', '#7fdcd6', '#cdf5ec']]].map(([, lip, dir, H, R, a, b, deck, paint]) => ({ lip, dir, H, R, a, b, deck, paint, L: Math.sqrt(R * R - (R - H) ** 2) }));
const BOWL = { x: -24.6, z: 40.2, r: 5.8, H: 2.4, R: 2.9 }; BOWL.L = Math.sqrt(BOWL.R ** 2 - (BOWL.R - BOWL.H) ** 2);
const BLOCK = [-33, X1, Z0, 47]; // the raised deck around the bowl
// Straight ramps: axis, from, height there, to, height there, and the two sides
const BANKS = [['x', -38.5, 0, -33, 2.4, Z0, 47], ['z', 47, 2.4, 51.5, 0, -29.2, -25.2], ['x', -36, 0, -33.5, 1, 56.5, 60.5], ['x', -29.5, 1, -27, 0, 56.5, 60.5]], FLATS = [[-33.5, -29.5, 56.5, 60.5, 1]];
export const inPark = (x, z, off = 0) => (x -= HX + BX, z -= BZ, x > X0 - off && x < X1 + off && z > Z0 - off && z < Z1 + off);

const O = { h: 0, gx: 0, gz: 0, lip: null }; // reused, so that asking costs nothing
const lipX = { x: 0, z: 0 };
// The concrete at x, z in the world: height, slope (gx, gz), and near the top of a curved face the way out over its lip
export const parkAt = (X, Z) => shape(X - BX, Z - BZ);
function shape(X, z) {
  const x = X - HX; if (x < X0 - EDGE || x > X1 + EDGE || z < Z0 - EDGE || z > Z1 + EDGE) return null;
  O.h = Y0; O.gx = O.gz = 0; O.lip = null;
  { const ox = Math.max(X0 - x, x - X1, 0), oz = Math.max(Z0 - z, z - Z1, 0), o = Math.max(ox, oz); if (o > 0) { O.h = Y0 - o / EDGE * .3; const s = .3 / EDGE; if (ox >= oz) O.gx = x < X0 ? s : -s; else O.gz = z < Z0 ? s : -s; return O; } }
  const set = (h, gx, gz) => { if (Y0 + h > O.h) { O.h = Y0 + h; O.gx = gx; O.gz = gz; return true; } return false; };
  for (const q of QUARTERS) { if (z < q.a || z > q.b) continue; const d = (x - q.lip) * q.dir; if (d < -q.deck || d > q.L) continue; if (d < 0) { set(q.H, 0, 0); continue; } const u = q.L - d, w = Math.sqrt(q.R * q.R - u * u); if (set(q.R - w, -u / w * q.dir, 0) && d < 1) { O.lip = lipX; lipX.x = -q.dir; lipX.z = 0; } }
  if (x >= BLOCK[0] && x <= BLOCK[1] && z >= BLOCK[2] && z <= BLOCK[3]) { const B = BOWL, dx = x - B.x, dz = z - B.z, p = D(dx, dz) || .001, u = p - (B.r - B.L); if (p >= B.r) set(B.H, 0, 0); else if (u > 0) { const w = Math.sqrt(B.R * B.R - u * u); if (set(B.R - w, u / w * dx / p, u / w * dz / p) && B.r - p < 1) { O.lip = lipX; lipX.x = dx / p; lipX.z = dz / p; } } }
  for (const [ax, a, ha, b, hb, s0, s1] of BANKS) { const t = ax === 'x' ? x : z, s = ax === 'x' ? z : x; if (t < a || t > b || s < s0 || s > s1) continue; const g = (hb - ha) / (b - a); set(ha + g * (t - a), ax === 'x' ? g : 0, ax === 'x' ? 0 : g); }
  for (const [a, b, c, d, h] of FLATS) if (x >= a && x <= b && z >= c && z <= d) set(h, 0, 0);
  return O;
}
// What you can grind: chains of points, in the world. name is what the trick is called there
const P = (x, h, z) => [HX + x, Y0 + h, z], ring = Array.from({ length: 41 }, (_, i) => P(BOWL.x + Math.cos(i * PI / 20) * BOWL.r, BOWL.H + .05, BOWL.z + Math.sin(i * PI / 20) * BOWL.r));
const RAILS0 = [
  ...QUARTERS.map(q => ({ name: 'coping', pts: [P(q.lip, q.H + .05, q.a), P(q.lip, q.H + .05, q.b)] })), { name: 'bowl', loop: 1, pts: ring },
  { name: 'rail', pts: [P(-36, .55, 64.6), P(-36, .55, 70.4)] }, { name: 'rail', pts: [P(-34.6, 1.5, 58.5), P(-28.4, 1.5, 58.5)] }, { name: 'stairs', pts: [P(-27.2, 3, 46.4), P(-27.2, 3, 47), P(-27.2, .6, 51.5), P(-27.2, .6, 52.1)] },
  ...[-29.45, -24.95].map(x => ({ name: 'stairs', pts: [P(x, 2.75, 46.4), P(x, 2.75, 47), P(x, .4, 51.5)] })), ...[56.5, 60.5].map(z => ({ name: 'ledge', pts: [P(-36, .04, z), P(-33.5, 1.04, z), P(-29.5, 1.04, z), P(-27, .04, z)] })),
  { name: 'ledge', pts: [P(-33, 2.44, 47), P(-29.6, 2.44, 47)] }, { name: 'ledge', pts: [P(-24.8, 2.44, 47), P(X1, 2.44, 47)] },
];
export const RAILS = RAILS0.map(r => ({ ...r, pts: r.pts.map(([x, y, z]) => [x + BX, y, z + BZ]) }));
const LEDGES = [[-32.6, 53.4, 2, .4, .5], [-40.7, 67.7, 1.75, 1.75, .4]]; // low boxes: middle x, z, half width, half depth, height
export const LETTERS = [['B', -41.9, 3.9, 56], ['I', -31.5, 2.9, 58.5], ['R', -27.2, 3.6, 49.2], ['D', -24.6, 1.3, 40.2], ['S', -21, 2.9, 67.5]].map(([c, x, h, z]) => [c, ...P(x + BX, h, z + BZ)]);
export const STAIRS = (x, z) => (x -= HX + BX, z -= BZ, x > -29.6 && x < -24.8 && z > 47 && z < 51.6);
export const PARK_MID = [HX - 31 + BX, 54 + BZ];

// ---------- what it looks like ----------
export function buildPark(world, { group, lights, sign, lamp, palm, addSolid: solid, rng }) {
  const g = group(world, ...PARK_MID, 300), w = { perch: (x, y, z, yaw) => world.perch(x + BX, y, z + BZ, yaw) }, addSolid = (x, z, ...o) => solid(x + BX, z + BZ, ...o), m = new Mesher(), L = new Mesher(), s = new Mesher(), T = new Mesher(), pts = [], c = new THREE.Color(), v = (x, h, z) => new THREE.Vector3(HX + x, Y0 + h, z), A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3();
  // One flat patch with corners a, b, c, d; n gives a rounder light at each corner
  const quad = (a, b, d, e, col, n) => { A.subVectors(d, a); B.subVectors(e, b); N.crossVectors(A, B).normalize(); c.set(col); (n && N.dot(n[0]) < 0 ? [[a, 0], [d, 2], [b, 1], [a, 0], [e, 3], [d, 2]] : [[a, 0], [b, 1], [d, 2], [a, 0], [d, 2], [e, 3]]).forEach(([p, i]) => { const q = n ? n[i] : N; m.p.push(p.x, p.y, p.z); m.n.push(q.x, q.y, q.z); m.c.push(c.r, c.g, c.b); }); };
  const PALE = '#ece4dc', DECK = '#e2d5ca', SIDE = '#d3c3bb', flat = (a, b, z, d, h, col) => quad(v(a, h, z), v(a, h, d), v(b, h, d), v(b, h, z), col, null), wall = (a, z, b, d, h0, h1, col, h2 = h1, h3 = h0) => quad(v(a, h0, z), v(b, h3, d), v(b, h2, d), v(a, h1, z), col);
  // the slab, in big soft squares
  { const nx = 9, nz = 13; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) flat(lerp(X0, X1, i / nx), lerp(X0, X1, (i + 1) / nx), lerp(Z0, Z1, j / nz), lerp(Z0, Z1, (j + 1) / nz), 0, (i + j) % 2 ? PALE : '#e7ddd5'); }
  for (const [a, z, b, d, nx, nz] of [[X0, Z0, X0, Z1, -1, 0], [X1, Z0, X1, Z1, 1, 0], [X0, Z0, X1, Z0, 0, -1], [X0, Z1, X1, Z1, 0, 1]]) quad(v(a, 0, z), v(b, 0, d), v(b + nx * EDGE, -.3, d + nz * EDGE), v(a + nx * EDGE, -.3, z + nz * EDGE), SIDE);
  const pipe = (a, b, col, r = .07) => stick(m, a, b, r, col, G.tube), bar = '#ff5f6d';
  for (const q of QUARTERS) {
    const n = 12, at = i => { const t = i / n, th = Math.acos((q.R - q.H) / q.R) * (1 - t); return [q.lip + q.dir * (q.L - Math.sin(th) * q.R), q.R - Math.cos(th) * q.R, new THREE.Vector3(q.dir * Math.sin(th), Math.cos(th), 0)]; }, k = q.lip - q.dir * q.deck;
    for (let i = 0; i < n; i++) { const [x, h, a] = at(i), [y, l, b] = at(i + 1), col = i < q.paint.length * 2 ? q.paint[i >> 1] : PALE; quad(v(x, h, q.a), v(x, h, q.b), v(y, l, q.b), v(y, l, q.a), col, [a, a, b, b]); for (const z of [q.a, q.b]) wall(x, z, y, z, 0, h, SIDE, l, 0); }
    flat(Math.min(k, q.lip), Math.max(k, q.lip), q.a, q.b, q.H, DECK); wall(k, q.a, k, q.b, 0, q.H, q.paint[1]); for (const z of [q.a, q.b]) wall(k, z, q.lip, z, 0, q.H, SIDE); pipe([HX + q.lip, Y0 + q.H, q.a], [HX + q.lip, Y0 + q.H, q.b], '#fffaf2');
    for (const z of [q.a + .1, (q.a + q.b) / 2, q.b - .1]) pipe([HX + k, Y0 + q.H, z], [HX + k, Y0 + q.H + .9, z], bar, .05); pipe([HX + k, Y0 + q.H + .9, q.a + .1], [HX + k, Y0 + q.H + .9, q.b - .1], bar, .05);
  }
  { // the bowl, painted like a tide pool
    const Q = BOWL, n = 40, k = 9, th0 = Math.acos((Q.R - Q.H) / Q.R), paint = ['#fff6e2', '#bff0ea', '#8fe3e0', '#62cfd6', '#4abed0', '#4abed0', '#3aa9c6', '#3aa9c6', '#3aa9c6'], at = (i, a) => { const th = th0 * (1 - i / k), r = Q.r - Q.L + Math.sin(th) * Q.R; return [v(Q.x + Math.cos(a) * r, Q.R - Math.cos(th) * Q.R, Q.z + Math.sin(a) * r), new THREE.Vector3(-Math.cos(a) * Math.sin(th), Math.cos(th), -Math.sin(a) * Math.sin(th))]; };
    const rim = a => { const x = Math.cos(a) || 1e-9, z = Math.sin(a) || 1e-9, t = Math.min(((x > 0 ? BLOCK[1] : BLOCK[0]) - Q.x) / x || 1e9, ((z > 0 ? BLOCK[3] : BLOCK[2]) - Q.z) / z || 1e9); return [Q.x + x * t, Q.z + z * t]; }, as = Array.from({ length: n + 1 }, (_, i) => i * PI * 2 / n);
    for (const [x, z] of [[0, 2], [0, 3], [1, 2], [1, 3]]) as.push((Math.atan2(BLOCK[z] - Q.z, BLOCK[x] - Q.x) + PI * 2) % (PI * 2)); as.sort((a, b) => a - b);
    for (let j = 0; j < as.length - 1; j++) { const a = as[j], b = as[j + 1]; if (b - a < 1e-5) continue; for (let i = 0; i < k; i++) { const [p, pn] = at(i, a), [q, qn] = at(i, b), [r, rn] = at(i + 1, b), [t, tn] = at(i + 1, a); quad(p, q, r, t, paint[i], [pn, qn, rn, tn]); } const [e] = at(0, a), [f] = at(0, b), [x, z] = rim(a), [X, Z] = rim(b); quad(e, v(x, Q.H, z), v(X, Q.H, Z), f, DECK); }
    m.add(G.disc, '#349fc0', { at: [HX + Q.x, Y0 + .012, Q.z], s: [Q.r - Q.L + .02, .02, Q.r - Q.L + .02] }); // a sleepy sun on the bottom
    m.add(G.disc, '#ffd05c', { at: [HX + Q.x, Y0 + .025, Q.z], s: [1.15, .02, 1.15] }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; m.add(G.box, i % 2 ? '#ffd05c' : '#ff9a5c', { at: [HX + Q.x + Math.cos(a) * 1.75, Y0 + .025, Q.z + Math.sin(a) * 1.75], rot: [0, -a, 0], s: [.7, .02, .22] }); } for (const e of [-.4, .4]) m.add(G.disc, '#3b1f3f', { at: [HX + Q.x + e, Y0 + .04, Q.z - .1], s: [.12, .02, .16] }); m.add(G.box, '#3b1f3f', { at: [HX + Q.x, Y0 + .04, Q.z + .4], s: [.5, .02, .1] });
    m.add(new THREE.TorusGeometry(Q.r, .08, 6, 48).rotateX(PI / 2), '#ff6f7d', { at: [HX + Q.x, Y0 + Q.H, Q.z] });
  }
  const [bx, , bz, bd] = BLOCK; wall(bx, bd, -29.2, bd, 0, 2.4, '#ffb38a'); wall(-25.2, bd, X1, bd, 0, 2.4, '#ffb38a'); wall(X1, bz, X1, bd, 0, 2.4, SIDE); wall(-38.5, bz, bx, bz, 0, 0, SIDE, 2.4); wall(bx, bz, X1, bz, 0, 2.4, SIDE);
  for (const [ax, a, ha, b, hb, s0, s1] of BANKS) { if (ax === 'x') { const n = 6; for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n; quad(v(lerp(a, b, p), lerp(ha, hb, p), s0), v(lerp(a, b, p), lerp(ha, hb, p), s1), v(lerp(a, b, q), lerp(ha, hb, q), s1), v(lerp(a, b, q), lerp(ha, hb, q), s0), s1 === 47 ? ['#f6e6d8', '#f2dccb'][i % 2] : ['#ffe08a', '#ffd05c'][i % 2]); } for (const z of [s0, s1]) if (s0 !== Z0 || z !== s0) wall(a, z, b, z, 0, ha, SIDE, hb, 0); } }
  { // stairs, with a wide ledge on both sides and a rail down the middle
    const [, a, ha, b, , s0, s1] = BANKS[1], n = 8; for (let i = 0; i < n; i++) { const h = ha * (1 - (i + .5) / n), z = lerp(a, b, (i + .5) / n); m.add(G.box, i % 2 ? '#e7ddd5' : '#f7f0e8', { at: [HX + (s0 + s1) / 2, Y0 + h / 2 - .03, z], s: [s1 - s0, h, (b - a) / n] }); }
    for (const x of [s0 - .25, s1 + .25]) { const q = x - .25, r = x + .25; for (const e of [q, r]) wall(e, a - .6, e, a, 2.4, 2.71, '#ff9a5c'), wall(e, a, e, b, 0, 2.71, '#ff9a5c', .36, 0); quad(v(q, 2.71, a - .6), v(q, 2.71, a), v(r, 2.71, a), v(r, 2.71, a - .6), '#fff0c4'); quad(v(q, 2.71, a), v(q, .36, b), v(r, .36, b), v(r, 2.71, a), '#fff0c4'); wall(q, b, r, b, 0, .36, '#ff9a5c'); wall(q, a - .6, r, a - .6, 2.4, 2.71, '#ff9a5c'); }
  }
  for (const [a, b, z, d, h] of FLATS) { flat(a, b, z, d, h, '#fff0c4'); for (const q of [z, d]) wall(a, q, b, q, 0, h, '#ff9a5c'); m.add(G.disc, '#ff7ab0', { at: [HX + (a + b) / 2, Y0 + h + .01, 57.4], s: [.5, .02, .5] }); for (let i = 0; i < 5; i++) for (const Z of [57.4, 59.6]) m.add(G.disc, Z < 58 ? '#ff7ab0' : '#5cc8d8', { at: [HX + (a + b) / 2 + Math.cos(i * 1.257) * .42, Y0 + h + .012, Z + Math.sin(i * 1.257) * .42], s: [.3, .02, .3] }); for (const Z of [57.4, 59.6]) m.add(G.disc, '#ffd84d', { at: [HX + (a + b) / 2, Y0 + h + .02, Z], s: [.2, .02, .2] }); }
  for (const r of RAILS0) if (r.name === 'rail' || r.name === 'stairs' && r.pts.length === 4) { r.pts.forEach((p, i) => { const q = r.pts[i + 1]; if (q) pipe([p[0], p[1] - .06, p[2]], [q[0], q[1] - .06, q[2]], '#3f8fd8', .06); }); const e = r.pts[0], f = r.pts.at(-1); for (const t of r.pts.length > 2 ? [.12, .5, .88] : [.08, .5, .92]) { const x = lerp(e[0], f[0], t), z = lerp(e[2], f[2], t), y = r.pts.length > 2 ? lerp(r.pts[1][1], r.pts[2][1], clamp((z - 47) / 4.5, 0, 1)) : e[1]; pipe([x, shape(x, z).h, z], [x, y - .06, z], '#2f6fae', .05); } }
  for (const [x, z, a, b, h] of LEDGES) { addSolid(HX + x, z, a, b, Y0 - 1, Y0 + h); m.add(G.box, a > 2 ? '#5cc8d8' : '#8fd8b0', { at: [HX + x, Y0 + h / 2 - .02, z], s: [a * 2, h - .04, b * 2] }); m.add(G.box, '#fffaf2', { at: [HX + x, Y0 + h - .03, z], s: [a * 2 + .06, .06, b * 2 + .06] }); }
  // two trees that were here first, each with a round bench
  for (const [x, z, r] of [[-23.3, 54.7, 1.15], [-33.3, 48.1, .7]]) { m.add(new THREE.TorusGeometry(r, .16, 6, 18).rotateX(PI / 2), '#c98a4a', { at: [HX + x, Y0 + .3, z] }); m.add(G.disc, '#7a5a42', { at: [HX + x, Y0 + .06, z], s: [r, .14, r] }); for (let i = 0; i < 9; i++) m.add(G.small, i % 2 ? '#5fae4f' : '#8fd06a', { at: [HX + x + Math.cos(i * 2.4) * r * .65, Y0 + .2, z + Math.sin(i * 2.4) * r * .65], s: [.24, .2, .24] }); }
  // the little shop by the way in, made of a shipping crate
  { const x = HX - 42.6, z = 76.2, y = Y0 - .25; m.add(G.box, '#38b7c4', { at: [x, y + 1.35, z], s: [5.2, 2.7, 2.6], top: '#62d3d6' }); addSolid(x, z, 2.6, 1.3, y - 1, y + 2.7); for (let i = -6; i < 7; i++) m.add(G.box, '#2f9fb0', { at: [x + i * .4, y + 1.35, z - 1.32], s: [.12, 2.5, .06] }); m.add(G.box, '#26333f', { at: [x + .3, y + 1.55, z - 1.33], s: [3.4, 1.5, .1] }); m.add(G.box, '#ffd9a0', { at: [x + .3, y + .78, z - 1.6], s: [3.7, .12, .7] }); for (let i = 0; i < 8; i++) m.add(G.box, i % 2 ? '#fffaf2' : '#ff6f7d', { at: [x - 1.45 + i * .5, y + 2.5, z - 1.75], rot: [-.35, 0, 0], s: [.5, .08, 1] });
    ['#ff7ab0', '#ffd05c', '#8a7ae6', '#62cfd6', '#ff9a5c'].forEach((q, i) => deck(s, [q, '#fffaf2', '#26222e'], [x - .95 + i * .62, y + 1.6, z - 1.42], [PI / 2, 0, 0], .72)); w.perch(x, y + 2.75, z, PI); sign(g, world, 'Turnstone Skatepark', HX - 37.4 + BX, Y0 + 5.4, Z1 + 1.6 + BZ); }
  { const z = Z1 + 1.6; for (const x of [-40.4, -34.4]) stick(m, [HX + x, Y0 - .6, z], [HX + x, Y0 + 4, z], .14, '#ff6f7d', G.tube); stick(m, [HX - 40.4, Y0 + 4, z], [HX - 34.4, Y0 + 4, z], .12, '#ff6f7d', G.tube); w.perch(HX - 37.4, Y0 + 4.14, z, PI); for (let i = 0; i < 13; i++) { const t = (i + .5) / 13; m.add(G.cone5, ['#ffd05c', '#62cfd6', '#ff7ab0', '#fffaf2'][i % 4], { at: [HX + lerp(-40.3, -34.5, t), Y0 + 3.55 - Math.sin(t * PI) * .45, z], rot: [PI, 0, 0], s: [.2, .4, .04] }); } }
  for (const [x, z] of [[-45.4, 47.6], [-34, 32.6], [-16.2, 48.6], [-16.2, 62.6], [-33.6, 73]]) lamp(L, world, pts, HX + x + BX, z + BZ); { const r = rng(905); for (const [x, z] of [[-47.5, 53], [-47.8, 62], [-15, 70.5]]) palm(T, world, HX + x + BX, z + BZ, .95 + r() * .2, r); }
  for (const q of [m, s]) for (let i = 0; i < q.p.length; i += 3) { q.p[i] += BX; q.p[i + 2] += BZ; } g.add(L.mesh(SOFT)); // to where it stands
  const o = m.mesh(FLOORS); o.castShadow = o.receiveShadow = true; g.add(o, s.mesh(SOFT)); const t = T.mesh(SOFT); g.add(t); lights(g, pts, world);
}

// ---------- boards ----------
// A deck with a turned up nose and tail, wheels and all. col: paint, stripe, grip
export function deck(m, [col, stripe, grip, wheel = '#fff3d6'], at = [0, 0, 0], rot = [0, 0, 0], k = 1) {
  const M = new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(k, k, k)), add = (geo, c, p, s, r = [0, 0, 0]) => m.add(geo, c, { m: M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s))) });
  for (const [y, c, t, w] of [[.2, col, .05, .5], [.232, grip, .02, .47]]) { add(G.box, c, [0, y, 0], [w, t, 1.02]); for (const q of [1, -1]) { add(G.box, c, [0, y + .045, q * .61], [w, t, .24], [q * -.38, 0, 0]); add(G.disc, c, [0, y + .088, q * .72], [w / 2, t, .2], [q * -.38, 0, 0]); } }
  add(G.box, stripe, [0, .172, 0], [.14, .02, 1]); for (const q of [-.28, .28]) add(G.disc, stripe, [0, .17, q], [.17, .02, .17]);
  for (const q of [.42, -.42]) { add(G.box, '#b9c0cc', [0, .13, q], [.34, .06, .08]); for (const e of [.21, -.21]) add(G.disc, wheel, [e, .08, q], [.08, .1, .08], [0, 0, PI / 2]); }
}
export const skateMesh = look => { const m = new Mesher(); deck(m, look); return m.mesh(SOFT); };
