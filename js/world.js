import { THREE, Mesher, G, FLAT, TREE, PROP, stick, rng, hash, noise, lerp, clamp, smooth, label } from './kit.js';
import { FOOD, STUFF } from './data.js';

export const SIZE = 210, OAK = [0, -34], PARLOUR = [-19, -17], STUMP = [10, -19.5], RING = [21, -7], DAY = 600;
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
export function height(x, z) { return rawHeight(x, z); }
const slope = (x, z) => Math.hypot(height(x + 1, z) - height(x - 1, z), height(x, z + 1) - height(x, z - 1)) / 2;

export class World {
  constructor(scene) {
    this.scene = scene; this.perches = []; this.trunks = []; this.water = { value: 0 };
    this.time = { value: 0 }; this.terrain(); this.sea(); this.trees(); this.town(); this.plants(); this.sky(); this.spots(); this.flock();
  }
  terrain() {
    const N = 150, g0 = new THREE.PlaneGeometry(SIZE * 2, SIZE * 2, N, N).rotateX(-Math.PI / 2), p = g0.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    const g = g0.toNonIndexed(); g.computeVertexNormals(); const P = g.attributes.position, N3 = g.attributes.normal, col = [], c = new THREE.Color(), pal = k => new THREE.Color(k);
    const deep = pal('#3b8f94'), sand = pal('#f3dba0'), g1 = pal('#7cc653'), g2 = pal('#5aae4c'), g3 = pal('#a8d65c'), rock = pal('#9b8f9d'), rock2 = pal('#7f7488'), snow = pal('#ffffff'), pathC = pal('#e9cd8f');
    for (let i = 0; i < P.count; i += 3) {
      const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3, ny = N3.getY(i), v = hash(i);
      if (y < -.3) c.copy(sand).lerp(deep, smooth(0, -7, y)); else if (y < 1) c.copy(sand);
      else if (y > 33) c.copy(snow); else if (ny < .78 || y > 24) c.copy(rock).lerp(rock2, v);
      else { c.copy(g1).lerp(g2, smooth(-.4, .6, noise(x / 17, z / 17))).lerp(g3, smooth(.1, .8, noise(x / 11 + 40, z / 11)) * .8); if (Math.hypot(x, z + 34) < 9.5 || Math.hypot(x - RING[0], z - RING[1]) < 5.4 || Math.abs(x - Math.sin(z / 9) * 2) < 1.6 && z > -30 && z < 14) c.copy(pathC); }
      c.multiplyScalar(.95 + v * .1); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, FLAT); m.receiveShadow = true; this.scene.add(m);
  }
  sea() {
    const wave = `float w = sin(position.x*.21+uT*1.1)*.10+sin(position.z*.27+uT*.9)*.10+sin((position.x+position.z)*.6+uT*1.7)*.04;`;
    const mat = this.seaMat = new THREE.MeshPhongMaterial({ color: '#36b7d0', transparent: true, opacity: .74, shininess: 90, specular: '#fff2cf', flatShading: true, side: THREE.DoubleSide, depthWrite: false });
    mat.onBeforeCompile = s => { s.uniforms.uT = this.time; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; ${wave} transformed.y += w;`); };
    const o = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 120, 120).rotateX(-Math.PI / 2), mat); this.scene.add(o);
    const ms = new Mesher(), r = rng(5); // lily pads and reeds
    for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = 9 + r() * 8, x = 50 + Math.cos(a) * d, z = 28 + Math.sin(a) * d, s = .6 + r() * .7; if (height(x, z) > -.5) continue; ms.add(G.disc, '#4fae58', { at: [x, .14, z], s: [s, .06, s] }); if (r() < .4) for (let k = 0; k < 6; k++) ms.add(G.small, k % 2 ? '#ff9ec4' : '#ffc3da', { at: [x + Math.cos(k) * .16, .3, z + Math.sin(k) * .16], rot: [Math.sin(k) * .5, 0, -Math.cos(k) * .5], s: [.1, .22, .1] }); }
    for (let i = 0; i < 420; i++) { const a = r() * 6.3, d = 14 + r() * 9, x = 50 + Math.cos(a) * d, z = 28 + Math.sin(a) * d, h = height(x, z); if (h < -1 || h > .5 || Math.sin(a * 4) < -.1) continue; const H = 1.6 + r() * 1.4; stick(ms, [x, h, z], [x + r() * .3, h + H, z + r() * .3], .035, '#5b9a45', G.tube); if (r() < .5) ms.add(G.small, '#7a4a2b', { at: [x + .12, h + H, z + .12], s: [.08, .28, .08] }); }
    const reeds = ms.mesh(PROP); reeds.castShadow = false; this.scene.add(reeds);
  }
  perch(x, y, z, yaw) { this.perches.push({ x, y, z, yaw, i: this.perches.length }); }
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
      for (const t of [.4, .62, .84]) { const p = at(t), q = at(t + .01); this.perch(p[0], p[1] + lerp(.44, .26, t), p[2], Math.PI / 2 - a + (t === .62 ? Math.PI : 0)); }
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
    this.builds = PROJECT_ART.map(f => { const g = new THREE.Group(), m = new Mesher(); f(m, g, this); const k = m.mesh(); k.receiveShadow = true; g.add(k); g.visible = false; this.scene.add(g); return g; });
  }
  plants() {
    const r = rng(21), dummy = new THREE.Object3D(), c = new THREE.Color();
    const inst = (geo, n, fn) => { const o = new THREE.InstancedMesh(geo, FLAT_PLAIN, n); let k = 0, t = 0; while (k < n && t++ < n * 12) { const x = (r() * 2 - 1) * 128, z = (r() * 2 - 1) * 128, y = height(x, z); if (y < 1.1 || y > 23) continue; const col = fn(x, y, z); if (!col) continue; dummy.position.set(x, y + (dummy.userData.y || 0), z); dummy.updateMatrix(); o.setMatrixAt(k, dummy.matrix); o.setColorAt(k++, c.set(col)); } o.count = k; this.scene.add(o); return o; };
    const town = (x, z) => Math.hypot(x, z + 34) < 10 || Math.hypot(x - RING[0], z - RING[1]) < 6 || inBath(x, z) < 4.2;
    const tuft = new Mesher(); for (let i = 0; i < 5; i++) tuft.add(new THREE.ConeGeometry(.055, 1, 3, 1, true), '#fff', { at: [Math.cos(i * 1.3) * .13, .32, Math.sin(i * 1.3) * .13], rot: [Math.sin(i * 1.3) * .35, 0, -Math.cos(i * 1.3) * .35], s: [1, .8, 1] });
    dummy.userData.y = 0; inst(tuft.geometry(), 3200, (x, y, z) => { if (town(x, z)) return; dummy.rotation.y = r() * 6; dummy.scale.setScalar(.55 + r() * .8); return ['#63b54a', '#86cc55', '#4c9f49', '#a5d65e'][r() * 4 | 0]; });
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
    const c = new Mesher(), r = rng(8); this.clouds = new THREE.Group();
    for (let i = 0; i < 22; i++) { const a = r() * 6.3, d = 40 + r() * 190, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 58 + r() * 26, s = 4 + r() * 5; for (let k = 0; k < 5; k++) c.add(G.blob, '#e8eefc', { top: '#ffffff', at: [x + (k - 2) * s * .75, y + (k % 2) * s * .22, z + r() * s * .5], rot: [k, k, 0], s: [s * (.75 + r() * .3), s * .48, s * .7] }); }
    const m = c.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: '#8f9bb5', emissiveIntensity: .35 })); m.castShadow = false; this.clouds.add(m); this.scene.add(this.clouds);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .3, -1, .25, -.2, 0, 0, -.1, 0, 0, .3, 0, 0, -.1, 1, .25, -.2], 3)); this.gulls = [];
    for (let i = 0; i < 16; i++) { const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : '#46414f', side: THREE.DoubleSide })); o.scale.setScalar(1.3); this.gulls.push(o); this.scene.add(o); }
  }
  sky() {
    this.sun = new THREE.DirectionalLight('#fff', 2.4); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(1024, 1024); s.camera.left = s.camera.bottom = -34; s.camera.right = s.camera.top = 34; s.camera.far = 160; s.bias = -.0012; s.normalBias = .06;
    this.hemi = new THREE.HemisphereLight('#fff', '#8ea86a', 1.5); this.scene.add(this.sun, this.sun.target, this.hemi); this.scene.fog = new THREE.Fog('#fff', 60, 330);
    this.skyU = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, sun: { value: new THREE.Vector3() }, sc: { value: new THREE.Color() }, night: { value: 0 } };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 a,b,sun,sc;uniform float night;
      void main(){vec3 n=normalize(d);float h=clamp(n.y*1.7,0.,1.);vec3 c=mix(b,a,pow(h,.7));float s=dot(n,sun);c+=sc*(smoothstep(.9965,.998,s)*.9+pow(max(s,0.),18.)*.32);
      vec3 g=floor(n*95.);float r=fract(sin(dot(g,vec3(12.98,78.23,37.7)))*43758.5);vec3 f=fract(n*95.)-.5;c+=night*step(.9955,r)*smoothstep(.32,.0,length(f))*step(.04,n.y);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` }));
    this.dome.renderOrder = -1; this.scene.add(this.dome);
  }
  // p: part of the day from 0 to 1. Sunrise is at 0, and night runs from .72 to 1.
  update(now, cam, me, dt) {
    for (const s of this.signs) s.visible = s.position.distanceTo(cam.position) > 13; const T = now / 1000, p = this.day = (T / DAY + .12) % 1; this.time.value = T % 1000;
    let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= p) i++; const A = SKY[i], B = SKY[i + 1], t = smooth(A[0], B[0], p), mix = (o, k) => o.set(A[k]).lerp(tmpC.set(B[k]), t);
    mix(this.skyU.a.value, 1); mix(this.skyU.b.value, 2); mix(this.sun.color, 3); this.sun.intensity = lerp(A[4], B[4], t); this.hemi.intensity = lerp(A[5], B[5], t); mix(this.hemi.color, 6);
    const n = this.night = smooth(.7, .77, p) * (1 - smooth(.95, 1, p)); this.skyU.night.value = n; this.skyU.sc.value.copy(this.sun.color);
    const a = n > .5 ? Math.PI * lerp(.25, .75, (p - .72) / .28) : Math.PI * clamp(.1 + p / .72 * .8, .1, .9), dir = tmpV.set(Math.cos(a), Math.sin(a) * .9 + .12, .45).normalize(); this.skyU.sun.value.copy(dir);
    this.sun.position.copy(me).addScaledVector(dir, 80); this.sun.target.position.copy(me); this.dome.position.copy(cam.position);
    const under = cam.position.y < .05, f = this.scene.fog; if (under) { f.color.set('#1f8fae').lerp(tmpC.set('#0b3350'), n * .7); f.near = 1; f.far = 34; } else { f.color.copy(this.skyU.b.value); f.near = 70; f.far = 340; }
    this.dome.visible = !under; this.scene.background = under ? f.color : null; this.under = under;
    this.clouds.rotation.y = T * .0025 % 6.2832; this.gulls.forEach((g, k) => { const c = k < 8 ? 1 : -1, s = T * .16 * c + (k % 8) * .11, R = k < 8 ? 46 : 78, w = Math.sin(T * 7 + k); g.position.set(Math.cos(s) * R + (k < 8 ? 10 : -20), 34 + (k % 8 % 3) * 2 + c * 5, Math.sin(s) * R + (k % 2) * 3); g.rotation.y = -s + (c > 0 ? 0 : Math.PI); g.scale.y = 1.3 + w * 2.4; });
    this.builds[1].children.forEach(o => { if (o.isPoints) o.material.opacity = .35 + n * .65; });
  }
  ground(x, z) { return height(x, z); }
}
const OCT = new THREE.OctahedronGeometry(1), tmpC = new THREE.Color(), tmpV = new THREE.Vector3();
const FLAT_PLAIN = new THREE.MeshLambertMaterial({ flatShading: true });
const LEAF = { oak: ['#3f9a47', '#8ed25a'], birch: ['#86b83a', '#f0dc58'], cherry: ['#f27ea6', '#ffd3e2'], pine: ['#1f6f55', '#4aa873'] };
//           at    zenith     horizon    light      sun  sky  ambient
const SKY = [[0, '#6b8fd8', '#ffc59a', '#ffb27a', 1.9, 1.15, '#ffd9c9'], [.1, '#4aa8ee', '#d3f0ff', '#fff0d2', 2.6, 1.5, '#e6f4ff'], [.5, '#3f9ced', '#cfeefc', '#fff4dc', 2.7, 1.5, '#e6f4ff'], [.64, '#6a6fd0', '#ffb27d', '#ff9f5e', 2.1, 1.2, '#ffd2c4'],
  [.74, '#20265c', '#5b5a9c', '#a9bcff', 1, .95, '#8f9be0'], [.94, '#20265c', '#575a9e', '#a9bcff', 1, .95, '#8f9be0'], [1, '#6b8fd8', '#ffc59a', '#ffb27a', 1.9, 1.15, '#ffd9c9']];

const PROJECT_ART = [
  (m, g) => { const x = -6.5, z = -20, y = height(x, z); m.add(G.disc, '#d9d2e0', { at: [x, y + .15, z], s: [2.2, .5, 2.2] }); m.add(G.disc, '#6bd6ea', { at: [x, y + .38, z], s: [1.9, .1, 1.9] }); m.add(G.taper, '#ece6f1', { at: [x, y + 1.1, z], s: [.35, 1.7, .35] }); m.add(G.disc, '#ece6f1', { at: [x, y + 1.95, z], s: [1.15, .2, 1.15] }); m.add(G.disc, '#6bd6ea', { at: [x, y + 2.06, z], s: [1, .05, 1] }); for (let i = 0; i < 9; i++) { const a = i * .698; for (let k = 0; k < 4; k++) m.add(G.small, '#d8f8ff', { at: [x + Math.cos(a) * (.2 + k * .33), y + 2.95 - (k - .6) ** 2 * .22, z + Math.sin(a) * (.2 + k * .33)], s: .09 }); } },
  (m, g) => { const pts = []; for (let i = 0; i < 40; i++) { const a = i * .314, d = 10.5, x = Math.cos(a) * d * .9, z = -34 + Math.sin(a) * d, y = 2.6 + 5 - Math.sin((i % 5) / 5 * Math.PI) * 1.1; pts.push(x, y - .25, z); m.add(G.small, '#ffe9a0', { at: [x, y - .25, z], s: [.17, .23, .17] }); if (i % 5 === 0) stick(m, [x, height(x, z) - .3, z], [x, y + .1, z], .09, '#9a6a3d', G.tube); } const pg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffd25e', size: 1.5, map: glow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); },
  (m) => { ['#ff7b6b', '#ffd05a', '#6cc7f2', '#a6df72', '#d59bf5', '#ff9fc3'].forEach((c, i) => { const a = -.3 + i * .72, x = Math.cos(a) * 14.5, z = -34 + Math.sin(a) * 14.5, h = 3.2 + (i % 3) * 1.1, y = height(x, z), r = Math.PI / 2 - a; stick(m, [x, y - .3, z], [x, y + h, z], .12, '#8d5c33', G.tube); m.add(G.box, c, { at: [x, y + h + .6, z], rot: [0, r, 0], s: [1.2, 1.25, 1.1] }); m.add(new THREE.CylinderGeometry(.01, 1, 1, 4).rotateY(Math.PI / 4), '#7a4632', { at: [x, y + h + 1.6, z], rot: [0, r, 0], s: [1.15, .9, 1.1] }); m.add(G.ball, '#3a2430', { at: [x - Math.cos(a) * .56, y + h + .68, z - Math.sin(a) * .56], s: .25 }); }); },
];
let glowT; export function glow() { if (glowT) return glowT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return glowT = new THREE.CanvasTexture(c); }
