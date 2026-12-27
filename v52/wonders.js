// What the two made-up birds can do. The Fernwhistle grows flowers wherever it lands, the Cinderwake blinks a short way across the sky.
// Both birds are invented for this game: their entries in data.js have `myth`, so the quizzes and the bird book leave them out.
import { THREE, Mesher, G, clamp, drop, hash, stick } from './kit.js';
import { hiss, tone } from './audio.js';
import { toast } from './ui.js';

const FAR = 11, REST = 1.1, LIFE = 26, MOST = 8, V3 = (x, y, z) => new THREE.Vector3(x, y, z), COLORS = ['#ffd0dc', '#fff6e2', '#f2a65a', '#d9b8ff', '#ffe27a'];
const HINT = { fernwhistle: 'You are a Fernwhistle. You glide a long way without a sound, and flowers grow wherever you land', cinderwake: 'You are a Cinderwake. While you fly, tap Blink to jump ahead across the sky' };

export function makeWonders(X) {
  const { S, me, friends, scene, world, burst, net, floor, ground, clear } = X, beds = []; let rest = 0;
  // ---------- flowers ----------
  function bed(p, small) {
    const g = new THREE.Group(), n = small ? 4 : 12, s0 = Math.round(p.x * 7) + Math.round(p.z * 13);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + hash(s0, i) * .8, r = small ? .22 + hash(i, s0) * .15 : .35 + Math.sqrt(i / n) * 1.05, x = Math.cos(a) * r, z = Math.sin(a) * r, y = small ? p.y : floor(p.x + x, p.z + z, p.y + .3); if (Math.abs(y - p.y) > .6 || y < -.05) continue; // not over an edge or in the water
      const m = new Mesher(), k = (small ? .2 : .36) + hash(i, 5, s0) * .22, c = COLORS[Math.floor(hash(s0, i, 9) * COLORS.length)]; stick(m, [0, 0, 0], [0, k, 0], .018, '#5f9643', G.tube);
      if (i % 3 === 2) for (let j = 1; j < 5; j++) for (const q of [1, -1]) m.add(G.small, j % 2 ? '#6fae4a' : '#8fc95c', { at: [q * (.13 - j * .02), k * j / 4.4, 0], rot: [0, 0, q * .5], s: [.13 - j * .022, .018, .035] }); // a little fern
      else { for (let j = 0; j < 5; j++) m.add(G.small, c, { at: [Math.cos(j * 1.257) * .09, k, Math.sin(j * 1.257) * .09], s: [.07, .03, .07] }); m.add(G.small, '#f0b43c', { at: [0, k + .015, 0], s: [.05, .035, .05] }); m.add(G.small, '#6fae4a', { at: [.06, k * .4, 0], rot: [0, 0, .5], s: [.07, .014, .03] }); }
      const o = m.mesh(); o.castShadow = false; o.position.set(x, y - p.y, z); o.rotation.y = a; o.scale.setScalar(.001); o.userData.wait = i * .07; g.add(o);
    }
    g.position.copy(p); scene.add(g); beds.push({ g, t: 0 }); if (beds.length > MOST) drop(beds.shift().g);
  }
  function landed(o) { // flying a moment ago, standing now
    const was = o.wonderMode; o.wonderMode = o.mode; if (was !== 'fly' || o.mode !== 'walk' && o.mode !== 'perch' || (o.mine ? S.sp : o.sp) !== 'fernwhistle' || o.room || o.p.distanceTo(me.p) > 70) return;
    const at = o.mine ? o.p : o.to, perch = o.mode === 'perch'; if (o.mine && o.perch?.move || beds.some(b => b.t < 8 && b.g.position.distanceTo(at) < 1.6)) return;
    if (!perch && ground(at.x, at.z) < -.05) return; bed(at.clone(), perch); burst('star', at, 4, { size: .2 }); if (o.p.distanceTo(me.p) < 20) [659, 784, 988].forEach((f, i) => tone(f, f * 1.01, .22, { t: i * .07, v: .07 }));
  }
  // ---------- the blink ----------
  const can = () => S.sp === 'cinderwake' && me.mode === 'fly' && !me.room && !me.rail && !me.shot && !me.goal && !me.trip && !X.busy();
  function flash(a, b, v = 1) {
    for (const p of [a, b]) burst('star', p, 9, { spread: 1.3, tint: '#ffc65c', size: .36 }); const d = b.clone().sub(a), n = Math.ceil(d.length() / 1.1); for (let i = 1; i < n; i++) burst('rainbow', a.clone().addScaledVector(d, i / n), 1, { spread: .12, up: .1, size: .26, life: .45 + i / n * .5, tint: i % 2 ? '#ffb347' : '#ffe9b0' });
    tone(420, 1680, .13, { v: .16 * v, type: 'triangle' }); tone(1680, 1250, .3, { t: .1, v: .09 * v }); hiss(.25, 2400, { v: .12 * v });
  }
  function blink() {
    if (!can() || X.clock < rest) return; rest = X.clock + REST; const a = me.p.clone(), p = me.p, q = V3(0, 0, 0), dx = Math.sin(me.yaw), dz = Math.cos(me.yaw), dy = clamp(me.v.y * .04, -.35, .35);
    for (let d = 0; d < FAR; d += .4) { // small steps, so that nobody ends up inside a wall, a trunk or a hill
      q.copy(p); p.x += dx * .4; p.z += dz * .4; p.y = clamp(p.y + dy * .4, .4, 124); const x = p.x, z = p.z; clear(p); if (Math.hypot(p.x - x, p.z - z) > .02 || floor(p.x, p.z, p.y + .2) > p.y - .1) { p.copy(q); break; }
    }
    flash(a.clone().setY(a.y + .4), p.clone().setY(p.y + .4)); const n = v => v.toArray().map(k => +k.toFixed(2)); net.send({ k: 'blink', a: n(a), b: n(p) }, { sure: true });
  }
  return {
    blink, get beds() { return beds; },
    acts(add) { if (can()) add('Blink', blink, 4.5); },
    msg(f, m) { // a friend blinked: show it here at once, instead of letting the bird slide over
      if (m.k !== 'blink' || f.sp !== 'cinderwake' || X.clock - (f.blinkAt ?? -9) < .5) return; const v = l => Array.isArray(l) && l.length === 3 && l.every(Number.isFinite) ? V3(...l) : null, a = v(m.a), b = v(m.b);
      if (!a || !b || a.distanceTo(b) > FAR + 5 || a.distanceTo(f.to) > 30) return; f.blinkAt = X.clock; f.p.copy(b); f.to.copy(b); const d = b.distanceTo(me.p); if (!me.room && d < 90) flash(a.setY(a.y + .4), b.setY(b.y + .4), clamp(1 - d / 60, 0, 1));
    },
    tick(dt) {
      for (const o of [me, ...friends.values()]) if (o.mine || o.bird) landed(o);
      for (let i = beds.length; i--;) { const b = beds[i]; b.t += dt; if (b.t > LIFE) { drop(b.g); beds.splice(i, 1); continue; } for (const o of b.g.children) { const k = clamp((b.t - o.userData.wait) / .5, 0, 1), end = clamp((LIFE - b.t) / 1.5, 0, 1); o.scale.setScalar(Math.max(.001, (k < 1 ? k * (1 + Math.sin(k * Math.PI) * .35) : 1) * end)); o.rotation.z = Math.sin(b.t * 1.7 + o.userData.wait * 20) * .07; } }
      if (HINT[S.sp] && X.ready() && !(S.wonder ||= {})[S.sp]) { S.wonder[S.sp] = 1; toast(HINT[S.sp], 6500); X.touch(); }
    },
  };
}
