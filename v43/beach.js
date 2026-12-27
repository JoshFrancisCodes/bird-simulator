// Lying on the beach: on a towel, or right in the sand. Tummy up with shades on, or tummy down with your wings spread
import { THREE, Mesher, G, SOFT, PROP, stick, clamp, damp, lerp, angle, drop } from './kit.js';
import { isleAt, group } from './isles.js';
import { sfx, hiss } from './audio.js';
import { toast } from './ui.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.random, D = Math.hypot, SAND = ['#f3dba0', '#f6e3b4', '#efd79c', '#3b3640'], pick = l => l[R() * l.length | 0];
const LOOKS = [['#ff6f61', '#fff3e0'], ['#2fb5c8', '#ffffff'], ['#ffc93c', '#ff8a3c'], ['#8a63f0', '#ffd6ec'], ['#3f9a5a', '#fff3c9']];
// Towels that are always out, one pair of wings wide: x, z
const SPOTS = [[-120, 56], [-74, 104], [124, -20], [-386, -56], [-280, 72], [-66, 356], [84, 402], [278, -30], [426, 2], [1612, 82], [1238, -94], [1224, -222], [1778, -56], [1820, 110], [1840, 450], [1896, 326]];

// A towel around 0, 0, long along z. up(x, z) is how much higher the ground is there
export function towel(m, k = 0, up = () => 0) {
  const [a, b] = LOOKS[k % LOOKS.length]; for (let i = 0; i < 9; i++) for (const x of [-.36, .36]) { const z = (i - 4) * .33; m.add(G.box, i % 2 ? b : a, { at: [x, up(x, z) + .05, z], s: [.73, .07, .34] }); }
  for (const z of [-1.55, 1.55]) for (let i = 0; i < 9; i++) m.add(G.box, b, { at: [(i - 4) * .17, up(0, z) + .04, z], s: [.05, .04, .16] }); m.add(G.ball, a, { at: [0, up(0, 1.18) + .12, 1.18], s: [.42, .09, .24], top: b });
}

export function makeBeach(X) {
  const { S, me, world, scene, ground, floor, friends, burst, earn, touch, headOf, out } = X, P = me.p; let lay = null, still = 0, angels = [], crab = null, heart = 0;
  const slope = (x, z) => [ground(x - .8, z) - ground(x + .8, z), ground(x, z - .8) - ground(x, z + .8)];
  const tilt = (g, x, z) => { const [a, b] = slope(x, z); g.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(a, 1.6, b).normalize())); };
  // Which way the water is
  function sea(x, z) { let sx = 0, sz = 0; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; let w = 0; for (const d of [6, 12, 20, 30]) if (ground(x + Math.sin(a) * d, z + Math.cos(a) * d) < -.2) w += 1 / d; sx += Math.sin(a) * w; sz += Math.cos(a) * w; } return D(sx, sz) > .02 ? Math.atan2(sx, sz) : null; }

  const towels = SPOTS.map(([x, z], i) => { const w = sea(x, z) ?? 0; for (let k = 0; k < 8 && ground(x + Math.sin(w) * .3, z + Math.cos(w) * .3) > .62; k++) { x += Math.sin(w) * .3; z += Math.cos(w) * .3; } const y = ground(x, z), yaw = w + Math.PI, g = group(world, x, z, 95), o = new THREE.Group(), m = new Mesher(); towel(m, i); const t = m.mesh(SOFT); t.receiveShadow = true; o.rotation.y = yaw; o.add(t); o.position.set(x, y + .02, z); tilt(o, x, z); g.add(o);
    const q = new Mesher(), px = x + Math.sin(w + 1.5) * 2, pz = z + Math.cos(w + 1.5) * 2, py = ground(px, pz), [c, d] = LOOKS[(i + 2) % 5]; stick(q, [px, py - .4, pz], [px, py + 2.7, pz], .06, '#f4efe6', G.tube); for (let k = 0; k < 8; k++) q.add(G.cone5, k % 2 ? c : d, { at: [px + Math.cos(k * .785) * .85, py + 2.6, pz + Math.sin(k * .785) * .85], rot: [0, -k * .785, -.28], s: [.95, .24, .56] }); g.add(q.mesh(PROP)); world.perch(px, py + 2.95, pz, yaw + Math.PI); return { x, y, z, yaw }; });
  { // under the umbrellas of Waikīkī and Kāneʻohe
    const l = [...Array(9)].map((_, i) => [1540 + i * 5.6 + i % 2 - 1.1, 112.1 + i % 3 * 1.6]).concat([[1529, 131.6], [1599.9, -73.4], [1605.9, -71.4]]), gs = {}; l.forEach(([x, z], i) => { const y = ground(x, z), k = i < 9 ? 0 : i, yaw = Math.PI + .3, o = new THREE.Group(), m = new Mesher(), g = gs[k] ||= group(world, k ? x : 1562, k ? z : 114, k ? 95 : 120); towel(m, i + 1); const t = m.mesh(SOFT); t.receiveShadow = true; o.rotation.y = yaw; o.add(t); o.position.set(x, y + .02, z); tilt(o, x, z); g.add(o); towels.push({ x, z, y, yaw }); });
  }

  function near() { let b = null, d0 = 1.9; const own = [...out.live.values()].filter(o => o.p.k.startsWith('h:towel')).map(o => ({ x: o.p.x, y: o.p.y, z: o.p.z, yaw: o.p.r * Math.PI / 4 })); for (const t of [...towels, ...own]) { const d = D(t.x - P.x, t.z - P.z) + (t.n ? .6 : 0); if (d < d0 && Math.abs(t.y - P.y) < 1) { d0 = d; b = t; } } return b; }
  const taken = t => [...friends.values()].some(f => f.lie && D(f.p.x - t.x, f.p.z - t.z) < .8), kind = (x, z) => { const y = ground(x, z), I = isleAt(x, z); if (y < .12) return ''; if (x > 1532 && x < 1590 && z > 107 && z < 130 && y < 3) return 'sand'; const c = I ? I.paint(y, .95, .5, x - I.x, z - I.z) : y < 1 ? SAND[0] : ''; return SAND.includes(c) ? 'sand' : y < 1.6 && /^#f/i.test(c) && I?.id === 'snow' ? 'snow' : ''; };

  function down(t, on) {
    const s = sea(P.x, P.z); let yaw = t ? t.yaw : s == null ? me.yaw : s + Math.PI; // in the sand your feet point at the water, so you can see it
    lay = { x: t ? t.x : P.x, z: t ? t.z : P.z, yaw, on, t: 0, side: [0, 0], up: t?.up ?? (on === 'sand' ? 0 : .07) }; me.lie = 1; me.dance = 0; me.snug = null; me.goal = me.perch = null; me.mode = 'walk'; me.v.set(0, 0, 0); X.shut(); hiss(.35, 900, { v: .16 }); burst('puff', P, 5, { size: .3, up: .5 });
    toast(X.night() > .5 ? pick(['The sand is still warm. So many stars', 'Listen to the waves. Good night, everybody']) : pick(['Ahhh', 'Nothing to do and all day to do it', 'This is the life', 'The sun is doing all the work']), 2600);
  }
  function up() {
    if (!me.lie) return; const l = lay; me.lie = 0; lay = null; still = 0; if (crab) crab.go = 1; if (!l || l.on === 'towel' || l.t < 2) return; // you leave your shape behind
    const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: l.on === 'snow' ? '#8fb4d8' : '#8f6c38', transparent: true, opacity: .45, depthWrite: false }), k = me.bird.scale, o = new THREE.Group(); let n = 0; const e = (x, z, a, b, r) => { const q = new THREE.Mesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), mat); q.position.set(x * k, n++ * .004, z * k); q.scale.set(a * k, 1, b * k); q.rotation.y = r; o.add(q); };
    e(0, 0, .3, .5, 0); e(0, .5, .2, .2, 0); for (const s of [1, -1]) { e(s * .55, .1, .52, .22, s * .25); e(s * .5, -.08, .44, .18, s * .6); } e(0, -.6, .16, .24, 0); o.rotation.y = l.yaw; g.add(o); tilt(g, l.x, l.z); g.position.set(l.x, ground(l.x, l.z) + .05, l.z); scene.add(g); angels.push({ g, mat, t: 0 }); if (angels.length > 5) wipe(angels.shift());
  }
  const wipe = a => { drop(a.g); a.mat.dispose(); };

  function acts(add) {
    if (me.lie) { add(me.lie === 1 ? 'Turn over' : 'Turn back', () => { me.lie = 3 - me.lie; hiss(.25, 900, { v: .14 }); }, .01); add('Get up', up, .02); return; }
    if (me.room || me.rail || me.mode !== 'walk' || me.dance) return; const t = near(); if (t && !taken(t)) return add(t.n || 'Lie on the towel', () => down(t, 'towel'), .95);
    if (still > 1.1) { const k = kind(P.x, P.z); if (k && P.y < ground(P.x, P.z) + .3) add(`Lie in the ${k}`, () => down(null, k), 1.7); }
  }

  // A crab that wants to know what you are doing
  function crabCall() { const g = new THREE.Group(), m = new Mesher(), a = lay.yaw + Math.PI / 2 + R() * .5; m.add(G.ball, '#f0653f', { at: [0, .16, 0], s: [.2, .12, .15], top: '#ff9a6a' }); for (const s of [1, -1]) { for (let i = 0; i < 3; i++) stick(m, [s * .14, .14, (i - 1) * .08], [s * .32, 0, (i - 1) * .13], .02, '#d9502e', G.tube); stick(m, [s * .06, .24, .08], [s * .07, .36, .1], .014, '#d9502e', G.tube); m.add(G.small, '#1b1a22', { at: [s * .07, .37, .1], s: .032 }); m.add(G.ball, '#ff7f50', { at: [s * .26, .24, .16], s: [.09, .07, .08] }); } g.add(m.mesh(SOFT)); scene.add(g); crab = { g, a, x: lay.x + Math.sin(a) * 7, z: lay.z + Math.cos(a) * 7, t: 0, go: 0, k: 0 }; }
  function crabTick(dt, t) {
    const c = crab; c.t += dt; const s = c.go ? c.a : c.a + Math.PI, far = D(c.x - P.x, c.z - P.z), walk = c.go || far > 1.15 + me.bird.scale * .3; if (walk) { const v = c.go ? 4 : 1.7; c.x += Math.sin(s) * v * dt; c.z += Math.cos(s) * v * dt; }
    else if (!c.k) { c.k = 1; c.at = c.t; sfx.tap(); if (X.play.once('crab')) { S.mats.shell = (S.mats.shell || 0) + 1; toast('A crab brought you a shell. Very quietly, so you could sleep', 4000); touch(); } else toast('A crab is looking at you', 2200); } else if (c.t - c.at > 9) c.go = 1;
    c.g.position.set(c.x, Math.max(-.1, ground(c.x, c.z)) + (walk ? Math.abs(Math.sin(t * 20)) * .04 : 0), c.z); c.g.rotation.set(0, c.a + Math.PI + (walk ? Math.PI / 2 : 0), walk ? 0 : Math.sin(t * 5) * .08); if (c.go && (far > 12 || c.t > 60)) { drop(c.g); crab = null; }
  }

  function tick(dt, t) {
    for (const a of [...angels]) { a.t += dt; a.mat.opacity = .45 * clamp((70 - a.t) / 20, 0, 1); if (a.t > 70) { wipe(a); angels = angels.filter(q => q !== a); } } if (crab) crabTick(dt, t);
    if (!me.lie) { still = me.mode === 'walk' && !me.room && D(me.v.x, me.v.z) < .4 ? still + dt : 0; return; }
    if (!lay || me.mode !== 'walk' || me.room || me.rail || me.dance || me.shot || D(P.x - lay.x, P.z - lay.z) > 3) return up();
    const l = lay; l.t += dt; P.x = lerp(P.x, l.x, damp(7, dt)); P.z = lerp(P.z, l.z, damp(7, dt)); P.y = floor(P.x, P.z, P.y + .6) + l.up; me.v.set(0, 0, 0); me.yaw += angle(l.yaw - me.yaw) * damp(7, dt); if (l.t < 1.6) X.look((l.on === 'towel' ? sea(l.x, l.z) ?? l.yaw + Math.PI : l.yaw + Math.PI) + 1, damp(3.5, dt), .36);
    if (X.night() < .5) { const i = me.lie - 1, was = Math.min(...l.side); l.side[i] += dt; if (was < 14 && Math.min(...l.side) >= 14) { me.gleam = Math.max(me.gleam, 180); burst('star', headOf(me), 14); sfx.good(); toast('Toasted evenly on both sides! Warm feathers fly faster for three minutes', 4500); touch(); } else if (l.side[i] - dt < 14 && l.side[i] >= 14 && l.side[1 - i] < 14) toast(me.lie === 1 ? 'Your tummy is nice and warm. Time to turn over?' : 'Your back is nice and warm. Time to turn over?', 3500); }
    if (!crab && l.t > 11 && l.t - dt <= 11 && kind(P.x, P.z) === 'sand') crabCall();
    const f = [...friends.values()].find(f => f.lie && f.p.distanceTo(P) < 7); if (f) { l.f = (l.f || 0) + dt; if ((heart += dt) > 2.4) { heart = 0; burst('heart', headOf(me), 1); } if (l.f > 8 && l.f - dt <= 8) { sfx.love(); if (X.play.once('sun' + f.pid)) { earn(6, 1); toast(`A beach day with ${f.name}! 6 seeds, for doing nothing at all`, 4500); touch(); } } }
  }
  // How a bird lies there: 1 is on its back, 2 is on its tummy. dip is how much the beach slopes from its feet to its head
  function pose(o) { const k = o === me ? me.lie : o.speed < .5 ? o.lie : 0; if (!k) return null; const a = o.yaw, s = Math.sin(a) * .7, c = Math.cos(a) * .7; return { lie: k, dip: Math.abs(ground(o.p.x, o.p.z) - o.p.y) > .4 ? 0 : -Math.atan2(ground(o.p.x + s, o.p.z + c) - ground(o.p.x - s, o.p.z - c), 1.4), sun: X.night() < .5 }; }
  return { acts, tick, up, pose, down, towels, get lay() { return lay; } };
}
