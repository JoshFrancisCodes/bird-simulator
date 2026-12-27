// Every far island has its own character: things to do (stamps), hidden charms and rides. The islands themselves are in
// frost.js and its neighbours. This file is what they share, and it keeps score in S.lands.
import { THREE, Mesher, SOFT, clamp, damp, angle, lerp } from './kit.js';
import { h, toast, bar, opened, shut, sheet, mark } from './ui.js';
import { sfx, tone, hiss, call } from './audio.js';
import { HATS } from './data.js';
import { ROOMS, ROOM_Y, RECIPES } from './more.js';
import { ISLES } from './isles.js';
import { rightOf } from './paths.js';
import * as frost from './frost.js';
import * as jungle from './jungle.js';
import * as mesa from './mesa.js';
import * as sea from './sea.js';
import * as islets from './islets.js';
import * as sky from './sky.js';
import { oahu, maui, bigisle, kauai } from './hipacks.js';

export const PACKS = { snow: frost, jungle, desert: mesa, sea, islets, sky, oahu, maui, bigisle, kauai };
export const LANDS = Object.fromEntries(Object.entries(PACKS).map(([k, p]) => [k, p.info]));
export const freshLands = () => ({ st: {}, ch: {}, best: {}, won: {} });
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function makeLands(X) {
  const { S, me, world, scene, play, net, friends, burst, earn, touch, ground, today } = X, L = S.lands, clock = () => X.clock;
  const done = (k, id) => !!L.st[`${k}.${id}`], count = k => LANDS[k].stamps.filter(s => done(k, s[0])).length, near = (x, z, r, up = 5) => !me.room && Math.hypot(me.p.x - x, me.p.z - z) < r && Math.abs(me.p.y - ground(x, z)) < up;
  function stamp(k, id) {
    X.did?.(`${k}.${id}`);
    if (done(k, id)) return false; const I = LANDS[k]; L.st[`${k}.${id}`] = 1; const n = count(k), all = I.stamps.length; earn(5, 3); sfx.good(); burst('star', X.headOf(me), 14); toast(`${I.name} stamp ${n} of ${all}: ${I.stamps.find(s => s[0] === id)[1]}`, 4200);
    if (n >= I.half && !L.won[k + 1]) { L.won[k + 1] = 1; if (!S.homeware.includes(I.home)) S.homeware.push(I.home); earn(20); toast(`${n} stamps! You won ${RECIPES.find(r => r.id === I.home).name.toLowerCase()} for your nest or anywhere outside`, 5500); }
    if (n >= all && !L.won[k + 2]) { L.won[k + 2] = 1; earn(100, 10); X.wear(I.hat); toast(`Every stamp on ${I.name}! 100 seeds and the ${HATS.find(q => q[0] === I.hat)[1].toLowerCase()}`, 6000); burst('star', X.headOf(me), 30, { spread: 2, up: 5 }); }
    touch(); return true;
  }

  // ---------- hidden charms ----------
  const charms = []; for (const [k, I] of Object.entries(LANDS)) I.charms.forEach(([id, name, x, z, y, room], i) => { const R = room && ROOMS.find(r => r.id === room), m = new Mesher(); I.charm(m, id); const o = m.mesh(I.glow ? new THREE.MeshLambertMaterial({ vertexColors: true, emissive: I.glow, side: THREE.DoubleSide }) : SOFT), g = new THREE.Group(); g.add(o); g.visible = false; scene.add(g); const p = R ? V3(R.x + x, ROOM_Y + (y || 0), R.z + z) : V3(x, y ?? ground(x, z), z); charms.push({ k, id, name, p, g, o, room: room || null, i }); });
  const has = c => L.ch[c.k]?.includes(c.id);
  function take(c) { if (has(c)) return; (L.ch[c.k] = L.ch[c.k] || []).push(c.id); c.g.visible = false; const I = LANDS[c.k], n = L.ch[c.k].length; burst('star', c.p, 16, { up: 3 }); sfx.ring(); earn(4, 1); toast(`${c.name}! ${n} of ${I.charms.length} ${I.charmWord}`, 3500); if (n === I.charms.length) stamp(c.k, 'charms'); touch(); }

  // ---------- rides: slides, ropes and rails ----------
  let ride = null;
  // o: { path, wide, min, max, pull, lift, mode, stars, done(stars, seconds) }
  function go(o) { X.stopAll(); ride = { min: 7, max: 24, pull: 20, wide: 1.2, lift: .05, mode: 'sit', stars: [], seat: 0, ...o, s: 0, v: o.min || 7, o: 0, t: 0, got: 0 }; ride.stars.forEach(q => { q.got = 0; if (q.g) q.g.visible = true; }); me.rail = 1; me.perch = me.goal = null; me.dance = 0; me.mode = ride.mode; step(.001, 0, 1); hiss(.4, 700, { v: .25 }); }
  function off(end) { const r = ride; ride = null; me.rail = 0; if (!r) return; r.stars.forEach(q => { if (q.g) q.g.visible = true; }); me.noPerch = clock() + 1.2; if (end) { me.mode = me.p.y > X.floor(me.p.x, me.p.z, me.p.y + .5) + 1 ? 'fly' : 'walk'; r.done?.(r.got, r.t); } else if (r.mode === 'under') { me.mode = 'under'; me.v.y = 1; } else { me.mode = 'fly'; me.v.y = 6; } }
  function step(dt, steer, snap) {
    const r = ride; if (!r) return; const a = r.path.at(r.s); r.t += dt; r.v = clamp(r.v + (-a.t.y * r.pull - (r.v - r.min) * .12) * dt, r.min, r.max); r.s += r.v * dt; r.o = clamp(r.o + steer * 5.5 * dt, -r.wide, r.wide);
    const b = r.path.at(r.s), R = rightOf(b.t), yaw = Math.atan2(b.t.x, b.t.z); me.p.copy(b.p).addScaledVector(R, r.o); me.p.y += r.lift + (r.bowl || 0) * r.o * r.o; me.v.copy(b.t).multiplyScalar(r.v); const turn = angle(yaw - me.yaw); me.yaw = snap ? yaw : me.yaw + turn * damp(12, dt); me.bank = lerp(me.bank, clamp(-turn * 6 - steer * .3, -.6, .6), damp(6, dt)); X.look(yaw, snap ? 1 : damp(3.2, dt), clamp(.3 - b.t.y * .75, .1, .95));
    if (Math.random() < dt * 16) burst(r.dust || 'puff', me.p, 1, { size: .3, up: .5 }); if ((r.hum = (r.hum || 0) + dt) > .22) { r.hum = 0; hiss(.24, 300 + r.v * 40, { v: .07 }); }
    for (const q of r.stars) if (!q.got && Math.abs(q.s - r.s) < 1 + r.v * dt && Math.abs(q.o - r.o) < .85) { q.got = 1; r.got++; if (q.g) q.g.visible = false; burst('star', me.p, 6, { up: 2 }); tone(660 * 1.06 ** r.got, 990 * 1.06 ** r.got, .14, { v: .2 }); }
    if (r.s >= r.path.L) off(1);
  }

  const api = { ...X, X, S, L, V3, near, stamp, done, go, ride: () => ride, has: (k, id) => !!L.ch[k]?.includes(id), best(id, v, low) { const b = L.best[id]; if (b == null || (low ? v < b : v > b)) { L.best[id] = v; touch(); return b != null; } return false; } };
  const packs = Object.entries(PACKS).map(([k, p]) => [k, p.play(api)]);
  let slow = 0; const told = {};
  return {
    step: (dt, steer) => step(dt, steer), off: () => off(0), stamp, get ride() { return ride; }, charms, api, packs: Object.fromEntries(packs),
    busy: () => ride ? [] : null, slick: () => packs.some(([, p]) => p.slick?.()), talked: f => packs.forEach(([, p]) => p.talked?.(f)), caught: f => packs.forEach(([, p]) => p.caught?.(f)), DO: Object.assign({}, ...packs.map(([, p]) => p.DO || {})),
    acts(add) { for (const [, p] of packs) p.acts?.(add); }, msg(f, m) { for (const [, p] of packs) p.msg?.(f, m); },
    pickables: P => charms.filter(c => !has(c) && c.room === (me.room || null)).map(c => ({ d: c.p.distanceTo(P), max: 3, n: c.name.toLowerCase().replace(/^the /, ''), p: c.p, go: () => take(c) })).filter(q => q.d < q.max),
    tick(dt, t) {
      for (const c of charms) { const v = !has(c) && c.room === (me.room || null) && c.p.distanceTo(me.p) < 70; c.g.visible = v; if (v) { c.g.position.set(c.p.x, c.p.y + .1 + Math.sin(t * 2 + c.i) * .06, c.p.z); c.g.rotation.y = t * .8 + c.i; } }
      for (const [, p] of packs) p.tick?.(dt, t); if ((slow += dt) < 1) return; slow = 0;
      if (!me.room) for (const k in LANDS) if (!told[k] && (LANDS[k].at ? LANDS[k].at(me.p) : X.isle(k))) { told[k] = 1; if (count(k) < LANDS[k].stamps.length) toast(`${LANDS[k].name}: ${count(k)} of ${LANDS[k].stamps.length} things done. Your journal has the list`, 4500); }
    },
    // A page in the journal: what there is to do, and riddles for the charms nobody has found yet
    page: () => [h('p.dim', 'Each island has its own things to do. Stamps win something for your nest, then something to wear.'), ...Object.entries(LANDS).sort((a, b) => (me.p.x > 750) * (/oahu|maui|bigisle|kauai/.test(b[0]) - /oahu|maui|bigisle|kauai/.test(a[0]))).flatMap(([k, I]) => { const n = count(k), got = L.ch[k] || []; return [h('h3', I.name), h('p', I.about), bar(n / I.stamps.length * 100), h('p.dim', h('small', `${n} of ${I.stamps.length} stamps. ${n < I.half ? `At ${I.half}: ${RECIPES.find(r => r.id === I.home).name.toLowerCase()}` : n < I.stamps.length ? `At ${I.stamps.length}: ${HATS.find(q => q[0] === I.hat)[1].toLowerCase()}` : 'All done!'}`)),
      h('div.todo', I.stamps.map(([id, text]) => h('div' + (done(k, id) ? '.ok' : ''), h('i', done(k, id) ? '✓' : ''), text))), I.charms.length > 0 && h('h3', `${I.charmTitle}: ${got.length} of ${I.charms.length}`), I.charms.length > 0 && h('div.todo', I.charms.map(([id, name, , , , , hint]) => h('div' + (got.includes(id) ? '.ok' : ''), h('i', got.includes(id) ? '✓' : '?'), got.includes(id) ? name : `“${hint}”`))), ...(packs.find(p => p[0] === k)[1].extra?.() || [])]; })],
  };
}
