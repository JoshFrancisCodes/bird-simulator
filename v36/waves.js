// Going fast without flapping: surfing at Waikīkī, and the sled race between fire and snow on the Big Island.
import { THREE, Mesher, G, SOFT, stick, clamp, damp, lerp, smooth } from './kit.js';
import { h, toast, sheet, refresh, shut } from './ui.js';
import { sfx, tone, hiss, call } from './audio.js';
import { Bird } from './bird.js';
import { spotOf } from './hidata.js';
import { mkPath, alongPath, sweep } from './paths.js';

const R = Math.random, PI = Math.PI, D = Math.hypot, O = spotOf.oahu, B = spotOf.bigisle, X0 = O(-92, 0)[0], X1 = O(72, 0)[0];
// [name, height, how fast the white water comes, how fast you go, seeds, words]
export const SWELL = [['Baby waves', 2.3, 7.2, 8.6, 5, 'Soft, slow, and very forgiving.'], ['A good day', 3.6, 8.6, 10.4, 9, 'Sets as high as a palm tree is thick. Wait. That is not high.'], ['The big swell', 5.4, 10.2, 12.4, 15, 'Everybody else is watching from the beach.']];
const NX = 64, PZ = [-15, -9, -6.4, -5, -4, -3.1, -2.3, -1.5, -.7, 0, 1.2, 3, 5.5, 9, 14], NP = PZ.length;

export function makeWaves(A) {
  const { S, K, P, me, V3, X, scene, by, stamp, burst, earn, ground, touch } = A; let run = null, wave = null, board = null;
  const surfs = () => K.best.surfs || 0;
  // ---------- the wave ----------
  function build() {
    const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NX * NP * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NX * NP * 3), 3)); for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NP - 1; j++) { const a = i * NP + j, b = a + NP; idx.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(idx); wave = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .96 })); wave.frustumCulled = false; wave.visible = false; scene.add(wave);
    const m = new Mesher(); m.add(G.ball, '#ffd23f', { at: [0, 0, 0], s: [.46, .07, 1.7], top: '#fff3c0' }).add(G.box, '#ff5a7a', { at: [0, .055, 0], s: [.09, .04, 2.9] }).add(G.cone5, '#ff5a7a', { at: [0, -.16, -1.2], rot: [PI, 0, 0], s: [.05, .3, .2] }); board = m.mesh(SOFT); board.visible = false; scene.add(board);
  }
  // Height and lean of the wave: x along it, q from the front (minus) to the back (plus)
  const up = (r, x) => { const g = x - r.cx; return r.H * (g < 0 ? lerp(.34, 1, smooth(-7, 0, g)) : lerp(1, .5, smooth(10, 58, g))) * smooth(X1 + 46, X1 + 4, x) * smooth(0, 1.6, r.t + .3); };
  const face = (r, x, q) => { const A0 = up(r, x), w = q < 0 ? 3.5 : 6.6, y = A0 * Math.exp(-((q / w) ** 2)), g = x - r.cx, curl = smooth(12, 1, g) * smooth(-6, 0, g) * smooth(.62, 1, y / (A0 || 1)) * (q < .6 ? 1 : 0); return [y, q - curl * A0 * .5]; };
  const C = [new THREE.Color('#0e5f86'), new THREE.Color('#1f9db0'), new THREE.Color('#7fe3d0'), new THREE.Color('#ffffff')], col = new THREE.Color();
  function shape(r, t) {
    const p = wave.geometry.attributes.position, c = wave.geometry.attributes.color, x0 = r.x - 40; for (let i = 0; i < NX; i++) { const x = x0 + i * 1.9, g = x - r.cx; for (let j = 0; j < NP; j++) { const q = PZ[j], [y, z] = face(r, x, q), k = i * NP + j, foam = g < 0 ? smooth(1, -5, g) : 0, rough = foam * (Math.sin(x * 2.1 + t * 9 + j) * .28 + Math.sin(x * .9 - t * 7 + j * 2) * .3) * Math.min(1, y); p.setXYZ(k, x, y + .06 + rough + (j === 0 || j === NP - 1 ? -.3 : 0), r.z + z + rough); const v = clamp(y / r.H, 0, 1); if (v < .5) col.lerpColors(C[0], C[1], v * 2); else col.lerpColors(C[1], C[2], v * 2 - 1); const lip = smooth(.9, 1, v) * (q > -1.2 && q < .8 ? 1 : 0) * smooth(20, 2, g), st = Math.sin(x * .7 + q * 1.3 + t * 2) > .93 ? .3 : 0; col.lerp(C[3], clamp(foam * (q < 3 ? .95 : .3) + lip * .9 + st * v, 0, 1)); c.setXYZ(k, col.r, col.g, col.b); } } p.needsUpdate = c.needsUpdate = true; wave.geometry.computeVertexNormals();
  }
  function start(i) {
    if (!wave) build(); shut(); const [, H, cv, sp] = SWELL[i]; run = { i, H, cv, sp, t: 0, x: X0, cx: X0 - 9, z: O(0, 212)[1], f: .5, vf: 0, v: sp, pts: 0, air: 0, spin: 0, tube: 0, best: 0, stars: [], far: 0, wob: 0, hop: 0, text: '' };
    for (let k = 0; k < 13; k++) run.stars.push({ x: X0 + 20 + k * 11.4 + R() * 4, f: .15 + R() * .7, o: null }); for (const q of run.stars) { const m = new Mesher(); m.add(G.ball, '#ffce4a', { s: .34, top: '#fff3b0' }); q.o = m.mesh(SOFT); scene.add(q.o); }
    me.rail = 1; me.perch = me.goal = null; me.dance = 0; me.zip = 0; me.v.set(0, 0, 0); wave.visible = board.visible = true; document.body.classList.add('surf'); place(.001); X.look(PI / 2 - .2, 1, .2); X.snap?.(); toast('Left to go down, right to go up. Stay ahead of the white water!', 3800); hiss(1.5, 500, { v: .3 });
  }
  function clear() { const r = run; run = null; me.rail = 0; wave.visible = board.visible = false; r.stars.forEach(q => { q.o.removeFromParent(); q.o.geometry.dispose(); }); document.body.classList.remove('surf'); return r; }
  function end(why) {
    const r = clear(), won = !why, pts = Math.round(r.pts + r.far * .5), lv = r.i; K.best.surfs = surfs() + 1; const best = A.paid('surf.' + lv, pts), full = X.play.once('surf', 5), pay = Math.round((SWELL[lv][4] * (won ? 1 : .35) + pts / 26) * (full ? 1 : .35)); earn(Math.max(1, pay), 3); if (won) { K.done.surf = Math.max(K.done.surf || 0, lv + 1); stamp('oahu', 'surf'); X.love(X.folk.find(f => f.id === 'nalu'), 1); X.tales.event('surf'); } touch();
    if (won) { const [x, z] = O(74, 116); P.set(x, ground(x, z), z); me.mode = 'walk'; X.snap?.(); sfx.good(); burst('drop', P, 16, { up: 3, fall: 7 }); } else { me.mode = 'swim'; P.y = 0; sfx.splash(); burst('drop', P, 30, { up: 6, spread: 3, fall: 8 }); } me.noPerch = X.clock + 1;
    toast(`${won ? 'All the way to the beach!' : why} ${pts} points${best ? ', your best yet' : ''}, ${pay} seeds`, 4800); if (won && lv < 2 && K.done.surf === lv + 1 && !K.done['swell' + lv]) { K.done['swell' + lv] = 1; toast(`Nalu thinks you are ready for this: ${SWELL[lv + 1][0].toLowerCase()}`, 4200); }
  }
  function place(dt) { const r = run, q = lerp(-5.2, -.35, r.f), [y, z] = face(r, r.x, q), [y2, z2] = face(r, r.x, q + .4), slope = Math.atan2(y2 - y, z2 - z), rise = r.vf * 2.2; P.set(r.x, y + .28 + r.air, r.z + z); board.position.set(r.x, y + .14 + r.air, r.z + z); board.rotation.set(-clamp(rise * .16, -.4, .4), PI / 2 - rise * .13 + r.spin, clamp(slope * .75, -1, 1) * -1, 'YXZ'); me.yaw = board.rotation.y; me.bank = clamp(-r.vf * .5 - slope * .4, -.8, .8); me.mode = r.air > .1 ? 'sit' : 'walk'; me.v.set(0, 0, 0); }
  function ride(dt, sx, sy) {
    const r = run; r.t += dt; const calm = X.play.perk('nalu') ? .6 : 1, ramp = 1 + Math.min(.32, r.t * .017), g = r.x - r.cx; r.cx += r.cv * ramp * dt; r.z = lerp(O(0, 212)[1], O(0, 152)[1], smooth(X0, X1, r.x));
    if (r.air > 0 || r.va > 0) { r.va -= 13 * dt; r.air += r.va * dt; r.spin += r.sv * dt; r.x += r.v * dt; if (r.air <= 0) { r.air = r.va = 0; const turns = Math.round(r.spin / (PI * 2)), off = Math.abs(r.spin - turns * PI * 2); if (off > 1.15 / Math.sqrt(calm)) return end('You landed sideways.'); r.spin = 0; const p = 15 + Math.abs(turns) * 30; r.pts += p; hiss(.4, 900, { v: .3 }); burst('drop', P, 10, { up: 3, fall: 7 }); pop(turns ? `${Math.abs(turns) * 360}! +${p}` : `Air! +${p}`); } }
    else { // going down the face makes you fast, going up slows you down
      r.vf = lerp(r.vf, sx * 1.15, damp(5, dt)); r.f += (r.vf - .1 * calm * (r.f > .5 ? 1 : -.2)) * dt; r.v = clamp(r.v + (-r.vf * 7.5 + (r.sp * lerp(.86, 1.12, smooth(34, 3, g)) - r.v) * .85) * dt, 4, r.sp * 1.75); r.x += r.v * dt * (1 + Math.max(-.12, sy * .14));
      if (r.f > 1) { if (r.vf > .55 && r.v > r.sp * .8) { r.f = .93; r.va = 5.4 + r.vf * 1.4 + r.H * .25; r.sv = sx * 1.2 || .4; r.air = .01; r.vf = -.2; hiss(.3, 1500, { v: .25 }); } else { r.f = 1; r.vf = Math.min(0, r.vf); r.low = (r.low || 0) + dt; if (r.low > 1 / calm) return end('You went over the back.'); } } else if (r.f < 0) { r.f = 0; r.vf = Math.max(0, r.vf); r.low = (r.low || 0) + dt; r.v -= 3 * dt; if (r.low > 1.7 / calm) return end('Too low. The wave sat on you.'); } else r.low = Math.max(0, (r.low || 0) - dt * 2);
      if (r.H > 3 && g < 6.5 && r.f > .22 && r.f < .8) { r.tube += dt; r.pts += dt * 34; if (r.tube > .5 && !r.said) { r.said = 1; pop('In the barrel!'); } } else { r.tube = 0; if (g > 9) r.said = 0; } if (g < 13) r.pts += dt * 7; }
    if (r.air > 0) r.sv = lerp(r.sv, sx * 8.5, damp(4, dt)); r.far = r.x - X0; if (g < (r.air > .4 ? -3 : -.6)) return end('The white water got you.');
    for (const q of r.stars) { const [y, z] = face(r, q.x, lerp(-5.2, -.35, q.f)), near = Math.abs(q.x - r.x) < 45 && !q.got; q.o.visible = near; if (!near) continue; q.o.position.set(q.x, y + .75, r.z + z); q.o.rotation.y = r.t * 3; if (Math.abs(q.x - r.x) < 1.2 && Math.abs(q.f - r.f) < .22 && r.air < 1.4) { q.got = 1; r.pts += 12; burst('star', q.o.position, 6); tone(700 + r.pts % 400, 1100, .12, { v: .2 }); } }
    place(dt); shape(r, r.t); X.look(PI / 2 - .32 + Math.sin(r.t * .3) * .05, damp(3, dt), .2 + r.f * .06); if (R() < dt * 34) burst('drop', V3(r.x - 1.2, P.y, P.z), 1, { up: 1.5, fall: 6 }); if (R() < dt * 26) burst('puff', V3(r.cx - R() * 5, up(r, r.cx) * .7, r.z - 2 - R() * 3), 1, { up: 2, size: 1.1, life: .8 }); if ((r.hum = (r.hum || 0) + dt) > .24) { r.hum = 0; hiss(.32, 380 + r.v * 30 + (g < 8 ? 300 : 0), { v: .1 + smooth(14, 2, g) * .1 }); } if (r.x > X1) end();
  }
  const pop = t => { const e = document.getElementById('pop'); if (e) { e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'on'; } };
  // The Flap button on a board: a hop, or half of a big air
  function flap() { const r = run; if (r && r.t > .6 && !(r.air > 0)) { r.va = 4.2; r.air = .01; r.sv = 0; sfx.flap(.5); } }
  const surfPage = () => sheet('jobhi', 'Surfing with Nalu', () => [h('p', '“Rule one: stay in front of the white water. Rule two: smile.”'), ...['Right goes up the wave, left goes down. Going down makes you fast.', 'Stay close to the breaking part for points, but not too close.', 'Shoot off the top to fly, and steer in the air to spin. Land straight!', 'Flap does a little hop.'].map(t => h('p', { style: { margin: '4px 0' } }, t)), ...SWELL.map(([n, , , , , w], i) => { const no = i > (K.done.surf || 0); return h('div.row', h('div', n, h('small', no ? `First ride ${SWELL[i - 1][0].toLowerCase()} all the way in` : K.best['surf.' + i] != null ? `${w} Your best: ${K.best['surf.' + i]}` : w)), h('button.btn.small', { disabled: no, onclick: () => start(i) }, 'Paddle out')); })]);

  // ---------- the sled race ----------
  let track = null, race = null, sleds = null;
  function course() { const pts = [], add = (x, z) => { const [a, b] = B(x, z); let y = ground(a, b) + .35; pts.push([a, y, b]); }; for (let i = 0; i <= 26; i++) { const k = i / 26, a = .62 - (1 - k) * 7.2, d = 3 + k * 23; add(2 + Math.cos(a) * d, -40 + Math.sin(a) * d); } for (const [x, z] of [[24, -19], [29, -14], [35, -9], [37, -2], [33, 5], [34, 11]]) add(x, z); for (let i = 1; i < pts.length; i++) pts[i][1] = Math.min(pts[i][1] + .4, Math.max(pts[i][1], pts[i - 1][1] - 2.4)); const path = mkPath(pts, 300); for (const p of path.P) p.y = Math.max(p.y, ground(p.x, p.z) + .35); return path; }
  function sledBuild() {
    track = course(); const m = new Mesher(); sweep(m, track, [[-2.6, .5], [-2.1, -.02], [2.1, -.02], [2.6, .5]], ['#dfe9f5', '#ffffff', '#dfe9f5'], 0, 190); sweep(m, track, [[-2.6, .5], [-2.1, -.02], [2.1, -.02], [2.6, .5]], ['#4a3a40', '#6a5048', '#4a3a40'], 190); const o = m.mesh(SOFT); o.castShadow = false; o.receiveShadow = true; scene.add(o); track.o = o;
    sleds = [0, 1].map(i => { const m = new Mesher(); for (const k of [1, -1]) { stick(m, [k * .26, 0, -1.3], [k * .2, 0, 1.2], .06, i ? '#3b2a24' : '#a9733f', G.tube); stick(m, [k * .2, 0, 1.2], [k * .16, .3, 1.55], .05, i ? '#3b2a24' : '#a9733f', G.tube); } for (let q = 0; q < 6; q++) stick(m, [-.3, .13, -1 + q * .38], [.3, .13, -1 + q * .38], .045, i ? '#c9503a' : '#ffd98a', G.tube); const o = m.mesh(SOFT); o.visible = false; scene.add(o); return o; });
  }
  function sledGo() {
    shut(); if (!track) sledBuild(); const lv = Math.min(3, K.done.sled || 0), gems = alongPath(track, 17, 1.7, 3).map(q => { const m = new Mesher(); m.add(G.cone5, '#ff6a2e', { at: [0, .4, 0], s: [.3, .7, .3], top: '#ffe27a' }); const g = m.mesh(SOFT), a = track.at(q.s), r = V3(-a.t.z, 0, a.t.x).normalize(); g.position.copy(a.p).addScaledVector(r, q.o); scene.add(g); return { ...q, g }; });
    const par = [15.2, 14.2, 13.4, 12.8][lv]; race = { t: 0, par, got: 0, gems, b: new Bird('alala', {}), lv }; scene.add(race.b.root); X.lands.api.go({ path: track, wide: 1.9, min: 8, max: 25, pull: 9, lift: .25, stars: gems, dust: 'snow', done: (got, t) => sledEnd(t) }); X.snap?.(); toast('Catch the fire flowers. Each one makes your sled faster!', 3200);
  }
  function sledEnd(t) { const r = race; if (!r) return; clean(); const won = t < r.par, best = A.paid('sled', +t.toFixed(1), 1); if (won) { stamp('bigisle', 'sled'); X.tales.event('sled'); K.done.sled = (K.done.sled || 0) + 1; if (X.play.once('sled', 3)) earn(12 + r.lv * 3, 5); X.love(X.folk.find(f => f.id === 'loea'), 1); } else if (X.play.once('sledl', 2)) earn(3, 1); touch(); toast(won ? `${t.toFixed(1)} seconds! You beat Loea${best ? ', and your own best' : ''}` : `${t.toFixed(1)} seconds. Loea did it in ${r.par}. “Again? I have all winter.”`, 5000); }
  function clean() { const r = race; race = null; if (!r) return; r.b.dispose(); r.gems.forEach(q => { q.g.removeFromParent(); q.g.geometry.dispose(); }); sleds.forEach(s => { s.visible = false; }); }
  const sledPage = () => sheet('jobhi', 'The sled race', () => [h('p', '“They raced right here, the fire one and the snow one. One threw lava, one threw snow. The snow one won that day. This side of the mountain still belongs to her.”'), h('p', `Slide from the snow down to the edge of the lava. ${K.done.sled ? `You have beaten Loea ${K.done.sled} ${K.done.sled === 1 ? 'time' : 'times'}, and ${K.done.sled < 4 ? 'every time she gets faster' : 'she is as fast as she can go'}.` : 'Loea has never lost.'}`), K.best.sled && h('p.dim', `Your best: ${K.best.sled} seconds`), h('button.btn', { onclick: sledGo }, 'Race her')]);
  return {
    get riding() { return !!run; }, get run() { return run; }, get race() { return race; }, ride, flap, start, surfPage, sledGo, sledPage, busy: () => run ? [] : null, extra: () => ({ hsurf: run ? 1 : 0 }),
    offers: f => f.id === 'nalu' ? [h('button.btn.small.gold', { onclick: () => { shut(); surfPage(); } }, 'Go surfing')] : f.id === 'loea' ? [h('button.btn.small.gold', { onclick: () => { shut(); sledPage(); } }, 'Race down the mountain')] : [],
    acts(add) { if (P.x < 750 || me.room) return; if (by('nalu', 5)) add('Go surfing', surfPage, .25); if (by('loea', 5)) add('Race down the mountain', sledPage, .25); },
    tick(dt, t) {
      if (!race) return; const L = X.lands.ride; if (!L) return clean(); race.t += dt; if (L.got > race.got) { race.got = L.got; L.v = Math.min(L.max, L.v + 3.6); hiss(.3, 1400, { v: .2 }); }
      const k = clamp(race.t / race.par, 0, 1), a = track.at(track.L * (k * .86 + k * k * .14)), r = V3(-a.t.z, 0, a.t.x).normalize(), o = Math.sin(race.t * 1.3) * 1.2, yaw = Math.atan2(a.t.x, a.t.z); race.b.root.position.copy(a.p).addScaledVector(r, o); race.b.root.position.y += .3; race.b.root.rotation.y = yaw; race.b.pose({ mode: 'sit', speed: 0, vy: 0 }, t, dt); sleds[1].visible = sleds[0].visible = true; sleds[1].position.copy(race.b.root.position); sleds[1].position.y -= .18; sleds[1].rotation.set(-Math.asin(clamp(a.t.y, -1, 1)), yaw, 0, 'YXZ'); sleds[0].position.set(P.x, P.y - .16, P.z); sleds[0].rotation.set(-Math.asin(clamp(L.path.at(L.s).t.y, -1, 1)), me.yaw, 0, 'YXZ'); race.gems.forEach(q => { q.g.rotation.y = t * 3; });
    },
  };
}
