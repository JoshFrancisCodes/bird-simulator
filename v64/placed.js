// Things birds set down in the world: furniture, food and finds. Everyone in the flock sees them.
import { THREE, Mesher, G, SOFT, stick, clamp, drop } from './kit.js';
import { FOOD, STUFF, STONES } from './data.js';
import { FISH, BUGS, SHELLS, MATS, CROPS, TREATS, RECIPES, ROOMS, ROOM_Y, DEN_DOOR } from './more.js';
import { HOME, fishShape, bugShape, shellShape } from './rooms.js';
import { addSolid, dropSolid } from './isles.js';
import { towel } from './beach.js';
import { COZY, WALL, CEIL, SMALL, LIE } from './cozy.js';
import { homeAt } from './towers.js';
import { h, sheet, shut, refresh, toast } from './ui.js';
import { sfx } from './audio.js';

export const MOST = 30, INHOME = 70; // each bird can have this many things out, and this many more in a home of their own
const flat = p => p.y < 131 && !!homeAt(p.x, p.y, p.z);
const bright = ['#ff5470', '#ffc93c', '#5cc8ea', '#8fd06a', '#b48bff', '#ff9ad5'], V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Made for outdoors. Built around 0, 0 and facing +z. up(x, z) is how much higher the ground is there.
const OUT = {
  towel(q) { towel(q.m, 0); }, towelb(q) { towel(q.m, 1); }, towelc(q) { towel(q.m, 2); },
  cloth(q) { for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) q.m.add(G.box, (i + j) % 2 ? '#ff5b5b' : '#ffffff', { at: [i * .92, q.up(i * .92, j * .92) + .07, j * .92], s: [.93, .1, .93] }); },
  bench(q) { for (const x of [-1, 1]) for (const z of [-.3, .35]) stick(q.m, [x, -.3, z], [x, .6, z], .08, '#8d5c33', G.tube); q.m.add(G.box, '#c98f57', { at: [0, .62, .05], s: [2.6, .12, .95] }); q.m.add(G.box, '#b98347', { at: [0, 1.15, -.42], rot: [-.12, 0, 0], s: [2.6, .7, .1] }); for (const x of [-.62, .62]) q.m.add(G.ball, x < 0 ? '#ff9fbd' : '#9fd6ff', { at: [x, .72, .08], s: [.5, .11, .4], top: '#ffffff' }); q.m.add(G.small, '#ff5470', { at: [-.07, 1.2, -.33], s: [.12, .12, .05] }); q.m.add(G.small, '#ff5470', { at: [.07, 1.2, -.33], s: [.12, .12, .05] }); for (const x of [-.62, .62]) q.perch(x, .8, .08); q.solids.push([0, 0, 1.3, .5, 0, .68]); },
  parasol(q) { stick(q.m, [0, -.3, 0], [0, 3.2, 0], .07, '#8d5c33', G.tube); for (let i = 0; i < 8; i++) { const a = i * .785; q.m.add(G.cone5, i % 2 ? '#ffffff' : '#ff7fa8', { at: [Math.cos(a) * .95, 3, Math.sin(a) * .95], rot: [0, -a, -.35], s: [1.05, .22, .62] }); } q.m.add(G.small, '#ffc93c', { at: [0, 3.35, 0], s: .14 }); q.perch(0, 3.4, 0); },
  fire(q) { for (let i = 0; i < 9; i++) { const a = i * .698; q.m.add(G.rock, i % 2 ? '#a49cae' : '#8f8799', { at: [Math.cos(a) * .8, .1, Math.sin(a) * .8], rot: [i, i, 0], s: [.24, .2, .22] }); } for (let i = 0; i < 4; i++) stick(q.m, [Math.cos(i * 1.57) * .55, .08, Math.sin(i * 1.57) * .55], [0, .62, 0], .08, '#7a4a2e', G.tube); const f = new THREE.Group(), m = new Mesher(); m.add(G.cone5, '#ff6a3a', { at: [0, .62, 0], s: [.36, 1, .36], top: '#ffb03a' }); m.add(G.cone5, '#ffd84d', { at: [.08, .5, .1], s: [.2, .62, .2], top: '#fff4c0' }); f.add(m.mesh(SOFT)); q.g.add(f); q.moves.push(t => { f.scale.set(1 + Math.sin(t * 9) * .08, 1 + Math.sin(t * 13) * .16, 1 + Math.cos(t * 11) * .08); f.rotation.y = t * 1.7; }); q.lamps.push(0, .8, 0); },
  flags(q) { for (const x of [-2.4, 2.4]) { stick(q.m, [x, -.4, 0], [x, 2.9, 0], .07, '#8d5c33', G.tube); q.m.add(G.small, '#ffc93c', { at: [x, 3, 0], s: .13 }); q.perch(x, 3.05, 0); } for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12, y = v => 2.8 - Math.sin(v * Math.PI) * .6; stick(q.m, [-2.4 + a * 4.8, y(a), 0], [-2.4 + b * 4.8, y(b), 0], .018, '#5b4636', G.tube); q.m.add(G.cone5, bright[i % 6], { at: [-2.2 + a * 4.8, y(a + .04) - .2, 0], rot: [Math.PI, 0, 0], s: [.17, .36, .03] }); } },
  camera(q) { for (let i = 0; i < 3; i++) stick(q.m, [Math.cos(i * 2.094 + .5) * .5, -.2, Math.sin(i * 2.094 + .5) * .5], [0, 1.2, 0], .05, '#8d5c33', G.tube); q.m.add(G.box, '#5cc8ea', { at: [0, 1.4, 0], s: [.62, .42, .36] }); q.m.add(G.box, '#ffffff', { at: [0, 1.4, 0], s: [.64, .12, .38] }); q.m.add(G.disc, '#3b2a3f', { at: [0, 1.4, .24], rot: [1.57, 0, 0], s: [.16, .16, .16] }); q.m.add(G.disc, '#aee3f7', { at: [0, 1.4, .33], rot: [1.57, 0, 0], s: [.11, .03, .11] }); q.m.add(G.box, '#ffc93c', { at: [.18, 1.67, 0], s: [.14, .12, .14] }); q.uses.push(['photo', 'Take a photo', 0, 2.6]); },
  arch(q) { for (let i = 0; i < 16; i++) { const a = i / 15 * Math.PI, x = Math.cos(a) * 1.7, y = i === 0 || i === 15 ? 0 : 1.6 + Math.sin(a) * 1.6; if (i < 15) { const b = (i + 1) / 15 * Math.PI, Y = i === 14 ? -.3 : 1.6 + Math.sin(b) * 1.6; stick(q.m, [x, i ? y : -.3, 0], [Math.cos(b) * 1.7, Y, 0], .08, '#8d5c33', G.tube); } } for (let i = 0; i < 54; i++) { const f = i / 53, n = 5.3 + 1.6 * 2, d = f * n; let x, y; if (d < 1.6) { x = 1.7; y = d; } else if (d > n - 1.6) { x = -1.7; y = n - d; } else { const a = (d - 1.6) / (n - 3.2) * Math.PI; x = Math.cos(a) * 1.7; y = 1.6 + Math.sin(a) * 1.6; } const k = i * 2.4; q.m.add(G.small, i % 3 ? '#4aa34d' : ['#ff8fb8', '#ffffff', '#ffd84d'][i / 3 % 3 | 0], { at: [x + Math.cos(k) * .14, y, Math.sin(k) * .18], rot: [k, k, 0], s: i % 3 ? [.24, .06, .14] : [.17, .13, .17] }); } q.perch(0, 3.3, 0); },
};
const TURNED = { glowy: 1 }, FLAT = { ...LIE, rug: 1, waverug: 1, bed: 1, towel: 1, towelb: 1, towelc: 1 }, COLOR = Object.fromEntries(CROPS.map(c => [c.id, c.c]));
const CROP = {
  carrot(m, c) { m.add(G.cone, c, { at: [0, .1, .05], rot: [1.57, 0, 0], s: [.11, .5, .11] }); for (let i = 0; i < 3; i++) m.add(G.small, '#4d9e45', { at: [(i - 1) * .06, .12, -.28], rot: [0, (i - 1) * .4, 0], s: [.03, .03, .14] }); },
  corn(m, c) { m.add(G.ball, c, { at: [0, .12, 0], s: [.11, .11, .32], top: '#fff0a8' }); for (const k of [-1, 1]) m.add(G.small, '#6fae4a', { at: [k * .09, .08, -.14], rot: [0, k * .3, 0], s: [.05, .07, .22] }); },
  pumpkin(m, c) { for (let i = 0; i < 6; i++) m.add(G.ball, c, { at: [Math.cos(i * 1.047) * .16, .24, Math.sin(i * 1.047) * .16], s: [.2, .24, .2], top: '#ffc070' }); m.add(G.tube, '#5f8a3a', { at: [0, .52, 0], s: [.04, .14, .04] }); },
  blueb(m, c) { for (let i = 0; i < 7; i++) m.add(G.small, c, { at: [Math.cos(i * 2.4) * (i ? .13 : 0), .08 + (i === 0 ? .1 : 0), Math.sin(i * 2.4) * (i ? .13 : 0)], s: .09, top: '#a9b8ff' }); },
  sun(m, c) { bloom(m, c, '#7a4a2e'); }, moon(m, c) { bloom(m, c, '#ffffff'); },
};
function bloom(m, c, mid) { for (let i = 0; i < 10; i++) m.add(G.small, c, { at: [Math.cos(i * .628) * .24, .08, Math.sin(i * .628) * .24], rot: [0, -i * .628, 0], s: [.14, .03, .06] }); m.add(G.small, mid, { at: [0, .1, 0], s: [.14, .06, .14] }); }
const DISH = {
  pie(m) { m.add(G.taper, '#c98a4a', { at: [0, .13, 0], rot: [Math.PI, 0, 0], s: [.32, .16, .32] }); m.add(G.disc, '#b5304f', { at: [0, .21, 0], s: [.29, .03, .29] }); for (let i = -1; i < 2; i++) for (const r of [0, 1.57]) m.add(G.box, '#f0c27a', { at: [r ? 0 : i * .17, .24, r ? i * .17 : 0], rot: [0, r, 0], s: [.05, .03, .54] }); },
  soup(m) { bowl(m, '#5cc8ea', '#ff8a4a'); }, stew(m) { bowl(m, '#8fd06a', '#ff9a2e'); },
  juice(m) { m.add(G.tube, '#ffd1e8', { at: [0, .28, 0], s: [.13, .44, .13] }); m.add(G.tube, '#ff7fa8', { at: [0, .24, 0], s: [.135, .32, .135] }); stick(m, [.03, .2, 0], [.14, .74, 0], .02, '#ffffff', G.tube); },
  cake(m) { m.add(G.disc, '#ffe0ea', { at: [0, .24, 0], s: [.42, .34, .42] }); m.add(G.disc, '#ff8fb8', { at: [0, .43, 0], s: [.43, .07, .43] }); m.add(G.disc, '#ffffff', { at: [0, .58, 0], s: [.27, .26, .27] }); m.add(G.disc, '#ff8fb8', { at: [0, .72, 0], s: [.28, .05, .28] }); m.add(G.small, '#e5324f', { at: [0, .82, 0], s: .09 }); },
  muffin(m) { m.add(G.taper, '#8a63f0', { at: [0, .13, 0], rot: [Math.PI, 0, 0], s: [.15, .18, .15] }); m.add(G.ball, '#e8b06a', { at: [0, .26, 0], s: [.18, .13, .18] }); for (let i = 0; i < 5; i++) m.add(G.small, '#4f6fd9', { at: [Math.cos(i * 1.26) * .1, .33, Math.sin(i * 1.26) * .1], s: .035 }); },
  tea(m) { m.add(G.taper, '#ffffff', { at: [0, .15, 0], rot: [Math.PI, 0, 0], s: [.18, .22, .18] }); m.add(G.disc, '#c98a3a', { at: [0, .255, 0], s: [.15, .02, .15] }); m.add(G.ring, '#ffffff', { at: [.2, .15, 0], s: [.08, .08, .06] }); },
};
function bowl(m, c, s) { m.add(G.taper, c, { at: [0, .13, 0], rot: [Math.PI, 0, 0], s: [.32, .2, .32] }); m.add(G.disc, s, { at: [0, .22, 0], s: [.28, .03, .28] }); for (let i = 0; i < 4; i++) m.add(G.small, bright[i], { at: [Math.cos(i * 1.6) * .14, .24, Math.sin(i * 1.6) * .14], s: [.05, .03, .05] }); }

const rec = id => RECIPES.find(r => r.id === id && (r.kind === 'home' || r.kind === 'out')), by = (l, id) => l.find(x => x.id === id);
// Every kind of thing is a letter and an id
const NAME = { h: id => rec(id)?.name, f: id => FOOD[id]?.name, c: id => by(CROPS, id)?.name, t: id => by(TREATS, id)?.name, s: id => STONES[id]?.name, l: id => by(SHELLS, id)?.name, w: id => by(FISH, id)?.name, b: id => by(BUGS, id)?.name, m: id => (MATS[id] || STUFF[id])?.name, p: id => /^[a-z0-9]{3,8}$/.test(id) ? 'Photo' : '' };
export const nameOfThing = k => typeof k === 'string' && k[1] === ':' && Object.hasOwn(NAME, k[0]) && NAME[k[0]](k.slice(2)) || '';
export const edible = k => /^[fct]:/.test(k);
const r2 = v => Math.round(v * 100) / 100, fin = (v, a, b) => Number.isFinite(+v) ? clamp(+v, a, b) : 0;
export const cleanPlaced = l => (n => (Array.isArray(l) ? l : []).slice(0, MOST + INHOME).filter(p => p && typeof p.u === 'string' && p.u.length < 12 && nameOfThing(p.k)).map(p => ({ u: p.u, k: p.k, x: r2(fin(p.x, -560, 2300)), y: r2(fin(p.y, -12, 160)), z: r2(fin(p.z, -760, 760)), r: p.k[0] === 'p' || p.k[0] === 'h' && WALL[p.k.slice(2)] ? r2(fin(p.r, 0, 8)) : fin(p.r, 0, 7) | 0 })).filter(p => flat(p) ? n[1]++ < INHOME : n[0]++ < MOST))([0, 0]);

export function makePlaced(X) {
  const { S, me, scene, world, net, friends, play, floor, ground, touch, burst, art, stoneMesh } = X; S.placed = cleanPlaced(S.placed);
  const full = p => S.placed.filter(q => flat(q) === flat(p)).length >= (flat(p) ? INHOME : MOST), tooMany = p => toast(`You have ${flat(p) ? INHOME : MOST} things out ${flat(p) ? 'at home' : 'already'}. Put one away first`);
  const live = new Map(); let hold = null, slow = 0, rev = 0, roomWas = null;

  // The town's own loom and toy box, by the market
  const TOWN = [['h:loomy', -17, -4.6, 2], ['h:toybox', -14.5, 1.2, 3], ['h:camera', 16.1, -2.1, 3], ['h:camera', 64, -96, 5]].map(([k, x, z, r]) => ({ u: k + x, k, x, z, r, y: ground(x, z) }));
  for (const [i, t] of ['Loom', 'Toy box'].entries()) { const s = X.sign(t); s.position.set(TOWN[i].x, TOWN[i].y + 3.4, TOWN[i].z); }

  // ---------- models ----------
  function build(k, up = () => 0, owner = null, hung = false) {
    const id = k.slice(2), g = new THREE.Group(), q = { m: new Mesher(), g, R: { x: 0, z: 0, w: 3.08, d: 3.08, h: 4 }, solids: [], perches: [], lamps: [], moves: [], uses: [], up, r: Math.random, perch(x, y, z, yaw = 0) { q.perches.push([x, y, z, yaw]); } }; let off = 0;
    const one = (geo, s) => { const o = new THREE.Mesh(geo, SOFT); o.userData.shared = 1; o.castShadow = true; o.scale.setScalar(s); g.add(o); };
    if (k[0] === 'h') {
      if (OUT[id]) OUT[id](q); else if (COZY[id]) COZY[id](q); else { off = TURNED[id] ? 0 : 3; HOME[id](q, 0, -3); q.solids = q.solids.map(([x, z, a, b, c, d]) => [x, z + off, a, b, c - ROOM_Y, d - ROOM_Y]); q.perches = q.perches.map(([x, y, z, w]) => [x, y, z + off, w]); q.uses = q.uses.map(([k2, t, x, z]) => [k2, t, x, z + off]); }
      if (id === 'glowy') for (const z of [-3, 3]) { stick(q.m, [0, -.4, z], [0, 3.1, z], .08, '#8d5c33', G.tube); q.m.add(G.small, '#ffc93c', { at: [0, 3.2, z], s: .13 }); }
      if (id === 'art') for (const x of [-.6, .6]) stick(q.m, [x, -.2, -2.7], [x * .3, 3, -3.05], .06, '#8d5c33', G.tube);
    } else if (k[0] === 'f') one(art[id], 1.25); else if (k[0] === 'm') one(art[id], 1.25); else if (k[0] === 's') one(stoneMesh[id], 1.2);
    else if (k[0] === 'c') (CROP[id] || (m => { m.add(G.ball, COLOR[id], { at: [0, .17, 0], s: id === 'strawb' ? [.15, .19, .15] : [.18, .16, .18], top: '#ffb0a0' }); m.add(G.cone5, '#4d9e45', { at: [0, .34, 0], s: [.12, .06, .12] }); }))(q.m, COLOR[id]);
    else if (k[0] === 't') { q.m.add(G.disc, '#ffffff', { at: [0, .025, 0], s: [.45, .04, .45] }); DISH[id](q.m); }
    else if (k[0] === 'w') fishShape(q.m, by(FISH, id), [0, .2, 0], 1);
    else if (k[0] === 'b') { const b = bugShape(by(BUGS, id)); b.g.scale.multiplyScalar(1.4); b.g.position.y = .1; g.add(b.g); if (b.wings.length) q.moves.push(t => { b.g.position.y = .5 + Math.sin(t * 2) * .12; for (const [w, s] of b.wings) w.rotation.z = s * Math.sin(t * 14) * .7; }); }
    else if (k[0] === 'l') shellShape(q.m, by(SHELLS, id), [0, 0, 0], 1.7);
    else if (k[0] === 'p') { const y = hung ? 0 : .62; q.m.add(G.box, '#ffffff', { at: [0, y, 0], s: [1.36, 1.06, .07] }); q.m.add(G.box, '#c98f57', { at: [0, y, -.03], s: [1.46, 1.16, .06] }); if (!hung) stick(q.m, [0, 0, -.45], [0, 1, -.06], .04, '#8d5c33', G.tube); const img = X.picture(id, owner), mat = new THREE.MeshBasicMaterial({ color: img ? '#ffffff' : '#e6dbe8' }), o = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .9), mat); o.position.set(0, y, .045); g.add(o); q.mat = mat; if (img) { const i = new Image(); i.onload = () => { const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; mat.map = t; mat.needsUpdate = true; }; i.src = img; } }
    if (q.m.p.length) { const o = q.m.mesh(SOFT); o.receiveShadow = true; g.add(o); }
    if (q.lamps.length) g.add(X.glow(q.lamps));
    if (k[0] === 'h' && CEIL[id]) { const i = new THREE.Group(); i.add(...g.children); i.position.y = .2; g.add(i); } if (off) { const i = new THREE.Group(); i.add(...g.children); i.position.z = off; g.add(i); }
    return Object.assign(q, { big: k[0] === 'h' && !SMALL[id] });
  }
  const onWall = k => k[0] === 'p' || k[0] === 'h' && WALL[k.slice(2)], hungAt = p => { if (p.k[0] !== 'p') return false; if (p.y > 131) return p.y > ROOM_Y + 1.2; const f = homeAt(p.x, p.y, p.z); return !!f && p.y - floor(p.x, p.z, p.y) > 1.2; }, clean = q => { if (q.mat) { q.mat.map?.dispose(); q.mat.dispose(); } };
  const turnOf = r => r * Math.PI / 4, spin = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
  function lean(g, k, x, y, z) { if (y > 131 || !FLAT[k.slice(2)] || Math.abs(ground(x, z) - y) > .2) return; const n = V3(ground(x - .8, z) - ground(x + .8, z), 1.6, ground(x, z - .8) - ground(x, z + .8)).normalize(); g.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), n)); g.position.y += .03; }
  function show(p, key, owner) {
    const a = turnOf(p.r), up = (x, z) => { if (p.y > 131) return 0; const [dx, dz] = spin(x, z, a), g = ground(p.x + dx, p.z + dz); return Math.abs(g - p.y) < 1.2 ? g - p.y : 0; }, q = build(p.k, up, owner, hungAt(p)); q.g.rotation.y = a; q.g.position.set(p.x, p.y, p.z); lean(q.g, p.k, p.x, p.y, p.z); scene.add(q.g);
    const o = { p, q, owner, g: q.g, perches: [], solids: [], uses: [] }, inside = p.y > 131, room = inside ? play.room : null;
    for (const [x, y, z, w] of q.perches) { const [dx, dz] = spin(x, z, a), P = { x: p.x + dx, y: p.y + y, z: p.z + dz, yaw: w + a, move: 1 }; o.perches.push(P); (inside ? room?.perches : world.perches)?.push(P); }
    for (const [x, z, hx, hz, y0, y1] of q.solids) { const [dx, dz] = spin(x, z, a), c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), f = p.r % 2 ? .85 : 1, b = [p.x + dx, p.z + dz, (hx * c + hz * s) * f, (hz * c + hx * s) * f, p.y + y0, p.y + y1]; if (inside) { o.solids.push(b); room?.solids.push(b); } else o.solids.push(addSolid(...b)); }
    for (const [k2, t, x, z] of q.uses) { const [dx, dz] = spin(x, z, a); o.uses.push([k2, t, p.x + dx, p.z + dz, p]); }
    live.set(key, o); rev++; return o;
  }
  const cut = (l, x) => { const i = l ? l.indexOf(x) : -1; if (i >= 0) l.splice(i, 1); };
  function hide(key) {
    const o = live.get(key); if (!o) return; live.delete(key); drop(o.g); clean(o.q); rev++;
    for (const P of o.perches) { cut(world.perches, P); cut(play.room?.perches, P); if (me.perch === P || me.goal === P) { me.perch = me.goal = null; me.mode = 'fly'; me.v.set(0, 1, 0); } }
    for (const b of o.solids) { cut(play.room?.solids, b); dropSolid(b); }
  }

  // ---------- who has what out ----------
  function lists() {
    const out = [[S.pid, S.placed, null], ['town', TOWN, { name: 'the town', gone: 1 }]], on = new Set([S.pid]);
    for (const f of friends.values()) if (f.pid && f.placed && !on.has(f.pid)) { on.add(f.pid); out.push([f.pid, f.placed, f]); }
    if (S.code && S.left.code === S.code) for (const [pid, w] of Object.entries(S.left.who)) if (!on.has(pid) && ![...friends.values()].some(f => f.pid === pid)) out.push([pid, w.l, { name: w.n, gone: 1 }]);
    return out;
  }
  // Remembers what the others put out, so it is still there when they are not playing
  function got(f, l) {
    f.placed = cleanPlaced(l); if (!S.code || !f.pid || f.pid === S.pid) return; if (S.left.code !== S.code) S.left = { code: S.code, who: {} };
    const w = S.left.who, was = w[f.pid]; if (was && was.n === f.name && JSON.stringify(was.l) === JSON.stringify(f.placed)) return; delete w[f.pid]; if (f.placed.length) w[f.pid] = { n: f.name, l: f.placed }; const ks = Object.keys(w); if (ks.length > 11) delete w[ks[0]]; X.dirty(); slow = 9;
  }
  function sync() {
    if (play.room !== roomWas) { roomWas = play.room; for (const [k, o] of [...live]) if (o.p.y > 131) hide(k); }
    const want = new Map(), P = me.p, inside = !!play.room; let n = 0;
    for (const [pid, l, f] of lists()) for (const p of l) { const d = Math.hypot(p.x - P.x, p.z - P.z); if (inside !== p.y > 131 || d > (inside ? 14 : live.has(pid + p.u) ? 100 : 85)) continue; want.set(pid + p.u, [p, f]); }
    for (const [k, o] of [...live]) { const w = want.get(k); if (!w || w[0].x !== o.p.x || w[0].z !== o.p.z || w[0].r !== o.p.r || w[0].y !== o.p.y) hide(k); }
    for (const [k, [p, f]] of [...want].sort((a, b) => (b[1][0].k[0] === 'h') - (a[1][0].k[0] === 'h'))) if (live.has(k)) live.get(k).owner = f; else if (n++ < 12) show(p, k, f); else { slow = .85; break; }
    const cloths = [...live.values()].filter(o => o.p.k === 'h:cloth').map(o => o.p); for (const o of live.values()) if (!o.q.big && !hungAt(o.p)) o.g.position.y = floor(o.p.x, o.p.z, o.p.y + .05) + ([{ x: 60, z: -100, y: o.p.y }, ...cloths].some(c => Math.max(Math.abs(c.x - o.p.x), Math.abs(c.z - o.p.z)) < 2.4 && Math.abs(c.y - o.p.y) < .8) ? .11 : 0);
  }
  const mine = u => S.placed.find(p => p.u === u), tell = () => { X.dirty(); touch(); net.send(X.profile()); sync(); };

  // ---------- your things ----------
  const LEFT = { h: () => 99, p: () => 99, f: id => S.food[id] || 0, c: id => S.crops[id] || 0, t: id => S.treats[id] || 0, s: id => S.stones[id] || 0, l: () => S.mats.shell || 0, w: id => S.fish[id]?.have || 0, b: id => S.bugs[id]?.have || 0, m: id => id in S.bag ? S.bag[id] : S.mats[id] || 0 };
  const count = k => LEFT[k[0]](k.slice(2));
  function change(k, d) { const id = k.slice(2), o = { f: S.food, c: S.crops, t: S.treats, s: S.stones, m: id in S.bag ? S.bag : S.mats }[k[0]]; if (o) o[id] = (o[id] || 0) + d; else if (k[0] === 'l') S.mats.shell = (S.mats.shell || 0) + d; else if (k[0] === 'w' || k[0] === 'b') { const b = k[0] === 'w' ? S.fish : S.bugs, e = b[id] = b[id] || { n: 1, have: 0, best: 0 }; e.have = (e.have || 0) + d; } if (k[0] === 's' && S.stones[id] === 0) S.seen[id] = 1; }
  const furniture = () => ['cloth', 'towel', 'towelb', 'towelc', ...S.outware, ...S.homeware].filter((id, i, l) => rec(id) && l.indexOf(id) === i).map(id => 'h:' + id);
  const groups = () => [['Furniture', furniture()], ['Food', [...TREATS.map(t => 't:' + t.id), ...Object.keys(FOOD).map(k => 'f:' + k), ...CROPS.map(c => 'c:' + c.id)]], ['Finds', [...STONES.map((_, i) => 's:' + i), ...SHELLS.filter(s => S.shells[s.id]).map(s => 'l:' + s.id), ...Object.keys(MATS).filter(k => k !== 'shell').map(k => 'm:' + k), 'm:moss', 'm:twig', 'm:fluff']], ['Fish and critters', [...FISH.map(f => 'w:' + f.id), ...BUGS.map(b => 'b:' + b.id)]]].map(([t, l]) => [t, l.filter(k => count(k) > 0)]).concat(S.photos.length ? [['Photos', S.photos.map(p => 'p:' + p.id)]] : []);
  const once = k => k[0] === 'h' || k[0] === 'p';
  let tab = 0;
  const foods = () => groups()[1][1];
  // Puts food straight down on a blanket
  function serve(k, x, z, y) { if (count(k) < 1) return; if (full({ x, y: y + .2, z })) return tooMany({ x, y: y + .2, z }); change(k, -1); S.placed.push({ u: Math.random().toString(36).slice(2, 9), k, x: r2(x), z: r2(z), y: r2(floor(x, z, y + .3)), r: 0 }); burst('star', V3(x, y + .4, z), 8, { size: .3 }); tell(); return 1; }
  const redo = k => { for (const [key, o] of [...live]) if (o.p.k === k) hide(key); slow = .9; };
  const near = () => [...live.values()].filter(o => !o.owner && o.p !== hold?.p).map(o => [o.p, o.g.position.distanceTo(me.p)]).filter(e => e[1] < 9).sort((a, b) => a[1] - b[1]).slice(0, 8).map(e => e[0]);
  const page = () => { if (hold) letGo(); sheet('place', 'Decorate', () => {
    const G = groups(), l = near(); if (tab >= G.length) tab = 0; const no = play.mayPlace() || X.may(me.p); if (no) return h('p', no);
    return [h('p.dim', `Pick something, walk to a good place, and put it down. ${S.placed.filter(q => flat(q) === flat(me.p)).length} of ${flat(me.p) ? INHOME : MOST} things are out${flat(me.p) ? ' at home' : ''}.`), h('div.wrap', G.map(([t], i) => h('button.chip' + (i === tab ? '.on' : ''), { onclick: () => { tab = i; sfx.tap(); refresh(); } }, t))),
      G[tab][0] === 'Photos' ? h('div.photos', S.photos.map(p => h('button', { ariaLabel: X.caption(p), onclick: () => { sfx.tap(); shut(); X.view(p); } }, h('img', { src: p.img, alt: '' })))) : h('div.wrap', { style: { margin: '12px 0' } }, G[tab][1].map(k => h('button.btn.small', { onclick: () => take(k) }, X.pic(k, '.in'), nameOfThing(k), k[0] !== 'h' && h('small', ` ${count(k)}`)))), !G[tab][1].length && h('p.dim', ['', 'Food you find when you are full goes in your pouch. Treats come from the bakery.', 'Stones, shells and petals you pick up show here.', 'Go fishing, or catch some critters.', ''][tab]), !tab && h('button.btn.small.alt', { onclick: () => { shut(); X.guide('loom'); } }, 'Show me the loom'),
      l.length > 0 && [h('h3', 'Yours, close by'), l.map(p => h('div.row', p.k[0] !== 'p' && X.pic(p.k), h('div', nameOfThing(p.k)), h('button.btn.small', { onclick: () => lift(p) }, 'Move'), h('button.btn.small.alt', { onclick: () => away(p) }, 'Put away')))]];
  }); };
  function take(k, p) { if (!p && full(me.p)) return tooMany(me.p); shut(); const q = build(k), ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8fe06a', transparent: true, opacity: .9, depthTest: false })); ring.scale.setScalar(q.big ? 1.7 : .6); scene.add(q.g, ring); hold = { k, q, ring, p, r: p?.r ?? (Math.round(-me.yaw / (Math.PI / 4)) * -1 + 4 + 16) % 8 }; sfx.pick(); aim(); }
  function letGo() { if (!hold) return; drop(hold.q.g); clean(hold.q); drop(hold.ring); hold.ring.material.dispose(); hold = null; }
  const lift = p => { take(p.k, p); hide(S.pid + p.u); };
  function away(p) { const i = S.placed.indexOf(p); if (i < 0) return; S.placed.splice(i, 1); if (!once(p.k)) change(p.k, 1); burst('puff', V3(p.x, p.y + .4, p.z), 8, { size: .5 }); sfx.pick(); tell(); }
  // Where it would go: just ahead of you, on whatever is there
  function aim() {
    if (!hold) return; const { q, k, ring } = hold, home = !play.room && homeAt(me.p.x, me.p.y, me.p.z), d = q.big ? home ? 2.1 : 2.7 : 1.35, inside = !!play.room; let x = me.p.x + Math.sin(me.yaw) * d, z = me.p.z + Math.cos(me.yaw) * d;
    if (inside) { const R = play.room.R, m = q.big ? .9 : .4, dx = x - R.x, dz = z - R.z; if (R.round) { const l = Math.hypot(dx, dz), w = R.w - m; if (l > w) { x = R.x + dx / l * w; z = R.z + dz / l * w; } } else { x = R.x + clamp(dx, m - R.w, R.w - m); z = R.z + clamp(dz, m - R.d, R.d - m); } }
    if (home) { const m = q.big ? .95 : .5; x = clamp(x, home.x - 6 + m, home.x + 6 - m); z = clamp(z, home.z - 5 + m, home.z + 7.5 - m * .7); }
    let y = floor(x, z, me.p.y + (q.big ? .1 : k[0] === 'h' ? 1.3 : .4)), turn = hold.r, off = ''; if (k[0] === 'h' && CEIL[k.slice(2)]) { if (home) y = home.y + home.h - .2; else off = 'This hangs from the ceiling of a tower home'; }
    if (onWall(k)) { const R = home ? { x: home.x, z: home.z, w: 5.76, d: 5, h: home.h } : play.room?.R, a = R && (R.round ? Math.atan2(x - R.x, z - R.z) : Math.abs(x - R.x) / R.w > Math.abs(z - R.z) / R.d ? Math.sign(x - R.x) * Math.PI / 2 : z > R.z ? 0 : Math.PI), gap = R && (R.round ? R.w - Math.hypot(x - R.x, z - R.z) : Math.min(R.w - Math.abs(x - R.x), R.d - Math.abs(z - R.z))), wall = gap < 1.5 && !(home && z > home.z + 1); if (wall) { const w = R.w - .32; if (R.round) { x = R.x + Math.sin(a) * w; z = R.z + Math.cos(a) * w; } else if (Math.abs(Math.sin(a)) > .5) x = R.x + Math.sign(x - R.x) * (R.w - .1); else z = R.z + Math.sign(z - R.z) * (R.d - .1); { const Y = home ? home.y : ROOM_Y; y = Y + clamp(me.p.y - Y + 1.7, 1.7, R.h - 1); } turn = ((a + Math.PI) / (Math.PI / 4)) % 8; } if (!wall && k[0] === 'h') off = 'Walk up to a wall to hang this'; if (k[0] === 'p' && hold.wall !== wall) { hold.wall = wall; drop(q.g); clean(q); hold.q = build(k, undefined, null, wall); scene.add(hold.q.g); } hold.turn = turn; }
    const door = home ? Math.hypot(x - home.x - 3.2, z - home.z + 4.6) < (q.big ? 1.9 : 1) || q.big && Math.abs(x - home.x) < 1.6 && Math.abs(z - home.z - 5.2) < 1.1 : inside ? Math.hypot(x - play.room.R.x, z - play.room.R.z - play.room.R.d) < 2.2 : [...ROOMS.map(R => R.door), DEN_DOOR].some(D => D && Math.hypot(x - D[0], z - D[1]) < (q.big ? 4 : 1.5));
    hold.no = off || play.mayPlace() || X.may({ x, y: y > me.p.y + 2.5 ? y - .4 : y + .2, z }) || (!inside && y < .05 ? 'That would float away' : door ? 'That would block the door' : ''); hold.at = [x, y, z]; const g = hold.q.g; g.rotation.set(0, turnOf(turn), 0); g.position.set(x, y + .06, z); lean(g, k, x, y, z); ring.position.set(x, y + .08, z); ring.material.color.set(hold.no ? '#ff5470' : '#8fe06a');
  }
  function put() {
    aim(); if (hold.no) return toast(hold.no); const { k, at, r, p } = hold, n = { u: p?.u || Math.random().toString(36).slice(2, 9), k, x: r2(at[0]), y: r2(at[1]), z: r2(at[2]), r: onWall(k) ? r2(hold.turn) : r };
    if (p) { letGo(); const i = S.placed.findIndex(x => x.u === p.u); if (i >= 0) S.placed[i] = n; } else { if (count(k) < 1 || full(n)) return letGo(); S.placed.push(n); if (!once(k)) change(k, -1); if (once(k) || count(k) < 1 || full(n)) letGo(); }
    sfx.land(); burst(k[0] === 'h' ? 'puff' : 'star', V3(...at), 9, { size: .4 }); tell(); if (!S.showed) { S.showed = 1; toast('Your whole flock can see it. Tap your name, then Decorate, to move it or put it away', 6000); }
  }
  const busy = () => hold && [{ t: 'Put it here', go: put }, { t: 'Turn', go: () => { hold.r = (hold.r + 1) % 8; sfx.tap(); aim(); } }, { t: hold.p ? 'Leave it' : 'Done', go: () => { letGo(); sfx.tap(); sync(); } }];

  // ---------- eating what is out ----------
  function swallow(k, from) { const id = k.slice(2), n = nameOfThing(k).toLowerCase(); let fav = 0; if (k[0] === 'f') fav = X.eat(id); else if (k[0] === 't') play.treat(id); else { S.tummy = Math.min(100, S.tummy + 16); sfx.eat(); } X.ate?.(from); toast(`${from ? `${from.name}'s ${n}` : `Your ${n}`}. ${fav ? 'Your favourite!' : 'Yum!'}`, 2400); touch(); }
  function acts(add) { let use = null, u0 = 2.5; for (const o of live.values()) for (const u of o.uses) { const d = Math.hypot(u[2] - me.p.x, u[3] - me.p.z); if (d < u0 && Math.abs(o.p.y - me.p.y) < 3) { u0 = d; use = u; } } if (use) add(use[1], () => play.DO[use[0]](use), .5); let b = null, d0 = 1.9; for (const o of live.values()) if (edible(o.p.k) && !o.owner?.gone) { const d = o.g.position.distanceTo(me.p); if (d < d0) { d0 = d; b = o; } } if (b) add(`Eat ${nameOfThing(b.p.k).toLowerCase()}`, () => { if (b.owner) return net.send({ k: 'bite', to: b.owner.id, u: b.p.u }, { sure: true }); const i = S.placed.indexOf(b.p); if (i < 0) return; S.placed.splice(i, 1); swallow(b.p.k); tell(); }, .9); }
  function msg(f, m) {
    if (m.k === 'bite') { const p = mine(m.u); if (!p || !edible(p.k) || hold?.p === p) return; S.placed.splice(S.placed.indexOf(p), 1); net.send({ k: 'yum', to: f.id, i: p.k }, { sure: true }); toast(`${f.name} is eating your ${nameOfThing(p.k).toLowerCase()}`); X.fed?.(f); tell(); }
    if (m.k === 'yum' && edible(m.i) && nameOfThing(m.i)) swallow(m.i, f);
  }
  // A tap on something that is not a seat: yours opens the page, somebody else's says whose it is
  const spots = () => [...live.values()].filter(o => !o.perches.length).map(o => [o.g.position.x, o.g.position.y + .15, o.g.position.z, o.q.big ? .9 : .3, o]);
  const nearest = k => { let b = null, d0 = 1e9; for (const [, l] of lists()) for (const p of l) if (p.k === k && p.y < 131) { const d = Math.hypot(p.x - me.p.x, p.z - me.p.z); if (d < d0) { d0 = d; b = p; } } return b; };
  function tapped(o) { sfx.tap(); if (o.owner) toast(`${nameOfThing(o.p.k)}, from ${o.owner.name}`, 1800); else page(); }

  function tick(dt, t) { aim(); if ((slow += dt) > 1) { slow = 0; sync(); } if (hold && me.shot) letGo(); for (const o of live.values()) for (const f of o.q.moves) f(t, 0); if (hold) for (const f of hold.q.moves) f(t, 0); }
  return { page, take, foods, serve, redo, tick, busy, acts, msg, got, tapped, spots, nearest, live, sync, letGo, build, count, extra: () => ({ placed: S.placed.filter(p => p !== hold?.p) }), get hold() { return hold; } };
}
