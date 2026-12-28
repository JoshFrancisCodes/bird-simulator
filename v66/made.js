// Things that were wished for: shows them in the world, runs their programs, and tries out new ones before anybody else sees them.
// What a thing is made of is described in server/src/make.js.
import { THREE, Mesher, G, SOFT, clamp, damp, label, drop } from './kit.js';
import { addSolid, dropSolid, SOLIDS } from './isles.js';
import { ROOMS } from './more.js';
import { inHawaii } from './hiland.js';
import { run } from './box.js';
import { toast } from './ui.js';
import { sfx, tone, hiss } from './audio.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), n = v => Number.isFinite(+v) ? +v : 0, w = s => String(s).split(' '), HEX = /^#[0-9a-f]{6}$/i, SHINE = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
const PENTA = [523, 587, 659, 784, 880], SOUND = {
  pop: v => tone(420, 880, .08, { v: .2 * v }), chime: v => PENTA.slice(0, 3).forEach((f, i) => tone(f * 2, f * 2, .5, { t: i * .11, v: .13 * v })), boing: v => { tone(180, 520, .14, { v: .24 * v, type: 'triangle' }); tone(520, 240, .22, { t: .13, v: .16 * v, type: 'triangle' }); }, whoosh: v => hiss(.45, 700, { v: .3 * v, q: .7 }), splash: v => { hiss(.5, 900, { v: .35 * v, q: .6 }); hiss(.3, 2600, { v: .18 * v, t: .06 }); },
  sparkle: v => [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, f, .16, { t: i * .05, v: .07 * v })), coin: v => { tone(988, 988, .08, { v: .18 * v }); tone(1319, 1319, .24, { t: .07, v: .18 * v }); }, thud: v => { tone(120, 45, .2, { v: .4 * v }); hiss(.08, 240, { v: .2 * v }); }, cheer: v => { hiss(.7, 1400, { v: .18 * v, q: .8 }); [659, 784, 988].forEach((f, i) => tone(f, f * 1.1, .2, { t: i * .07, v: .1 * v })); }, buzz: v => tone(140, 130, .3, { v: .1 * v, type: 'sawtooth' }),
};
const BURST = ['heart', 'star', 'note', 'petal', 'snow', 'drop', 'puff', 'zed', 'rainbow'], BUFF = ['fast', 'big', 'tiny', 'glow', 'breath', 'luck'];

function shapes(o, hat) { // meshes for the still parts and for each group that moves
  const still = new Mesher(), lit = new Mesher(), groups = new Map((o.groups || []).map(g => { const p = w(g); return [p[0], { m: new Mesher(), lit: new Mesher(), at: V3(n(p[1]), n(p[2]), n(p[3])) }]; }));
  for (const s of (o.parts || []).slice(0, 160)) { const p = w(s), geo = G[p[0]], shine = p[1]?.endsWith('!'), col = shine ? p[1].slice(0, -1) : p[1]; if (!geo || !HEX.test(col)) continue; const v = p.slice(3, 12).map(n), g = !hat && groups.get(p[12]); (g ? shine ? g.lit : g.m : shine ? lit : still).add(geo, col, { top: HEX.test(p[2]) ? p[2] : undefined, at: v.slice(0, 3), rot: v.slice(3, 6), s: v.slice(6, 9).map(q => Math.abs(q) < .004 ? .004 : q) }); }
  return { still, lit, groups };
}

export function makeMade(X) {
  const { S, me, scene, world, friends, folk, ground, floor, burst, earn, touch, headOf } = X, all = new Map(), up = new Map(), saved = new Map(), wear = {}, hats = new Map(); S.things = S.things && typeof S.things === 'object' ? S.things : {};
  let slow = 0, tests = new Map(); const now = () => X.now() / 1000;
  const mineOf = id => S.things[id] ||= { mine: {} };

  // ---------- in the world ----------
  function build(o) {
    const g = new THREE.Group(), { still, lit, groups } = shapes(o), y = (o.on === 'water' ? 0 : Math.max(0, ground(o.x, o.z))) + (o.height || 0), q = { o, g, y, moving: new Map(), perches: [], solids: [], signs: [], buttons: [], p: V3(o.x, y, o.z), top: 1.5 }; g.position.copy(q.p);
    if (still.p.length) { const m = still.mesh(SOFT); m.receiveShadow = true; g.add(m); } if (lit.p.length) g.add(lit.mesh(SHINE));
    for (const [k, { m, lit: l, at }] of groups) { const h = new THREE.Group(); h.position.copy(at); if (m.p.length) h.add(m.mesh(SOFT)); if (l.p.length) h.add(l.mesh(SHINE)); g.add(h); q.moving.set(k, { g: h, at, v: null }); }
    { const b = new THREE.Box3().setFromObject(g); if (Number.isFinite(b.max.y)) q.top = clamp(b.max.y - y, .6, 24); }
    for (const s of o.seats || []) { const p = w(s), m = q.moving.get(p[3]), P = { x: 0, y: 0, z: 0, yaw: 0, move: 1, off: V3(n(p[0]), n(p[1]) + .02, n(p[2])), m }; seat(q, P); q.perches.push(P); world.perches.push(P); }
    for (const s of o.solids || []) { const [x, z, hx, hz, a, b] = w(s).map(n); q.solids.push(addSolid(o.x + x, o.z + z, Math.max(.05, hx), Math.max(.05, hz), y + Math.min(a, b) - (a <= 0 && !o.height ? 1 : 0), y + Math.max(a, b))); }
    const l = (o.lamps || []).flatMap(s => w(s).slice(0, 3).map(n)); if (l.length) g.add(X.glow(l));
    for (const [i, s] of (o.signs || []).entries()) { const p = w(s); q.signs[i] = { at: V3(n(p[0]), n(p[1]), n(p[2])), size: clamp(n(p[3]) || 1, .3, 2.5), text: '', next: p.slice(4).join(' ') }; board(q, i); }
    scene.add(g); up.set(o.id, q); return q;
  }
  function board(q, i) { const s = q.signs[i]; if (!s || s.next === s.text) return; if (s.o) drop(s.o); s.text = s.next; s.o = null; if (!s.text) return; s.o = label(s.text, { bg: 'rgba(59,31,63,.85)', color: '#fff' }); s.o.scale.multiplyScalar(s.size); s.o.position.copy(s.at); q.g.add(s.o); }
  const t1 = V3(); function seat(q, P) { t1.copy(P.off); if (P.m) { t1.multiply(P.m.g.scale).applyEuler(P.m.g.rotation).add(P.m.g.position); } P.x = q.p.x + t1.x; P.y = q.p.y + t1.y; P.z = q.p.z + t1.z; }
  function clear(id) { const q = up.get(id); if (!q) return; halt(q); drop(q.g); for (const P of q.perches) { const i = world.perches.indexOf(P); if (i >= 0) world.perches.splice(i, 1); if (me.perch === P) { me.perch = null; me.mode = 'fly'; } } q.solids.forEach(dropSolid); up.delete(id); }

  // ---------- its program ----------
  const crowd = q => { const l = [], add = (o, id, name, x) => { const d = Math.hypot(o.p.x - q.p.x, o.p.z - q.p.z); if (d < 60) l.push({ id, name, x: +(o.p.x - q.p.x).toFixed(2), y: +(o.p.y - q.p.y).toFixed(2), z: +(o.p.z - q.p.z).toFixed(2), me: !!x.me, npc: !!x.npc }); }; if (!me.room) add(me, S.pid, S.name, { me: 1 }); for (const f of friends.values()) if (f.name && !f.room) add(f, f.pid || f.id, f.name, {}); for (const f of folk) if (!f.in && !f.away) add(f, f.id, f.name, { npc: 1 }); return l; };
  const starts = o => ({ i: 'init', code: String(o.code), groups: (o.groups || []).map(g => w(g)[0]), saved: [...(saved.get(o.id) || [])], mine: Object.entries(mineOf(o.id).mine), seeds: S.seeds, clock: now() });
  function begin(q) { q.asked = performance.now(); q.at = 0; q.waits = true; q.box = run(m => { if (m.o === 'none') return halt(q, true); if (m.o === 'err') return broke(q, m.msg); q.waits = false; heard(q, m); }); q.box.send(starts(q.o)); }
  function halt(q, dead) { q.box?.end(); q.box = null; q.buttons = []; if (dead) q.dead = true; }
  function broke(q, msg) { halt(q, true); X.send({ t: 'broke', id: q.o.id, ver: q.o.ver, err: msg }); }
  const far = (q, m = 40) => clamp(1.2 - q.p.distanceTo(me.p) / m, 0, 1);
  function heard(q, m) {
    for (const [k, ...v] of m.p || []) { const h = q.moving.get(k); if (h) h.v = v; } q.buttons = m.b || [];
    const mine = performance.now() - (q.pressed || -1e9) < 60e3, by = q.p.distanceTo(me.p) < 45 && !me.room; // what happens to you needs you to be there, and to have pressed something in the last minute
    for (const [k, ...a] of (m.fx || []).slice(0, 40)) {
      if (k === 'say') { if (by && X.now() - (q.said || 0) > 1500) { q.said = X.now(); X.bubble(q.o.id, a[0]); } } else if (k === 'tell') { if (mine && by && a[0]) toast(a[0], 2800); } else if (k === 'sign') { const s = q.signs[a[0]]; if (s) s.next = a[1]; }
      else if (k === 'sound') { const v = far(q); if (v > .05) SOUND[a[0]]?.(v); } else if (k === 'tone') { const v = far(q); if (v > .05) { const f = clamp(a[0], 40, 4000); tone(f, f, clamp(a[1], .05, 3), { v: clamp(a[2], 0, 1) * .4 * v, type: 'triangle' }); } }
      else if (k === 'burst') { if (by && BURST.includes(a[0])) burst(a[0], q.p.clone().add(V3(clamp(a[1], -40, 40), clamp(a[2], -5, 60), clamp(a[3], -40, 40))), clamp(a[4], 1, 16)); }
      else if (k === 'push') { if (by && !X.busy()) { me.perch = null; me.goal = null; me.dance = 0; me.mode = 'fly'; me.noPerch = X.clock + .9; me.v.set(clamp(a[0], -40, 40), clamp(a[1], -40, 45), clamp(a[2], -40, 40)); } }
      else if (k === 'move') { if (by && mine && !X.busy()) X.warp(q.p.clone().add(V3(clamp(a[0], -60, 60), clamp(a[1], 0, 80) + .3, clamp(a[2], -60, 60)))); }
      else if (k === 'boost') { if (by && mine && BUFF.includes(a[0])) { S.buffs[a[0]] = Date.now() + clamp(a[1], 1, 180) * 1000; if (a[0] === 'big') S.buffs.tiny = 0; if (a[0] === 'tiny') S.buffs.big = 0; X.resize(); } }
      else if (k === 'give') { const o = mineOf(q.o.id), d = X.today(); if (o.d !== d) { o.d = d; o.n = 0; } const v = Math.min(25, a[0], 60 - (o.n || 0)); if (by && mine && v > 0) { o.n = (o.n || 0) + v; earn(v, 1); burst('star', headOf(me), 4); touch(); } } // at most 60 seeds a day from each thing
      else if (k === 'pay') { if (mine) { S.seeds = Math.max(0, S.seeds - clamp(a[0], 0, 1e4)); touch(); } } else if (k === 'save') { keepSaved(q.o.id, a[0], a[1]); X.send({ t: 'save', id: q.o.id, k: a[0], v: a[1] }); } else if (k === 'keep') { const o = mineOf(q.o.id).mine; if (Object.keys(o).length < 20 || a[0] in o) if (JSON.stringify(a[1]).length < 2000) { o[a[0]] = a[1]; X.dirty(); } }
    }
  }
  const keepSaved = (id, k, v) => { if (!saved.has(id)) saved.set(id, new Map()); saved.get(id).set(k, v); };
  function press(q, i) { q.pressed = performance.now(); q.box?.send({ i: 'press', n: i, birds: crowd(q), seeds: S.seeds }); sfx.tap(); }

  // ---------- trying out something new ----------
  function test(o) { // builds it unseen, runs it for ten made-up seconds, presses every button, and looks for a good spot
    const done = (ok, more) => { clearTimeout(t); tests.get(o.id)?.end(); tests.delete(o.id); X.send({ t: 'tried', id: o.id, ok: ok ? 1 : 0, ...more }); }; let t = 0, step = 0, box = null; if (tests.has(o.id)) return;
    try { const { still, lit, groups } = shapes(o, o.kind === 'hat'), pts = still.p.length + lit.p.length + [...groups.values()].reduce((a, g) => a + g.m.p.length + g.lit.p.length, 0); if (!pts) throw new Error('it has no parts'); if (pts > 12e5) throw new Error('it is too detailed, use fewer or simpler parts'); for (const s of [still, lit, ...[...groups.values()].flatMap(g => [g.m, g.lit])]) if (s.p.some(v => !Number.isFinite(v))) throw new Error('a part has a size or place that is not a number'); } catch (e) { return done(0, { err: e.message }); }
    const place = () => { if (o.kind === 'hat') return done(1, {}); if (!o.move && o.x != null && !o.far) return done(1, { x: o.x, z: o.z }); const p = spot(o); done(1, { x: p[0], z: p[1] }); }; if (!o.code) return place();
    const birds = [{ id: 'a', name: 'Ada', x: 1, y: 0, z: 2, me: true, npc: false }, { id: 'b', name: 'Bo', x: -3, y: 2, z: 1, me: false, npc: false }, { id: 'rio', name: 'Rio', x: 5, y: 0, z: -2, me: false, npc: true }], next = m => { const n = m?.b?.length || 0; step++; if (step <= 100) box.send({ i: 'tick', dt: .05, clock: now() + step * .05, birds, seeds: 100 }); else if (step <= 100 + n) box.send({ i: 'press', n: step - 101, birds, seeds: 100 }); else if (step <= 140 + n) box.send({ i: 'tick', dt: .05, clock: now() + step * .05, birds: step % 2 ? birds : [], seeds: 0 }); else place(); };
    t = setTimeout(() => done(0, { err: 'The code never finished. Is there an endless loop in it?' }), 12e3); box = run(m => { if (m.o === 'none') { o.code = ''; return place(); } if (m.o === 'err') return done(0, { err: 'The code threw: ' + m.msg }); next(m); }); tests.set(o.id, box); box.send({ ...starts(o), saved: [], mine: [], seeds: 100 });
  }
  function spot(o) { // the nearest open, flat place
    const R = clamp(o.radius || 3, 1, 14), hi = inHawaii(o.x), sky = o.height > 5, sea = o.on === 'water', others = [...all.values()].filter(q => q.state === 'live' && q.kind !== 'hat' && q.id !== o.id && q.x != null), doors = ROOMS.filter(r => r.door && inHawaii(r.door[0]) === hi), who = folk.filter(f => !f.live && !f.in && f.at), look = (x, z, soft) => {
      if (inHawaii(x) !== hi) return false; if (others.some(q => Math.hypot(q.x - x, q.z - z) < (q.radius || 3) + R + .8 && Math.abs((q.height || 0) - (o.height || 0)) < 8)) return false; if (sky) return true;
      const h0 = ground(x, z); if (sea ? h0 > -.5 : h0 < .35) return false; let lo = h0, top = h0; for (const k of [.55, 1]) for (let i = 0; i < 10; i++) { const h = ground(x + Math.cos(i * .628) * R * k, z + Math.sin(i * .628) * R * k); lo = Math.min(lo, h); top = Math.max(top, h); } if (sea ? top > -.2 : lo < .15 || top - lo > (soft ? .3 : .16) * R + .3) return false;
      if (SOLIDS.some(s => Math.abs(x - s[0]) < s[2] + R && Math.abs(z - s[1]) < s[3] + R && s[5] > h0 - 1 && s[4] < h0 + 12)) return false; if (world.trunks.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + R + .3)) return false; if (world.perches.some(p => !p.move && p.y < h0 + 9 && Math.hypot(p.x - x, p.z - z) < R + .5)) return false;
      if (doors.some(r => Math.hypot(r.door[0] - x, r.door[1] - z) < R + 5) || who.some(f => Math.hypot(f.at[0] - x, f.at[1] - z) < R + 1.6)) return false; return !(S.nest && Math.hypot(S.nest.x - x, S.nest.z - z) < R + 3); };
    for (const soft of [0, 1]) for (let d = R + 2.2; d < 95; d += 1.6) { const m = Math.max(8, d * 1.6 | 0); for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2 + d, x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d; if (look(x, z, soft)) return [+x.toFixed(2), +z.toFixed(2)]; } } return [o.x + R + 2, o.z];
  }

  // ---------- hats ----------
  function dressUp() { // puts the wished-for hats on every head that wears one, also after somebody changed their looks
    const on = new Map(), heads = [[S.pid, me.bird], ...[...friends.values()].map(f => [f.pid, f.bird])]; for (const [id, b] of heads) if (id && b?.head && wear[id]) on.set(b.head, wear[id]);
    for (const [head, g] of hats) if (on.get(head) !== g.userData.id || !head.parent) { drop(g); hats.delete(head); } for (const [id, b] of heads) { const k = id && b?.head && wear[id], o = k && all.get(k); if (!o || !o.parts || o.kind !== 'hat' || o.state !== 'live' || hats.has(b.head)) continue; const { still, lit } = shapes(o, true); if (!still.p.length && !lit.p.length) continue; const g = new THREE.Group(); if (still.p.length) g.add(still.mesh(SOFT)); if (lit.p.length) g.add(lit.mesh(SHINE)); g.scale.setScalar(b.hr); g.userData.id = k; b.head.add(g); hats.set(b.head, g); }
  }

  return {
    all, wear, spot, up, test,
    set(o) { const was = all.get(o.id); if (o.state === 'gone' || o.state === 'failed') { all.delete(o.id); clear(o.id); return; } all.set(o.id, o); if (was && (was.ver !== o.ver || was.state !== o.state || was.off !== o.off)) { clear(o.id); for (const [h2, g] of hats) if (g.userData.id === o.id) { drop(g); hats.delete(h2); } } },
    saved(id, k, v, first) { keepSaved(id, k, v); if (!first) up.get(id)?.box?.send({ i: 'saved', k, v }); }, wears(l) { for (const k in wear) delete wear[k]; Object.assign(wear, l); dressUp(); },
    reset() { for (const id of [...up.keys()]) clear(id); all.clear(); saved.clear(); for (const [, b] of tests) b.end(); tests.clear(); },
    who(id) { const q = up.get(id); return q && !me.room ? { p: q.p, bird: { height: q.top }, room: null } : null; },
    acts(add, P) { if (me.room) return; for (const q of up.values()) for (const [i, [t, hidden, reach, x, z]] of q.buttons.entries()) if (!hidden && t) { const d = Math.hypot(P.x - q.p.x - x, P.z - q.p.z - z); if (d < clamp(reach, 1, 16) && P.y > q.y - 3 && P.y < q.y + q.top + 5) add(t, () => press(q, i), 1.2 + d * .02 + i * .01); } },
    tick(dt) {
      if ((slow -= dt) < 0) { slow = .7; for (const o of all.values()) { if (o.kind === 'hat' || o.x == null) continue; const d = Math.hypot(o.x - me.p.x, o.z - me.p.z), q = up.get(o.id), live = o.state === 'live'; if (!q && live && d < 150 && !me.room) build(o); else if (q && (!live || d > 210)) clear(o.id); else if (q && o.code && !o.off && !q.dead) { if (!q.box && d < 60 && !me.room) begin(q); else if (q.box && (d > 90 || me.room)) halt(q); } } dressUp(); }
      const k = damp(14, dt), t = performance.now(); for (const q of up.values()) {
        q.g.visible = !me.room; if (me.room) continue; for (const h of q.moving.values()) if (h.v) { const [x, y, z, rx, ry, rz, s, sx, sy, sz, on] = h.v, g = h.g; t1.set(h.at.x + clamp(x, -120, 120), h.at.y + clamp(y, -60, 120), h.at.z + clamp(z, -120, 120)); if (g.position.distanceTo(t1) > 6) g.position.copy(t1); else g.position.lerp(t1, k); for (const [a, v] of [['x', rx], ['y', ry], ['z', rz]]) { const d = v - g.rotation[a]; g.rotation[a] = Math.abs(d) > 3 ? v : g.rotation[a] + d * k; } const m = a => clamp(s * a, .001, 30); g.scale.lerp(t1.set(m(sx), m(sy), m(sz)), k); g.visible = !!on; }
        for (const P of q.perches) if (P.m) seat(q, P); if (q.box) { q.at += dt; if (q.waits) { if (t - q.asked > 9000 && !document.hidden) broke(q, 'It stopped answering. Is there an endless loop?'); } else if (q.at > .05) { q.waits = true; q.asked = t; q.box.send({ i: 'tick', dt: Math.min(.25, q.at), clock: now(), birds: crowd(q), seeds: S.seeds }); q.at = 0; if (t - (q.drawn || 0) > 400) { q.drawn = t; q.signs.forEach((_, i) => board(q, i)); } } }
      }
    },
  };
}
