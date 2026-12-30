import { THREE, Mesher, G, TREE, PROP, stick, rng, hash, noise, lerp, clamp, smooth, label } from './kit.js';
import { makeMeadow } from './meadow.js';
import { LOOK, landMesh, seaMesh, skyDome } from './look.js';
import { FOOD, STUFF } from './data.js';
import { ISLES, MORE, isleHeight, buildFar, buildIsle, strayItems } from './isles.js';
import { PROJECT_ART, PROJECT_AT } from './projects.js';
import { HBUILD } from './hawaii.js';
import { parkAt, inPark } from './park.js';
import { inHawaii, hiHeight, seaOf, SEAS } from './hiland.js';

export const SIZE = 560, HOME = 210, OAK = [0, -34], PARLOUR = [-19, -17], STUMP = [10, -19.5], RING = [21, -7], DAY = 600;
const bump = (x, z, cx, cz, r) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * r * r));

function rawHeight(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x), rim = 138 + Math.sin(a * 3 + 1) * 10 + Math.sin(a * 5) * 7;
  let h = 3.4 + noise(x / 26, z / 26) * 1.5 + noise(x / 60 + 9, z / 60) * 2;
  h = lerp(h, 2.6, Math.max(bump(x, z, 0, -24, 24), bump(x, z, 15, 0, 16)));            // town green is level
  h += 46 * bump(x, z, -84, -78, 21) + 17 * bump(x, z, -52, -100, 17) + 10 * bump(x, z, 80, 74, 20);
  h -= 13 * bump(x, z, 50, 28, 12.5);                                                 // the pond
  h = lerp(h, -11 + noise(x / 20, z / 20) * 2, smooth(rim - 20, rim + 22, r));
  return Math.max(h, 21 * bump(x, z, 120, -100, 13) - 9);                            // Marina's island
}
export const inBath = (x, z) => Math.hypot(x - PARLOUR[0], z - PARLOUR[1]);
export function height(x, z) {
  if (inHawaii(x)) return hiHeight(x, z);
  const r = Math.hypot(x, z), far = isleHeight(x, z); if (r > 296) return Math.max(-11, far); const h = rawHeight(x, z);
  return Math.max(r > 185 ? lerp(h, -11, smooth(185, 205, r)) : h, far);
}
const slope = (x, z) => Math.hypot(height(x + 1, z) - height(x - 1, z), height(x, z + 1) - height(x, z - 1)) / 2;

export class World {
  constructor(scene) {
    this.scene = scene; this.perches = []; this.trunks = []; this.zones = []; this.movers = []; this.night = 0; this.isles = 0; this.swings = []; this.live = new Map();
    this.time = LOOK.uT; this.terrain(); this.sea(); this.meadow = makeMeadow(scene); this.trees(); this.town(); this.plants(); this.sky(); this.spots(); this.flock(); buildFar(this); this.addItems(strayItems());
    this.indoor = false; this.bounce = new THREE.Color(); this.shell = scene.children.filter(o => !o.isLight && o !== this.sun.target && !this.zones.includes(o) && !this.builds.includes(o) && o !== this.dome); // hidden while you are in a room
  }
  terrain() {
    const N = 150, g = new THREE.PlaneGeometry(HOME * 2, HOME * 2, N, N).rotateX(-Math.PI / 2), p = g.attributes.position, c = new THREE.Color(), pal = k => new THREE.Color(k);
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    const sand = pal('#f7e2ae'), g1 = pal('#7cc653'), g2 = pal('#5aae4c'), g3 = pal('#a8d65c'), rock = pal('#9b8f9d'), rock2 = pal('#7f7488'), snow = pal('#ffffff'), pathC = pal('#e9cd8f');
    this.scene.add(landMesh(g, (x, y, z, ny, k) => {
      if (y < 1) return sand; if (y > 33) return snow; if (ny < .78 || y > 24) return c.copy(rock).lerp(rock2, clamp(.5 + noise(x / 5, z / 5 + y / 4) + k, 0, 1)); if (Math.hypot(x, z + 34) < 9.5 || Math.hypot(x - RING[0], z - RING[1]) < 5.4 || Math.abs(x - Math.sin(z / 9) * 2) < 1.6 && z > -30 && z < 14) return pathC;
      return c.copy(g1).lerp(g2, smooth(-.4, .6, noise(x / 17, z / 17))).lerp(g3, smooth(.1, .8, noise(x / 11 + 40, z / 11)) * .8);
    }));
  }
  sea() {
    this.water = seaMesh(); this.scene.add(this.water);
    const ms = new Mesher(), r = rng(5); // lily pads and reeds
    for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = 9 + r() * 8, x = 50 + Math.cos(a) * d, z = 28 + Math.sin(a) * d, s = .6 + r() * .7; if (height(x, z) > -.5) continue; ms.add(G.disc, '#4fae58', { at: [x, .14, z], s: [s, .06, s] }); if (r() < .4) for (let k = 0; k < 6; k++) ms.add(G.small, k % 2 ? '#ff9ec4' : '#ffc3da', { at: [x + Math.cos(k) * .16, .3, z + Math.sin(k) * .16], rot: [Math.sin(k) * .5, 0, -Math.cos(k) * .5], s: [.1, .22, .1] }); }
    for (let i = 0; i < 420; i++) { const a = r() * 6.3, d = 14 + r() * 9, x = 50 + Math.cos(a) * d, z = 28 + Math.sin(a) * d, h = height(x, z); if (h < -1 || h > .5 || Math.sin(a * 4) < -.1) continue; const H = 1.6 + r() * 1.4; stick(ms, [x, h, z], [x + r() * .3, h + H, z + r() * .3], .035, '#5b9a45', G.tube); if (r() < .5) ms.add(G.small, '#7a4a2b', { at: [x + .12, h + H, z + .12], s: [.08, .28, .08] }); }
    const reeds = ms.mesh(PROP); reeds.castShadow = false; this.scene.add(reeds);
  }
  perch(x, y, z, yaw) { const p = { x, y, z, yaw, i: this.perches.length }; this.perches.push(p); return p; }
  addItems(l) { this.items.push(...l); this.onItems?.(l); }
  get whole() { return this.isles >= ISLES.length + MORE.length; }
  nextIsle() { const k = this.isles; if (this.whole) return false; this.isles++; if (k < ISLES.length) buildIsle(this, k); else MORE[k - ISLES.length](this); return !this.whole; }
  tree(ms, leaf, x, z, kind, s, r) {
    const y = height(x, z), H = ({ oak: 7.5, birch: 9, cherry: 5.8, pine: 12 })[kind] * s, bark = { oak: '#7a5238', birch: '#efe9df', cherry: '#5d3c3a', pine: '#6d4a36' }[kind], tr = { oak: .55, birch: .3, cherry: .45, pine: .42 }[kind] * s;
    const lx = (r() - .5) * s, lz = (r() - .5) * s; stick(ms, [x, y - .6, z], [x + lx, y + H, z + lz], tr, bark, G.taper);
    this.trunks.push([x, z, tr + .25, y + H * .8]);
    if (kind === 'birch') for (let i = 0; i < 6; i++) ms.add(G.box, '#4b4348', { at: [x + lx * i / 7 + tr * .5, y + H * (.1 + i * .12), z + lz * i / 7 + tr * .5], rot: [0, .8, 0], s: [.05, .1, tr * .9] });
    const n = kind === 'pine' ? 3 : 4, a0 = r() * 6.3;
    for (let i = 0; i < n; i++) { // bare branches to sit on, below the leaves
      const a = a0 + i * 6.283 / n + r() * .5, t = lerp(.3, .62, i / (n - 1)), L = (kind === 'pine' ? 3.4 : 3) * s + tr, bx = x + lx * t, bz = z + lz * t, by = y + H * t, ex = bx + Math.cos(a) * L, ez = bz + Math.sin(a) * L, ey = by + L * .12;
      stick(ms, [bx, by, bz], [ex, ey, ez], .17 * s, bark); stick(ms, [lerp(bx, ex, .6), lerp(by, ey, .6), lerp(bz, ez, .6)], [ex + Math.cos(a + 1) * .5, ey + .8, ez + Math.sin(a + 1) * .5], .07 * s, bark);
      leaf.add(G.blob, LEAF[kind][0], { top: LEAF[kind][1], at: [ex + Math.cos(a) * .3, ey + .1, ez + Math.sin(a) * .3], s: .42 * s });
      this.perch(lerp(bx, ex, .7), lerp(by, ey, .7) + .13 * s, lerp(bz, ez, .7), Math.PI / 2 - a);
    }
    const X = x + lx, Z = z + lz, T = y + H, [c1, c2] = LEAF[kind];
    if (kind === 'pine') { for (let i = 0; i < 4; i++) leaf.add(G.cone5, c1, { top: c2, at: [X, T - 2.6 * s + i * 1.75 * s, Z], rot: [0, i, 0], s: [(2.9 - i * .62) * s, 3 * s, (2.9 - i * .62) * s] }); this.perch(X, T + 4.2 * s, Z, a0); }
    else {
      const w = { oak: 1, birch: .7, cherry: .95 }[kind] * s; leaf.add(G.blob, c1, { top: c2, at: [X, T + .5 * s, Z], rot: [r(), r(), 0], s: [2.6 * w, 2.1 * w * (kind === 'birch' ? 1.6 : 1), 2.6 * w] });
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + a0, d = 1.8 * w; leaf.add(G.blob, c1, { top: c2, at: [X + Math.cos(a) * d, T - .1 * s + r() * .9, Z + Math.sin(a) * d], rot: [r(), r(), r()], s: (1.4 + r() * .5) * w }); }
      this.perch(X, T + (kind === 'birch' ? 2.75 : 2.5) * s, Z, a0);
    }
  }
  trees() {
    const ms = new Mesher(), leaf = new Mesher(), r = rng(77), put = []; let tries = 0;
    const clear = (x, z) => Math.hypot(x - OAK[0], z - OAK[1]) < 25 || Math.hypot(x, z) < 13 || Math.hypot(x - RING[0], z - RING[1]) < 11 || Math.hypot(x - PARLOUR[0], z - PARLOUR[1]) < 9;
    while (put.length < 105 && tries++ < 4000) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 128, x = Math.cos(a) * d, z = Math.sin(a) * d, h = height(x, z);
      if (h < 1.6 || h > 25 || slope(x, z) > .9 || clear(x, z) || put.some(p => Math.hypot(p[0] - x, p[1] - z) < 8.5)) continue;
      const kind = h > 8 ? 'pine' : Math.hypot(x + 40, z - 30) < 28 ? 'cherry' : noise(x / 35 + 3, z / 35) > .25 ? 'birch' : noise(x / 30, z / 30 + 7) > .3 ? 'pine' : 'oak';
      put.push([x, z]); this.tree(ms, leaf, x, z, kind, .85 + r() * .45, r);
    }
    this.oak(ms, leaf); this.put = put;
    const a = ms.mesh(TREE), b = leaf.mesh(TREE); a.receiveShadow = b.receiveShadow = true; this.scene.add(a, b);
  }
  oak(ms, leaf) { // the heart of the town
    const [x, z] = OAK, y = height(x, z), r = rng(3), bark = '#7b5136';
    stick(ms, [x, y - 1, z], [x + .6, y + 13, z], 2.5, bark, new THREE.CylinderGeometry(.7, 1, 1, 9)); stick(ms, [x + .6, y + 12.5, z], [x, y + 25, z + .6], 1.75, bark);
    for (let i = 0; i < 7; i++) { const a = i * .9; stick(ms, [x + Math.cos(a) * 1.5, y + 1.7, z + Math.sin(a) * 1.5], [x + Math.cos(a) * 4.6, y - .5, z + Math.sin(a) * 4.6], .8, bark); }
    this.trunks.push([x, z, 2.5, y + 22]);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + .7, h = y + 5.5 + i * 1.25, L = 11.5 - i * .42, c = Math.cos(a), s = Math.sin(a), at = t => [x + c * L * t, h + L * t * t * .22, z + s * L * t];
      stick(ms, at(0), at(.5), .55, bark); stick(ms, at(.5), at(1), .36, bark); stick(ms, at(.6), [x + Math.cos(a + .35) * L * .92, h + L * .42, z + Math.sin(a + .35) * L * .92], .2, bark);
      if (i === 1 || i === 3) (this.tips = this.tips || []).push(at(.9)); for (const t of [.4, .62, .84]) { const p = at(t), q = at(t + .01); this.perch(p[0], p[1] + lerp(.44, .26, t), p[2], Math.PI / 2 - a + (t === .62 ? Math.PI : 0)); }
      const e = at(1), [c1, c2] = LEAF.oak; leaf.add(G.blob, c1, { top: c2, at: [e[0], e[1] + 1.4, e[2]], rot: [r(), r(), r()], s: [2.9, 2, 2.9] }); leaf.add(G.blob, c1, { top: c2, at: [e[0] + r() * 2 - 1, e[1] + 2.8, e[2] + r() * 2 - 1], rot: [r(), r(), 0], s: 2 });
    }
    for (let i = 0; i < 9; i++) { const a = i * .7, d = i ? 4.6 : 0; leaf.add(G.blob, LEAF.oak[0], { top: LEAF.oak[1], at: [x + Math.cos(a) * d, y + 26 + (i ? 0 : 2.4), z + Math.sin(a) * d], rot: [i, i, 0], s: i ? 3.3 : 4.6 }); }
    this.perch(x, y + 33, z, 0);
  }
  town() {
    const ms = new Mesher(), y = height(...STUMP), wood = '#a9733f';
    ms.add(G.disc, wood, { at: [STUMP[0], y + .4, STUMP[1]], s: [1.1, 1.1, 1.1] }); ms.add(G.disc, '#e8c68d', { at: [STUMP[0], y + .97, STUMP[1]], s: [.98, .05, .98] }); ms.add(G.disc, '#c99a5b', { at: [STUMP[0], y + 1, STUMP[1]], s: [.5, .04, .5] });
    stick(ms, [STUMP[0] + 1.6, y - .2, STUMP[1] - .8], [STUMP[0] + 1.6, y + 3, STUMP[1] - .8], .11, wood, G.tube); stick(ms, [STUMP[0] - .6, y - .2, STUMP[1] - 1.2], [STUMP[0] - .6, y + 3, STUMP[1] - 1.2], .11, wood, G.tube);
    ms.add(G.box, '#8d5c33', { at: [STUMP[0] + .5, y + 2.2, STUMP[1] - 1], rot: [0, -.18, 0], s: [2.5, 1.4, .1] });
    for (let i = 0; i < 5; i++) ms.add(G.box, ['#fff6dc', '#ffd9e0', '#d8f0ff'][i % 3], { at: [STUMP[0] - .35 + (i % 3) * .75, y + (i < 3 ? 2.5 : 1.95), STUMP[1] - .85 - (i % 3) * .06 + .08], rot: [0, -.18, (i - 2) * .07], s: [.5, .42, .03] });
    // Preen Parlour: a shallow pool, a shell mirror and flower pots
    const [px, pz] = PARLOUR, py = height(px, pz);
    for (let i = 0; i < 16; i++) { const a = i * .3927; ms.add(G.rock, i % 2 ? '#c9bdd0' : '#e6dbe8', { at: [px + Math.cos(a) * 3.1, py + .15, pz + Math.sin(a) * 3.1], rot: [i, i, 0], s: [.68, .5, .68] }); }
    ms.add(G.disc, '#69d3e4', { at: [px, py + .12, pz], s: [2.9, .25, 2.9] });
    for (let i = -4; i <= 4; i++) { const a = i * .3; ms.add(G.ball, i % 2 ? '#ff9fbd' : '#ffc4d6', { at: [px - 3.3, py + 1.6 + Math.cos(a) * 1.15, pz + Math.sin(a) * 1.35], rot: [a, 0, 0], s: [.16, 1.2, .34] }); }
    ms.add(G.ball, '#dff8ff', { at: [px - 3.1, py + 1.75, pz], s: [.12, 1.05, .82] });
    for (const d of [-2.7, 2.7]) { ms.add(G.taper, '#d9663f', { at: [px - 2.6, py + .5, pz + d], rot: [Math.PI, 0, 0], s: [.42, .8, .42] }); for (let i = 0; i < 6; i++) ms.add(G.small, ['#ffd23f', '#ff6f91', '#ffffff'][i % 3], { at: [px - 2.6 + Math.cos(i) * .32, py + 1.15 + (i % 2) * .22, pz + d + Math.sin(i) * .32], s: .18 }); }
    // Dance ring: toadstools around a sanded floor
    const [rx, rz] = RING, ry = height(rx, rz);
    for (let i = 0; i < 12; i++) { const a = i * .5236, X = rx + Math.cos(a) * 5.6, Z = rz + Math.sin(a) * 5.6, h = .5 + (i % 3) * .3, yy = height(X, Z); ms.add(G.taper, '#fff3dd', { at: [X, yy + h / 2, Z], s: [.2, h + .2, .2] }); ms.add(G.ball, i % 2 ? '#f0483e' : '#ffb52e', { at: [X, yy + h, Z], s: [.55, .36, .55] }); for (let k = 0; k < 5; k++) ms.add(G.small, '#ffffff', { at: [X + Math.cos(k * 1.26) * .34, yy + h + .24, Z + Math.sin(k * 1.26) * .34], s: [.08, .05, .08] }); this.perch(X, yy + h + .35, Z, Math.PI * 1.5 - a); }
    for (let i = 0; i < 8; i++) { const a = i * .785; ms.add(G.disc, i % 2 ? '#ffd76b' : '#ff9d73', { at: [rx + Math.cos(a) * 2.6, ry + .03, rz + Math.sin(a) * 2.6], s: [.95, .08, .95] }); } ms.add(G.disc, '#ff6f8e', { at: [rx, ry + .04, rz], s: [1.3, .1, 1.3] });
    const o = ms.mesh(PROP); o.receiveShadow = true; this.scene.add(o); this.signs = [];
    for (const [t, [x, z], h] of [['Jobs', STUMP, 3.9], ['Preen Parlour', PARLOUR, 4.2], ['Dance ring', RING, 3], ['The Grand Oak', [0, -29], 5]]) { const s = label(t, { bg: 'rgba(59,31,63,.85)', color: '#fff' }); s.position.set(x, height(x, z) + h, z); s.scale.multiplyScalar(1.7); this.scene.add(s); this.signs.push(s); }
    this.builds = PROJECT_ART.map((f, i) => { const g = new THREE.Group(), m = new Mesher(); g.userData.at = PROJECT_AT[i]; f(m, g, this); const k = m.mesh(); k.receiveShadow = true; g.add(k); g.visible = false; this.scene.add(g); return g; });
  }
  plants() {
    const r = rng(21), dummy = new THREE.Object3D(), c = new THREE.Color();
    const inst = (geo, n, fn) => { const o = new THREE.InstancedMesh(geo, FLAT_PLAIN, n); let k = 0, t = 0; while (k < n && t++ < n * 12) { const x = (r() * 2 - 1) * 128, z = (r() * 2 - 1) * 128, y = height(x, z); if (y < 1.1 || y > 23) continue; const col = fn(x, y, z); if (!col) continue; dummy.position.set(x, y + (dummy.userData.y || 0), z); dummy.updateMatrix(); o.setMatrixAt(k, dummy.matrix); o.setColorAt(k++, c.set(col)); } o.count = k; this.scene.add(o); return o; };
    const town = (x, z) => Math.hypot(x, z + 34) < 10 || Math.hypot(x - RING[0], z - RING[1]) < 6 || inBath(x, z) < 4.2;
    const tuft = new Mesher(); for (let i = 0; i < 5; i++) tuft.add(new THREE.ConeGeometry(.055, 1, 3, 1, true), '#fff', { at: [Math.cos(i * 1.3) * .13, .32, Math.sin(i * 1.3) * .13], rot: [Math.sin(i * 1.3) * .35, 0, -Math.cos(i * 1.3) * .35], s: [1, .8, 1] });
    dummy.userData.y = 0; inst(tuft.geometry(), 3200, (x, y, z) => { if (town(x, z)) return; dummy.rotation.y = r() * 6; dummy.scale.setScalar(.55 + r() * .8); return ['#63b54a', '#86cc55', '#4c9f49', '#a5d65e'][r() * 4 | 0]; }).userData.loose = 1;
    const fl = new Mesher(); for (let i = 0; i < 5; i++) fl.add(OCT, '#fff', { at: [Math.cos(i * 1.257) * .15, .5, Math.sin(i * 1.257) * .15], s: [.12, .05, .12] }); fl.add(new THREE.CylinderGeometry(1, 1, 1, 3, 1, true), '#888', { at: [0, .24, 0], s: [.02, .5, .02] });
    inst(fl.geometry(), 1100, (x, y, z) => { if (town(x, z) || noise(x / 13, z / 13 + 50) < 0) return; dummy.rotation.y = r() * 6; dummy.scale.setScalar(.7 + r() * .7); return ['#ffffff', '#ffd84d', '#ff7fa8', '#b48bff', '#ff8a5c'][Math.floor((noise(x / 20 + 80, z / 20) * .5 + .5) * 4.9 + r() * .8) % 5]; });
    inst(G.rock, 120, () => { dummy.rotation.set(r(), r() * 6, r()); const s = .3 + r() * r() * 1.5; dummy.scale.set(s, s * .7, s); return r() < .5 ? '#a79fae' : '#c0b6bd'; }).castShadow = true;
    dummy.rotation.set(0, 0, 0);
    // berry bushes and big nectar flowers are solid landmarks for food
    const ms = new Mesher(); this.bushes = []; this.blooms = []; let t = 0;
    while (this.bushes.length < 20 && t++ < 900) { const x = (r() * 2 - 1) * 95, z = (r() * 2 - 1) * 95, y = height(x, z); if (y < 1.6 || y > 12 || town(x, z) || this.put.some(p => Math.hypot(p[0] - x, p[1] - z) < 3) || this.bushes.length < 4 && Math.hypot(x, z) > 32) continue; this.bushes.push([x, y, z]); for (let i = 0; i < 4; i++) ms.add(G.blob, '#2f8a4a', { top: '#58b85a', at: [x + Math.cos(i * 1.6) * .6, y + .5, z + Math.sin(i * 1.6) * .6], rot: [i, i, 0], s: .8 }); }
    t = 0; while (this.blooms.length < 24 && t++ < 900) { const x = (r() * 2 - 1) * 90, z = (r() * 2 - 1) * 90, y = height(x, z); if (y < 1.6 || y > 12 || town(x, z) || this.blooms.length < 5 && Math.hypot(x, z) > 30) continue; const col = ['#ff5d8f', '#ff8f3a', '#c36bff'][r() * 3 | 0]; this.blooms.push([x, y + 1.5, z]); stick(ms, [x, y - .1, z], [x, y + 1.35, z], .06, '#4f9a45', G.tube); ms.add(G.ball, '#57a84c', { at: [x + .25, y + .55, z], rot: [0, 0, .6], s: [.3, .05, .12] }); for (let i = 0; i < 6; i++) ms.add(G.ball, col, { at: [x + Math.cos(i * 1.047) * .3, y + 1.45, z + Math.sin(i * 1.047) * .3], rot: [Math.sin(i * 1.047) * .4, 0, -Math.cos(i * 1.047) * .4], s: [.24, .07, .24] }); ms.add(G.ball, '#ffe27a', { at: [x, y + 1.46, z], s: [.16, .12, .16] }); }
    const o = ms.mesh(PROP); o.receiveShadow = true; this.scene.add(o);
  }
  spots() { // where every collectable can appear; the same on every phone because the random numbers are seeded
    const S = this.items = []; let id = 0;
    for (const [type, { n }] of Object.entries({ ...FOOD, ...STUFF })) {
      const r = rng(1000 + type.length * 77 + type.charCodeAt(0)); let k = 0, t = 0;
      while (k < n && t++ < 6000) {
        const near = k < n * .3, R = near ? 34 : 118; let x = (r() * 2 - 1) * R, z = (r() * 2 - 1) * R - (near ? 6 : 0), y = height(x, z), u = 0;
        if (type === 'berry') { const b = this.bushes[k % this.bushes.length], a = r() * 6.3; x = b[0] + Math.cos(a) * 1.15; z = b[2] + Math.sin(a) * 1.15; y = b[1] + .6 + r() * .5; }
        else if (type === 'nectar') { const b = this.blooms[k]; if (!b) break;[x, y, z] = b; y += .15; }
        else if (type === 'fish') { if (k < n * .5) { const a = r() * 6.3, d = Math.sqrt(r()) * 12; x = 50 + Math.cos(a) * d; z = 28 + Math.sin(a) * d; } else { const a = r() * 6.3, d = 135 + r() * 40; x = Math.cos(a) * d; z = Math.sin(a) * d; } y = height(x, z); if (y > -2.2) continue; y = lerp(-.9, y + .7, .3 + r() * .6); u = 1; }
        else if (type === 'bug') { if (y < -1) continue; y = Math.max(y, 0) + 1.6 + r() * 4; }
        else if (type === 'stone' && k % 3 === 0) { if (k % 2) { const a = r() * 6.3, d = Math.sqrt(r()) * 13; x = 50 + Math.cos(a) * d; z = 28 + Math.sin(a) * d; } else { const a = r() * 6.3, d = 130 + r() * 28; x = Math.cos(a) * d; z = Math.sin(a) * d; } y = height(x, z); if (y > -1) continue; u = 1; }
        else if (y < 1.2 || y > (type === 'stone' ? 45 : 22) || Math.hypot(x, z + 34) < 4) continue;
        if (type === 'worm' && inBath(x, z) < 4) continue;
        S.push({ id: id++, type, x, y, z, u, ph: r() * 6.3, taken: 0 }); k++;
      } id = Math.ceil(id / 100) * 100;
    }
  }
  flock() {
    const c = new Mesher(), r = rng(8), puff = new THREE.SphereGeometry(1, 11, 8); this.clouds = new THREE.Group();
    for (let i = 0; i < 22; i++) { const a = r() * 6.3, d = 40 + r() * 190, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 58 + r() * 26, s = 4 + r() * 5, e = r() * 3; for (let k = 0; k < 7; k++) { const t = k / 3 - 1, R = s * (.95 - Math.abs(t) * .42 + r() * .22); c.add(puff, '#b9cdf0', { top: '#ffffff', at: [x + Math.cos(e) * t * s * 1.9, y + R * .42, z + Math.sin(e) * t * s * 1.9 + (r() - .5) * s * .6], s: [R * 1.1, R * .72, R] }); } }
    const m = this.cloudM = c.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })); m.castShadow = false; this.clouds.add(m); this.scene.add(this.clouds);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .3, -1, .25, -.2, 0, 0, -.1, 0, 0, .3, 0, 0, -.1, 1, .25, -.2], 3)); this.gulls = [];
    for (let i = 0; i < 16; i++) { const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : '#46414f', side: THREE.DoubleSide })); o.scale.setScalar(1.3); this.gulls.push(o); this.scene.add(o); }
  }
  sky() {
    this.sun = new THREE.DirectionalLight('#fff', 2.4); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(1024, 1024); s.camera.left = s.camera.bottom = -34; s.camera.right = s.camera.top = 34; s.camera.far = 160; s.bias = -.0012; s.normalBias = .06;
    this.hemi = new THREE.HemisphereLight('#fff', '#8ea86a', 1.5); this.scene.add(this.sun, this.sun.target, this.hemi); this.scene.fog = new THREE.Fog('#fff', 60, 330);
    this.dome = skyDome(); this.scene.add(this.dome);
  }
  // p: part of the day from 0 to 1. Sunrise is at 0, and night runs from .72 to 1.
  update(now, cam, me, dt) {
    for (const s of this.signs) { const d = s.position.distanceTo(cam.position); s.visible = d > 9 && d < 46; if (s.visible) s.material.opacity = Math.min(1, (46 - d) / 12); } const T = now / 1000; this.water.position.set(Math.round(cam.position.x / 10) * 10, 0, Math.round(cam.position.z / 10) * 10); for (const g of this.builds) { const q = g.userData.at; g.visible = !!g.userData.done && (!q || Math.hypot(me.x - q[0], me.z - q[1]) < 260); } for (const g of this.zones) g.visible = !this.indoor && Math.hypot(me.x - g.userData.x, me.z - g.userData.z) < g.userData.reach;
    for (const f of this.movers) f(T % 1e5, T); this.meadow.tick(me, !this.indoor && inHawaii(me.x)); const p = this.day = (T / DAY + .12) % 1; this.time.value = T % 1000;
    let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= p) i++; const A = SKY[i], B = SKY[i + 1], t = smooth(A[0], B[0], p), mix = (o, k) => o.set(A[k]).lerp(tmpC.set(B[k]), t);
    mix(LOOK.uSkyA.value, 1); mix(LOOK.uSkyB.value, 2); mix(this.sun.color, 3); this.sun.intensity = lerp(A[4], B[4], t); this.hemi.intensity = lerp(A[5], B[5], t); mix(this.hemi.color, 6);
    const n = this.night = smooth(.7, .77, p) * (1 - smooth(.95, 1, p)); LOOK.uNight.value = n; LOOK.uSunC.value.copy(this.sun.color); mix(this.hemi.groundColor, 7); this.bounce.copy(this.hemi.groundColor);
    LOOK.uDay.value.copy(this.sun.color).multiplyScalar(this.sun.intensity * .21).add(tmpC.copy(this.hemi.color).multiplyScalar(this.hemi.intensity * .24)); LOOK.uFar.value.set('#0b8fd6').multiply(LOOK.uDay.value).lerp(LOOK.uSkyB.value, .13);
    const a = n > .5 ? Math.PI * lerp(.25, .75, (p - .72) / .28) : Math.PI * clamp(.06 + p / .72 * .9, .06, .955), dir = tmpV.set(Math.cos(a), Math.sin(a) * .9 + .12, .45).normalize(); LOOK.uSun.value.copy(dir);
    this.sun.position.copy(me).addScaledVector(dir, 80); this.sun.target.position.copy(me); this.dome.position.copy(cam.position);
    const under = cam.position.y < .05, f = this.scene.fog; if (under) { f.color.set('#1f8fae').lerp(tmpC.set('#0b3350'), n * .7); f.near = 4; f.far = 72; } else { f.color.copy(LOOK.uSkyB.value); f.near = 110; f.far = 520; }
    this.dome.visible = !under; this.scene.background = under ? f.color : null; this.under = under; LOOK.uUnder.value = under ? 1 : 0;
    { const s = seaOf(me.x); this.clouds.position.set(s.x, 0, s.z); } this.cloudM.material.color.set('#ffffff').lerp(this.sun.color, .45).multiplyScalar(lerp(1, .2, n)); this.clouds.rotation.y = T * .0025 % 6.2832; this.gulls.forEach((g, k) => { const c = k < 8 ? 1 : -1, s = T * .16 * c + (k % 8) * .11, R = k < 8 ? 46 : 78, w = Math.sin(T * 7 + k); g.position.set(Math.cos(s) * R + (k < 8 ? 10 : -20) + seaOf(me.x).x, 34 + (k % 8 % 3) * 2 + c * 5, Math.sin(s) * R + (k % 2) * 3); g.rotation.y = -s + (c > 0 ? 0 : Math.PI); g.scale.y = 1.3 + w * 2.4; });
    this.builds[1].children.forEach(o => { if (o.isPoints) o.material.opacity = .35 + n * .65; });
  }
  ground(x, z) { const h = height(x, z); if (inPark(x, z, 2)) { const p = parkAt(x, z); if (p) return Math.max(h, p.h); } return h; }
  // Hawaiʻi is only built once you are on the way there
  nextHi(p) { const l = HBUILD.filter(b => !b.done && (!p || Math.hypot(b.x - p.x, b.z - p.z) < p.reach)); if (l[0]) { l[0].done = 1; l[0].build(this); } return l.length > 1; }
  hiNear({ x, z }, reach) { while (this.nextHi({ x, z, reach })); }
}
const OCT = new THREE.OctahedronGeometry(1), tmpC = new THREE.Color(), tmpV = new THREE.Vector3();
const FLAT_PLAIN = new THREE.MeshLambertMaterial({ flatShading: true });
const LEAF = { oak: ['#3f9a47', '#8ed25a'], birch: ['#86b83a', '#f0dc58'], cherry: ['#f27ea6', '#ffd3e2'], pine: ['#1f6f55', '#4aa873'] };
//           at    zenith     horizon    light      sun  sky  ambient    light from below
const SKY = [[0, '#5f86dc', '#ffc7a0', '#ffb67e', 2, 1.4, '#e4d2ea', '#e8b890'], [.1, '#1f86ea', '#c4ecff', '#fff0d2', 2.5, 2, '#d3e8ff', '#e6d3a6'], [.5, '#1b7fe6', '#bfeaff', '#fff4dc', 2.55, 2, '#d3e8ff', '#e6d3a6'], [.62, '#5a63d2', '#ffb98a', '#ffa765', 2.3, 1.45, '#ecc6d8', '#e8a880'], [.69, '#3f3f9c', '#ff8f7a', '#ff8a5c', 1.5, 1.25, '#c7a6dc', '#c08898'],
  [.76, '#161d58', '#4f5aa6', '#a9bcff', 1, 1.15, '#8f9be8', '#5a5f9c'], [.94, '#161d58', '#5560aa', '#a9bcff', 1, 1.15, '#8f9be8', '#5a5f9c'], [1, '#5f86dc', '#ffc7a0', '#ffb67e', 2, 1.4, '#e4d2ea', '#e8b890']];

let glowT; export function glow() { if (glowT) return glowT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return glowT = new THREE.CanvasTexture(c); }
