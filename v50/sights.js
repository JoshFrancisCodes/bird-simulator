// The sights of Hawaiʻi: what you find just by being somewhere. Waterfalls, the wind at the lookout, mantas at night,
// turtles, the maze, races through rings of flowers. Most of it asks for no button at all.
import { THREE, Mesher, G, SOFT, stick, clamp, damp, lerp, rng, angle } from './kit.js';
import { h, toast, sheet, mark } from './ui.js';
import { sfx, tone, hiss, call } from './audio.js';
import { spotOf, hiGround } from './hidata.js';
import { inHawaii } from './hiland.js';
import { MAZE, SILVER, HANA, HONU, LAVA } from './hawaii.js';
import { mkPath, alongPath } from './paths.js';
import { SPECIES } from './data.js';

const O = spotOf.oahu, M = spotOf.maui, B = spotOf.bigisle, K1 = spotOf.kauai, D = Math.hypot, R = Math.random, PI = Math.PI;
// Races through lei: [name, stamp, best time that is really good, the points as [x, z, height above the ground or the sea]]
export const RACES = {
  napali: ['The Nā Pali run', ['kauai', 'napali'], 15, Array.from({ length: 8 }, (_, i) => { const a = -2.45 + .52 - i * .149, d = 90 + Math.sin(i * 2) * 3; return [...K1(Math.cos(a) * d, Math.sin(a) * d), 9 + Math.sin(i * 1.7) * 5]; })],
  canyon: ['The red canyon run', ['kauai', 'canyon'], 14, [[-25, -2, 5], [-31, 11, 4], [-36, 23, 3.6], [-34, 36, 3.6], [-30, 49, 3.6], [-32, 62, 3.6], [-34, 76, 4.5]].map(([x, z, y]) => [...K1(x, z), y])],
  ridge: ['The windward run', null, 26, [[-64, -84, 9], [-42, -72, 12], [-20, -58, 8], [2, -48, 14], [26, -42, 9], [46, -28, 13], [68, -12, 9], [92, 6, 12], [116, 24, 8]].map(([x, z, y]) => [...O(x, z), y])],
  lava: ['The fire run', null, 13, [[44, 32, 8], [56, 44, 4], [66, 49, 6], [76, 55, 4], [87, 61, 5], [100, 70, 6]].map(([x, z, y]) => [...B(x, z), y])],
};
const PETAL = { napali: ['#c78bff', '#ffffff'], canyon: ['#ff8a5a', '#ffe27a'], ridge: ['#ffd23f', '#ffb52e'], lava: ['#ff4a3a', '#ff9a4a'] };
const FACT = { silver: 'Silversword. It lives up to ninety years, blooms once, and is found on no other mountain like this one.', glyph: ['These are kiʻi pōhaku, pictures in stone. People cut them into the lava with other stones, one tap at a time.', 'There are birds in some of them, and canoes, and families holding hands.', 'Small round holes are special. In some places parents left the piku of a new baby in one, the little bit of cord, and wished for a long life.', 'You can look as long as you like. Nobody walks on them, and nobody rubs them.'] };

export function makeSights(A) {
  const { S, K, P, me, V3, near, stamp, burst, earn, touch, world, scene, net, X } = A, at = (p, r) => !me.room && D(P.x - p[0], P.z - p[1]) < r, gy = p => hiGround(p[0], p[1]);
  const set = (k, i, n) => { const l = K.done[k] = K.done[k] || []; if (l.includes(i)) return 0; l.push(i); touch(); sfx.ring(); burst('star', X.headOf(me), 8); return l.length >= n ? n : l.length; };
  let slow = 0, mz = 1, mzTold = 0, bellT = 0, pier = -9, sang = 0, honuT = 0, warned = -99, life = null, dayWas = 0, once = {}; const say = (id, text, ms) => { if (once[id]) return; once[id] = 1; toast(text, ms); };

  // ---------- living things in the water ----------
  function build() {
    const mk = f => { const m = new Mesher(); f(m); const o = m.mesh(SOFT); o.castShadow = false; scene.add(o); return o; }, r = rng(900);
    const manta = m => { m.add(G.ball, '#2b3040', { at: [0, 0, 0], s: [.7, .2, .9], top: '#4a5168' }).add(G.ball, '#f4f6f8', { at: [0, -.07, 0], s: [.6, .17, .78] }); for (const k of [1, -1]) { m.add(G.cone5, '#2b3040', { at: [k * 1.25, 0, -.05], rot: [0, 0, k * -1.571], s: [.75, 2, .1], top: '#4a5168' }); m.add(G.ball, '#2b3040', { at: [k * .34, 0, 1], s: [.09, .13, .3] }); m.add(G.small, '#ffffff', { at: [k * .4, .16, .35], s: [.16, .05, .1] }); } stick(m, [0, 0, -.8], [0, 0, -2.5], .035, '#2b3040', G.tube); };
    const shell = m => { const c = '#7f9a6a'; m.add(G.ball, '#4f6a4a', { at: [0, .1, 0], s: [.7, .32, .85], top: '#8fae6a' }).add(G.ball, '#e0d9a8', { s: [.64, .18, .8] }).add(G.ball, c, { at: [0, .05, 1], s: [.2, .18, .27] }); for (const k of [1, -1]) { m.add(G.small, '#1b1a22', { at: [k * .15, .12, 1.15], s: .04 }); m.add(G.ball, c, { at: [k * .85, 0, .45], rot: [0, k * -.5, k * .2], s: [.55, .05, .2] }); m.add(G.ball, c, { at: [k * .5, 0, -.8], rot: [0, k * .7, 0], s: [.28, .05, .14] }); } };
    const dolphin = m => { m.add(G.ball, '#6f7f94', { s: [.34, .36, 1.1], top: '#54627a' }).add(G.ball, '#dfe6ee', { at: [0, -.1, .1], s: [.28, .28, .85] }).add(G.cone, '#6f7f94', { at: [0, -.04, 1.15], rot: [1.57, 0, 0], s: [.11, .5, .11] }).add(G.cone5, '#4a586e', { at: [0, .44, -.1], rot: [-.5, 0, 0], s: [.05, .4, .2] }); for (const k of [1, -1]) { m.add(G.ball, '#4a586e', { at: [k * .3, -.16, .4], rot: [0, 0, k * -.6], s: [.24, .04, .12] }); m.add(G.ball, '#4a586e', { at: [k * .2, 0, -1.15], rot: [0, k * -.4, 0], s: [.26, .04, .13] }); m.add(G.small, '#1b1a22', { at: [k * .22, .06, .82], s: .04 }); } };
    const rays = [0, 1, 2].map(i => ({ o: mk(manta), c: B(-126, 30), r: 5 + i * 3, y: -2.6 - i * .9, w: .34 - i * .05, k: i * 2.1, kind: 'manta' })), turt = [[O(112, -62), 6], [O(70, 122), 7], [M(-60, 104), 6], [B(72, 100), 8], [K1(36, -94), 8]].map(([c, d], i) => ({ o: mk(shell), c, r: d, y: -1.3, w: .12, k: r() * 6, kind: 'honu' })), dolph = [0, 1, 2, 3, 4].map(i => ({ o: mk(dolphin), c: O(-160, 40), r: 22 + (i % 2) * 2.4, y: -1.2, w: .22, k: i * .13, kind: 'nai', i }));
    life = [...rays, ...turt, ...dolph];
  }
  function live(t) {
    for (const q of life) { const near1 = D(P.x - q.c[0], P.z - q.c[1]) < 130, on = near1 && (q.kind !== 'manta' || world.night > .4) && !me.room; q.o.visible = on; if (!on) continue; const a = t * q.w + q.k, x = q.c[0] + Math.cos(a) * q.r, z = q.c[1] + Math.sin(a) * q.r; let y = q.y, rx = 0, rz = 0; if (q.kind === 'nai') { const u = (t * .4 + q.i * .23) % 3; if (u < .5) { y = Math.sin(u * 2 * PI) * 2.6 - .3; rx = -Math.cos(u * 2 * PI) * .9; rz = q.i % 2 ? u * 12.6 : 0; if (u < .03 || u > .47) burst('drop', V3(x, 0, z), 2, { up: 3, fall: 7 }); } } else if (q.kind === 'honu') { const up = Math.sin(t * .13 + q.k) > .8; y = Math.max(up ? -.15 : q.y, hiGround(x, z) > 0 ? 0 : -9); rz = Math.sin(t * 1.4) * .12; } else { rx = Math.sin(t * .8 + q.k) * .3; y += Math.sin(t * .8 + q.k) * .5; } q.o.position.set(x, y, z); q.o.rotation.set(rx, -a, rz, 'YXZ'); if (q.kind === 'manta') q.o.scale.set(1, 1 + Math.sin(t * 1.7 + q.k) * .5, 1); }
  }

  // ---------- races through lei ----------
  const races = Object.entries(RACES).map(([id, [name, st, par, l]]) => ({ id, name, st, par, p: l.map(([x, z, y]) => V3(x, hiGround(x, z) + y, z)) })); let race = null, rings = null;
  function hoops() { // one group for each race, made when you first come near
    rings = races.map(r => { const g = new THREE.Group(); r.o = r.p.map((p, i) => { const m = new Mesher(), [a, b] = PETAL[r.id], n = r.p[Math.min(r.p.length - 1, i + 1)], q = r.p[Math.max(0, i - 1)]; for (let k = 0; k < 26; k++) { const w = k / 26 * PI * 2; m.add(G.small, k % 3 ? a : b, { at: [Math.cos(w) * 2.9, Math.sin(w) * 2.9, (k % 2 - .5) * .16], s: [.36, .36, .26], top: '#ffffff' }); } const o = m.mesh(SOFT); o.castShadow = false; o.position.copy(p); o.rotation.y = Math.atan2(n.x - q.x, n.z - q.z); g.add(o); return o; }); g.visible = false; scene.add(g); return g; });
  }
  function racing(dt, t) {
    if (!rings) hoops(); races.forEach((r, i) => { const on = !me.room && r.p.some(p => p.distanceTo(P) < 95); rings[i].visible = on; if (on) r.o.forEach((o, k) => { o.visible = race?.r === r ? k >= race.i : k === 0 || !race; const s = race?.r === r && k === race.i ? 1.12 + Math.sin(t * 8) * .06 : k === 0 ? 1 : .8; o.scale.setScalar(s); o.rotation.z = t * .3; }); });
    if (!race) { if (me.mode === 'fly' && !me.rail) for (const r of races) if (r.p[0].distanceTo(P) < 3.3 && t > (r.wait || 0)) { race = { r, i: 1, t: 0, near: t }; sfx.ring(); burst('petal', P, 10); toast(`${r.name}! Follow the lei`, 2200); } return; }
    race.t += dt; const { r } = race, p = r.p[race.i]; mark('race', p, A.X.cam, { text: `${race.t.toFixed(1)}`, color: '#ffc93c' });
    if (p.distanceTo(P) < 3.7) { race.i++; race.near = t; tone(520 * 1.08 ** race.i, 780 * 1.08 ** race.i, .16, { v: .22 }); burst('petal', P, 8); me.zip = Math.min(1.5, me.zip + .1); if (race.i >= r.p.length) { const s = race.t, k = `race.${r.id}`, old = K.best[k], best = A.paid(k, +s.toFixed(1), 1), good = s <= r.par, n = A.X.play.once(k, 3); race = null; r.wait = t + 4; earn(n ? good ? 14 : 8 : 2, 3); sfx.good(); burst('star', X.headOf(me), 18, { spread: 2 }); toast(`${s.toFixed(1)} seconds! ${best ? `Your best yet, it was ${old}` : old != null && old < s ? `Your best is ${old}` : good ? 'That is really fast' : `The birds here do it in ${r.par}`}`, 4200); if (r.st) stamp(...r.st); if (good && !K.done['par.' + r.id]) { K.done['par.' + r.id] = 1; earn(25, 5); toast(`Faster than the birds who live here! 25 seeds`, 3500); } touch(); } }
    else if (t - race.near > 14 || me.room || p.distanceTo(P) > 120) { toast('The race is off. Fly through the first lei to try again', 3000); r.wait = t + 3; race = null; }
  }

  // ---------- down the red cinders ----------
  let cinder = null; const RIM = [M(34 + 15.5, 12), M(34 - 15.5, 12)];
  function slideDown() { if (!cinder) { const pts = [], a0 = Math.atan2(P.z - M(34, 12)[1], P.x - M(34, 12)[0]); let y = hiGround(P.x, P.z) + 1; for (let i = 0; i <= 44; i++) { const k = i / 44, a = a0 + k * 8.4, d = lerp(17, 4.5, k ** .9), x = M(34, 12)[0] + Math.cos(a) * d, z = M(34, 12)[1] + Math.sin(a) * d; y = Math.min(y - .06, Math.max(hiGround(x, z) + .35, y - 1.1)); if (hiGround(x, z) > y) y = hiGround(x, z) + .2; pts.push([x, y, z]); } cinder = mkPath(pts, 220); } X.lands.api.go({ path: cinder, wide: 1.6, min: 9, max: 24, pull: 26, lift: .1, stars: [], done: () => { stamp('maui', 'slide'); toast('Cinders in every feather. Worth it', 2500); if (X.play.once('cinder', 3)) earn(4); cinder = null; } }); }
  function bell(mine) { bellT = 5; const v = mine ? 1 : .5; [98, 147, 196, 247, 311].forEach((f, i) => tone(f, f * .995, 4.5 - i * .6, { v: .34 * v / (i * .5 + 1), type: 'sine', a: .01 })); }

  const DO = {};
  return {
    DO, races, get race() { return race; }, msg(f, m) { if (m.k === 'hi' && m.s === 'bell' && world.bell8 && D(P.x - O(95, -19)[0], P.z - O(95, -19)[1]) < 90) bell(0); },
    acts(add) {
      if (!inHawaii(P.x) || me.room) return;
      if (at(O(95, -19), 4.4) && P.y < 14) add('Ring the big bell', () => { bell(1); net.send({ k: 'hi', s: 'bell' }); stamp('oahu', 'bell'); if (X.play.once('bell8')) setTimeout(() => toast('The sound goes all the way up the cliffs, and comes back quieter', 4200), 900); }, .1);
      if (me.mode === 'walk' || me.mode === 'perch') { const c = M(34, 12), d = D(P.x - c[0], P.z - c[1]); if (d > 12.5 && d < 21 && P.y > 36) add('Slide down the cinders', slideDown, .2); }
      if (at(B(-64, 36), 6) && P.y < gy(B(-64, 36)) + 4) add('Look at the pictures in stone', () => { stamp('bigisle', 'glyph'); sheet('letter', 'Pictures in stone', () => FACT.glyph.map(l => h('p', { style: { fontSize: '18px', lineHeight: '1.45' } }, l))); }, .15);
      if (at(O(48, 103), 4.4) && P.y < 8) add('The four healers\' stones', () => sheet('letter', 'The four healers', () => ['Long ago four visitors came to Waikīkī from Tahiti: Kapaemahu, Kapuni, Kinohi and Kahaloa. They were tall and gentle, and they were neither only men nor only women. The word is māhū.', 'They healed people by laying on their hands, and they taught what they knew. Everybody loved them.', 'When it was time to go, the people asked for something to remember them by. Four huge stones were brought here, from far away, on one night of the moon. The healers put their power into the stones, and then they were gone.', 'For a while a bowling alley was built right on top of them. Now they are back in the sun, with a little fence around them. You can stand here and say thank you.'].map(l => h('p', { style: { fontSize: '18px', lineHeight: '1.45' } }, l))), .15);
    },
    tick(dt, t) {
      if (!inHawaii(P.x)) { if (life) for (const q of life) q.o.visible = false; if (rings) rings.forEach(g => { g.visible = false; }); race = null; return; } if (!life) build(); live(t); racing(dt, t);
      // the wind at the lookout: it hits the cliff and can only go up
      { const c = O(30, -30), d = at(c, 9); if (d && me.mode === 'fly' && !me.dive && !me.rail && P.y < gy(c) + 34) { me.v.y = lerp(me.v.y, 14, damp(3.4, dt)); if (R() < dt * 16) burst('puff', V3(P.x + R() * 4 - 2, P.y - 2, P.z + R() * 4 - 2), 1, { size: .35, up: 5 }); if (R() < dt * 3) hiss(.6, 700, { v: .1 }); if (P.y > gy(c) + 26) stamp('oahu', 'wind'); } else if (d && me.mode === 'walk' && R() < dt * 4) burst('puff', V3(P.x + R() * 6 - 3, P.y, P.z + R() * 6 - 3), 1, { size: .3, up: 5 }); }
      if (world.bell8) { bellT = Math.max(0, bellT - dt); world.bell8.rotation.x = Math.sin(bellT * 5) * .1 * bellT / 5; }
      if (at(B(2, -40), 26) && P.y > 40 && R() < dt * 14) burst('snow', V3(P.x + R() * 12 - 6, P.y + 5, P.z + R() * 12 - 6), 1, { up: -1, life: 3 });
      { const c = O(-46, 2), H = MAZE.n * MAZE.s / 2, inside = Math.abs(P.x - c[0]) < H && Math.abs(P.z - c[1]) < H && !me.room; if (!inside) { mz = 1; mzTold = 0; } else if (me.mode === 'fly' && P.y > hiGround(P.x, P.z) + .8 || me.mode === 'perch') mz = 0; if (inside && D(P.x - c[0], P.z - c[1]) < 1.7 && me.mode === 'walk') { if (mz) stamp('oahu', 'maze'); else if (!mzTold) { mzTold = 1; toast('The pineapples saw you fly in. It only counts on foot', 3200); } } }
      if ((slow += dt) < .2 || me.room) return; const dt2 = slow; slow = 0; const Y = P.y, foot = me.mode === 'walk' || me.mode === 'perch';
      if (at(O(35, 5), 4.6) && Y < 7) { if (R() < .6) burst('drop', X.headOf(me), 2, { up: 1, fall: 7 }); if (stamp('oahu', 'falls')) toast('Cold! Very, very cold!', 2000); }
      if (foot && at(O(108, 97.6), 3) && Y > 14) stamp('oahu', 'rim'); if (me.dance && at(O(104, -74), 11) && Y < 2) stamp('oahu', 'bar');
      if (P.distanceTo(V3(O(71, 88)[0], gy(O(71, 88)) + 4.4, O(71, 88)[1])) < 2.6 && stamp('oahu', 'tern')) toast('An egg on a bare branch! No nest at all. Lani says it is fine. Better not touch it', 5000);
      { const c = M(34, 12), high = at(c, 30) && Y > 36, d = world.day ?? 0; if (high && foot) { if (d > .965 || d < .06) { if (stamp('maui', 'sunrise')) toast('The sun climbs out of the clouds, slowly. Somebody once asked it to go slowly', 5500); } else if (d > .72) say('sun', 'It is dark up here, and very quiet. If you wait, the sun comes up right in front of you', 5000); } }
      if (me.mode === 'perch' && at(M(-31, -4), 2)) stamp('maui', 'needle'); if (me.mode === 'perch' && at(K1(62, -26), 2) && stamp('kauai', 'nose')) toast('He breathes in. You go up a little. He breathes out', 3500);
      HANA.forEach((p, i) => { if (at(p, 3) && Y < gy(p) + 3) { const n = set('hana', i, 7); if (n) { burst('drop', P, 14, { up: 4, fall: 7 }); if (n === 7) stamp('maui', 'hana'); else toast(`Waterfall ${n} of 7 on the way to Hāna`, 2500); } } });
      SILVER.forEach((p, i) => { if (at(p, 3) && Y < gy(p) + 3) { const n = set('silver', i, 5); if (n) { if (n === 1) toast(FACT.silver, 5000); if (n === 5) stamp('maui', 'silver'); else toast(`Silversword ${n} of 5`, 2500); } } });
      if (me.mode === 'under' && at(O(258, 131), 10) && stamp('maui', 'molokini')) toast('You are swimming inside a volcano. It does not mind', 3500);
      if (me.dance && at(B(2, -40), 13) && Y > 45) stamp('bigisle', 'snow'); if (world.night > .6 && at(LAVA, 27)) { if (stamp('bigisle', 'lava')) toast('It looks alive. People here say that it is somebody, not something', 4500); }
      { let close = 0, ok = -1; HONU.forEach((p, i) => { const d = D(P.x - p[0], P.z - p[1]); if (Y > gy(p) + 3) return; if (d < 2.6) close = 1; else if (d < 6.5 && foot) ok = i; }); if (close && t - warned > 9) { warned = t; toast('Too close! Honu need about three meters of peace', 2800); } honuT = !close && ok >= 0 ? honuT + dt2 : 0; if (honuT > .9) { const n = set('honu', ok, 5); if (n) { tone(180, 150, .3, { v: .12 }); if (n === 5) stamp('bigisle', 'honu'); else toast(['She opened one eye. That means aloha', 'He sneezed. That is just salt', 'This one is snoring', 'She is a hundred years old, and in no hurry'][n - 1] + ` (${n} of 5)`, 3200); } } }
      if (me.mode === 'fly' && at(B(78, -34), 4.6) && Y < 5.5 && world.night < .5) stamp('bigisle', 'falls'); if (me.mode === 'under' && world.night > .4 && at(B(-126, 30), 14)) { if (stamp('bigisle', 'manta')) toast('A manta ray, bigger than a table. It turns over once, just for fun', 4500); } else if (world.night > .5 && at(B(-100, 20), 26)) say('manta', 'Something big and gentle is moving in the dark water off this beach', 4500);
      { const e = K1(14, -95), n = at(e, 4); if (n && P.y > 1 && P.y < 9) pier = t; if (me.mode === 'under' && t - pier < 7 && at(e, 14)) stamp('kauai', 'pier'); }
      if (me.sing > .1 && at(K1(-4, -8), 20) && t > sang) { sang = t + 9; setTimeout(() => { call('oo', .22); burst('note', X.headOf(me).add(V3(-6, 3, -7)), 3); if (!stamp('kauai', 'swamp')) return; toast('Somebody answered. Half a song, and then nothing, as if it was your turn', 5500); }, 2400); }
    },
    extra: () => ({}), page: k => { const l = races.filter(r => K.best['race.' + r.id] != null && (r.st ? r.st[0] === k : k === (r.id === 'ridge' ? 'oahu' : 'bigisle'))); return l.length ? [h('h3', 'Races through the lei'), ...l.map(r => h('div.row', h('div', r.name, h('small', K.done['par.' + r.id] ? 'Faster than the birds who live here' : `The birds here do it in ${r.par}`)), `${K.best['race.' + r.id]}`))] : []; },
  };
}
