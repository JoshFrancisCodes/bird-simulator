// What the two made-up birds can do. The Fernwhistle grows flowers wherever it lands, the Cinderwake blinks a short way across the sky.
// Both birds are invented for this game: their entries in data.js have `myth`, so the quizzes and the bird book leave them out.
import { THREE, Mesher, G, clamp, drop, hash, stick } from './kit.js';
import { hiss, tone } from './audio.js';
import { toast } from './ui.js';
import { SPECIES } from './data.js';

const FAR = 11, REST = 1.1, LIFE = 26, DOZE = 10, MOST = 8, V3 = (x, y, z) => new THREE.Vector3(x, y, z), COLORS = ['#ffd0dc', '#fff6e2', '#f2a65a', '#d9b8ff', '#ffe27a'];
const HINT = { fernwhistle: 'You glide a long way without a sound, and flowers grow wherever you land. Stand still for a while and you nod off', cinderwake: 'While you fly, tap Blink to jump ahead across the sky. Dancing and flying tricks make you giggle' };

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
  // ---------- moods ----------
  // Worked out on every phone from what it can see, so nothing extra is sent. Hide and seek and the like switch them off.
  const speed = o => o.mine ? Math.hypot(me.v.x, me.v.z) : o.speed, here = o => (o.room || null) === (me.room || null) && o.p.distanceTo(me.p) < 60, near = o => clamp(1 - o.p.distanceTo(me.p) / 30, 0, 1);
  const others = (o, d) => [me, ...friends.values()].filter(q => q !== o && q.bird && (q.room || null) === (o.room || null) && q.p.distanceTo(o.p) < d);
  function owl(o, dt) {
    const b = o.bird, still = (o.mode === 'walk' || o.mode === 'perch') && speed(o) < .3 && !o.dance && !(o.sing > 0) && !o.lie && !o.work && !o.shift && !o.cook && !X.busy(); o.idle = still ? (o.idle || 0) + dt : 0;
    const loud = o.idle > 0 && others(o, 7).some(q => q.sing > .4 || speed(q) > 9 && q.p.distanceTo(o.p) < 3.5), wake = b.doze > .5 && (!still || loud);
    if (!X.busy() && !b.spin && (wake || loud && X.clock > (o.calm || 0))) { b.spin = .001; o.idle = 0; o.calm = X.clock + 9; if (here(o)) { burst('star', X.headOf(o), 5, { size: .22 }); tone(620, 1500, .12, { v: .16 * near(o) }); tone(1500, 1100, .16, { t: .12, v: .1 * near(o) }); } }
    if (b.spin) { b.spin += dt / 1.5; if (b.spin >= 1) b.spin = 0; }
    b.doze = clamp(b.doze + (o.idle > DOZE ? dt / 1.5 : -dt * 4), 0, 1); if (b.doze > .9 && here(o) && (o.zed = (o.zed || 0) - dt) < 0) { o.zed = 1.7; burst('zed', X.headOf(o), 1, { spread: .3, up: .55, size: .3, life: 2 }); }
  }
  function comet(o, dt) {
    const b = o.bird, fun = !X.busy() && (o.dance > 0 || o.sing > .4 || [1, 2, 3, 6].includes(o.mine ? me.trick : o.trickN)); if (fun) { if (!o.merry && X.clock > (o.giggle || 0)) { o.giggle = X.clock + 5; if (here(o)) for (let i = 0; i < 6; i++) tone(1500 + (i % 2) * 260 - i * 45, 1850 + (i % 2) * 260 - i * 45, .06, { t: i * .085, v: .11 * near(o), type: 'triangle' }); } o.merry = 2; }
    o.merry = Math.max(0, (o.merry || 0) - dt); b.glee += (Math.min(1, o.merry) - b.glee) * (1 - Math.exp(-6 * dt)); if (b.glee < .01) b.glee = 0;
    if (X.busy() || !here(o) || !(b.glee > .2 || o.mode === 'fly' && speed(o) > 4) || (o.dust = (o.dust || 0) - dt) > 0) return; o.dust = b.glee > .2 ? .09 : .28; // stardust, more of it when it is happy
    const r = (.9 + Math.random() * 1.4) * b.scale; burst('star', V3(o.p.x - Math.sin(o.yaw) * r, o.p.y + .35 * b.scale, o.p.z - Math.cos(o.yaw) * r), 1, { spread: .3, up: .1, fall: .7, size: .17, life: 1.3, tint: Math.random() < .5 ? '#ffb347' : '#ffe9b0' });
  }
  return {
    blink, get beds() { return beds; },
    acts(add) { if (can()) add('Blink', blink, 4.5); },
    msg(f, m) { // a friend blinked: show it here at once, instead of letting the bird slide over
      if (m.k !== 'blink' || f.sp !== 'cinderwake' || X.clock - (f.blinkAt ?? -9) < .5) return; const v = l => Array.isArray(l) && l.length === 3 && l.every(Number.isFinite) ? V3(...l) : null, a = v(m.a), b = v(m.b);
      if (!a || !b || a.distanceTo(b) > FAR + 5 || a.distanceTo(f.to) > 30) return; f.blinkAt = X.clock; f.p.copy(b); f.to.copy(b); const d = b.distanceTo(me.p); if (!me.room && d < 90) flash(a.setY(a.y + .4), b.setY(b.y + .4), clamp(1 - d / 60, 0, 1));
    },
    tick(dt) {
      for (const o of [me, ...friends.values()]) if (o.bird) { landed(o); const sp = o.mine ? S.sp : o.sp; if (sp === 'fernwhistle') owl(o, dt); else if (sp === 'cinderwake') comet(o, dt); }
      for (let i = beds.length; i--;) { const b = beds[i]; b.t += dt; if (b.t > LIFE) { drop(b.g); beds.splice(i, 1); continue; } for (const o of b.g.children) { const k = clamp((b.t - o.userData.wait) / .5, 0, 1), end = clamp((LIFE - b.t) / 1.5, 0, 1); o.scale.setScalar(Math.max(.001, (k < 1 ? k * (1 + Math.sin(k * Math.PI) * .35) : 1) * end)); o.rotation.z = Math.sin(b.t * 1.7 + o.userData.wait * 20) * .07; } }
      if (HINT[S.sp] && X.ready() && !(S.wonder ||= {})[S.sp]) { S.wonder[S.sp] = 1; toast(`You are a ${SPECIES[S.sp].name}! ${HINT[S.sp]}`, 7500); X.touch(); }
    },
  };
}
