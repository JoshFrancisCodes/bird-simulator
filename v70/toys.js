// Toys in use: a moss ball to chase and keep up, a rattle to shake, a kite to fly. Everybody nearby sees them, in step with the chick
import { THREE, Mesher, G, SOFT, lerp, clamp, damp, drop } from './kit.js';
import { SMALL } from './pics.js';
import { tone, hiss } from './audio.js';

export const PLAY = { 'toy-ball': 7.2, 'toy-rattle': 5.4, 'toy-kite': 8.5 };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), SIZE = { ball: .3, rattle: .34, kite: .62 }, CHASE = 4.4, HOP = .62;
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const run = s => [Math.sin(s * 2.1) * .85, .55 + Math.sin(s * 4.2) * .28]; // where the ball rolls: a lying eight, sideways and forward

export function makeToys({ scene, cam }) {
  const live = new Set(), a = V3(), q = new THREE.Quaternion(), tip = new THREE.Quaternion(), e = new THREE.Euler();
  const make = fx => { const id = fx.slice(4), m = new Mesher(); SMALL['toy:' + id](m); const w = { fx, id, o: m.mesh(SOFT), n: -1 }; scene.add(w.o); if (id === 'kite') { w.line = new Mesher().add(G.tube, '#fff6e4').mesh(SOFT); w.line.castShadow = false; scene.add(w.line); } live.add(w); return w; };
  const free = w => { live.delete(w); drop(w.o); if (w.line) drop(w.line); };
  const put = (T, o, x, f) => { T.x += Math.cos(o.yaw) * x + Math.sin(o.yaw) * f; T.z += -Math.sin(o.yaw) * x + Math.cos(o.yaw) * f; };
  return {
    // before the chick moves: T is its usual place, and becomes the place it runs to. loose: its grown-up is flying, perched or on wheels
    lead(o, k, fx, s, T, loose, line) {
      if (line && !loose && fx !== 'toy-rattle') { T.x = o.p.x + Math.sin(o.yaw) * 1.5; T.z = o.p.z + Math.cos(o.yaw) * 1.5; } // on the chicks' page, in the middle of the picture
      k.at0 = (k.at0 || V3()).copy(T); if (loose) return;
      if (fx === 'toy-ball' && s < CHASE) put(T, o, ...run(Math.max(0, s - .32)));
      if (fx === 'toy-kite') { const c = s * 2.3; put(T, o, Math.sin(c) * .85, .35 + Math.cos(c) * .5); }
    },
    pose: (fx, s, loose) => loose ? {} : fx === 'toy-rattle' ? { dance: s < 3.4 ? 5 : 2 } : fx === 'toy-ball' && s > CHASE ? { sing: 1 } : {},
    // after the chick has moved
    show(o, k, fx, s, floorY, loose, mine, dt) {
      if (k.toy && (k.toy.fx !== fx || !live.has(k.toy))) { if (live.has(k.toy)) free(k.toy); k.toy = null; } const w = k.toy = k.toy || make(fx); w.seen = true;
      const O = w.o, size = SIZE[w.id], b = k.b, big = b.rig.scale.x, vis = b.root.visible, end = PLAY[fx]; O.visible = vis; if (w.line) w.line.visible = vis; O.scale.setScalar(Math.max(.001, size * ease(s / .25) * ease((end - s) / .35)));
      const beat = n => { if (n !== w.n) { w.n = n; return mine; } }; b.root.updateMatrixWorld(true);
      if (w.id === 'ball') {
        const r = size * .5; if (loose) return O.position.set(k.p.x, k.p.y - r * .7, k.p.z);
        b.head.getWorldPosition(a); const old = O.position.clone(), n = (s - CHASE) / HOP, top = a.y + b.hr * big + r; a.y = top + Math.abs(Math.sin(Math.max(0, n) * Math.PI)) * .75;
        if (s < CHASE + .35) { const [x, f] = run(Math.min(s, CHASE)), T = k.at0.clone(), hop = Math.abs(Math.sin(s * 4.2)); put(T, o, x, f); T.y = floorY + r + hop * .22; if (s < CHASE && beat(Math.floor(s * 4.2 / Math.PI))) tone(190, 130, .07, { v: .1, type: 'triangle' }); a.lerp(T, 1 - ease((s - CHASE) / .35)); }
        else if (beat(100 + Math.floor(n))) tone(330 + n * 45, 300 + n * 45, .08, { v: .12, type: 'triangle' });
        O.position.copy(a); if (s > .1) { const dx = a.x - old.x, dz = a.z - old.z, d = Math.hypot(dx, dz); if (d > .0005 && d < 1) O.quaternion.premultiply(q.setFromAxisAngle(old.set(dz / d, 0, -dx / d), d / r)); }
      } else if (w.id === 'rattle') { // held by the handle, across the beak
        b.head.getWorldQuaternion(q).multiply(tip.setFromEuler(e.set(0, .25, -1.25))); O.quaternion.copy(q); O.position.copy(b.head.localToWorld(a.set(0, -.03, b.hr + .1))).add(V3(0, .5 * size, 0).applyQuaternion(q));
        if (beat(Math.floor(Date.now() / 1000 * 3.8))) hiss(.07, 5200, { v: .09 });
      } else {
        const fly = ease(s / 1.3) * ease((end - s) / 1), T = loose ? V3(k.p.x - Math.sin(k.yaw) * 1.1, k.p.y + 1, k.p.z - Math.cos(k.yaw) * 1.1) : V3(k.p.x, 0, k.p.z).lerp(V3(k.at0.x, 0, k.at0.z), .45); if (!loose) T.y = k.p.y + .5 + fly * 1.35 + Math.sin(s * 3.1) * .1; put(T, o, Math.sin(s * 1.7) * .3 * fly, 0);
        if (w.n < 0) { O.position.copy(T); w.n = 0; if (mine) hiss(.5, 1400, { v: .07 }); } else O.position.lerp(T, damp(loose ? 9 : 5, dt));
        O.rotation.set(.12, Math.atan2(cam.position.x - O.position.x, cam.position.z - O.position.z), Math.sin(s * 2.6) * .22);
        b.head.localToWorld(a.set(0, -.03, b.hr + .06)); const d = O.position.clone().sub(a), l = Math.max(.01, d.length()); w.line.position.copy(a).addScaledVector(d, .5); w.line.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); w.line.scale.set(.009, l, .009);
      }
    },
    sweep() { for (const w of live) if (w.seen) w.seen = false; else free(w); },
  };
}
