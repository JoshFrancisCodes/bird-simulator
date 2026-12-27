// Skateboarding, anywhere there is ground. Tap the board and you stand on it; the ground does the rest. Hills make you fast, edges
// and kickers send you flying, and the edge of nearly anything solid can be ground along. The skatepark itself is park.js.
import { THREE, clamp, damp, lerp, angle, smooth } from './kit.js';
import { h, toast, sheet, refresh, shut, mark, opened } from './ui.js';
import { sfx, tone, hiss, call } from './audio.js';
import { inHawaii, hiAt } from './hiland.js';
import { SOLIDS, floorAt } from './isles.js';
import { parkAt, inPark, RAILS, LETTERS, STAIRS, PARK_MID, skateMesh } from './park.js';
import { makeDuel } from './duel.js';

const R = Math.random, PI = Math.PI, D = Math.hypot, GR = 15, AIR = 13, CRUISE = 9, pick = l => l[R() * l.length | 0], sgn = v => v < 0 ? -1 : 1;
// Boards: [id, name, price, paint, what it changes, words]. New ones go at the end, friends see them by number.
export const DECKS = [
  ['first', 'The First One', 0, ['#ff6f7d', '#fff3d6', '#2b2733'], {}, 'Everybody starts somewhere. This one starts right here.'],
  ['cruiser', 'Mango Cruiser', 80, ['#ffb52e', '#ff6f4a', '#5a3a2a', '#ffffff'], { fast: 1.12, calm: 1.2 }, 'Soft wheels, long rolls. Made for going places.'],
  ['pop', 'Popcorn', 140, ['#fff3c0', '#ff5f6d', '#2b2733', '#ff5f6d'], { pop: 1.18 }, 'Jumps higher than it has any right to.'],
  ['tern', 'Whirly Tern', 180, ['#e9f4ff', '#3f8fd8', '#26333f'], { spin: 1.3 }, 'Turns around before you have thought of it.'],
  ['rail', 'Slidey Pete', 240, ['#8a7ae6', '#ffd05c', '#241f38', '#ffd05c'], { calm: 1.7 }, 'Waxed by a duck named Pete. Loves rails and ledges.'],
  ['reef', 'Reef Runner', 320, ['#38b7c4', '#ff8a7a', '#16414a', '#bff0ea'], { fast: 1.08, pop: 1.08, calm: 1.15 }, 'A little better at everything.'],
  ['night', 'Night Bloom', 450, ['#3a2f7a', '#ff7ae0', '#17132e', '#7affd9'], { star: 1.25 }, 'Every trick counts for a quarter more.'],
  ['gold', 'The Golden Turnstone', -1, ['#ffc93c', '#ffffff', '#6a4a12', '#ffffff'], { fast: 1.1, pop: 1.12, spin: 1.15, calm: 1.4, star: 1.1 }, 'For birds who finished Ollie\'s whole list.'],
];
// Ollie's list: [id, words, seeds]. The number is compared with what was counted under that id's first word. Only add at the end.
export const TODO = [['roll.30', 'Skate for 30 seconds', 5], ['ollie.1', 'Do an ollie: tap the big button', 5], ['flip.1', 'Land a flip: tap the big button again in the air', 8], ['spin.1', 'Turn halfway around in the air and land it', 8], ['grab.1', 'Hold Grab in the air, let go, and land', 8], ['grind.1', 'Grind something: jump onto a rail or an edge', 10], ['manual.2', 'Hold a manual for 2 seconds', 8], ['combo.3', 'Three tricks in one combo', 10], ['stairs.1', 'Jump down the stairs at the skatepark', 12], ['up.1', 'Fly out of the top of a ramp and land back in it', 12], ['bowl.1', 'Grind the edge of the bowl', 14], ['out.1', 'Grind something that is not in the skatepark', 14], ['home.1', 'Land a flip on the home island', 12], ['fast.65', 'Go 65 km/h down a hill', 14], ['spin.2', 'Land a full spin', 16], ['pts.2500', 'Get 2500 points in one combo', 20], ['slide.5', 'Grind for 5 seconds in one combo', 20], ['word.1', 'Collect B, I, R, D and S in one run', 20], ['crater.1', 'Skate from the top of Haleakalā down to the shore', 25], ['run.12000', 'Get 12000 points in one run', 30], ['pts.8000', 'Get 8000 points in one combo', 35]];
export const PAIRS = [['twin.1', 'Land the same trick as a friend, at the same time', 12], ['five.1', 'High five a friend while you both roll past', 8], ['duo.1', 'Finish a run together with a friend', 12], ['duel.1', 'Win a game of B, I, R, D', 20]];
// Flips by where the left thumb points: name, points, turns around the long way, turns flat, seconds
const FLIPS = { none: ['Kickflip', 100, 1, 0, .42], left: ['Heelflip', 110, -1, 0, .42], right: ['Tre flip', 220, 1, 1, .56], up: ['Hardflip', 180, 1, .5, .5], down: ['Pop shove it', 90, 0, .5, .4] }, GRABS = { none: ['Tail feather grab', 0], left: ['Melon', .35], right: ['Indy', -.35], up: ['Nose grab', .3], down: ['Tail grab', -.3] };
const GRINDS = { none: ['50-50', 0, 0], left: ['Boardslide', 1.57, 0], right: ['Boardslide', -1.57, 0], up: ['Nose grind', 0, .3], down: ['5-0', 0, -.3] }, way = (x, y) => D(x, y) < .45 ? 'none' : Math.abs(x) > Math.abs(y) ? x < 0 ? 'left' : 'right' : y > 0 ? 'up' : 'down';
const CODES = ['', 'none', 'left', 'right', 'up', 'down'], RUN = 90;

export function makeSkate(A) {
  const { S, K, P, me, V3, X, scene, world, burst, earn, touch, ground } = A, T = K.skate = { own: ['first'], on: 'first', done: [], best: {}, ...(K.skate || {}) }; if (!DECKS.some(b => b[0] === T.on)) T.on = 'first';
  let r = null, board = null, boardId = '', hud = null, run = null, lettersO = null, sendT = 0, near = [], nearT = 0, said = 0, invite = null, seen = new Map(), five = 0, twin = null, last = null, offAt = -9; const kit = () => DECKS.find(b => b[0] === T.on)[4], n = T.n = { ...(T.n || {}) };
  const Y = V3(0, 1, 0), XX = V3(1, 0, 0), ZZ = V3(0, 0, 1), N = V3(), F = V3(), SD = V3(), M = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = V3(), W = { h: 0, gx: 0, gz: 0, lip: null, solid: 0 };
  const allowed = () => !me.room && !me.rail && !me.trip && !me.shot && !me.work && !X.skateless() && X.ready();

  // ---------- the ground under the wheels ----------
  function under(x, z, y) {
    const p = parkAt(x, z), g = ground(x, z); W.lip = null; W.solid = 0; if (p && p.h >= g) { W.h = p.h; W.gx = p.gx; W.gz = p.gz; W.lip = p.lip; } else { const e = .35; W.h = g; W.gx = (ground(x + e, z) - ground(x - e, z)) / (2 * e); W.gz = (ground(x, z + e) - ground(x, z - e)) / (2 * e); if (p) W.gx = W.gz = 0; }
    const f = floorAt(x, z, y - 1, W.h); if (f > W.h + .01) { W.h = f; W.gx = W.gz = 0; W.lip = null; W.solid = 1; } return W;
  }
  // The way forward over the ground, uphill or down
  const slope = (yaw, w) => { F.set(Math.sin(yaw), 0, Math.cos(yaw)); F.y = F.x * w.gx + F.z * w.gz; return F.normalize(); };
  // Solid things and tree trunks in the way. Gives the direction to be pushed in, or null
  function wall() {
    for (const [x, z, a, b, lo, hi] of near) { if (P.y > hi - .32 || P.y + .9 < lo) continue; const dx = P.x - x, dz = P.z - z, ox = a + .3 - Math.abs(dx), oz = b + .3 - Math.abs(dz); if (ox <= 0 || oz <= 0) continue; if (ox < oz) { P.x += sgn(dx) * ox; return [sgn(dx), 0]; } P.z += sgn(dz) * oz; return [0, sgn(dz)]; }
    for (const [x, z, R0, top] of world.trunks) { if (P.y > top) continue; const dx = P.x - x, dz = P.z - z; if (Math.abs(dx) > 3 || Math.abs(dz) > 3) continue; const d = D(dx, dz), q = R0 + .3; if (d < q && d > .001) { P.x = x + dx / d * q; P.z = z + dz / d * q; return [dx / d, dz / d]; } } return null;
  }
  function bonk(nx, nz) { // sliding along something is fine, running straight into it is not
    const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw), into = -(fx * nx + fz * nz), sp = r.air ? D(r.v.x, r.v.z) : r.s; if (into <= 0) return; if (into > .6 && sp > 13 && !r.calm) return bail('Bonk!');
    if (into > .6) { r.yaw = Math.atan2(fx + 2 * into * nx, fz + 2 * into * nz); r.s = sp * .4; if (sp > 3) { sfx.land(); tone(150, 80, .1, { v: .25 }); } } else { const tx = fx + into * nx, tz = fz + into * nz; r.yaw = Math.atan2(tx, tz); r.s = sp * (1 - into * .5); } if (r.air) { r.v.x = Math.sin(r.yaw) * r.s; r.v.z = Math.cos(r.yaw) * r.s; }
  }

  // ---------- on and off ----------
  function on() {
    if (r || !allowed()) return; if (me.mode === 'swim' || me.mode === 'under') return toast('Wheels and water do not mix'); X.beach.up?.(); const fly = me.mode === 'fly', hv = D(me.v.x, me.v.z); setBoard(); me.perch = me.goal = null; me.dance = 0; me.twirl = 0; me.loop = me.rolling = me.trick = 0; me.lie = 0;
    r = { t: 0, yaw: me.yaw, face: me.yaw, s: Math.min(14, hv), v: V3(me.v.x, fly ? me.v.y : 0, me.v.z), air: fly ? 1 : 0, at: 0, vy: 0, up: V3(0, 1, 0), hold: 0, was: false, spin: 0, sv: 0, auto: 0, flip: null, grab: null, grind: null, man: 0, manT: 0, bal: 0, tricks: [], pts: 0, calmT: 0, vert: 0, lipT: -9, top: P.y, lean: 0, push: 0, fell: 0, safe: P.clone(), duck: 0, pitch: 0, sinceGrind: 9, count: {}, slide: 0, high: 0, peak: P.y };
    me.zip = 0; me.mode = 'walk'; board.visible = true; document.body.classList.add('skate'); if (!hud) { hud = h('div', { id: 'skatehud' }, h('b'), h('small'), h('p')); document.getElementById('hud').append(hud); } hud.hidden = false; shut(); X.shutFan(); tone(300, 620, .16, { v: .16 }); hiss(.12, 1500, { v: .25 });
    if (!T.told) { T.told = 1; touch(); toast('Push up to roll, left and right to steer, down to brake', 4200); toast('Ollie: tap the big button. Hold it first to jump higher. In the air, tap it again to flip!', 5200); }
  }
  // how: undefined for a tap on the board, 'quiet' when something else took over
  function off(how) {
    if (!r) return; const q = r; bank(); r = null; offAt = X.clock; board.visible = false; hud.hidden = true; document.body.classList.remove('skate'); me.bird.root.rotation.set(0, me.yaw, 0); me.bank = 0; me.zip = how === 'quiet' ? 0 : clamp((q.s - 11) / 12, 0, 1.2); if (how === 'quiet') return; me.v.set(Math.sin(q.yaw) * q.s, 0, Math.cos(q.yaw) * q.s); if (q.air) { me.v.copy(q.v); me.mode = 'fly'; me.noPerch = X.clock + .5; } if (how !== 'wet') { tone(520, 260, .14, { v: .14 }); sfx.tap(); }
  }
  const setBoard = () => { if (boardId === T.on && board) return; board?.removeFromParent(); board?.geometry.dispose(); boardId = T.on; board = skateMesh(DECKS.find(b => b[0] === T.on)[3]); board.visible = false; scene.add(board); }, size = b => clamp(b.scale * 1.02, .62, 1.75);

  // ---------- tricks ----------
  const pop = (t, hot) => { const e = document.getElementById('pop'); if (e) { e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'on' + (hot ? ' hot' : ''); } };
  const count = (k, v = 1, most) => { const was = n[k] || 0; n[k] = most ? Math.max(was, v) : was + v; if (TODO.some(q => q[0].startsWith(k + '.')) || PAIRS.some(q => q[0].startsWith(k + '.'))) check(k); };
  function check(k) { for (const [id, words, s] of [...TODO, ...PAIRS]) { const [a, v] = id.split('.'); if (a !== k || T.done.includes(id) || n[a] < +v) continue; T.done.push(id); earn(s, 2); sfx.ring(); toast(`Ollie's list: ${words}. ${s} seeds!`, 3000); burst('star', X.headOf(me), 10); if (TODO.every(q => T.done.includes(q[0])) && !T.own.includes('gold')) { T.own.push('gold'); T.on = 'gold'; if (r) { setBoard(); board.visible = true; } toast('The whole list! The Golden Turnstone is yours', 5000); sfx.good(); } touch(); refresh(); } }
  // A trick joins the combo. All of it is paid out once you roll away: points times how many tricks there are
  function trick(name, pts, { quiet, hot, held } = {}) { const again = r.tricks.filter(t => t.name === name).length, t = { name, pts: Math.round(pts / (1 + again)) }; r.tricks.push(t); r.calmT = 0; if (!quiet) { pop(name + '!', hot); const c = Math.min(8, r.tricks.length); tone(380 + c * 70, 600 + c * 110, .14, { v: .17 }); } if (!held && !quiet) landed(name); return t; }
  function landed(name) { last = { name, at: X.clock }; if (X.friends.size) A.net.send({ k: 'hi', s: 'sktrick', t: name }); duel.did(name); if (twin && twin.name === name && X.clock - twin.at < 1.8) together(twin.who); }
  function together(who) { twin = null; last = null; pop('Together!', 1); burst('heart', X.headOf(me), 10); if (r) r.tricks.push({ name: `With ${who}`, pts: 250 }); count('twin'); sfx.love(); }
  const worth = () => Math.round(r.tricks.reduce((a, t) => a + t.pts, 0) * kinds() * (kit().star || 1)), kinds = () => new Set(r.tricks.map(t => t.name)).size; // the same trick again adds points, but does not multiply
  function bank() { if (!r?.tricks.length) return; const p = worth(), c = kinds(); r.tricks = []; r.count = {}; r.slide = 0; count('combo', c, 1); count('pts', p, 1); if (p > (T.best.combo || 0)) { T.best.combo = p; if (p > 1500) toast(`Your best combo yet: ${p}`, 2200); touch(); } if (run) { run.pts += p; if (X.friends.size) A.net.send({ k: 'hi', s: 'skpts', id: run.id, v: run.pts }); } if (p >= 300) { tone(660, 990, .2, { v: .16 }); if (p >= 1500) { burst('star', X.headOf(me), 12); pop(p.toLocaleString('en') + '!', 1); } } if (p >= 1200 && X.play.once('skate', 12)) earn(clamp(Math.round(p / 900), 1, 6), 1); }
  function bail(why) { if (r.fell || r.calm) return; r.fell = .001; r.tricks = []; r.count = {}; r.slide = 0; r.flip = r.grab = r.grind = null; r.man = 0; r.by = P.y; r.fv = r.air ? clamp(r.v.y, -4, 5) : 3; r.fs = Math.min(5, r.air ? D(r.v.x, r.v.z) : r.s); pop(why); hiss(.3, 500, { v: .35 }); tone(240, 90, .25, { v: .25 }); burst('puff', P, 12, { spread: 1.6, size: .45 }); burst('star', X.headOf(me), 4); duel.missed(); }
  // The big button: down is crouching, up is the jump. In the air a tap is a flip
  function press() { if (!r || r.fell) return !!r; if (r.air) { flip(); return true; } r.hold = .001; return true; }
  function flip() { if (r.v.y < 0 && r.left < .2) { r.buf = 1; return; } if (r.flip && r.flip.k < .7 || r.grab || r.at > 60) return; const w = way(r.sx, r.sy), f = FLIPS[w]; if (r.flip) done(r.flip); r.flip = { w, f, k: 0 }; sfx.flap(.5); hiss(.16, 2600, { v: .14 }); }
  const done = f => { r.landF = r.landF || []; r.landF.push(f.f); };
  function ollie(power) {
    const b = kit(), up = (5.1 + power * 2.7) * (b.pop || 1) * (skateShoes() ? 1.06 : 1); if (r.grind) { const g = r.grind; endGrind(); r.v.set(Math.sin(r.yaw) * r.s, 0, Math.cos(r.yaw) * r.s); r.v.x -= Math.cos(r.yaw) * r.sx * 2.6; r.v.z += Math.sin(r.yaw) * r.sx * 2.6; r.v.y = up * .92 + Math.max(0, g.dy * r.s); }
    else { const w = under(P.x, P.z, P.y + .3), f = slope(r.yaw, w); r.v.set(f.x, f.y, f.z).multiplyScalar(r.s); r.v.y += up; r.man = 0; } take(); r.ollied = 1; hiss(.05, 2600, { v: .4, q: 2 }); tone(190, 95, .07, { v: .3 }); burst('puff', P, 3, { size: .25, up: .5 }); count('ollie');
  }
  const skateShoes = () => X.skateShoes?.();
  function take() { r.air = 1; r.at = 0; r.spin = r.sv = r.auto = 0; r.flip = r.grab = null; r.landF = []; r.from = P.y; r.peak = P.y; r.y0 = r.yaw; r.f0 = r.face; r.stair = 0; r.ollied = 0; r.buf = 0; r.left = 9; r.vert = 0; r.grabs = []; r.hold = 0; }
  // Out of the top of a curved ramp you go straight up, and come down on the same face
  function lift(lip) { const o = r.v.x * lip.x + r.v.z * lip.z; r.v.x -= lip.x * (o + .55); r.v.z -= lip.z * (o + .55); r.vert = 1; r.out = [lip.x, lip.z]; r.T = 2 * Math.max(1, r.v.y) / AIR; hiss(.3, 1300, { v: .16 }); }

  // ---------- grinding ----------
  // Rails of the park, and the top edges of everything solid close by
  const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], L2 = x * x + z * z, t = clamp(((p.x - a[0]) * x + (p.z - a[2]) * z) / (L2 || 1), 0, 1); return { t, d: D(p.x - a[0] - x * t, p.z - a[2] - z * t), y: a[1] + y * t, L: Math.sqrt(L2 + y * y) }; };
  function edges() { const l = inPark(P.x, P.z, 3) ? [...RAILS] : []; for (const s of near) { const [x, z, a, b, , y] = s; if (P.y < y - 1 || P.y > y + 1.2 || Math.max(a, b) < .6) continue; const q = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b]]; for (let i = 0; i < 4; i++) l.push({ name: 'edge', solid: s, pts: [q[i], q[(i + 1) % 4]] }); } return l; }
  function snap() {
    const hs = D(r.v.x, r.v.z); if (r.v.y > 1.5 || hs < 1.6 || r.sinceGrind < .28 || r.at < .1) return false; let best = null, bd = .62; for (const l of edges()) for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1], q = seg(P, a, b); if (q.d > bd || P.y < q.y - .4 || P.y > q.y + .34 || q.L < .5 && l.name !== 'bowl') continue; const dx = (b[0] - a[0]) / q.L, dz = (b[2] - a[2]) / q.L, c = (r.v.x * dx + r.v.z * dz) / hs; if (Math.abs(c) < (l.name === 'edge' ? .8 : l.name === 'coping' || l.name === 'bowl' ? .62 : .5)) continue; bd = q.d; best = { l, i, u: q.t * q.L, L: q.L, dir: sgn(c) }; }
    if (!best) return false; finishAir(1); if (r.fell) return true; const w = way(r.sx, r.sy), g = GRINDS[w]; r.grind = { ...best, w, g, t: 0, tr: null, dy: 0 }; r.air = 0; r.s = Math.max(5.5, hs * .96); r.bal = (R() < .5 ? -1 : 1) * .1; r.vert = 0; tone(900, 500, .12, { v: .14, type: 'triangle' }); hiss(.25, 3400, { v: .3, q: 3 }); r.grind.tr = trick({ bowl: 'Bowl edge ', coping: 'Coping ' }[best.l.name] ? `${g[0]} on the edge` : g[0], 90); count('grind'); if (best.l.name === 'bowl') count('bowl'); if (!inPark(P.x, P.z, 2)) count('out'); return true;
  }
  function grind(dt) {
    const g = r.grind, l = g.l, a = l.pts[g.i], b = l.pts[g.i + 1], dx = (b[0] - a[0]) / g.L * g.dir, dy = (b[1] - a[1]) / g.L * g.dir, dz = (b[2] - a[2]) / g.L * g.dir, calm = (kit().calm || 1) * (skateShoes() ? 1.15 : 1); g.dy = dy; g.t += dt; r.slide += dt; count('slide', r.slide, 1); r.s = clamp(r.s - dy * GR * dt - .25 * dt, 4, 24); g.u += r.s * dt * g.dir; const u = clamp(g.u / g.L, 0, 1); P.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)); r.yaw = Math.atan2(dx, dz); r.face += angle(r.yaw - r.face) * damp(12, dt); g.tr.pts += 95 * dt;
    r.bal += (r.bal * (1 + g.t * .28) + Math.sin(r.t * 2.3) * .3) * dt / calm; r.bal += r.sx * 2.9 * dt * (Math.abs(r.sx) > .2 ? 1 : 0); if (Math.abs(r.bal) > 1) return bail('Slipped off!');
    if ((r.tick = (r.tick || 0) + dt) > .09) { r.tick = 0; hiss(.12, l.name === 'edge' || l.name === 'ledge' ? 1900 : 3300, { v: .14, q: 4 }); burst('star', P, 1, { size: .16, up: 1.5, spread: .5, life: .35, fall: 5 }); }
    if (g.u > g.L || g.u < 0) { let j = g.i + g.dir, m = l.pts.length - 1; if (l.loop) j = (j + m) % m; const c = l.pts[j], d = l.pts[j + 1]; if (c && d) { const L = D(d[0] - c[0], d[1] - c[1], d[2] - c[2]), over = g.dir > 0 ? g.u - g.L : -g.u; if (Math.abs(angle(Math.atan2((d[0] - c[0]) * g.dir, (d[2] - c[2]) * g.dir) - r.yaw)) < .9) { g.i = j; g.L = L; g.u = g.dir > 0 ? over : L - over; return; } } endGrind(); r.v.set(dx * r.s, dy * r.s + 1.6, dz * r.s); take(); }
  }
  function endGrind() { r.grind = null; r.sinceGrind = 0; r.bal = 0; }

  // ---------- in the air ----------
  function air(dt) {
    r.at += dt; r.sinceGrind += dt; const b = kit(); r.v.y -= (r.v.y < -11 ? 3 : AIR) * dt; const x = P.x, z = P.z, y = P.y; P.x += r.v.x * dt; P.z += r.v.z * dt; P.y += r.v.y * dt; r.peak = Math.max(r.peak, P.y); if (STAIRS(P.x, P.z)) r.stair = 1;
    const w = under(P.x, P.z, Math.max(y, P.y) + .1), left = r.left = (P.y - w.h) / Math.max(2, -r.v.y); // how long until the ground
    r.sv = lerp(r.sv, r.sx * 6.6 * (b.spin || 1), damp(Math.abs(r.sx) > .3 ? 7 : 5, dt)); r.spin += r.sv * dt; if (Math.abs(r.sx) < .3 || left < .12 && r.v.y < 0) { const to = Math.round((r.spin + r.sv * .12) / PI) * PI; r.spin += (to - r.spin) * damp(left < .3 ? 12 : 5, dt); } if (r.vert) r.auto = PI * smooth(.12, .85, r.at / r.T); r.face = r.f0 - r.spin + r.auto;
    if (r.flip) { r.flip.k += dt / r.flip.f[4]; if (r.flip.k >= 1) { done(r.flip); r.flip = null; } }
    if (me.dive && !r.flip) { if (!r.grab) { const k = way(r.sx, r.sy); r.grab = { k, g: GRABS[k], t: 0 }; } r.grab.t += dt; } else if (r.grab) { if (r.grab.t > .16) r.grabs.push(r.grab); r.grab = null; }
    if (snap()) return; { const q = wall(); if (q) bonk(...q); if (r.fell) return; }
    const steep = D(w.gx, w.gz), step = D(P.x - x, P.z - z), over = w.h - P.y; if (over < 0) return; if (over > .45 + steep * step * 1.6 + Math.max(0, -r.v.y) * dt && over > .5) { P.x = x; P.z = z; const f = D(r.v.x, r.v.z) || 1; bonk(-r.v.x / f, -r.v.z / f); return; } // a wall, not a floor
    if (w.h < -.08) return splash(); P.y = w.h; touchdown(w);
  }
  function touchdown(w) {
    N.set(-w.gx, 1, -w.gz).normalize(); const hard = -r.v.dot(N); v1.copy(r.v).addScaledVector(N, hard); r.air = 0; const sp = v1.length(), flat = D(v1.x, v1.z); if (flat > .4) r.yaw = Math.atan2(v1.x, v1.z); r.s = Math.min(26, sp); const up = r.vert && r.peak - r.from > .5; finishAir(0); if (r.fell) return; if (up) { count('up'); r.lipT = X.clock; if (r.peak - r.from > 2.2) trick('Big air', 60 + (r.peak - r.from) * 40, { quiet: 1 }); } else if (r.from - P.y > 7) trick('Huge drop', 200, { quiet: 1 }); if (r.stair && r.ollied && !STAIRS(P.x, P.z)) { count('stairs'); trick('Stair set', 180); }
    r.vert = 0; r.vy = 0; hiss(.1, 420, { v: clamp(hard * .05, .08, .4) }); tone(120, 60, .08, { v: clamp(hard * .035, .06, .3) }); if (hard > 5) burst('puff', P, 5, { size: .3, up: .6 }); r.duck = clamp(hard * .1, .2, 1); r.calmT = 0; if (r.buf) { r.buf = 0; r.hold = .001; } // tapped a moment before landing: jump again
  }
  // Everything done in one jump is counted when it ends: on the ground, or on a rail
  function finishAir(rail) {
    const half = Math.round(r.spin / PI), off = Math.abs(r.spin - half * PI); if (r.flip) { if (r.flip.k > .55) { done(r.flip); r.flip = null; } else return bail('The board was upside down'); } if (r.grab) { if (r.grab.t > .3) pop('Let go sooner!'); r.grab = null; } if (off > 1.15 && r.s > 2) return bail('Sideways!');
    const names = {}; for (const f of r.landF) names[f[0]] = [f, (names[f[0]]?.[1] || 0) + 1]; let deg = Math.abs(half) * 180, any = 0; const spinPts = [0, 60, 160, 320, 520, 800, 1200][Math.min(6, Math.abs(half))];
    const k = Object.values(names); k.forEach(([f, c], i) => { const s = !i && deg ? deg + ' ' : ''; trick(`${s}${c > 1 ? ['', '', 'Double ', 'Triple '][Math.min(3, c)] : ''}${f[0]}`, f[1] * c * (c > 1 ? 1.3 : 1) + (i ? 0 : spinPts), { hot: c > 1 || deg > 300 }); any = 1; if (!i) deg = 0; count('flip'); if (!inHawaii(P.x)) count('home'); });
    for (const g of r.grabs) { trick(`${deg ? deg + ' ' : ''}${g.g[0]}`, 70 + g.t * 190 + (deg ? spinPts : 0)); deg = 0; any = 1; count('grab'); } if (deg) { trick(`${deg}`, spinPts, { hot: deg > 300 }); any = 1; } if (half) count('spin', Math.abs(half), 1); if (!any && r.ollied && !rail) trick('Ollie', 20, { quiet: 1 }); r.landF = []; r.grabs = []; r.spin = 0; r.auto = 0;
  }
  function splash() { sfx.splash(); burst('drop', P, 16, { up: 4, fall: 8, spread: 1.4 }); P.y = 0; if (r) { r.tricks = []; r.air = 0; r.s = 0; } off('wet'); me.mode = 'swim'; me.zip = 0; me.v.set(0, 0, 0); toast('Splash! Your board floats back to you', 2200); }

  // ---------- rolling ----------
  function roll(dt) {
    const b = kit(), w = under(P.x, P.z, P.y), f = slope(r.yaw, w), steep = D(w.gx, w.gz), fast = b.fast || 1; N.set(-w.gx, 1, -w.gz).normalize(); r.up.lerp(N, damp(steep > .1 ? 22 : 12, dt)).normalize(); r.safe.copy(P);
    r.yaw -= r.sx * lerp(3.3, 1.35, smooth(2, 22, r.s)) * (r.s < .6 ? .8 : 1) * dt; if (steep > .12) { const side = F.x * w.gz - F.z * w.gx; r.yaw += clamp(side / (1 + steep * steep) * GR / Math.max(r.s, 3) * .42, -2.4, 2.4) * dt; } // the slope pulls the nose downhill
    const go = r.sy > .2 ? r.sy : D(r.sx, r.sy) > .35 && r.sy > -.35 ? .55 : 0, top = CRUISE * fast * (r.hold ? 1.15 : 1); if (go && r.s < top * go) { r.s += 8.5 * go * dt; r.push += dt; if (r.push > .62 && r.s > 1) { r.push = 0; if (!r.hold) { r.kick = 1; hiss(.12, 700, { v: .13 }); } } } else r.push = .4; if (r.sy < -.5) { const was = r.s; r.s = Math.max(0, r.s - 15 * dt); if (was > 6 && (r.tick = (r.tick || 0) + dt) > .1) { r.tick = 0; hiss(.14, 1100, { v: .2 }); burst('puff', P, 1, { size: .3, up: .4 }); } }
    r.s -= GR * f.y * dt * (r.hold && f.y < -.12 ? 1.3 : 1); r.s -= r.s * (.045 + (r.s > 20 ? .12 : 0)) * dt + (go || steep > .06 ? 0 : .5 * dt); if (r.s < 0) { if (steep > .1) { r.yaw += PI; r.s = -r.s; } else r.s = 0; } if (r.s < .04 && steep < .06) r.s = 0; r.s = Math.min(r.s, 30);
    if (r.hold) { r.hold += dt; if (!me.flap) { const k = clamp((r.hold - .12) / .5, 0, 1); r.hold = 0; ollie(k); if (w.lip && Math.abs(f.y) > .5 && r.v.y > 3) lift(w.lip); return; } }
    if (me.dive && r.s > 1.5 && r.manT > -1) { if (!r.man) { r.man = trick('Manual', 40, { held: 1 }); r.manT = 0; } r.manT += dt; r.man.pts += 70 * dt; count('manual', r.manT, 1); if (r.manT > 3.2 * (b.calm || 1)) { r.man = 0; r.manT = -2; pop('Too long!'); r.tricks = []; duel.missed(); sfx.land(); } } else if (r.man) { if (r.manT > .4) landed('Manual'); r.man = 0; r.manT = 0; } if (!me.dive) r.manT = Math.max(0, r.manT);
    const x = P.x, z = P.z, y = P.y, d = r.s * dt, lip = w.lip && { ...w.lip }, fy = f.y; P.x += f.x * d; P.z += f.z * d; const vx = f.x * r.s, vz = f.z * r.s, vy = fy * r.s, e = under(P.x, P.z, y), dist = D(P.x - x, P.z - z), rise = e.h - y;
    if (e.h < -.08) { P.y = e.h; return splash(); }
    if (rise > .3 + D(e.gx, e.gz) * dist * 1.6) { P.x = x; P.z = z; const k = D(vx, vz) || 1; return bonk(-vx / k, -vz / k); }
    // the ground falls away faster than you do: off you go
    if (e.h < y + vy * dt - .5 * AIR * dt * dt - (e.lip || w.lip || inPark(P.x, P.z, 1) ? .012 : .035 + r.s * .0016)) { const l = lip && vx * lip.x + vz * lip.z > 0 && fy > .45 ? lip : null; if (l && vy < 2.6) { P.y = e.h; r.s = Math.max(1.6, D(vx, vz)); return; } P.y = Math.max(e.h, y + vy * dt); r.v.set(vx, vy, vz); const h0 = r.hold; take(); if (h0) r.v.y += 1.5 + 3 * clamp(h0 / .6, 0, 1); if (l) { P.x = x - l.x * .06; P.z = z - l.z * .06; lift(l); } return; }
    P.y = e.h; { const q = wall(); if (q) { bonk(...q); if (!r.fell) P.y = Math.max(P.y - .3, under(P.x, P.z, P.y + .1).h); } }
    r.face += angle(r.yaw - r.face) * damp(Math.abs(angle(r.yaw - r.face)) > 1 ? 9 : 16, dt); if (!r.man) r.calmT += dt; if (r.tricks.length && r.calmT > .95) bank();
    if (r.s > .8 && (r.hum = (r.hum || 0) + dt * (2 + r.s)) > 1.5) { r.hum = 0; hiss(.2, w.solid || inPark(P.x, P.z) ? 260 + r.s * 26 : 170 + r.s * 14, { v: .035 + Math.min(.08, r.s * .006), q: .8 }); }
    n.roll = (n.roll || 0) + (r.s > 1 ? dt : 0); if (n.roll > 30 && !T.done.includes('roll.30')) check('roll'); if (fy < -.05) { const kmh = r.s * 3.6; if (kmh > (n.fast || 0)) { n.fast = kmh; if (kmh > 65 && !T.done.includes('fast.65')) check('fast'); } } { const I = hiAt(P.x, P.z)?.id; if (I === 'maui' && P.y > 34) r.crater = 1; else if (I !== 'maui') r.crater = 0; else if (r.crater && P.y < 5) { r.crater = 0; count('crater'); } }
  }
  function tumble(dt) { // over you go, and back on
    r.fell += dt; r.fv -= 14 * dt; const x = P.x, z = P.z, sp = r.fs * Math.max(0, 1 - r.fell * 1.2); P.x += Math.sin(r.yaw) * sp * dt; P.z += Math.cos(r.yaw) * sp * dt; P.y += r.fv * dt; wall(); let g = under(P.x, P.z, P.y + .2).h; if (g > P.y + .8) { P.x = x; P.z = z; g = under(x, z, P.y + .2).h; } if (P.y <= g) { P.y = g; if (g < -.08) return splash(); r.fv = r.fv < -3 ? -r.fv * .35 : 0; }
    if (r.fell > 1.15 && P.y - g < .2) { r.fell = 0; r.air = 0; r.s = 0; r.spin = 0; r.face = r.yaw; r.up.set(0, 1, 0); r.hold = 0; r.vert = 0; r.calmT = 0; r.landF = []; r.grabs = []; tone(260, 560, .2, { v: .14 }); burst('puff', P, 5, { size: .3 }); }
  }
  // Called by main.js instead of walking and flying
  function move(dt, sx, sy) {
    const l = D(sx, sy); if (l > 1) { sx /= l; sy /= l; } const back = Math.abs(angle(X.camYaw - r.yaw)) > 1.9; r.sx = back && !r.grind ? -sx : sx; r.sy = sy; r.t += dt; if ((nearT -= dt) < 0) { nearT = .25; near = SOLIDS.filter(s => Math.abs(s[0] - P.x) < s[2] + 9 && Math.abs(s[1] - P.z) < s[3] + 9); }
    r.sinceGrind += dt; if (r.fell) tumble(dt); else if (r.grind) { if (r.hold) { r.hold += dt; if (!me.flap) { const k = clamp((r.hold - .12) / .5, 0, 1); r.hold = 0; ollie(k); } else grind(dt); } else grind(dt); } else if (r.air) { r.hold = 0; air(dt); } else roll(dt); if (!r) return;
    me.yaw = r.yaw; me.v.set(0, 0, 0); me.zip = clamp((r.s - 10) / 14, 0, 1.2); me.bank = 0; if (r.air) r.up.lerp(r.vert ? r.up : Y, damp(2.6, dt)).normalize(); if (r.grind) r.up.lerp(Y, damp(10, dt)).normalize(); r.lean = lerp(r.lean, r.air || r.fell ? 0 : r.grind ? r.bal * .42 : -r.sx * smooth(0, 9, r.s) * .3, damp(8, dt)); r.duck = lerp(r.duck, r.hold ? 1 : r.grab ? .9 : r.air ? .25 : r.grind ? .45 : .12, damp(r.hold ? 14 : 7, dt)); r.kick = Math.max(0, (r.kick || 0) - dt * 2.4); r.pitch = lerp(r.pitch, r.man ? -.27 - Math.sin(r.t * 9) * .03 * r.manT : r.grind ? r.grind.g[2] : r.air && r.at < .22 && r.ollied && !r.vert ? -.42 : 0, damp(13, dt)); r.side = lerp(r.side || 0, r.grind ? r.grind.g[1] : 0, damp(12, dt));
    if (run && r) for (const o of run.left) if (D(P.x - o.p[0], P.y + .5 - o.p[1], P.z - o.p[2]) < 1.7) { run.left.splice(run.left.indexOf(o), 1); o.o.visible = false; run.got.push(o.c); sfx.ring(); burst('star', P, 8); pop(run.left.length ? o.c : 'B I R D S!', !run.left.length); run.pts += run.left.length ? 200 : 1500; if (!run.left.length) count('word'); break; }
  }
  // Where the camera wants to look: along the way you roll, but in a half-pipe it does not turn around every time you do
  function view(dt) { if (!r) return null; const d = Math.abs(angle(r.yaw - X.camYaw)), swing = r.air ? r.vert ? 0 : 1.2 : r.grind ? 2.2 : d > 2 ? X.clock - r.lipT < 1.5 ? .12 : 2 : lerp(1.2, 3.2, smooth(0, 6, r.s)); return { yaw: r.yaw, k: damp(swing, dt), up: inPark(P.x, P.z, 4) ? .36 : r.s > 12 ? .2 : .28 }; }

  // ---------- how it looks ----------
  // Puts a bird and its board on the ground: up is where the ground points, face the way the nose points
  function place(root, o, p, up, face, s, { lean = 0, pitch = 0, side = 0, flip, lift = 0, tilt = 0, fell = 0 }) {
    F.set(Math.sin(face), 0, Math.cos(face)); F.addScaledVector(up, -F.dot(up)); if (F.lengthSq() < .001) F.set(0, 1, 0); F.normalize(); SD.crossVectors(up, F); q1.setFromRotationMatrix(M.makeBasis(SD, up, F)); if (lean) q1.multiply(q2.setFromAxisAngle(ZZ, lean));
    o.position.copy(p); o.quaternion.copy(q1); if (side) o.quaternion.multiply(q2.setFromAxisAngle(Y, side)); if (pitch) { o.quaternion.multiply(q2.setFromAxisAngle(XX, pitch)); o.position.addScaledVector(up, Math.abs(Math.sin(pitch)) * .42 * s); } o.scale.setScalar(s); const tall = .245 * s; root.quaternion.copy(o.quaternion); root.position.copy(o.position).addScaledVector(v1.copy(Y).applyQuaternion(o.quaternion), tall);
    if (lift) { root.position.addScaledVector(up, lift); } if (tilt) o.quaternion.multiply(q2.setFromAxisAngle(ZZ, tilt)); if (flip) { const k = smooth(0, 1, flip[0]); o.position.addScaledVector(up, .2 * s * Math.sin(k * PI)); o.position.addScaledVector(v1.copy(Y).applyQuaternion(o.quaternion), .2 * s); if (flip[2]) o.quaternion.multiply(q2.setFromAxisAngle(Y, flip[2] * PI * 2 * k)); if (flip[1]) o.quaternion.multiply(q2.setFromAxisAngle(ZZ, flip[1] * PI * 2 * k)); o.position.addScaledVector(v1.copy(Y).applyQuaternion(o.quaternion), -.2 * s); }
    if (fell) { const k = fell; root.quaternion.multiply(q2.setFromAxisAngle(XX, Math.min(1, k * 1.5) * PI * 2)); root.position.y += Math.sin(Math.min(1, k * 1.5) * PI) * .5; o.position.x += Math.sin(face) * k * 1.6; o.position.z += Math.cos(face) * k * 1.6; o.quaternion.multiply(q2.setFromAxisAngle(ZZ, k * 7 * (k < .9 ? 1 : 0))); o.position.y += .1 + Math.max(0, .5 - k) * .5; }
  }
  // What Bird.pose should do with a bird on a board
  function pose(o) {
    if (o === me) { if (!r) return null; const up = r.air ? .55 + Math.min(.45, r.at) : r.grind ? .8 : r.man ? .7 : r.s > 12 ? .55 : .34; return { mode: 'walk', speed: 0, vy: 0, flap: false, bank: 0, skate: { open: r.fell ? 1 : r.hold ? .25 : up, wave: r.grind || r.man ? Math.sin(r.t * 7) * .3 + (r.bal || 0) * .5 : r.fell ? Math.sin(r.t * 30) * .5 : 0, duck: r.duck, push: r.kick || 0, grab: r.grab ? 1 : 0 } }; }
    const f = o.sk; if (!f) return null; return { mode: 'walk', speed: 0, vy: 0, flap: false, skate: { open: f.air ? .9 : f.grind ? .8 : .4, wave: f.grind ? Math.sin(X.clock * 7) * .3 : 0, duck: f.duck, push: 0, grab: f.grab } };
  }
  function hudUp() { const c = r.tricks, kmh = r.s * 3.6, a = run ? run.pts.toLocaleString('en') : '', b = run ? `${Math.max(0, Math.ceil(run.end - X.clock))} s` : kmh > 46 ? `${Math.round(kmh)} km/h` : '', t = c.length ? `${c.length > 4 ? '… ' : ''}${c.slice(-4).map(t => t.name).join(' + ')}\n${kinds() > 1 ? `${Math.round(c.reduce((a, t) => a + t.pts, 0))} × ${kinds()}` : Math.round(c.reduce((a, t) => a + t.pts, 0))}` : ''; [a, b, t].forEach((v, i) => { if (hud.children[i].textContent !== v) hud.children[i].textContent = v; }); }
  // What friends need to draw you. Goes along with every position (main.js)
  const sent = () => { if (!r) return []; const d = v => Math.round(v * 100) / 100; return [DECKS.findIndex(b => b[0] === T.on) + 1, d(r.up.x), d(r.up.z), d(angle(r.face - r.yaw)), r.air ? 1 : r.grind ? 2 : r.fell ? 3 : r.man ? 4 : 0, d(r.duck), r.flip ? CODES.indexOf(r.flip.w) : 0, d(r.side || 0), r.grab ? 1 : 0, d(r.lean)]; };
  function got(f, v) { const b = v[12] | 0; if (!(b > 0 && b <= DECKS.length)) { f.sk = null; return; } const q = (i, m = 1) => clamp(+v[i] || 0, -m, m), o = f.sk || (f.sk = { up: V3(0, 1, 0), to: V3(0, 1, 0), face: 0, duck: 0, side: 0, lean: 0, flip: null, fell: 0 }); const x = q(13), z = q(14); o.b = b - 1; o.to.set(x, Math.sqrt(Math.max(.02, 1 - x * x - z * z)), z); o.faceTo = q(15, PI); const s = v[16] | 0; o.air = s === 1; o.grind = s === 2; o.man = s === 4; if (s === 3 && !o.down) o.fell = .001; o.down = s === 3; o.duck = q(17); const k = clamp(v[18] | 0, 0, 5); if (k && k !== o.fk) o.flip = { k: 0, f: FLIPS[CODES[k]] }; o.fk = k; o.sideTo = q(19, 2); o.grab = v[20] ? 1 : 0; o.leanTo = q(21); }
  function mates(dt) {
    for (const [f, o] of seen) if (!f.sk || !X.friends.has(f.id)) { o.o.removeFromParent(); o.o.geometry.dispose(); f.bird?.root.rotation.set(0, f.yaw, 0); seen.delete(f); }
    for (const f of X.friends.values()) {
      const s = f.sk; if (!s || !f.bird) continue; let v = seen.get(f); if (!v || v.b !== s.b) { if (v) { v.o.removeFromParent(); v.o.geometry.dispose(); } v = { b: s.b, o: skateMesh(DECKS[s.b][3]) }; scene.add(v.o); seen.set(f, v); } v.o.visible = f.bird.root.visible; if (!v.o.visible) continue;
      s.up.lerp(s.to, damp(12, dt)).normalize(); s.face += angle((s.faceTo || 0) - s.face) * damp(12, dt); s.side = lerp(s.side, s.sideTo || 0, damp(12, dt)); s.lean = lerp(s.lean, s.leanTo || 0, damp(10, dt)); if (s.flip && (s.flip.k += dt / s.flip.f[4]) >= 1) s.flip = null; if (s.fell && (s.fell += dt) > 1.15) s.fell = 0;
      place(f.bird.root, v.o, f.p, s.up, f.yaw + s.face, size(f.bird), { lean: s.lean, pitch: s.man ? -.27 : 0, side: s.side, flip: s.flip && [s.flip.k, s.flip.f[2], s.flip.f[3]], fell: s.fell });
      if (r && !r.fell && X.clock > five && f.p.distanceTo(P) < 1.7 && r.s > 2 && D(f.p.x - (v.x ?? f.p.x), f.p.z - (v.z ?? f.p.z)) / Math.max(dt, .001) > 1.5) { five = X.clock + 7; pop('High five!', 1); burst('heart', X.headOf(me), 5); tone(700, 1400, .1, { v: .2 }); r.tricks.push({ name: 'High five', pts: 80 }); r.calmT = 0; count('five'); } v.x = f.p.x; v.z = f.p.z;
    }
  }

  // ---------- runs ----------
  function buildLetters() { lettersO = LETTERS.map(([c, x, y, z]) => { const o = X.label(c, { size: 60, color: '#3b1f3f', bg: '#ffd84d' }); o.position.set(x, y + .4, z); o.scale.multiplyScalar(1.5); o.visible = false; scene.add(o); return { c, o, p: [x, y, z] }; }); }
  function start(join) {
    if (!lettersO) buildLetters(); shut(); if (!inPark(P.x, P.z, 2)) { P.set(PARK_MID[0] - 6.4, 0, 71); P.y = ground(P.x, P.z); me.v.set(0, 0, 0); me.mode = 'walk'; me.perch = me.goal = null; me.yaw = PI; } if (!r) on(); if (!r) return; Object.assign(r, { s: 0, air: 0, yaw: me.yaw, face: me.yaw, tricks: [] }); X.look(me.yaw, 1, .36); X.snap();
    run = { id: join?.id || (1 + R() * 1e9 | 0), end: X.clock + (join ? join.end - X.clock : RUN), pts: 0, got: [], left: lettersO.map(o => ({ ...o })), mates: {} }; lettersO.forEach(o => { o.o.visible = true; }); if (join) run.mates[join.who] = 0; invite = null; if (X.friends.size) A.net.send({ k: 'hi', s: 'skrun', id: run.id, left: Math.round((run.end - X.clock) * 10) / 10 }, { sure: true }); pop('Go!', 1); [523, 784].forEach((f, i) => tone(f, f, .16, { t: i * .13, v: .2 }));
  }
  function endRun(quit) {
    const q = run; if (r?.tricks.length && !r.air && !r.fell) bank(); run = null; lettersO.forEach(o => { o.o.visible = false; }); if (quit) return; const mates = Object.entries(q.mates), was = T.best.run || 0, best = q.pts > was; if (best) T.best.run = q.pts; count('run', q.pts, 1); if (mates.length) count('duo'); const full = X.play.once('skrun', 6), pay = Math.max(2, Math.round((6 + Math.min(44, q.pts / 420)) * (full ? 1 : .35) * (X.play.perk('ollie') ? 1.5 : 1))); earn(pay, 3); X.did('job.skate', q.pts > 2500 ? 1 : .1); X.love(X.folk.find(f => f.id === 'ollie'), 1); touch(); sfx.good(); if (r) r.s = Math.min(r.s, 3);
    const said = q.pts < 1500 ? '“Good start. My first run, I fell off before the clock began.”' : q.pts < 6000 ? '“Smooth! Put more tricks in one combo. That is where the points live.”' : q.pts < 15000 ? '“Okay, okay! Somebody has been practising.”' : '“I need to sit down. I am sitting down.”'; setTimeout(() => sheet('jobhi', 'Time!', () => { const l = [['You', q.pts], ...Object.entries(q.mates).map(([id, p]) => [X.friends.get(id)?.name || 'A friend', p])].sort((a, b) => b[1] - a[1]); return [h('div.big', `${q.pts.toLocaleString('en')} points`), best && was ? h('p', 'Your best run yet!') : !best && h('p', `Your best run is ${was.toLocaleString('en')}.`), l.length > 1 && l.map(([a, p], i) => h('div.row', h('div', `${i + 1}. ${a}`), h('b', p.toLocaleString('en')))), h('p', said), h('p', `Letters: ${q.got.length} of 5. You earned ${pay} seeds.${full ? '' : ' Ollie pays full for the first six runs a day.'}`), h('div.wrap', h('button.btn', { onclick: () => start() }, 'Again'), h('button.btn.alt', { onclick: () => { shut(); page(); } }, 'Boards and tricks'))]; }), 900);
  }
  function msg(f, m) {
    if (m.s === 'sktrick' && typeof m.t === 'string') { const t = m.t.slice(0, 40); if (r && last && last.name === t && X.clock - last.at < 1.8 && f.p.distanceTo(P) < 22) together(f.name); else if (f.p.distanceTo(P) < 22) twin = { name: t, at: X.clock, who: f.name }; }
    if (m.s === 'skrun') { const left = clamp(+m.left || 0, 0, RUN), id = +m.id || 0; if (run?.id === id) run.mates[f.id] ??= 0; else if (left > 15) invite = { id, end: X.clock + left, who: f.id, name: f.name }; }
    if (m.s === 'skpts' && run?.id === m.id) run.mates[f.id] = clamp(+m.v || 0, 0, 1e7) | 0; duel.msg(f, m);
  }
  const duel = makeDuel({ A, X, V3, pop, count, riding: () => !!r, on });

  // ---------- Ollie's page ----------
  const buy = b => { if (S.seeds < b[2]) return toast(`${b[2] - S.seeds} seeds to go`); S.seeds -= b[2]; T.own.push(b[0]); T.on = b[0]; if (r) { setBoard(); board.visible = true; } sfx.good(); touch(); refresh(); }, say = t => h('p', { style: { margin: '4px 0' } }, t);
  const page = () => sheet('jobhi', 'Skateboarding', () => { const todo = TODO.filter(q => !T.done.includes(q[0])), two = PAIRS.filter(q => !T.done.includes(q[0])), here = inHawaii(P.x) && D(P.x - PARK_MID[0], P.z - PARK_MID[1]) < 60; return [
    h('p', here ? '“Fall down seven times, laugh eight.” Ollie, ruddy turnstone' : 'You can skate anywhere there is ground. The skatepark is on Oʻahu, between the runway and the Pineapple Maze.'),
    h('div.wrap', here && h('button.btn', { onclick: () => start() }, 'Start a 90 second run'), !r && h('button.btn' + (here ? '.alt' : ''), { onclick: () => { shut(); on(); } }, 'Just skate'), !here && inHawaii(P.x) && h('button.btn.alt', { onclick: () => { shut(); X.guide('hskate'); } }, 'Show me the skatepark')), ...duel.rows(here),
    T.best.run > 0 && h('p.dim', `Best run: ${T.best.run.toLocaleString('en')}. Best combo: ${(T.best.combo || 0).toLocaleString('en')}.`),
    h('h3', 'How it works'), say('Left thumb: up to roll, left and right to steer, down to brake.'), say('Tap Ollie to jump. Hold it, then let go, to jump higher.'), say('In the air, tap Flip. Point the left thumb left, right, up or down for a different flip. Steer to spin, hold Grab to grab, and let go before you land.'), say('Jump at a rail, a ledge, or the edge of nearly anything, and you grind along it. Steer against the wobble.'), say('Hold Manual to roll on two wheels. It ties one trick to the next.'), say('The points are added up and multiplied by the number of different tricks when you roll away.'), say('Hold Ollie on the way down a ramp to go faster, and let go at the top.'),
    h('h3', `Ollie's list, ${TODO.length - todo.length} of ${TODO.length}`), todo.length ? todo.slice(0, 5).map(q => h('div.row', h('div', q[1]), h('b', `${q[2]} seeds`))) : h('p', 'All of it. Ollie tells everybody.'), todo.length > 0 && h('p.dim', h('small', 'Finish the whole list for the golden board.')),
    h('h3', 'With friends'), say('Start a run and friends at the park can join it. Land the same trick at the same moment for a bonus, and roll close past each other for a high five.'), ...two.map(q => h('div.row', h('div', q[1]), h('b', `${q[2]} seeds`))),
    h('h3', 'Boards'), ...DECKS.filter(b => b[2] >= 0 || T.own.includes(b[0])).map(b => h('div.row', h('span', { style: { flex: 'none', width: '18px', height: '46px', borderRadius: '9px', background: `linear-gradient(90deg, ${b[3][0]} 36%, ${b[3][1]} 36% 64%, ${b[3][0]} 64%)`, boxShadow: '0 0 0 2px rgba(59,31,63,.15)' } }), h('div', b[1], h('small', b[5])), T.own.includes(b[0]) ? h('button.btn.small.alt', { disabled: T.on === b[0], onclick: () => { T.on = b[0]; if (r) { setBoard(); board.visible = true; } sfx.pick(); touch(); refresh(); } }, T.on === b[0] ? 'Yours' : 'Use') : h('button.btn.small', { onclick: () => buy(b) }, `${b[2]} seeds`))),
    h('div.row', h('div', 'Board button next to the music note', h('small', T.hide ? 'Hidden. You can still start from this page' : 'Shown, so you can hop on anywhere')), h('button.btn.small.alt', { onclick: () => { T.hide = T.hide ? 0 : 1; touch(); refresh(); } }, T.hide ? 'Show' : 'Hide'))]; });

  // the board button
  const btn = h('button', { id: 'board', ariaLabel: 'Skateboard', icon: 'board', hidden: true }); document.getElementById('pad').append(btn); btn.onclick = () => { sfx.tap(); r ? off() : on(); };
  const api = {
    get on() { return !!r; }, get state() { return r; }, get run() { return run; }, start, page, move, view, press, pose, sent, got, off, hop: on, msg, duel,
    get word() { return !r ? '' : r.air ? 'Flip' : 'Ollie'; },
    offers: f => f.id === 'ollie' ? [h('button.btn.small.gold', { onclick: () => { shut(); page(); } }, 'Go skating')] : [],
    busy: () => !r ? null : r.air || r.grind || r.fell || r.s > 2 || run ? duel.acts() : null,
    acts(add) { if (me.room) return; if (A.by('ollie', 5)) add('Go skating', page, .2); if (invite && X.clock > invite.end - 12) invite = null; if (invite && !run && inHawaii(P.x) && D(P.x - PARK_MID[0], P.z - PARK_MID[1]) < 90) add(`Join ${invite.name}'s run`, () => start(invite), .15); for (const a of duel.acts()) add(a.t, a.go, .16); },
    tick(dt, t) {
      { const show = !T.hide && allowed() && me.mode !== 'under' && me.mode !== 'swim' && !opened(); if (btn.hidden === show) btn.hidden = !show; btn.classList.toggle('on', !!r); } if (!said && !T.told && allowed() && me.mode === 'walk' && t > 5) { said = 1; X.news('skate', 'New: a skateboard! Tap the board button to ride anywhere. There is a skatepark on Oʻahu, too'); }
      mates(dt); duel.tick(dt); if (run && X.clock >= run.end && !(r && (r.air || r.grind) && X.clock < run.end + 3)) endRun(); if (run && !r && X.clock - offAt > 6) { endRun(1); toast('Run over. Talk to Ollie to go again'); } if (run) for (const o of run.left) { o.o.position.y = o.p[1] + .4 + Math.sin(t * 2.5 + o.p[0]) * .12; }
      if (!r) return; if (me.mode !== 'walk' || me.room || me.rail || me.trip || me.shot || me.goal || me.perch || me.lie || X.skateless()) return off('quiet'); if (me.dance) me.dance = 0; const d = document.getElementById('dive'), w = r.air ? 'Grab' : 'Manual'; if (d.dataset.word !== w) { d.dataset.word = w; d.setAttribute('aria-label', w); }
      const b = me.bird; place(b.root, board, P, r.up, r.face, size(b), { lean: r.lean, pitch: r.pitch, side: r.side, flip: r.flip && [r.flip.k, r.flip.f[2], r.flip.f[3]], tilt: r.grab ? r.grab.g[1] : 0, lift: r.flip ? Math.sin(Math.min(1, r.flip.k) * PI) * .3 * size(b) : 0, fell: r.fell }); hudUp();
    },
  }; return api;
}
