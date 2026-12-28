// Going fast without flapping: the sled race between fire and snow on the Big Island.
import { THREE, Mesher, G, SOFT, stick, clamp } from './kit.js';
import { h, toast, sheet, shut } from './ui.js';
import { hiss } from './audio.js';
import { Bird } from './bird.js';
import { spotOf } from './hidata.js';
import { mkPath, alongPath, sweep } from './paths.js';

const R = Math.random, PI = Math.PI, D = Math.hypot, B = spotOf.bigisle;
export function makeWaves(A) {
  const { S, K, P, me, V3, X, scene, by, stamp, burst, earn, ground, touch } = A; 
  // ---------- the sled race ----------
  let track = null, race = null, sleds = null;
  function course() { const pts = [], add = (x, z) => { const [a, b] = B(x, z); let y = ground(a, b) + .35; pts.push([a, y, b]); }; for (let i = 0; i <= 26; i++) { const k = i / 26, a = .62 - (1 - k) * 7.2, d = 3 + k * 23; add(2 + Math.cos(a) * d, -40 + Math.sin(a) * d); } for (const [x, z] of [[24, -19], [29, -14], [35, -9], [37, -2], [33, 5], [34, 11]]) add(x, z); for (let i = 1; i < pts.length; i++) pts[i][1] = Math.min(pts[i][1] + .4, Math.max(pts[i][1], pts[i - 1][1] - 2.4)); const path = mkPath(pts, 300); { const y = path.P.map(p => Math.max(p.y, ground(p.x, p.z) + .8)); path.P.forEach((p, i) => { let a = 0, n = 0; for (let k = -6; k < 7; k++) { const q = y[i + k]; if (q != null) { a += q; n++; } } p.y = Math.max(a / n, y[i] - .45); }); } return path; }
  function sledBuild() {
    track = course(); const m = new Mesher(); sweep(m, track, [[-3.4, -2.6], [-2.6, .5], [-2.1, -.02], [2.1, -.02], [2.6, .5], [3.4, -2.6]], ['#c9d6e6', '#dfe9f5', '#ffffff', '#dfe9f5', '#c9d6e6'], 0, 190); sweep(m, track, [[-3.4, -2.6], [-2.6, .5], [-2.1, -.02], [2.1, -.02], [2.6, .5], [3.4, -2.6]], ['#3a2f36', '#4a3a40', '#6a5048', '#4a3a40', '#3a2f36'], 190); const o = m.mesh(SOFT); o.castShadow = false; o.receiveShadow = true; scene.add(o); track.o = o;
    sleds = [0, 1].map(i => { const m = new Mesher(); for (const k of [1, -1]) { stick(m, [k * .26, 0, -1.3], [k * .2, 0, 1.2], .06, i ? '#3b2a24' : '#a9733f', G.tube); stick(m, [k * .2, 0, 1.2], [k * .16, .3, 1.55], .05, i ? '#3b2a24' : '#a9733f', G.tube); } for (let q = 0; q < 6; q++) stick(m, [-.3, .13, -1 + q * .38], [.3, .13, -1 + q * .38], .045, i ? '#c9503a' : '#ffd98a', G.tube); const o = m.mesh(SOFT); o.visible = false; scene.add(o); return o; });
  }
  function sledGo() {
    shut(); if (!track) sledBuild(); const lv = Math.min(3, K.done.sled || 0), gems = alongPath(track, 17, 1.7, 3).map(q => { const m = new Mesher(); m.add(G.cone5, '#ff6a2e', { at: [0, .4, 0], s: [.3, .7, .3], top: '#ffe27a' }); const g = m.mesh(SOFT), a = track.at(q.s), r = V3(-a.t.z, 0, a.t.x).normalize(); g.position.copy(a.p).addScaledVector(r, q.o); scene.add(g); return { ...q, g }; });
    const par = [15.2, 14.2, 13.4, 12.8][lv]; race = { t: 0, par, got: 0, gems, b: new Bird('alala', {}), lv }; scene.add(race.b.root); X.lands.api.go({ path: track, wide: 1.9, min: 6, max: 24, pull: 3, lift: .25, stars: gems, dust: 'snow', done: (got, t) => sledEnd(t) }); X.snap?.(); toast('Catch the fire flowers. Each one makes your sled faster!', 3200);
  }
  function sledEnd(t) { const r = race; if (!r) return; clean(); const won = t < r.par, best = A.paid('sled', +t.toFixed(1), 1); if (won) { stamp('bigisle', 'sled'); X.tales.event('sled'); K.done.sled = (K.done.sled || 0) + 1; if (X.play.once('sled', 3)) earn(12 + r.lv * 3, 5); X.love(X.folk.find(f => f.id === 'loea'), 1); } else if (X.play.once('sledl', 2)) earn(3, 1); touch(); toast(won ? `${t.toFixed(1)} seconds! You beat Loea${best ? ', and your own best' : ''}` : `${t.toFixed(1)} seconds. Loea did it in ${r.par}. “Again? I have all winter.”`, 5000); }
  function clean() { const r = race; race = null; if (!r) return; r.b.dispose(); r.gems.forEach(q => { q.g.removeFromParent(); q.g.geometry.dispose(); }); sleds.forEach(s => { s.visible = false; }); }
  const sledPage = () => sheet('jobhi', 'The sled race', () => [h('p', '“They raced right here, the fire one and the snow one. One threw lava, one threw snow. The snow one won that day. This side of the mountain still belongs to her.”'), h('p', `Slide from the snow down to the edge of the lava. ${K.done.sled ? `You have beaten Loea ${K.done.sled} ${K.done.sled === 1 ? 'time' : 'times'}, and ${K.done.sled < 4 ? 'every time she gets faster' : 'she is as fast as she can go'}.` : 'Loea has never lost.'}`), K.best.sled && h('p.dim', `Your best: ${K.best.sled} seconds`), h('button.btn', { onclick: sledGo }, 'Race her')]);
  return {
    get race() { return race; }, sledGo, sledPage,
    offers: f => f.id === 'loea' ? [h('button.btn.small.gold', { onclick: () => { shut(); sledPage(); } }, 'Race down the mountain')] : [],
    acts(add) { if (P.x < 750 || me.room) return; if (by('loea', 5)) add('Race down the mountain', sledPage, .25); },
    tick(dt, t) {
      if (!race) return; const L = X.lands.ride; if (!L) return clean(); race.t += dt; if (L.got > race.got) { race.got = L.got; L.v = Math.min(L.max, L.v + 3.2); hiss(.3, 1400, { v: .2 }); }
      const k = clamp(race.t / race.par, 0, 1), a = track.at(track.L * (k * .86 + k * k * .14)), r = V3(-a.t.z, 0, a.t.x).normalize(), o = Math.sin(race.t * 1.3) * 1.2, yaw = Math.atan2(a.t.x, a.t.z); race.b.root.position.copy(a.p).addScaledVector(r, o); race.b.root.position.y += .3; race.b.root.rotation.y = yaw; race.b.pose({ mode: 'sit', speed: 0, vy: 0 }, t, dt); sleds[1].visible = sleds[0].visible = true; sleds[1].position.copy(race.b.root.position); sleds[1].position.y -= .18; sleds[1].rotation.set(-Math.asin(clamp(a.t.y, -1, 1)), yaw, 0, 'YXZ'); sleds[0].position.set(P.x, P.y - .16, P.z); sleds[0].rotation.set(-Math.asin(clamp(L.path.at(L.s).t.y, -1, 1)), me.yaw, 0, 'YXZ'); race.gems.forEach(q => { q.g.rotation.y = t * 3; });
    },
  };
}
