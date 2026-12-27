// Chicks that grew up drop by your nest and your birdhouse, sometimes with something for you
import { THREE, clamp, label, drop } from './kit.js';
import { Bird } from './bird.js';
import { RECIPES, ROOM_Y } from './more.js';
import { toast } from './ui.js';
import { sfx, call } from './audio.js';

const COOL = 12 * 6e4, V3 = (x, y, z) => new THREE.Vector3(x, y, z), HOMES = RECIPES.filter(r => r.kind === 'home' && !r.by);
export const favOf = n => HOMES[[...n].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % HOMES.length];

export function makeKin(X) {
  const { S, me, scene, net, friends, play, burst, earn, touch, today, gifts } = X, now = () => Date.now(), pick = l => l[Math.random() * l.length | 0]; let v = null, slow = 0, was = '', roll = 0; const others = new Map();
  const own = () => play.room?.R.owner === S.pid ? play.room : null, inNest = () => !play.room && me.mode === 'perch' && S.nest && X.inNest(me, S.nest) ? S.nest : null;
  const pieces = () => { const R = own(), l = R ? Object.values((R.R.id === 'den' ? S.den : S.nook).put || {}) : [...Object.values(S.nook.put), ...Object.values(S.den.put)]; for (const p of S.placed) if (p.k[0] === 'h' && (R ? p.y > 131 && Math.hypot(p.x - R.R.x, p.z - R.R.z) < 12 : S.nest && Math.hypot(p.x - S.nest.x, p.z - S.nest.z) < 12)) l.push(p.k.slice(2)); return l; };
  const chance = n => Math.min(.85, .3 + n * .07), gift = () => pick(gifts.filter(g => !/^s(9|1\d)$/.test(g[0])));
  const who = l => { const w = S.kin.map(c => l.includes(favOf(c.n).id) ? 3 : 1); let r = Math.random() * w.reduce((a, b) => a + b, 0); return S.kin.find((_, i) => (r -= w[i]) < 0) || S.kin[0]; };

  const make = c => { const b = new Bird(c.sp, { hat: c.hat || 'none', top: c.top, lei: c.lei, feet: c.feet, ...(c.dye ? { body: c.dye, head: c.dye, wing: c.dye } : {}) }), tag = label(c.n, { size: 34 }); b.rig.scale.multiplyScalar(.82); scene.add(b.root, tag); return { c, b, bird: b, tag, p: V3(), sing: 0, yaw: 0, dance: 0 }; };
  const gone = g => { g.b.dispose(); drop(g.tag); };
  // Each move is a little flutter from one place to the next
  function step(g, dt, t) {
    g.sing = Math.max(0, g.sing - dt); let mode = 'walk', sp = 0;
    if (g.to) { g.k += dt / g.T; const k = Math.min(1, g.k); g.p.lerpVectors(g.from, g.to, k); g.p.y += Math.sin(k * Math.PI) * g.up; mode = 'fly'; sp = 5; if (k >= 1) g.to = null; } else if (g.p.distanceTo(me.p) < 6) { const d = Math.atan2(me.p.x - g.p.x, me.p.z - g.p.z) - g.yaw; g.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4); }
    g.b.root.position.copy(g.p); g.b.root.rotation.y = g.yaw; g.b.pose({ mode, speed: sp, vy: 0, flap: mode === 'fly', dance: me.dance && g.p.distanceTo(me.p) < 8 && mode !== 'fly' ? me.dance : 0, sing: g.sing }, t, dt); g.tag.position.set(g.p.x, g.p.y + g.b.height + .4, g.p.z);
  }
  function go(g, to) { g.from = g.p.clone(); g.to = to; g.k = 0; g.T = Math.max(.5, g.from.distanceTo(to) / 4.5); g.up = Math.min(1.1, .35 + g.from.distanceTo(to) * .15); g.yaw = Math.atan2(to.x - g.p.x, to.z - g.p.z); }
  function spot() {
    const R = play.room; if (!R) { const n = S.nest, a = me.yaw + (Math.random() < .5 ? 1.2 : -1.2), k = X.nestK(n); return V3(n.x + Math.sin(a) * k, n.y + .42 * k, n.z + Math.cos(a) * k); }
    const free = R.perches.filter(q => q !== me.perch && q.y < ROOM_Y + 3 && Math.hypot(q.x - me.p.x, q.z - me.p.z) > .9 && Math.hypot(q.x - v.p.x, q.z - v.p.z) > .5); if (free.length && Math.random() < .7) { const q = pick(free); return V3(q.x, q.y, q.z); }
    for (let i = 0; i < 20; i++) { const a = Math.random() * 6.283, d = Math.random() * (R.R.w - 1.6), x = R.R.x + Math.sin(a) * d, z = R.R.z + Math.cos(a) * d; if (Math.hypot(x - me.p.x, z - me.p.z) > 1.2 && !R.solids.some(s => Math.abs(x - s[0]) < s[2] + .3 && Math.abs(z - s[1]) < s[3] + .3)) return V3(x, ROOM_Y, z); } return V3(R.R.x, ROOM_Y, R.R.z);
  }
  function arrive(c, l) {
    const R = play.room; v = make(c); v.room = me.room; v.l = l; v.t = 100 + Math.random() * 80; v.p.copy(R ? V3(R.R.x, ROOM_Y, R.R.z + R.R.d - .9) : V3(S.nest.x + 7, S.nest.y + 7, S.nest.z + 5)); go(v, spot()); v.wait = 7; S.kinv.t = now(); X.dirty();
    toast(`${c.n} came to visit!`, 3500); call(c.sp, .7); net.send(X.profile());
  }
  function bye(quiet) { if (!v) return; if (!quiet) burst('puff', v.p, 7, { size: .5 }); gone(v); v = null; net.send(X.profile()); }
  function hello() {
    const c = v.c; v.sing = 1; call(c.sp, .7); burst('heart', X.headOf(v), 7); if (v.hi) return; v.hi = 1; sfx.love(); const fav = favOf(c.n), has = v.l.includes(fav.id); if (S.kinv.d !== today()) { S.kinv.d = today(); S.kinv.n = 0; }
    const more = has ? `${c.n} loves the ${fav.name.toLowerCase()}` : `${c.n} dreams of a ${fav.name.toLowerCase()}`;
    if (S.kinv.n < 4 && Math.random() < chance(v.l.length) + (has ? .2 : 0)) { S.kinv.n++; const g = gift(); g[3](1); burst('star', X.headOf(v), 12); sfx.good(); toast(`${c.n} brought you ${g[1].toLowerCase()}! ${more}`, 5000); } else { earn(3, 1); toast(`${c.n} is happy to see you, and brought 3 seeds. ${more}`, 5000); } touch();
  }
  const acts = add => { if (v && !v.leaving && v.p.distanceTo(me.p) < 3.4) add(v.hi ? `Sing with ${v.c.n}` : `Say hi to ${v.c.n}`, hello, v.hi ? 2.4 : .06); };
  function tick(dt, t) {
    if (v) {
      if (v.room !== me.room || !me.room && (!S.nest || me.p.distanceTo(V3(S.nest.x, S.nest.y, S.nest.z)) > 14)) bye(1); else { step(v, dt, t); v.t -= dt; if (!v.to) { if (v.leaving) bye(); else if (v.t < 0) { v.leaving = 1; toast(`${v.c.n} waved goodbye`, 2200); call(v.c.sp, .5); const R = play.room; go(v, R ? V3(R.R.x, ROOM_Y, R.R.z + R.R.d - .7) : V3(v.p.x + 8, v.p.y + 8, v.p.z + 5)); } else if ((v.wait -= dt) < 0) { v.wait = 6 + Math.random() * 7; go(v, spot()); } } }
    }
    for (const [id, g] of others) { const f = friends.get(id); if (!f?.guest || f.guest.n !== g.c.n || f.room !== me.room) { gone(g); others.delete(id); } else { const a = f.guestP; if (!g.to && g.p.distanceTo(a) > .4) go(g, a.clone()); step(g, dt, t); } }
    if ((slow += dt) < 1) return; slow = 0;
    for (const f of friends.values()) if (f.guest && f.room === me.room && !others.has(f.id) && f.guestP.distanceTo(me.p) < 60) { const g = make(f.guest); g.p.copy(f.guestP); others.set(f.id, g); }
    const at = own() ? me.room : inNest() ? 'nest' : '', came = at && at !== was; was = at; if (!at || !S.kin.length || v) { roll = 0; return; }
    const l = pieces(), p = chance(l.length);
    if (came && at.startsWith('nook') && now() - (S.kinv.p || 0) > 3 * 36e5) { const first = !S.kinv.p; S.kinv.p = now(); X.dirty(); if (!first && S.presents.length < 6 && Math.random() < p) { const c = who(l), g = gift(); S.presents.push({ g: g[0], n: c.n }); toast(`${c.n} dropped by while you were out, and left a present!`, 5000); touch(); net.send(X.profile()); return; } }
    if (now() - (S.kinv.t || 0) < COOL) return; if (!S.kinv.t && (roll += 1) > 3 || came && Math.random() < p || (roll += 1) > 40 && !(roll = 0) && Math.random() < p * .4) arrive(who(l), l);
  }
  return { tick, acts, hello, arrive, bye, get v() { return v; }, away: n => v?.c.n === n, others, extra: () => v ? { guest: { ...v.c, love: 0, at: (v.to || v.p).toArray().map(x => +x.toFixed(1)) } } : {} };
}
