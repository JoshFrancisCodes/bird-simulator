// What the DJ stage looks like: the desk, the lights, the floor that lights up, and the birds who come to dance.
import { THREE, Mesher, G, SOFT, stick, clamp, damp, angle, lerp } from './kit.js';
import { group, put, sign, addSolid, lights } from './isles.js';
import { Bird } from './bird.js';
import { STAGE, BOOTH, DECK, FLOOR, MOODS, RECORDS } from './djdata.js';

const PI = Math.PI, R = Math.random, pick = l => l[R() * l.length | 0], NX = 9, NZ = 6;
const WHO = [['myna', 'glasses'], ['zebradove', 'none'], ['redcrest', 'party'], ['moa', 'none'], ['nene', 'flowers'], ['javasparrow', 'bow'], ['waxbill', 'none'], ['booby', 'glasses'], ['kolea', 'straw'], ['iiwi', 'none']];
// where they stand: facing the desk, with room in the middle for real players
const SPOT = [[-3.4, 1.7], [3.3, 1.9], [-2.1, -.6], [2.2, -.4], [-3.8, -1.2], [3.9, -1], [-.9, -2.2], [1.1, -2.4], [-2.8, -2.8], [2.9, -2.7]];

export function makeStage(A) {
  const { X, scene, world, ground, V3, burst } = A, [cx, cz] = STAGE, y = ground(cx, cz), top = y + .16, dy = ground(...BOOTH); let S = null;
  function build() {
    const g = group(world, cx, cz + 2, 260), m = new Mesher(), [bx, bz] = BOOTH, bright = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });
    m.add(G.box, '#4a3558', { at: [cx, y - .2, cz], s: [FLOOR[0] * 2 + .5, .66, FLOOR[1] * 2 + .5], top: '#6a4a7a' }); addSolid(cx, cz, FLOOR[0] + .25, FLOOR[1] + .25, y - 1, top);
    // the desk, with two players and a mixer on it
    m.add(G.box, '#c98f57', { at: [bx, dy + .45, bz], s: [4.6, 1, 1.1], top: '#e0ae74' }); m.add(G.box, '#5b3a26', { at: [bx, dy + 1.02, bz], s: [4.9, .16, 1.35], top: '#7a5236' }); addSolid(bx, bz, 2.45, .65, dy - 1, dy + 1.1);
    for (const k of [-1, 1]) { m.add(G.box, '#2f2b36', { at: [bx + k * 1.3, dy + 1.16, bz], s: [1.36, .14, 1], top: '#46404f' }); stick(m, [bx + k * 1.3 + .5, dy + 1.3, bz + .3], [bx + k * 1.3 + .2, dy + 1.3, bz - .05], .03, '#d9d4e4', G.tube); } m.add(G.box, '#3a3444', { at: [bx, dy + 1.17, bz], s: [.9, .16, 1], top: '#56505f' }); for (let i = 0; i < 6; i++) m.add(G.disc, ['#ff5470', '#ffd93b', '#2fc6c0'][i % 3], { at: [bx - .24 + (i % 3) * .24, dy + 1.27, bz - .2 + (i / 3 | 0) * .3], s: [.07, .05, .07] });
    // boxes with speakers, painted with waves
    for (const k of [-1, 1]) { const x = bx + k * 4.4, z = bz - .3, h = ground(x, z); m.add(G.box, '#2f2b45', { at: [x, h + 1.5, z], s: [1.7, 3.1, 1.3], top: '#453f63' }); for (const [v, r] of [[.85, .62], [2.25, .42]]) { m.add(G.disc, '#ffd23f', { at: [x, h + v, z - .66], rot: [PI / 2, 0, 0], s: [r + .1, .05, r + .1] }); m.add(G.disc, '#1b1826', { at: [x, h + v, z - .68], rot: [PI / 2, 0, 0], s: [r, .06, r] }); } addSolid(x, z, .85, .65, h - 1, h + 3.05); world.perch(x, h + 3.05, z, PI); }
    // a bamboo arch, with lamps and the mirror ball
    for (const k of [-1, 1]) for (const z of [cz - FLOOR[1] - .6, bz + .5]) { const x = cx + k * 5.7, h = ground(x, z); stick(m, [x, h - .4, z], [x - k * .5, y + 6.1, z], .13, '#c9a45c', G.tube, '#e6c987'); for (let i = 1; i < 6; i++) m.add(G.tube, '#a8843f', { at: [x - k * i * .08, h + i * 1.05, z], s: [.16, .07, .16] }); } for (const z of [cz - FLOOR[1] - .6, bz + .5]) stick(m, [cx - 5.6, y + 6, z], [cx + 5.6, y + 6, z], .1, '#c9a45c', G.tube); stick(m, [cx, y + 6, cz - FLOOR[1] - .6], [cx, y + 6, bz + .5], .08, '#c9a45c', G.tube); stick(m, [cx, y + 6, cz], [cx, y + 5.2, cz], .025, '#e9e4f0', G.tube);
    const pts = [], bulbs = ['#ff8fa8', '#ffe07a', '#8fe0d8', '#c9a8ff']; for (const k of [-1, 1]) for (let i = 0; i <= 12; i++) { const u = i / 12, z = lerp(cz - FLOOR[1] - .6, bz + .5, u), Y = y + 5.9 - Math.sin(u * PI) * .8, x = cx + k * 5.2; m.add(G.small, bulbs[i % 4], { at: [x, Y, z], s: .13 }); pts.push(x, Y, z); }
    put(g, m, SOFT); lights(g, pts, world, 2.6); sign(g, world, 'Sunset Sound', bx, dy + 7.4, bz + .5);
    // the floor, one color for each square
    const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(.92, .05, .92), bright({}), NX * NZ), M = new THREE.Matrix4(), c = new THREE.Color(); for (let i = 0; i < NX * NZ; i++) { tiles.setMatrixAt(i, M.makeTranslation(cx - FLOOR[0] + .5 + i % NX, top - .02, cz - FLOOR[1] + .53 + (i / NX | 0) * 1.068)); tiles.setColorAt(i, c.set('#54406a')); } tiles.frustumCulled = false; g.add(tiles);
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 2).toNonIndexed(), new THREE.MeshLambertMaterial({ flatShading: true, color: '#ffffff', emissive: '#8f95b8', emissiveIntensity: .55 })); { const P = ball.geometry.attributes.position, C = []; for (let i = 0; i < P.count; i += 3) { c.set(pick(['#ffffff', '#cfd8f0', '#aebbe0', '#f6e6ff'])); for (let k = 0; k < 3; k++) C.push(c.r, c.g, c.b); } ball.geometry.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); ball.material.vertexColors = true; } ball.position.set(cx, y + 4.75, cz); g.add(ball);
    const beams = Array.from({ length: 4 }, (_, i) => { const q = new THREE.Mesh(new THREE.ConeGeometry(.95, 6.4, 14, 1, true).translate(0, -3.2, 0), bright({ color: ['#ff5fa8', '#ffcf2e', '#4fd0e6', '#a46bff'][i], transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); q.position.set(cx + (i % 2 ? 1 : -1) * 4.4, y + 6, i < 2 ? cz - FLOOR[1] - .5 : bz + .4); q.renderOrder = 3; g.add(q); return q; });
    const discs = [-1, 1].map(k => { const d = new Mesher(); d.add(G.disc, '#1d1a26', { s: [.5, .035, .5] }); d.add(G.disc, '#ffffff', { at: [0, .02, 0], s: [.2, .02, .2] }); d.add(G.box, '#6a6478', { at: [.34, .022, 0], s: [.2, .012, .03] }); d.add(G.box, '#6a6478', { at: [-.34, .022, 0], s: [.2, .012, .03] }); const o = d.mesh(SOFT); o.castShadow = false; o.position.set(bx + k * 1.3, dy + 1.27, bz); g.add(o); const l = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .05, 16), bright({ color: '#ffb52e' })); o.add(l); return { o, l }; });
    const bars = Array.from({ length: 14 }, (_, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.24, 1, .06).translate(0, .5, 0), bright({ color: c.setHSL(.92 - i * .035, .95, .62).getHex() })); b.position.set(bx - 1.95 + i * .3, dy + .08, bz - .58); g.add(b); return b; });
    S = { g, tiles, ball, beams, discs, bars, c, beat: -1, birds: [], jump: 0 };
  }
  // ---------- the birds ----------
  function come(i) { const [sp, hat] = WHO[i], b = new Bird(sp, { hat }), [x, z] = SPOT[i], side = x < 0 ? -1 : 1; scene.add(b.root); S.birds.push({ i, b, to: V3(cx + x, top, cz + z), p: V3(cx + side * (16 + R() * 6), y + 7 + R() * 4, cz - 8 - R() * 8), yaw: 0, own: R() * 9, dance: 0, next: 0 }); }
  function birdTick(q, dt, T, beat, hype) {
    const d = V3().copy(q.bye ? V3(cx + (q.to.x < cx ? -30 : 30), y + 16, cz - 24) : q.to).sub(q.p), L = d.length(), fly = q.bye || L > .12; if (fly) { d.multiplyScalar(Math.min(9, L * 3 + .5) / (L || 1)); q.p.addScaledVector(d, dt); q.yaw += angle(Math.atan2(d.x, d.z) - q.yaw) * damp(7, dt); } else { q.p.copy(q.to); q.yaw += angle(Math.atan2(cx - q.p.x, BOOTH[1] - q.p.z) - q.yaw) * damp(6, dt); }
    if (beat >= q.next) { q.next = beat + 8; q.dance = hype < 22 ? 5 : hype < 45 ? pick([1, 5, 1, 4]) : hype < 72 ? pick([1, 2, 3, 4, 8]) : pick([2, 4, 8, 12, 14, 16, 18]); } // the happier they are, the bigger the moves
    q.b.root.position.copy(q.p); q.b.root.rotation.y = q.yaw; q.b.pose({ mode: fly && L > .5 ? 'fly' : 'walk', speed: fly && L > .5 ? 6 : 0, vy: 0, flap: 1, dance: fly ? 0 : S.jump > 0 ? 18 : beat < 0 ? 0 : q.dance }, beat < 0 ? T + q.own : beat / 1.9, dt);
  }
  return {
    build, top, spotOf: i => V3(...[SPOT[i][0] + cx, top, SPOT[i][1] + cz]), get birds() { return S?.birds || []; }, jump: s => { if (S) S.jump = s; },
    // beat: how many beats of music there have been, or -1 when it is quiet. decks: [{rec, v}, …]
    tick(dt, T, { beat, hype, crowd, decks, near }) {
      if (!S) return; for (let i = S.birds.length; i--;) { const q = S.birds[i]; if (!near || q.bye && q.p.distanceTo(q.to) > 26) { q.b.dispose(); S.birds.splice(i, 1); } } if (!near || !S.g.visible) return;
      const here = S.birds.filter(q => !q.bye); if (here.length < crowd && S.birds.length < 10 && (S.wait = (S.wait || 0) - dt) < 0) { S.wait = .35; const i = WHO.findIndex((_, i) => !S.birds.some(q => q.i === i)); if (i >= 0) come(i); } else if (here.length > crowd) here.at(-1).bye = 1; S.jump = Math.max(0, S.jump - dt); for (const q of S.birds) birdTick(q, dt, T, beat, hype);
      const on = beat >= 0, k = on ? Math.floor(beat) : -1, hit = on ? 1 - beat % 1 : 0, night = world.night, loud = decks[0].v >= decks[1].v ? decks[0] : decks[1], mood = loud.rec >= 0 ? MOODS[RECORDS[loud.rec].mood] : MOODS.dreamy;
      if (k !== S.beat) { S.beat = k; const n = on ? .18 + hype / 100 * .5 : 0; for (let i = 0; i < NX * NZ; i++) { const lit = on && (hype > 80 ? (i % NX + (i / NX | 0) + k) % 3 < 2 : R() < n); S.c.set(lit ? pick([mood[1], mood[2], mood[1], '#ffffff', '#ff8fd0']) : (i + (i / NX | 0)) % 2 ? '#5a456f' : '#4c3a60'); if (!lit) S.c.multiplyScalar(1 - night * .35); S.tiles.setColorAt(i, S.c); } S.tiles.instanceColor.needsUpdate = true; if (on && hype > 60 && k % 4 === 0) burst('note', V3(cx + (R() - .5) * 8, top + 1.6, cz + (R() - .5) * 5), 2); }
      S.ball.rotation.y = T * .7; S.beams.forEach((q, i) => { q.visible = on; q.material.opacity = (.07 + night * .14) * (.5 + hype / 110) * (.55 + hit * .45); q.rotation.set(Math.sin(beat * .39 + i) * .4 + (i < 2 ? -.35 : .35), 0, (i % 2 ? -1 : 1) * (.45 + Math.cos(beat * .26 + i * 2) * .3)); });
      S.discs.forEach(({ o, l }, i) => { const d = decks[i]; o.visible = d.rec >= 0; if (d.rec >= 0) { l.material.color.set(MOODS[RECORDS[d.rec].mood][1]); o.rotation.y = -d.pos * 1.05; } }); S.bars.forEach((b, i) => { const v = on ? .12 + .72 * Math.abs(Math.sin(i * 1.7 + k * 2.1)) * (.35 + hit * .65) * (.45 + hype / 180) : .06; b.scale.y = lerp(b.scale.y, v, damp(18, dt)); });
    },
  };
}
