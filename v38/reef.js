// The sea runs: four long rows of arches, reefs, tunnels and caves in the sea around the home island, above and below the water.
// Everything stands beside or around one winding path, so a fast bird can keep its speed all the way: under, out, over and under again.
// Each opening is a gap. Going through one quickly gives speed, and from the first arch to the last is a timed run.
import { THREE, Mesher, G, SOFT, PROP, stick, clamp, lerp, rng, angle } from './kit.js';
import { height } from './world.js';
import { group, put } from './isles.js';
import { hiss, tone } from './audio.js';
import { toast, h } from './ui.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), D = Math.hypot, FLOOR = -9.2, RAD = Math.PI / 180;
// [metres along the path, kind, height of the middle of the opening, its radius, length]
const A = 'arch', O = 'ring', T = 'tunnel', C = 'cave', K = 'slot';
export const RUNS = [
  { id: 'shell', name: 'Shell Coast', from: 3, to: 73, wave: [2, .4], stone: ['#e0b070', '#d39a5c', '#efcb92'], top: '#fff0c8', plant: ['#ffb45a', '#ff8f6b', '#ffe08a'], fish: '#ffd84d',
    way: [[8, A, 3, 4.6], [30, O, -4.6, 2.8], [44, T, -5, 3, 14], [70, K, -4.4, 2.2], [92, A, 6, 3.4], [118, A, 7.5, 3], [138, O, -4.4, 2.6], [150, C, -4.8, 3.8, 18], [178, O, -4.6, 2.4], [198, A, 5, 4.2]] },
  { id: 'coral', name: 'Coral Canyon', from: 79, to: 149, wave: [3, 1.6], stone: ['#ff8fa8', '#e8708f', '#c77fd6'], top: '#ffd9c8', plant: ['#ff6f91', '#ffa45c', '#b48bff', '#5fe0c8'], fish: '#ff8a4a',
    way: [[8, A, 3, 4.6], [32, O, -4.4, 2.6], [46, O, -5.4, 2.4], [60, O, -4.2, 2.4], [74, C, -4.8, 3.8, 20], [106, K, -4.4, 2.1], [128, A, 7, 3], [152, O, -4.6, 2.6], [164, T, -5, 3, 14], [198, A, 5, 4.2]] },
  { id: 'ruins', name: 'Sunken Ruins', from: 155, to: 225, wave: [2.5, 3], box: 1, stone: ['#b8b09a', '#9a937e', '#cbc4ae'], top: '#9fc48a', plant: ['#3f9f6b', '#6fbf5a', '#2f8f7a'], fish: '#7fe0ff',
    way: [[8, A, 3.5, 4.6], [28, K, -4.4, 2.2], [42, T, -5, 2.9, 18], [72, O, -4.4, 2.4], [94, A, 6.5, 3], [114, A, 9, 3], [134, A, 6, 2.8], [156, O, -4.6, 2.5], [170, K, -4.6, 2], [198, A, 5, 4.2]] },
  { id: 'ice', name: 'Ice Arches', from: 231, to: 301, wave: [2, 5], out: 5, stone: ['#a9dcf5', '#8cc8ec', '#c8eaff'], top: '#ffffff', plant: ['#8fd8f2', '#c7a9ff', '#e4f6ff'], fish: '#d8e6ff',
    way: [[8, A, 3, 4.6], [28, A, 6, 3.4], [50, O, -4.6, 2.6], [64, C, -4.8, 3.8, 18], [92, O, -4.4, 2.4], [114, A, 8, 3], [136, K, -4.4, 2.1], [150, T, -5, 3, 14], [178, O, -4.4, 2.5], [198, A, 5, 4.2]] },
];

// The path over the sea bed: a piece of a circle around the home island that swings in and out
function along(R, s) { const L = 206, u = s / L, a = lerp(R.from, R.to, u) * RAD, r = 165 + (R.out || 0) + 8 * Math.sin(u * 6.283 * R.wave[0] + R.wave[1]); return [Math.cos(a) * r, Math.sin(a) * r]; }
function spot(R, s, y) { const [x, z] = along(R, s), [a, b] = along(R, s + 1.5), [c, d] = along(R, s - 1.5), l = D(a - c, b - d); return { x, y, z, fx: (a - c) / l, fz: (b - d) / l }; }

const cells = new Map(), key = (x, z) => Math.floor(x / 5) * 4096 + Math.floor(z / 5);
const wall = (x, y, z, r) => { const k = key(x, z); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([x, y, z, r]); };

function build(w, R, n) {
  const mid = along(R, 103), g = group(w, mid[0], mid[1], 215), m = new Mesher(), soft = new Mesher(), glow = new Mesher(), r = rng(7100 + n), gates = [], lamps = [], pick = a => a[r() * a.length | 0];
  const rock = (x, y, z, s) => { if (y < FLOOR - 1.4) return; const k = s * (.92 + r() * .2); if (R.box) m.add(G.box, pick(R.stone), { at: [x, y, z], rot: [r() * .3, r() * 3, r() * .3], s: [k * 1.75, k * 1.6, k * 1.75], top: r() < .35 ? R.top : undefined }); else m.add(G.rock, pick(R.stone), { at: [x, y, z], rot: [r() * 3, r() * 3, 0], s: k * 1.12, top: r() < .5 ? R.top : undefined }); wall(x, y, z, s * .95); };
  const bush = (x, y, z, s) => { const c = pick(R.plant), k = r() * 4 | 0; if (k === 0) for (let i = 0; i < 5; i++) { const a = i * 1.257 + r(); stick(soft, [x, y - .2, z], [x + Math.cos(a) * .7 * s, y + (1 + r() * .9) * s, z + Math.sin(a) * .7 * s], .13 * s, c, G.taper, '#ffffff'); } else if (k === 1) soft.add(G.ball, c, { at: [x, y + .3 * s, z], s: [.8 * s, .6 * s, .8 * s], top: '#ffffff' }); else if (k === 2) for (let i = 0; i < 3; i++) soft.add(G.tube, c, { at: [x + (r() - .5) * s, y + (.5 + i * .25) * s, z + (r() - .5) * s], s: [.2 * s, (1 + i * .5) * s, .2 * s], top: '#ffffff' }); else for (let i = 0; i < 4; i++) soft.add(G.cone5, i % 2 ? '#2f9f7a' : '#4fbf7f', { at: [x + (r() - .5) * s, y + 1.4 * s, z + (r() - .5) * s], rot: [(r() - .5) * .4, r() * 3, (r() - .5) * .4], s: [.22 * s, (2.6 + r() * 2) * s, .22 * s] }); };
  // One ring of stones, standing across the path. `open` stones are left out for the light to come in
  const hoop = (p, y, rad, th, open = 0) => { const N = Math.ceil(6.283 * (rad + th) / (th * 1.55)); for (let i = 0; i < N; i++) { const a = i / N * 6.283 + r() * .1, up = Math.sin(a), o = Math.cos(a) * (rad + th); if (r() < open && up > .3) continue; rock(p.x - p.fz * o, y + up * (rad + th), p.z + p.fx * o, th); } };
  const gate = (p, y, rad, s) => { gates.push({ p: V3(p.x, y, p.z), fx: p.fx, fz: p.fz, r: rad + .5, s, t: -9 }); glow.add(new THREE.TorusGeometry(rad * .97, .06, 5, 30), '#d8fbff', { at: [p.x, y, p.z], rot: [0, Math.atan2(p.fx, p.fz), 0] }); };
  for (const [s, kind, y, rad, len] of R.way) {
    const p = spot(R, s, y), sx = -p.fz, sz = p.fx;
    if (kind === A) { // legs all the way from the sea bed, a round top, and a seat up there
      const th = 1.15, o = rad + th; for (let q = FLOOR; q < y; q += 1.75) for (const k of [1, -1]) rock(p.x + sx * o * k, q, p.z + sz * o * k, th * (q < 0 ? 1.3 : 1.08)); const N = Math.ceil(3.142 * o / 1.7); for (let i = 0; i <= N; i++) { const a = i / N * 3.142; rock(p.x + sx * Math.cos(a) * o, y + Math.sin(a) * o, p.z + sz * Math.cos(a) * o, th); }
      w.perch(p.x, y + o + th + .1, p.z, Math.atan2(p.fx, p.fz)); gate(p, y, rad, s);
    } else if (kind === O) { hoop(p, y, rad, 1.05); gate(p, y, rad, s); for (const k of [1, -1]) bush(p.x + sx * k * (rad + 2.4), FLOOR, p.z + sz * k * (rad + 2.4), 1.2); }
    else if (kind === K) { for (const k of [1, -1]) for (let q = FLOOR, i = 0; q < 1 + (k > 0 ? 4 : 1.5); q += 1.8, i++) { const o = rad + 1.5 + Math.sin(i * 1.3) * .15; rock(p.x + sx * o * k, q, p.z + sz * o * k, 1.5); if (q < -1) rock(p.x + sx * (o + 1.6) * k, q, p.z + sz * (o + 1.6) * k, 1.5); } gate(p, y, rad, s); }
    else { // a tunnel, or a wider cave with lights in it
      const cave = kind === C, N = Math.round(len / 2.1); for (let i = 0; i <= N; i++) { const e = spot(R, s + i / N * len, y), wide = cave ? rad * (.72 + .28 * Math.sin(i / N * 3.142)) : rad; hoop(e, y, wide, 1.3, cave ? .08 : .3); if (cave && i % 2) for (let k = 0; k < 2; k++) { const a = r() * 6.3, o = wide * .93; soft.add(G.cone5, pick(R.plant), { at: [e.x - e.fz * Math.cos(a) * o, y + Math.sin(a) * o, e.z + e.fx * Math.cos(a) * o], rot: [r() * 3, r() * 3, 0], s: [.16, .7, .16], top: '#ffffff' }); lamps.push(e.x - e.fz * Math.cos(a) * o * .9, y + Math.sin(a) * o * .9, e.z + e.fx * Math.cos(a) * o * .9); } }
      gate(p, y, cave ? rad * .72 : rad, s); gate(spot(R, s + len, y), y, cave ? rad * .72 : rad, s + len);
    }
  }
  gates.sort((a, b) => a.s - b.s);
  for (let i = 0; i < 74; i++) { const s = r() * 206, p = spot(R, s, 0), o = (4.5 + r() * 12) * (r() < .5 ? 1 : -1), x = p.x - p.fz * o, z = p.z + p.fx * o, y = height(x, z); if (y < -5) bush(x, y, z, .8 + r() * 1.1); }
  for (let i = 0; i < 9; i++) { const s = 14 + i * 22 + r() * 8, p = spot(R, s, 0), o = (15 + r() * 7) * (i % 2 ? 1 : -1), x = p.x - p.fz * o, z = p.z + p.fx * o, H = 2 + r() * 13; if (height(x, z) > -5) continue; let q = FLOOR, k = 2.6; for (; q < H; q += k * 1.15) { k = lerp(2.7, 1.2, (q - FLOOR) / (H - FLOOR)); rock(x + (r() - .5) * .5, q, z + (r() - .5) * .5, k); } w.perch(x, q - k * 1.15 + k + .15, z, r() * 6); } // sea stacks to weave around and sit on
  // Little lights along the best line
  const line = new THREE.CatmullRomCurve3([...gates.map(q => q.p)], false, 'centripetal'), dots = []; for (const q of line.getSpacedPoints(62)) dots.push(q.x, q.y, q.z);
  const points = (l, c, size) => { const o = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3)), new THREE.PointsMaterial({ color: c, size, map: dot(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(o); return o; };
  const trail = points(dots, '#fff3a0', .75); trail.material.blending = THREE.NormalBlending; if (lamps.length) points(lamps, R.plant[0], 2.4);
  put(g, m); put(g, soft, SOFT); const rim = glow.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .75 })); rim.castShadow = false; g.add(rim);
  // Fish that circle near the path
  const shoals = [38, 100, 160].map((s, i) => { const q = new Mesher(), p = spot(R, s, 0); for (let k = 0; k < 13; k++) { const a = k * .24, o = 5 + (k % 3) * .7, x = Math.cos(a) * o, z = Math.sin(a) * o, y = Math.sin(k * 2.3) * .9; q.add(G.small, R.fish, { at: [x, y, z], rot: [0, -a, 0], s: [.1, .2, .38], top: '#ffffff' }); q.add(G.cone5, R.fish, { at: [x + Math.sin(a) * .42, y, z - Math.cos(a) * .42], rot: [1.57, 0, a], s: [.16, .28, .05] }); } const o = q.mesh(SOFT); o.position.set(p.x, -4.5 + i * .5, p.z); g.add(o); return o; });
  w.movers.push(t => { if (!g.visible) return; shoals.forEach((o, i) => { o.rotation.y = -t * (.5 + i * .12); }); trail.material.opacity = .65 + Math.sin(t * 3) * .25; });
  return { ...R, g, gates };
}
let dotMap; function dot() { if (dotMap) return dotMap; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), a = x.createRadialGradient(16, 16, 1, 16, 16, 15); a.addColorStop(0, '#fff'); a.addColorStop(.35, 'rgba(255,255,255,.7)'); a.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = a; x.fillRect(0, 0, 32, 32); return dotMap = new THREE.CanvasTexture(c); }

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export function makeReef(X) {
  const { S, me, world, burst, earn, touch, tricks, play } = X, live = [], was = V3(0, -99, 0), n = V3(0, 0, 0); let wait = 1.2, chain = 0, last = -9, run = null, bump = -9, tour = null; S.runs ||= {};
  const free = () => !me.room && !me.shot && !me.rail && me.p.y < 60;
  // Rocks push you aside. A glancing touch costs nothing, a full hit most of your speed
  function collide(p, v) {
    if (!free() || !cells.size) return; const cx = Math.floor(p.x / 5), cz = Math.floor(p.z / 5);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [x, y, z, r] of cells.get((cx + i) * 4096 + cz + j) || []) {
      n.set(p.x - x, p.y + .35 - y, p.z - z); const d = n.length(), R = r + .42; if (d >= R || d < .001) continue; n.divideScalar(d); p.addScaledVector(n, R - d); const l = v.length(), hit = -v.dot(n); if (hit <= 0) continue; v.addScaledVector(n, hit);
      if (l > 1.5 && hit / l > .7) me.yaw += (n.x * Math.cos(me.yaw) - n.z * Math.sin(me.yaw) >= 0 ? 1 : -1) * .05; // straight into it: turn aside instead of standing still
      if (l > 6) { const k = hit / l, to = Math.atan2(v.x, v.z); if (D(v.x, v.z) > 1 && k < .8) me.yaw += angle(to - me.yaw) * .35; if (X.clock - bump > .35 && k > .3) { bump = X.clock; me.zip *= 1 - k * .6; hiss(.12, 200, { v: .3 * k }); tone(110, 60, .12, { v: .25 * k }); burst('puff', p, 4, { size: .3 }); } }
    }
  }
  function pass(R, q, i) {
    const now = X.clock; if (now - q.t < 3) return; q.t = now; if (me.mode === 'under') me.air = Math.min(1, me.air + .45); const v = me.v.length(); if (v < 8) { burst('star', q.p, 4, { spread: q.r }); return; }
    chain = now - last < 5 ? chain + 1 : 1; last = now; tricks.boost(.2 + Math.min(chain, 6) * .03, chain > 1 ? `${chain} in a row!` : 'Whoosh!', chain > 4); const f = 392 * 2 ** (SCALE[Math.min(chain - 1, SCALE.length - 1)] / 12); tone(f, f, .22, { v: .2 }); tone(f * 1.5, f * 1.5, .18, { t: .06, v: .12 }); tricks.did('gap');
    const end = i === 0 || i === R.gates.length - 1; if (run?.R === R && !run.got.has(i)) run.got.add(i);
    if (end && run?.R === R && run.i !== i) return finish(R, now); if (end && !X.hunting()) { if (!tour || now - tour.last > 12 || tour.done.has(R.id)) tour = { t: now, last: now, done: new Set() }; run = { R, i, t: now, got: new Set([i]) }; toast(`${R.name}: go!`, 1200); }
  }
  function finish(R, now) {
    const s = +(now - run.t).toFixed(1), got = run.got.size, all = R.gates.length, best = S.runs[R.id]; run = null; if (got < all * .6) return toast(`You went through ${got} of ${all} gaps. Try for more next time`, 3200);
    tour.done.add(R.id); tour.last = now; if (tour.done.size === RUNS.length) { const T = +(now - tour.t).toFixed(1), B = S.runs.all; tour = null; if (!B || T < B) S.runs.all = T; earn(B ? 10 : 60, 5); setTimeout(() => toast(`All four sea runs in one go: ${T} seconds!${!B || T < B ? ' A new best!' : ` Your best is ${B}`} ${B ? 10 : 60} seeds`, 6000), 1800); }
    const record = !best || s < best; if (record) S.runs[R.id] = s; const pay = (best ? 0 : 15) + (play.once('run', 8) ? 4 : 0) + (best && record ? 5 : 0); if (pay) earn(pay, 2); touch(); burst('star', me.p, 20, { spread: 3, up: 4 }); [0, 4, 7, 12].forEach((k, i) => tone(523 * 2 ** (k / 12), 523 * 2 ** (k / 12), .3, { t: i * .09, v: .18 }));
    toast(`${R.name}: ${s} seconds, ${got} of ${all} gaps.${record && best ? ' A new best!' : record ? '' : ` Your best is ${best}`}${pay ? ` ${pay} seeds` : ''}`, 5000);
  }
  // Fly at an opening and it helps a little: you drift toward its middle
  function guide(p, dt) {
    const v = me.v, l = v.length(); if (l < 8) return; let best = null, near = 17;
    for (const R of live) { if (D(p.x - R.g.userData.x, p.z - R.g.userData.z) > 125) continue; for (const q of R.gates) { const dx = q.p.x - p.x, dy = q.p.y - .3 - p.y, dz = q.p.z - p.z, to = (dx * v.x + dy * v.y + dz * v.z) / l; if (to < .5 || to > near) continue; const across = Math.abs(v.x * q.fx + v.z * q.fz) / l, ex = dx - v.x / l * to, ey = dy - v.y / l * to, ez = dz - v.z / l * to; if (across < .5 || D(ex, ey, ez) > q.r + 1.5) continue; near = to; best = [ex, ey, ez]; } }
    if (best) { const k = 1 - Math.exp(-3 * dt); p.x += best[0] * k; p.y += best[1] * k; p.z += best[2] * k; }
  }
  function tick(dt) {
    if (live.length < RUNS.length && (wait -= dt) < 0) { wait = 1.5; live.push(build(world, RUNS[live.length], live.length)); }
    const p = me.p; if (free() && was.distanceTo(p) < 6) for (const R of live) { if (D(p.x - R.g.userData.x, p.z - R.g.userData.z) > 125) continue; R.gates.forEach((q, i) => { const a = (was.x - q.p.x) * q.fx + (was.z - q.p.z) * q.fz, b = (p.x - q.p.x) * q.fx + (p.z - q.p.z) * q.fz; if (a * b > 0 || a === b) return; const k = a / (a - b); if (D(lerp(was.x, p.x, k) - q.p.x, lerp(was.y, p.y, k) + .3 - q.p.y, lerp(was.z, p.z, k) - q.p.z) < q.r) pass(R, q, i); }); }
    if (free() && (me.mode === 'under' || me.mode === 'fly') && !me.dive) guide(p, dt); was.copy(p); if (run && (X.clock - run.t > 90 || !free() || D(p.x - run.R.g.userData.x, p.z - run.R.g.userData.z) > 135)) run = null;
  }
  const nearest = () => RUNS.flatMap(R => [spot(R, 2, 2), spot(R, 204, 2)]).sort((a, b) => D(a.x - me.p.x, a.z - me.p.z) - D(b.x - me.p.x, b.z - me.p.z))[0];
  const page = () => [h('h3', 'Sea runs'), h('p.dim', 'Four rows of arches and caves in the sea around the home island. Go from one end to the other through as many gaps as you can. The little lights show the way.'), ...RUNS.map(R => h('div.row', h('div', R.name), h('b', S.runs[R.id] ? `${S.runs[R.id]} s` : 'Not yet'))), h('div.row', h('div', 'All four in one go', h('small', 'Fly from the end of one straight into the next')), h('b', S.runs.all ? `${S.runs.all} s` : 'Not yet'))];
  return { tick, collide, nearest, page, live, spot, get run() { return run; }, get racing() { return !!run && X.clock - last < 5; } };
}
