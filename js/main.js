import { THREE, Mesher, G, SOFT, cut, stick, clamp, lerp, damp, angle, rng, hash, smooth, label, drop } from './kit.js';
import { SPECIES, FOOD, STUFF, STONES, CRESTS, HATS, DYES, JOBS, RANKS, PROJECTS, DANCES, CHIRPS, FOLK } from './data.js';
import { World, OAK, PARLOUR, STUMP, RING, SIZE, inBath } from './world.js';
import { Bird } from './bird.js';
import { Net, newCode, cleanCode } from './net.js';
import { wakeAudio, mute, muted, call, sfx, tone, dance as band } from './audio.js';
import { $, h, icon, hearts, bar, toast, sheet, refresh, shut, opened, mark, sweepMarks, resizeMarks } from './ui.js';

// ---------- saved progress (kept on this phone) ----------
const KEY = 'featherwick', rnd = n => Math.random() * n | 0, pick = a => a[rnd(a.length)];
const NAMES = ['Pip', 'Juniper', 'Biscuit', 'Clover', 'Maple', 'Pepper', 'Sunny', 'Waffle', 'Olive', 'Mango', 'Pebble', 'Tango'], CHICKS = ['Peep', 'Button', 'Crumb', 'Dumpling', 'Noodle', 'Bean', 'Sprout', 'Muffin', 'Pickle', 'Poppet', 'Tater', 'Gizmo', 'Widget', 'Fig'];
const fresh = () => ({ pid: Math.random().toString(36).slice(2, 12), name: pick(NAMES), sp: 'robin', style: {}, hats: ['none'], seeds: 5, xp: 0, tummy: 80, food: {}, bag: { twig: 0, moss: 0, fluff: 0 }, stones: STONES.map(() => 0), nest: null, fam: [], grown: 0, friends: {}, gave: {}, job: null, plants: [], give: {}, known: {}, step: 0, code: '', quiet: false, dawn: 0 });
let S = fresh(); try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { } if (!SPECIES[S.sp]) S.sp = 'robin';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }; let dirty = 0; const touch = () => { dirty = 1; hud(); refresh(); };
mute(S.quiet);

// ---------- scene ----------
const canvas = $('view'), query = new URLSearchParams(location.search);
const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .1, 900), world = new World(scene), ground = (x, z) => world.ground(x, z);
let ratio = Math.min(devicePixelRatio || 1, 2); function resize() { const w = innerWidth, k = innerHeight; gl.setPixelRatio(ratio); gl.setSize(w, k, false); cam.aspect = w / k; cam.fov = w < k ? 68 : 56; cam.updateProjectionMatrix(); resizeMarks(w, k); } addEventListener('resize', resize); resize();
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------- me ----------
const me = { p: V3(1.5, 3, 12), v: V3(), yaw: Math.PI, mode: 'walk', bird: null, dance: 0, sing: 0, air: 1, flap: false, dive: false, sx: 0, sy: 0, perch: null, noPerch: 0, bank: 0, gleam: 0, mine: true };
const SP = () => SPECIES[S.sp]; let camYaw = Math.PI, camPitch = .24, playing = false, show = 0;
function dress() { me.bird?.dispose(); me.bird = new Bird(S.sp, S.style); scene.add(me.bird.root); family(me); }
const shadowDot = new THREE.Mesh(new THREE.CircleGeometry(.55, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2c1636', transparent: true, opacity: .28, depthWrite: false })); scene.add(shadowDot);

// ---------- sparkle, hearts and bubbles ----------
const bits = [], bitTex = {}; function bitMap(k) {
  if (bitTex[k]) return bitTex[k]; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; x.translate(32, 32);
  if (k === 'heart') { x.fillStyle = '#ff5470'; x.beginPath(); x.moveTo(0, 24); x.bezierCurveTo(-42, -6, -20, -34, 0, -12); x.bezierCurveTo(20, -34, 42, -6, 0, 24); x.fill(); }
  if (k === 'star') { x.fillStyle = '#fff2a8'; x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 8 : 28; x.lineTo(Math.cos(i * .785) * r, Math.sin(i * .785) * r); } x.fill(); }
  if (k === 'note') { x.fillStyle = '#fff'; x.strokeStyle = '#3b1f3f'; x.lineWidth = 3; x.beginPath(); x.ellipse(-8, 16, 11, 8, -.3, 0, 7); x.rect(0, -22, 5, 38); x.rect(0, -24, 20, 8); x.stroke(); x.fill(); }
  if (k === 'drop' || k === 'puff') { x.fillStyle = k === 'drop' ? '#d9f7ff' : '#fff'; x.globalAlpha = .85; x.beginPath(); x.arc(0, 0, 22, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return bitTex[k] = t;
}
function burst(kind, p, n = 6, { spread = .6, up = 1.6, size = .34, life = 1.1, fall = 0 } = {}) { for (let i = 0; i < n && bits.length < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bitMap(kind), transparent: true, depthWrite: false, fog: false })); s.position.set(p.x + (Math.random() - .5) * spread, p.y + Math.random() * .4, p.z + (Math.random() - .5) * spread); scene.add(s); bits.push({ s, v: V3((Math.random() - .5) * spread * 2, up * (.6 + Math.random() * .7), (Math.random() - .5) * spread * 2), t: 0, life, size: size * (.7 + Math.random() * .6), fall }); } }
function stepBits(dt) { for (let i = bits.length; i--;) { const b = bits[i]; b.t += dt; if (b.t > b.life) { b.s.removeFromParent(); b.s.material.dispose(); bits.splice(i, 1); continue; } b.v.y -= b.fall * dt; b.s.position.addScaledVector(b.v, dt); const k = b.t / b.life; b.s.scale.setScalar(b.size * Math.min(1, k * 7)); b.s.material.opacity = 1 - k * k; } }

// ---------- nests and families ----------
const NEED = { twig: 6, moss: 3, fluff: 2 }, built = n => n && Object.keys(NEED).every(k => n[k] >= NEED[k]), sizeOf = sp => .75 + SPECIES[sp].look.s * .35;
class Nest {
  constructor() { this.g = new THREE.Group(); scene.add(this.g); this.key = ''; this.kids = []; }
  show(n, sp, style, name, mine) {
    const key = n ? JSON.stringify([n.x, n.y, n.z, n.twig, n.moss, n.fluff, n.eggs, n.chicks?.map(c => [c.n, c.fed]), sp]) : ''; if (key === this.key) return; this.key = key;
    this.kids.forEach(k => k.b.dispose()); this.kids = []; while (this.g.children.length) drop(this.g.children[0]); if (!n) return;
    const m = new Mesher(), r = rng(9), k = sizeOf(sp), R = .62, mud = sp === 'flamingo', tw = Math.min(n.twig, 14), c = mud ? ['#a77c56', '#8d6545'] : ['#9a6a3d', '#7d5230', '#b98a57'];
    if (mud) m.add(G.taper, '#94694a', { at: [0, -.05, 0], s: [R * 1.35, .5, R * 1.35] });
    for (let i = 0; i < tw * 6; i++) { const a = r() * 6.283, q = R * (.82 + r() * .36), y = .04 + r() * .05 + (i / (tw * 6)) * .035 * tw, d = .55 + r() * .4; stick(m, [Math.cos(a) * q, y, Math.sin(a) * q], [Math.cos(a + d) * q, y + (r() - .4) * .16, Math.sin(a + d) * q], .028, c[i % c.length], G.tube); }
    m.add(G.disc, '#7a5534', { at: [0, .05, 0], s: [R * .95, .07, R * .95] }); if (n.moss) for (let i = 0; i < n.moss * 5; i++) { const a = i * 2.4, q = Math.sqrt(i / (n.moss * 5)) * R * .8; m.add(G.small, i % 2 ? '#7fb04e' : '#5f9643', { at: [Math.cos(a) * q, .1, Math.sin(a) * q], s: [.14, .06, .14] }); }
    if (n.fluff) for (let i = 0; i < n.fluff * 4; i++) { const a = i * 2.1, q = R * (.25 + (i % 3) * .22); m.add(G.small, '#fffaf2', { at: [Math.cos(a) * q, .14, Math.sin(a) * q], rot: [0, a, .2], s: [.17, .035, .07] }); }
    for (let i = 0; i < (n.eggs || 0); i++) { const a = i * 6.283 / n.eggs, q = n.eggs > 1 ? .2 : 0, at = [Math.cos(a) * q, .26, Math.sin(a) * q]; m.add(G.ball, SPECIES[sp].eggs[0], { at, rot: [.5, a, 0], s: [.13, .17, .13] }); if (/cardinal|bluejay|chickadee|puffin/.test(sp)) for (let j = 0; j < 7; j++) m.add(G.small, '#7a5a44', { at: [at[0] + Math.cos(j * 2) * .11, at[1] + (j % 4 - 1.5) * .05, at[2] + Math.sin(j * 2) * .11], s: .022 }); }
    const o = m.mesh(); o.receiveShadow = true; this.g.add(o); this.g.position.set(n.x, n.y, n.z); this.g.scale.setScalar(k);
    (n.chicks || []).forEach((ch, i, all) => { const b = new Bird(sp, style, { chick: true }), a = i * 6.283 / all.length; b.rig.scale.setScalar(.3 + ch.fed * .035); b.root.position.set(Math.cos(a) * .24, .06, Math.sin(a) * .24); b.root.rotation.y = Math.PI / 2 - a; this.g.add(b.root); this.kids.push({ b, ch }); });
    const l = label(mine ? 'Home' : `${name}'s nest`, { size: 36, bg: 'rgba(255,255,255,.8)' }); l.position.y = 2.3; this.g.add(this.sign = l);
  }
  tick(t, dt) { if (this.sign) this.sign.visible = this.g.position.distanceTo(cam.position) > 11; this.kids.forEach(({ b, ch }, i) => b.pose({ mode: 'sit', speed: 0, vy: 0, sing: ch.fed < 4 && Math.sin(t * 1.3 + i * 2) > .2 ? 1 : 0 }, t + i, dt)); }
  clear() { this.show(null); this.g.removeFromParent(); }
}
function family(o) { // fledged chicks that follow a grown-up bird; o is me or a friend
  const n = o.mine ? S.fam.length : o.fam || 0, sp = o.mine ? S.sp : o.sp, st = o.mine ? S.style : o.style; o.kids = o.kids || [];
  if (o.kids.length === n && o.kidSp === sp + JSON.stringify(st)) return; o.kids.forEach(k => k.b.dispose()); o.kidSp = sp + JSON.stringify(st);
  o.kids = Array.from({ length: n }, (_, i) => { const b = new Bird(sp, st, { chick: true }); scene.add(b.root); return { b, p: o.p.clone().add(V3(Math.sin(i) * 1.5, 0, 1 + i * .4)), v: V3(), yaw: 0 }; });
}
function follow(o, t, dt) {
  (o.kids || []).forEach((k, i) => {
    const row = 1 + (i >> 1), side = (i % 2 ? 1 : -1) * (.55 + row * .25), back = .7 + row * .75, T = V3(o.p.x - Math.sin(o.yaw) * back + Math.cos(o.yaw) * side, o.p.y, o.p.z - Math.cos(o.yaw) * back - Math.sin(o.yaw) * side), up = o.mode === 'fly' || o.mode === 'perch';
    if (o.mode === 'perch') { T.set(o.p.x + Math.cos(o.yaw) * (i + 1) * .5 * (i % 2 ? 1 : -1), o.p.y, o.p.z - Math.sin(o.yaw) * (i + 1) * .5 * (i % 2 ? 1 : -1)); }
    if (o.mode === 'under') T.y = 0; if (T.distanceTo(k.p) > 45) k.p.copy(T); const was = k.p.clone(); k.p.lerp(T, damp(up ? 3.2 : 2.6, dt)); const g = Math.max(ground(k.p.x, k.p.z), 0), wet = ground(k.p.x, k.p.z) < -.1; if (k.p.y < g || !up && k.p.y - g < .5) k.p.y = g;
    const d = k.p.clone().sub(was), sp = Math.hypot(d.x, d.z) / Math.max(dt, .001); if (sp > .6) k.yaw += angle(Math.atan2(d.x, d.z) - k.yaw) * damp(9, dt); else if (o.mode === 'perch') k.yaw += angle(o.yaw - k.yaw) * damp(5, dt);
    const fly = k.p.y - g > .35 && (o.mode === 'fly' || sp > 1); k.b.root.position.copy(k.p); k.b.root.rotation.y = k.yaw; k.b.pose({ mode: fly ? 'fly' : wet && k.p.y < .2 ? 'swim' : 'walk', speed: fly ? 3 : sp, vy: 0, flap: true, dance: o.dance }, t + i * .13, dt);
  });
}
const myNest = new Nest();

// ---------- other people ----------
const friends = new Map(), MODES = ['walk', 'fly', 'perch', 'swim', 'under'], num = (v, a, b, d = 0) => Number.isFinite(v) ? clamp(v, a, b) : d, txt = (s, n) => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u200b-\u202e\u2066-\u2069]/g, '').slice(0, n) : '';
const cleanStyle = s => { const o = {}; if (s && typeof s === 'object') { for (const k of ['body', 'head', 'wing', 'tail', 'crestC']) if (DYES.includes(s[k]) && s[k]) o[k] = s[k]; if (CRESTS.some(c => c[0] === s.crest)) o.crest = s.crest; if (HATS.some(c => c[0] === s.hat)) o.hat = s.hat; } return o; };
const cleanNest = n => n && typeof n === 'object' ? { x: num(n.x, -SIZE, SIZE), y: num(n.y, -2, 80), z: num(n.z, -SIZE, SIZE), twig: num(n.twig, 0, 14), moss: num(n.moss, 0, 8), fluff: num(n.fluff, 0, 8), eggs: num(n.eggs, 0, 5) | 0, warm: num(n.warm, 0, 100), chicks: (Array.isArray(n.chicks) ? n.chicks : []).slice(0, 5).map(c => ({ n: txt(c?.n, 12), fed: num(c?.fed, 0, 4) | 0 })) } : null;
const profile = () => ({ k: 'me', pid: S.pid, name: S.name, sp: S.sp, style: S.style, nest: S.nest, fam: S.fam.length, job: S.job?.id || '', rank: rank(), plants: S.plants, give: S.give });
const pose = () => [me.p.x, me.p.y, me.p.z, me.yaw, me.v.y, Math.hypot(me.v.x, me.v.z)].map(v => +v.toFixed(2)).concat(MODES.indexOf(me.mode), me.dance, me.flap ? 1 : 0);
const net = new Net({
  join(id, hello) { if (!friends.has(id)) friends.set(id, { id, name: '', p: V3(0, -99, 0), to: V3(), yaw: 0, toYaw: 0, v: V3(), mode: 'walk', speed: 0, dance: 0, sing: 0, nest: new Nest(), kids: [], trees: [] }); if (hello) { net.send(profile()); const now = Date.now(), l = world.items.filter(i => i.taken && now - i.taken < respawn(i)).map(i => [i.id, Math.round((now - i.taken) / 1000)]).slice(0, 180); if (l.length) net.send({ k: 'gone', l }); } },
  leave(id) { const f = friends.get(id); if (!f) return; if (f.name) toast(`${f.name} flew home`); f.bird?.dispose(); f.kids.forEach(k => k.b.dispose()); f.nest.clear(); if (f.tag) drop(f.tag); friends.delete(id); grow(); hud(); refresh(); },
  state() { hud(); if (opened() === 'flock') refresh(); },
  msg(id, m) {
    const f = friends.get(id); if (!f) return;
    if (m.k === 'p' && Array.isArray(m.v)) { const v = m.v; f.to.set(num(v[0], -300, 300), num(v[1], -30, 150), num(v[2], -300, 300)); if (f.p.y < -90) f.p.copy(f.to); f.toYaw = num(v[3], -99, 99); f.v.y = num(v[4], -30, 30); f.speed = num(v[5], 0, 40); f.mode = MODES[v[6]] || 'walk'; f.dance = num(v[7], 0, 5) | 0; f.flap = !!v[8]; }
    if (m.k === 'me') {
      const isNew = !f.name, sp = SPECIES[m.sp] ? m.sp : 'robin', st = cleanStyle(m.style), look = sp + JSON.stringify(st), name = txt(m.name, 12) || 'Bird'; f.pid = txt(m.pid, 12);
      if (look !== f.look) { f.bird?.dispose(); f.bird = new Bird(sp, st); scene.add(f.bird.root); f.look = look; f.sp = sp; f.style = st; if (f.tag) drop(f.tag); f.tag = null; }
      if (!f.tag || name !== f.name) { if (f.tag) drop(f.tag); f.tag = label(name); scene.add(f.tag); } f.name = name; f.job = JOBS.find(j => j.id === m.job)?.name || ''; f.rank = RANKS.some(r => r[1] === m.rank) ? m.rank : 'Fledgling';
      f.home = cleanNest(m.nest); f.nest.show(f.home, sp, st, name); f.fam = num(m.fam, 0, 6) | 0; family(f); f.trees = (Array.isArray(m.plants) ? m.plants : []).slice(0, 24).filter(Array.isArray).map(p => [num(p[0], -SIZE, SIZE), num(p[1], -SIZE, SIZE), num(p[2], 0, 9e15), num(p[3], 0, 3) | 0]); grow();
      if (f.pid && m.give && typeof m.give === 'object') { const g = {}; for (const P of PROJECTS) for (const k in P.need) { const v = num(m.give[P.id]?.[k], 0, 99) | 0; if (v) (g[P.id] = g[P.id] || {})[k] = Math.max(v, S.known[f.pid]?.[P.id]?.[k] || 0); } if (JSON.stringify(g) !== JSON.stringify(S.known[f.pid] || {})) { S.known[f.pid] = g; const ks = Object.keys(S.known); if (ks.length > 30) delete S.known[ks[0]]; dirty = 1; raise(); } }
      if (isNew) { toast(`${name} joined your flock!`); sfx.good(); net.send(profile()); hud(); } refresh();
    }
    if (m.k === 'gone' && Array.isArray(m.l)) for (const e of m.l.slice(0, 200)) { const it = Array.isArray(e) && byId.get(e[0]); if (it) it.taken = Math.max(it.taken, Date.now() - num(e[1], 0, 999) * 1000); }
    if (m.k === 'say') { const i = num(m.i, -1, CHIRPS.length - 1) | 0; f.sing = 1; if (i >= 0) says.set(id, { t: CHIRPS[i], until: clock + 3.5 }); call(f.sp, clamp(1.2 - f.p.distanceTo(me.p) / 60, .08, 1)); burst('note', f.p.clone().add(V3(0, 1.2, 0)), 4); }
    if (m.to !== net.id) return;
    if (m.k === 'love') { toast(`${f.name} preened your feathers`); burst('heart', headOf(me), 8); sfx.love(); S.tummy = Math.min(100, S.tummy + 4); touch(); }
    if (m.k === 'gift') { const g = GIFTS.find(x => x[0] === m.g); if (g) { g[3](1); toast(`${f.name} gave you ${g[1].toLowerCase()}!`); burst('star', headOf(me), 8); sfx.good(); touch(); } }
    if (m.k === 'build' && S.nest && NEED[m.w] && S.nest[m.w] < CAP[m.w]) { S.nest[m.w]++; toast(`${f.name} added ${STUFF[m.w].name.toLowerCase()} to your nest`); sfx.pick(); touch(); net.send(profile()); }
    if (m.k === 'feed' && S.nest) { feed(`${f.name} fed`); }
  },
}, query.get('relay')?.split(','));
const CAP = { twig: 14, moss: 8, fluff: 8 };
const GIFTS = [...Object.keys(FOOD).map(k => [k, FOOD[k].name, () => S.food[k] || 0, d => { S.food[k] = (S.food[k] || 0) + d; }]), ...['twig', 'moss', 'fluff'].map(k => [k, STUFF[k].name, () => S.bag[k], d => { S.bag[k] += d; }]), ...STONES.map((s, i) => ['s' + i, s.name, () => S.stones[i], d => { S.stones[i] += d; }])];
const headOf = o => V3(o.p.x, o.p.y + (o.bird?.height || 1) + .1, o.p.z), says = new Map();

// ---------- planted trees and town projects ----------
let grove = null; function grow() {
  if (grove) drop(grove); const m = new Mesher(), now = Date.now(); let n = 0;
  for (const [x, z, t, k] of [...S.plants, ...[...friends.values()].flatMap(f => f.trees)]) { const s = .25 + clamp((now - t) / 9e5, 0, 1) * 1, y = ground(x, z); stick(m, [x, y - .1, z], [x, y + 2.6 * s, z], .2 * s, '#7a5238'); for (let i = 0; i < 4; i++) m.add(G.blob, ['#4aa84c', '#f58fb2', '#e8b53a', '#3f9a7a'][k], { top: ['#a5dc62', '#ffd6e4', '#ffe58a', '#8bd0a0'][k], at: [x + Math.cos(i * 2.1) * .6 * s * (i ? 1 : 0), y + (2.7 + (i ? 0 : .7)) * s, z + Math.sin(i * 2.1) * .6 * s * (i ? 1 : 0)], s: 1.05 * s }); n++; }
  if (n) { grove = m.mesh(); scene.add(grove); } else grove = null;
} setInterval(grow, 30000);
const given = (P, k) => Object.entries({ ...S.known, me: S.give }).reduce((n, [, g]) => n + (g?.[P.id]?.[k] || 0), 0), done = P => Object.entries(P.need).every(([k, n]) => given(P, k) >= n), project = () => PROJECTS.find(P => !done(P));
let raised = null; function raise() { const was = raised; raised = PROJECTS.map(done); raised.forEach((d, i) => { world.builds[i].visible = d; if (was && d && !was[i]) { toast(`The town finished the ${PROJECTS[i].name.toLowerCase()}!`, 5000); sfx.good(); burst('star', V3(OAK[0], me.p.y + 3, OAK[1] + 12), 24, { spread: 6, up: 4 }); } }); }

// ---------- collectables ----------
const byId = new Map(world.items.map(i => [i.id, i])), stoneMesh = STONES.map((s, i) => new Mesher().add(G.rock, s.c, { top: '#' + new THREE.Color(s.c).lerp(new THREE.Color('#fff'), .35).getHexString(), s: i ? [.26, .24, .26] : [.3, .19, .24] }).geometry());
const respawn = i => i.type === 'stone' ? 240000 : 75000, stoneOf = it => { let r = hash(it.id, Math.floor(Date.now() / 1.2e6)) * STONES.reduce((n, s) => n + s.w, 0); return Math.max(0, STONES.findIndex(s => (r -= s.w) < 0)); };
const art = (() => {
  const g = f => { const m = new Mesher(); f(m); return m.geometry(); }, worm = g(m => { for (let i = 0; i < 7; i++) m.add(G.small, i === 2 ? '#ffb3a5' : '#f07f7f', { at: [Math.sin(i * .9) * .07, .02 + i * .075, 0], s: .068 }); });
  return {
    worm, seed: g(m => { for (let i = 0; i < 6; i++) m.add(G.small, i % 2 ? '#f1d9a0' : '#5b4636', { at: [Math.cos(i * 2.2) * .16, .05, Math.sin(i * 2.2) * .16], rot: [0, i, 0], s: [.06, .045, .11] }); }), berry: g(m => { for (let i = 0; i < 5; i++) m.add(G.small, i % 2 ? '#e5324f' : '#ff5470', { at: [Math.cos(i * 1.3) * .12, (i % 3) * .1, Math.sin(i * 1.3) * .12], s: .11 }); m.add(G.small, '#4d9e45', { at: [0, .27, 0], s: [.14, .03, .07] }); }),
    bug: g(m => { m.add(G.small, '#2fb7c9', { s: [.045, .045, .3] }); m.add(G.small, '#17707e', { at: [0, .01, .27], s: .07 }); for (const x of [1, -1]) for (const z of [.12, -.03]) m.add(G.small, '#e6fbff', { at: [x * .24, .03, z], rot: [0, x * .2, 0], s: [.22, .01, .055] }); }),
    fish: g(m => { m.add(G.ball, '#ff9a3c', { s: [.11, .19, .34], top: '#ffd06a' }); m.add(G.cone, '#ff7b2e', { at: [0, 0, -.4], rot: [Math.PI / 2, 0, 0], s: [.035, .24, .19] }); m.add(G.cone, '#ff7b2e', { at: [0, .2, -.03], s: [.03, .16, .13] }); for (const x of [1, -1]) m.add(G.small, '#221a22', { at: [x * .085, .05, .2], s: .035 }); }),
    nectar: g(m => { m.add(G.ball, '#ffb400', { at: [0, .16, 0], s: [.11, .13, .11], top: '#fff0a0' }); }), twig: g(m => { stick(m, [-.36, .05, 0], [.36, .09, .05], .04, '#8d5c33'); stick(m, [.05, .07, .02], [.25, .12, .26], .028, '#8d5c33'); stick(m, [-.3, .05, .16], [.22, .06, -.18], .035, '#ab7646'); }),
    moss: g(m => { for (let i = 0; i < 5; i++) m.add(G.blob, i % 2 ? '#4f8f3d' : '#79b74f', { at: [Math.cos(i * 1.3) * .17, .06, Math.sin(i * 1.3) * .17], s: [.16, .1, .16] }); }), fluff: g(m => { for (let i = 0; i < 5; i++) m.add(G.small, i % 2 ? '#ffffff' : '#efe4f2', { at: [(i - 2) * .1, .1 + Math.abs(i - 2) * .03, 0], rot: [0, 0, .5], s: [.08, .025, .13 - Math.abs(i - 2) * .02] }); }),
  };
})();
const ringG = new THREE.RingGeometry(.42, .52, 24).rotateX(-Math.PI / 2), target = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .95, depthTest: false })); target.renderOrder = 4; target.visible = false; scene.add(target);
function showItems(t) {
  const now = Date.now(); for (const it of world.items) {
    const near = (it.x - me.p.x) ** 2 + (it.z - me.p.z) ** 2 < 5600; let on = near && now - it.taken > respawn(it); if (on && it.type === 'bug' && world.night > .6) on = it.id % 2; if (!on) { if (it.o) { it.o.removeFromParent(); it.o = null; } continue; }
    if (!it.o) { it.o = new THREE.Mesh(it.type === 'stone' ? stoneMesh[it.kind = stoneOf(it)] : art[it.type], SOFT); it.o.castShadow = it.type !== 'nectar'; it.o.rotation.y = it.ph; it.o.scale.setScalar(it.type === 'stone' ? 1.1 : 1.25); it.o.position.set(it.x, it.y, it.z); scene.add(it.o); }
    const o = it.o; if (it.type === 'worm') { o.rotation.z = Math.sin(t * 4 + it.ph) * .35; o.position.y = it.y - .15 + Math.sin(t * 1.5 + it.ph) * .06 + (it.tug || 0) * .12; o.scale.y = 1.25 + (it.tug || 0) * .35; }
    if (it.type === 'bug') { const a = t * .7 + it.ph; o.position.set(it.x + Math.cos(a) * 2, it.y + Math.sin(t * 2.3 + it.ph) * .4, it.z + Math.sin(a * 1.3) * 2); o.rotation.y = -a; o.scale.x = 1.2 + Math.sin(t * 60) * .3; }
    if (it.type === 'fish') { const a = t * .5 + it.ph; o.position.set(it.x + Math.cos(a) * 1.6, it.y, it.z + Math.sin(a) * 1.6); o.rotation.y = -a; o.rotation.z = Math.sin(t * 7 + it.ph) * .12; }
    if (it.type === 'nectar') o.scale.setScalar(1.1 + Math.sin(t * 3 + it.ph) * .15);
  }
}
const earn = (seeds, xp = 0) => { const r = rank(); S.seeds += seeds; S.xp += xp; if (rank() !== r) { toast(`You are now a ${rank()}!`, 4500); sfx.good(); burst('star', headOf(me), 16); } }, rank = () => RANKS.filter(r => S.xp >= r[0]).pop()[1];
function eat(k) { const f = FOOD[k], fav = SP().likes.includes(k); S.tummy = Math.min(100, S.tummy + f.fill * (fav ? 1.6 : 1)); sfx.eat(); if (fav) burst('heart', headOf(me), 4); return fav; }
function take(it) {
  if (!it.o) return; if (it.type === 'worm' && (it.tug = (it.tug || 0) + 1) < 3) { sfx.tug(); me.bird.head.rotation.x = 1; return; } it.tug = 0; const pos = it.o.position.clone();
  it.taken = Date.now(); it.o.removeFromParent(); it.o = null; net.send({ k: 'gone', l: [[it.id, 0]] }, { sure: true }); burst(it.u ? 'drop' : 'star', pos, 5, { size: .22 });
  if (FOOD[it.type]) { const n = FOOD[it.type].name; if (S.tummy < 70) toast(eat(it.type) ? `${n}, your favourite! Yum` : `Ate: ${n.toLowerCase()}`, 1800); else { S.food[it.type] = (S.food[it.type] || 0) + 1; sfx.pick(); toast(`${n} saved in your pouch`, 1800); } if (it.type === 'worm') { step('worm'); work('worms'); } if (it.type === 'fish') work('fisher'); }
  else if (it.type === 'stone') { const s = STONES[it.kind], isNew = !S.stones[it.kind]; S.stones[it.kind]++; sfx.pick(); if (isNew) sfx.good(); toast(isNew ? `New stone: ${s.name}! ${s.note}` : s.name, isNew ? 4500 : 1800); work('stones'); }
  else { S.bag[it.type]++; sfx.pick(); toast(`${STUFF[it.type].name}: ${S.bag[it.type]}`, 1500); if (it.type === 'twig') step('twig'); } touch();
}

// ---------- first-day guide ----------
const STEPS = [
  { id: 'fly', t: 'Hold the yellow button to fly' }, { id: 'perch', t: 'Sit on a branch of the Grand Oak', at: () => V3(OAK[0], 11, OAK[1] + 8) }, { id: 'worm', t: 'Find a worm and tug it 3 times', at: () => nearest('worm') }, { id: 'talk', t: 'Say hello to Bertie at the job stump', at: () => folk[2].p },
  { id: 'twig', t: 'Gather 3 twigs for a nest', n: 3, at: () => nearest('twig') }, { id: 'nest', t: 'Start a nest on a branch you like' }, { id: 'dance', t: 'Dance in the ring with Rio', at: () => V3(RING[0], ground(...RING) + 1, RING[1]) },
];
let stepN = 0; function step(id) { const s = STEPS[S.step]; if (!s || s.id !== id || s.n && ++stepN < s.n) return; S.step++; stepN = 0; earn(3, 1); sfx.ring(); if (!STEPS[S.step]) toast('You know the basics now. The island is yours!', 4500); dirty = 1; hud(); }
function nearest(type) { let b = null, d = 1e9; const now = Date.now(); for (const i of world.items) if (i.type === type && now - i.taken > respawn(i)) { const q = (i.x - me.p.x) ** 2 + (i.z - me.p.z) ** 2; if (q < d) { d = q; b = i; } } return b && V3(b.x, b.y + .6, b.z); }

// ---------- jobs ----------
let rings = []; function setRings() { rings.forEach(r => r.removeFromParent()); rings = []; if (S.job?.id !== 'patrol') return; const r = rng(S.job.seed); for (let i = 0; i < 6; i++) { const a = r() * 6.28 / 6 + i * 1.05, d = 45 + r() * 38, x = Math.cos(a) * d, z = -10 + Math.sin(a) * d, o = new THREE.Mesh(new THREE.TorusGeometry(2.6, .32, 8, 28), new THREE.MeshLambertMaterial({ color: '#ffd23f', emissive: '#ff9a1f', emissiveIntensity: .5 })); o.position.set(x, Math.max(ground(x, z), 0) + 15 + r() * 10, z); o.userData.i = i; rings.push(o); scene.add(o); } }
function startJob(id) { const o = FOLK.filter(f => f.id !== 'bertie'); S.job = { id, n: 0, to: id === 'mail' ? pick(o).id : '', seed: rnd(1e6) }; setRings(); shut(); toast(id === 'mail' ? `A letter for ${FOLK.find(f => f.id === S.job.to).name}. Off you go!` : JOBS.find(j => j.id === id).text); sfx.pick(); touch(); net.send(profile()); }
function work(id, n = 1) { const j = S.job; if (!j || j.id !== id) return; const J = JOBS.find(x => x.id === id); j.n += n; if (j.n >= J.need) { S.job = null; setRings(); earn(J.pay, 3); toast(`Job done! You earned ${J.pay} seeds`, 4000); sfx.good(); burst('star', headOf(me), 14); net.send(profile()); } dirty = 1; hud(); }

// ---------- townsfolk ----------
const folk = FOLK.map((f, i) => { const y = Math.max(ground(...f.at), 0), b = new Bird(f.sp, f.style), p = V3(f.at[0], y, f.at[1]), tag = label(f.name, { size: 38 }); b.root.position.copy(p); tag.position.set(p.x, p.y + b.height + .55, p.z); scene.add(b.root, tag); return { ...f, b, p, bird: b, yaw: hash(i, 4) * 6, tag, line: 0, dance: 0 }; });
const love = (f, n) => { const was = heartsOf(f); S.friends[f.id] = Math.min(20, (S.friends[f.id] || 0) + n); if (heartsOf(f) > was) { burst('heart', headOf(f), 10); sfx.love(); earn(2, 1); } }, heartsOf = f => Math.floor((S.friends[f.id] || 0) / 4);
function talk(f) {
  step('talk'); const mail = S.job?.id === 'mail' && S.job.to === f.id; if (mail) { work('mail'); love(f, 2); f.now = 'A letter, for me? You are the best mail carrier we have.'; } else f.now = f.lines[f.line++ % f.lines.length]; love(f, 1); call(f.sp, .7); f.sing = .8;
  sheet('talk', f.name, () => [h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center' } }, hearts(heartsOf(f)), h('span.dim', SPECIES[f.sp].name)), h('p', { style: { fontSize: '19px', margin: '10px 0 14px' } }, f.now), h('div.wrap',
    h('button.btn.small', { onclick: () => { f.now = f.lines[f.line++ % f.lines.length]; call(f.sp, .6); f.sing = .8; refresh(); } }, 'Chat'),
    f.id === 'bertie' && h('button.btn.small.gold', { onclick: () => { shut(); jobs(); } }, 'See jobs'), f.id === 'poppy' && h('button.btn.small.gold', { onclick: () => { shut(); styles(); } }, 'New look'), f.id === 'mayor' && h('button.btn.small.gold', { onclick: () => { shut(); town(); } }, 'Town projects'),
    h('button.btn.small.alt', { onclick: () => { const any = GIFTS.filter(g => f.likes === 'stone' ? g[0][0] === 's' && +g[0].slice(1) >= 0 && g[2]() : g[0] === f.likes && g[2]()); if (!any.length) f.now = `I would love ${f.likes === 'stone' ? 'a pretty stone' : (FOOD[f.likes] || STUFF[f.likes]).name.toLowerCase()} if you ever find some.`; else { any[0][3](-1); f.now = 'Oh, for me? My favourite! Thank you.'; love(f, 4); burst('heart', headOf(f), 6); sfx.love(); dirty = 1; hud(); } refresh(); } }, 'Give a gift'))]);
}

// ---------- nest life ----------
function startNest() { const q = me.perch, y = q ? q.y - .05 : ground(me.p.x, me.p.z); S.bag.twig--; S.nest = { x: +me.p.x.toFixed(2), y: +y.toFixed(2), z: +me.p.z.toFixed(2), twig: 1, moss: 0, fluff: 0, eggs: 0, warm: 0, chicks: [] }; step('nest'); toast('You started a nest! Add twigs, moss and soft feathers', 4500); nestChanged(); }
const nestChanged = () => { myNest.show(S.nest, S.sp, S.style, S.name, true); touch(); net.send(profile()); };
const inNest = (o, n) => n && Math.hypot(o.p.x - n.x, o.p.z - n.z) < 1.1 && Math.abs(o.p.y - n.y) < 1.2;
function stuff(n, mine, f) { const k = ['twig', 'moss', 'fluff'].sort((a, b) => n[a] / NEED[a] - n[b] / NEED[b]).find(k => S.bag[k] > 0 && n[k] < (mine && built(n) ? CAP : NEED)[k]); return k && { t: `Add ${STUFF[k].name.toLowerCase()}`, go: () => { S.bag[k]--; sfx.pick(); burst('star', V3(n.x, n.y + .3, n.z), 4, { size: .2 }); if (mine) { S.nest[k]++; if (built(S.nest) && !S.nest.was) { S.nest.was = 1; earn(5, 3); toast('Your nest is finished! It is cosy enough for eggs', 4500); sfx.good(); } nestChanged(); } else { n[k]++; f.nest.show(n, f.sp, f.style, f.name); net.send({ k: 'build', to: f.id, w: k }, { sure: true }); touch(); } } }; }
function lay() { S.nest.eggs = SP().eggs[1]; S.nest.warm = 0; sfx.love(); burst('heart', headOf(me), 8); toast('Sit on the eggs to keep them warm. A friend can take a turn'); nestChanged(); }
function feed(who) { const c = S.nest?.chicks.filter(c => c.fed < 4).sort((a, b) => a.fed - b.fed)[0]; if (!c) return; c.fed++; sfx.eat(); burst('heart', V3(S.nest.x, S.nest.y + .8, S.nest.z), 5); toast(`${who} ${c.n}`); if (S.nest.chicks.every(c => c.fed >= 4)) { S.fam.push(...S.nest.chicks.map(c => c.n)); while (S.fam.length > 5) { S.fam.shift(); S.grown++; } S.nest.chicks = []; family(me); earn(10, 5); toast('Your chicks learned to fly! They will follow you now', 5000); sfx.good(); } nestChanged(); }
const snack = () => Object.keys(FOOD).filter(k => S.food[k] > 0).sort((a, b) => SP().likes.includes(b) - SP().likes.includes(a))[0];
function warmth(dt) {
  const n = S.nest; if (!n?.eggs) return; const sit = [me, ...friends.values()].filter(o => inNest(o, n)); if (!sit.length) return; const b = Math.floor(n.warm / 20); n.warm += dt * 2.6 * sit.length; if (Math.floor(n.warm / 20) > b) { burst('heart', V3(n.x, n.y + 1, n.z), 3); dirty = 1; }
  if (n.warm >= 100) { const names = [...CHICKS].sort(() => Math.random() - .5); n.chicks = Array.from({ length: n.eggs }, (_, i) => ({ n: names[i], fed: 0 })); n.eggs = 0; n.warm = 0; sfx.crack(); setTimeout(sfx.good, 450); burst('star', V3(n.x, n.y + .6, n.z), 16); toast(`Hello, ${n.chicks.map(c => c.n).join(', ')}! Bring them food`, 6000); nestChanged(); }
}

// ---------- panels ----------
const close = f => (...a) => { shut(); f(...a); };
function pouch() { sheet('bag', 'Pouch', () => { const fs = Object.keys(FOOD).filter(k => S.food[k]); return [h('h3', 'Food'), fs.length ? h('div.wrap', fs.map(k => h('button.chip', { onclick: () => { S.food[k]--; const fav = eat(k); toast(fav ? 'Your favourite!' : 'Yum'); touch(); } }, FOOD[k].name, h('small', `${S.food[k]} · eat`)))) : h('p.dim', 'Nothing saved yet. Food you find when you are full goes in here.'), h('p.dim', h('small', `${SP().name}s love ${SP().likes.map(k => FOOD[k].name.toLowerCase()).join(' and ')}.`)), h('h3', 'For building'), h('div.wrap', ['twig', 'moss', 'fluff'].map(k => h('span.chip', { style: { display: 'inline-flex', alignItems: 'center' } }, STUFF[k].name, h('small', S.bag[k])))), h('h3', `Stone collection, ${S.stones.filter(Boolean).length} of ${STONES.length}`), h('div.gems', STONES.map((s, i) => h(S.stones[i] ? 'div.gem' : 'div.gem.no', h('i', { style: { background: `linear-gradient(135deg,#fff8,transparent 55%),${s.c}` } }), S.stones[i] ? s.name : 'Not found', S.stones[i] ? h('div', { style: { fontWeight: 600 } }, S.stones[i]) : null))), S.stones.some(n => n > 1) && h('button.btn.small.gold', { style: { marginTop: '14px' }, onclick: () => { let v = 0; S.stones = S.stones.map((n, i) => { if (n > 1) { v += (n - 1) * STONES[i].v; return 1; } return n; }); earn(v); toast(`Sold your spares for ${v} seeds`); sfx.good(); touch(); } }, 'Sell spare stones')]; }); }
function nestPanel() {
  sheet('nest', 'Nest and family', () => { const n = S.nest, out = []; if (!n) out.push(h('p', 'You have no nest yet. Pick up a twig, sit on a branch or stand somewhere you like, then press "Start a nest".')); else {
    if (!built(n)) out.push(h('p', 'Bring these to your nest:'), Object.keys(NEED).map(k => h('div', h('span', `${STUFF[k].name}: ${Math.min(n[k], NEED[k])} of ${NEED[k]}`), bar(n[k] / NEED[k] * 100)))); else if (n.eggs) out.push(h('p', `${n.eggs} ${n.eggs > 1 ? 'eggs' : 'egg'}. Sit in the nest to keep ${n.eggs > 1 ? 'them' : 'it'} warm.`), bar(n.warm)); else if (n.chicks.length) out.push(h('p', 'Hungry chicks! Each one needs 4 meals before it can fly.'), n.chicks.map(c => h('div', h('span', c.n), bar(c.fed * 25)))); else out.push(h('p', 'Your nest is finished and cosy. You can lay eggs whenever you like.'));
    out.push(h('div.wrap', { style: { marginTop: '12px' } }, h('button.btn.small', { onclick: close(() => warp(V3(n.x, n.y + .1, n.z), true)) }, 'Fly home'), !n.eggs && !n.chicks.length && h('button.btn.small.alt', { onclick: () => { S.bag.twig += n.twig; S.bag.moss += n.moss; S.bag.fluff += n.fluff; S.nest = null; toast('You took the nest apart and kept every piece'); nestChanged(); } }, 'Move nest'))); }
    if (S.fam.length) out.push(h('h3', 'Your family'), h('div.wrap', S.fam.map(n => h('span.chip', { style: { display: 'inline-flex', alignItems: 'center' } }, n)))); if (S.grown) out.push(h('p.dim', `${S.grown} more ${S.grown > 1 ? 'have' : 'has'} grown up and moved away.`)); out.push(h('h3', 'In the wild'), h('p', `${SP().nest}.`)); return out; });
}
const parts = [['body', 'Body'], ['head', 'Head'], ['wing', 'Wings'], ['tail', 'Tail'], ['crestC', 'Hairdo colour']]; let part = 'body';
function styles() {
  if (me.mode === 'under' || me.mode === 'fly') { toast('Land somewhere first'); return; } const set = (k, v) => { if (v == null) delete S.style[k]; else S.style[k] = v; dress(); burst('star', headOf(me), 5, { size: .22 }); sfx.tap(); touch(); clearTimeout(set.t); set.t = setTimeout(() => net.send(profile()), 250); };
  sheet('style', 'Feathers and hair', () => [h('h3', 'Hairdo'), h('div.wrap', CRESTS.map(([k, n]) => h('button.chip' + ((S.style.crest || 'own') === k ? '.on' : ''), { onclick: () => set('crest', k) }, n))), h('h3', 'Feather dye'), h('div.wrap', parts.map(([k, n]) => h('button.chip' + (part === k ? '.on' : ''), { onclick: () => { part = k; refresh(); } }, n))), h('div.wrap', { style: { marginTop: '12px' } }, DYES.map(c => h('button.sw' + ((S.style[part] || null) === c ? '.on' : ''), { ariaLabel: c ? 'Colour ' + c : 'Natural colour', onclick: () => set(part, c), style: { background: c || 'conic-gradient(#5d5a5c,#e0662b,#4a86d8,#f7779a,#5d5a5c)' } }))), h('h3', 'Things to wear'), h('div.wrap', HATS.map(([k, n, cost]) => { const own = S.hats.includes(k); return h('button.chip' + ((S.style.hat || 'none') === k ? '.on' : ''), { onclick: () => { if (!own) { if (S.seeds < cost) return toast(`That costs ${cost} seeds. Jobs pay well!`); S.seeds -= cost; S.hats.push(k); sfx.good(); } set('hat', k); } }, n, !own && h('small', `${cost} seeds`)); }))]);
}
function jobs() { sheet('jobs', 'Bird jobs', () => [S.job ? h('p', { style: { fontWeight: 600 } }, jobText()) : h('p', `You are a ${rank()}. Every job helps the town, and earns seeds and respect.`), JOBS.map(j => h('div.row', h('div', j.name, h('small', j.text)), S.job?.id === j.id ? h('button.btn.small.alt', { onclick: () => { S.job = null; setRings(); touch(); } }, 'Stop') : h('button.btn.small', { onclick: () => startJob(j.id) }, `${j.pay} seeds`))), h('h3', 'Standing in the town'), h('div', RANKS.map(([x, n]) => h('div.row', h('div', n), S.xp >= x ? 'Reached' : `${x - S.xp} to go`)))]); }
const jobText = () => { const j = S.job, J = JOBS.find(x => x.id === j.id); return j.id === 'mail' ? `Bring the letter to ${FOLK.find(f => f.id === j.to)?.name}` : `${J.name}: ${Math.floor(j.n)} of ${J.need}`; };
function town() { sheet('town', 'Town projects', () => [h('p', 'Everyone in the flock can add to these. Finished ones appear by the Grand Oak.'), PROJECTS.map((P, i) => { const d = done(P), open = !d && project() === P; return h('div.row', { style: { display: 'block' } }, h('div', { style: { fontWeight: 600 } }, P.name, d ? h('small', 'Built') : !open && h('small', 'Next up')), !d && Object.entries(P.need).map(([k, n]) => { const have = k === 'stone' ? S.stones.reduce((a, b) => a + b, 0) : S.bag[k], g = given(P, k); return h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center', margin: '6px 0' } }, h('div', { style: { flex: 1 } }, `${STUFF[k].name}: ${Math.min(g, n)} of ${n}`, bar(g / n * 100)), open && g < n && h('button.btn.small', { disabled: !have, onclick: () => { if (k === 'stone') { const i = S.stones.findIndex((c, i) => c > 1) >= 0 ? S.stones.findIndex(c => c > 1) : S.stones.findIndex(Boolean); S.stones[i]--; } else S.bag[k]--; (S.give[P.id] = S.give[P.id] || {})[k] = (S.give[P.id][k] || 0) + 1; earn(1, 0); sfx.pick(); raise(); touch(); net.send(profile()); } }, 'Give 1')); })); })]); }
const inviteUrl = () => location.origin + location.pathname + '#' + net.code;
function flock() {
  sheet('flock', 'Your flock', () => { const out = []; if (!net.code) out.push(h('p', 'Play with someone on another phone. Start a flock and send them the link.'), h('div.wrap', h('button.btn', { onclick: () => { start(newCode()); refresh(); } }, 'Start a flock')), h('h3', 'Or join one'), h('div', { style: { display: 'flex', gap: '10px' } }, h('input', { id: 'code', placeholder: 'Flock code', autocomplete: 'off', maxLength: 9 }), h('button.btn.small', { onclick: () => { const c = cleanCode($('code').value); if (c.length < 8) return toast('A flock code has 8 letters and numbers'); start(c); refresh(); } }, 'Join')));
    else { out.push(h('p', net.online ? friends.size ? `${friends.size + 1} birds in your flock` : 'Waiting for someone to join. Send them this link:' : 'Connecting…'), h('div.code', net.code), h('div.wrap', { style: { margin: '12px 0' } }, h('button.btn', { onclick: invite }, 'Send the invite'), h('button.btn.alt', { onclick: () => { net.leave(); S.code = ''; history.replaceState(null, '', location.pathname + location.search); touch(); } }, 'Leave')));
      for (const f of friends.values()) if (f.name) out.push(h('div.row', h('div', f.name, h('small', [f.rank, SPECIES[f.sp].name, f.job].filter(Boolean).join(', '))), h('button.btn.small', { onclick: close(() => warp(f.to.clone().add(V3(1, .3, 1)))) }, 'Fly there'))); }
    out.push(h('h3', 'Neighbours'), folk.map(f => h('div.row', h('div', f.name, h('small', SPECIES[f.sp].name)), hearts(heartsOf(f)))), h('h3', 'Options'), h('div.wrap', h('button.btn.small.alt', { onclick: close(town) }, 'Town projects'), h('button.btn.small.alt', { onclick: () => { S.quiet = !S.quiet; mute(S.quiet); touch(); } }, S.quiet ? 'Turn sound on' : 'Turn sound off'), h('button.btn.small.alt', { onclick: close(intro) }, 'Change bird'))); return out; });
}
async function invite() { const url = inviteUrl(), text = `Come and be a bird with me! ${url}`; try { if (navigator.share) return await navigator.share({ title: 'Featherwick', text: 'Come and be a bird with me!', url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); toast('Invite copied. Paste it in a message'); } catch { toast(`Your flock code is ${net.code}`, 6000); } }
function start(code) { S.code = code; dirty = 1; history.replaceState(null, '', '#' + code); net.join(code); clearTimeout(start.t); start.t = setTimeout(() => { if (net.code && !net.online) toast('Can\'t reach other phones from here. You can still play by yourself', 6000); }, 13000); }
function giftPanel(f) { sheet('gift', `Give ${f.name} a gift`, () => { const g = GIFTS.filter(g => g[2]() > 0); return g.length ? h('div.wrap', g.map(x => h('button.chip', { onclick: () => { if (x[2]() < 1) return; x[3](-1); net.send({ k: 'gift', to: f.id, g: x[0] }, { sure: true }); toast(`You gave ${f.name} ${x[1].toLowerCase()}`); burst('heart', headOf(f), 6); sfx.love(); touch(); } }, x[1], h('small', x[2]())))) : h('p', 'Your pouch is empty. Find something nice first.'); }); }
function warp(p, home) { burst('puff', me.p, 10, { size: .6 }); me.p.copy(p); me.v.set(0, 0, 0); me.dance = 0; me.perch = null; if (home) sit({ x: p.x, y: p.y, z: p.z, yaw: me.yaw }); else me.mode = p.y > Math.max(0, ground(p.x, p.z)) + .5 ? 'fly' : 'walk'; burst('puff', me.p, 10, { size: .6 }); sfx.flap(1); }

// ---------- heads-up display ----------
const nav = [['bag', 'Pouch', pouch], ['nest', 'Nest', nestPanel], ['brush', 'Style', styles], ['job', 'Jobs', jobs], ['flock', 'Flock', flock]].map(([i, n, f]) => { const b = h('button', { ariaLabel: n, icon: i, onclick: () => { sfx.tap(); f(); } }); $('menu').append(b); return b; });
function hud() { $('who').textContent = S.name; $('purse').innerHTML = icon('seed'); $('purse').append(String(S.seeds)); $('tummy').firstChild.style.width = S.tummy + '%'; $('tummy').classList.toggle('low', S.tummy < 25); const s = STEPS[S.step], g = $('goal'), t = S.job ? jobText() : s && playing ? s.t + (s.n ? ` (${stepN})` : '') : ''; g.hidden = !t; if (g.textContent !== t) g.textContent = t; nav[4].querySelector('b')?.remove(); if (friends.size) nav[4].append(h('b', friends.size + 1)); }
$('shut').innerHTML = icon('x'); $('shut').onclick = shut; $('flap').innerHTML = icon('up') + '<span>Flap</span>'; $('dive').innerHTML = icon('down'); $('dance').innerHTML = icon('note'); $('chirp').innerHTML = icon('chirp');
let fanFor = ''; function fan(kind, list) { const f = $('fan'); if (fanFor === kind) { f.hidden = true; fanFor = ''; return; } fanFor = kind; f.replaceChildren(...list); f.hidden = false; } const shutFan = () => { $('fan').hidden = true; fanFor = ''; };
$('chirp').onclick = () => { sfx.tap(); fan('chirp', [h('button', { onclick: () => say(-1) }, 'Sing'), ...CHIRPS.map((c, i) => h('button', { onclick: () => say(i) }, c))]); };
$('dance').onclick = () => { sfx.tap(); fan('dance', DANCES.map((d, i) => h('button', { onclick: () => { shutFan(); if (me.mode === 'fly' || me.mode === 'under' || me.mode === 'swim') return toast('Land first, then dance'); me.dance = i + 1; toast(d.note); wakeAudio(); } }, d.name))); };
function say(i) { shutFan(); me.sing = 1; call(S.sp); burst('note', headOf(me), 5); if (i >= 0) says.set('me', { t: CHIRPS[i], until: clock + 3.5 }); net.send({ k: 'say', i }, { sure: true }); for (const f of folk) if (f.p.distanceTo(me.p) < 9) { f.sing = 1; setTimeout(() => { call(f.sp, .35); burst('note', headOf(f), 3); }, 500 + Math.random() * 500); } if (dawn() && Math.hypot(me.p.x - OAK[0], me.p.z - OAK[1]) < 20 && Date.now() - S.dawn > 3e5) { S.dawn = Date.now(); earn(10, 2); toast('You sang in the dawn chorus! 10 seeds', 4500); sfx.good(); folk.forEach(f => burst('note', headOf(f), 4)); touch(); } }
const dawn = () => world.day < .075 || world.day > .975; let wasDawn = true;

// ---------- context actions ----------
let acts = []; function findActs() {
  const out = [], P = me.p, now = Date.now(), add = (t, go, pr) => out.push({ t, go, pr }); let best = null, bd = 9; target.visible = false;
  for (const it of world.items) if (it.o) { const o = it.o.position, d = Math.hypot(o.x - P.x, (o.y - P.y - .3) * .8, o.z - P.z), R = it.type === 'bug' ? 3.6 : it.type === 'fish' || it.u ? 3 : 2.5; if (d < R && d < bd && (!it.u || me.mode === 'under' || me.mode === 'swim')) { bd = d; best = it; } }
  if (best && !best.o) best = null; if (best) { target.visible = true; target.position.copy(best.o.position); target.position.y += best.u || best.type === 'bug' ? 0 : .05; const n = (FOOD[best.type] || STUFF[best.type]).name.toLowerCase(); add(best.type === 'worm' ? `Tug worm ${(best.tug || 0) + 1}/3` : best.type === 'nectar' ? 'Sip nectar' : best.type === 'bug' ? 'Catch dragonfly' : best.type === 'fish' ? 'Catch fish' : best.type === 'stone' ? 'Pick up stone' : `Pick up ${n}`, () => take(best), 1); }
  if (me.mode !== 'under') {
    const n = S.nest, mineNear = n && Math.hypot(P.x - n.x, P.z - n.z) < 2.6 && Math.abs(P.y - n.y) < 2.5;
    if (mineNear) { const s = stuff(n, true); if (n.chicks.length && snack()) add('Feed chicks', () => { const k = snack(); if (!k) return; S.food[k]--; feed('You fed'); }, 0); if (s) add(s.t, s.go, built(n) ? 3.5 : .5); if (built(n) && !n.eggs && !n.chicks.length) add('Lay eggs', lay, .6); if (!inNest(me, n)) add(n.eggs ? 'Sit on eggs' : 'Sit in nest', () => sit({ x: n.x, y: n.y + .1, z: n.z, yaw: me.yaw }), .7); }
    for (const f of friends.values()) { if (!f.name) continue; const d = f.p.distanceTo(P), H = f.home; if (H && Math.hypot(P.x - H.x, P.z - H.z) < 2.6 && Math.abs(P.y - H.y) < 2.5) { const s = stuff(H, false, f); if (s) add(s.t, s.go, .8); if (H.chicks.some(c => c.fed < 4) && snack()) add('Feed chicks', () => { const k = snack(); if (!k) return; S.food[k]--; net.send({ k: 'feed', to: f.id }, { sure: true }); toast(`You fed ${f.name}'s chicks`); sfx.eat(); burst('heart', V3(H.x, H.y + .8, H.z), 5); touch(); }, .7); if (H.eggs && !inNest(me, H)) add('Warm the eggs', () => sit({ x: H.x, y: H.y + .1, z: H.z, yaw: me.yaw }), .75); } if (d < 3.4) { add(`Preen ${f.name}`, () => { net.send({ k: 'love', to: f.id }, { sure: true }); burst('heart', headOf(f), 8); sfx.love(); }, 2); add('Give a gift', () => giftPanel(f), 2.5); } }
    for (const f of folk) if (f.p.distanceTo(P) < 4) add(S.job?.id === 'mail' && S.job.to === f.id ? 'Deliver letter' : `Talk to ${f.name}`, () => talk(f), S.job?.to === f.id ? .1 : 1.5);
    if (Math.hypot(P.x - STUMP[0], P.z - STUMP[1]) < 3 && me.mode !== 'fly') add('See jobs', jobs, 1.6);
    if (inBath(P.x, P.z) < 3.4 && me.mode === 'walk' && me.gleam < 1) add('Splash in the pool', () => { me.gleam = 60; sfx.splash(); burst('drop', me.p, 16, { up: 3, fall: 6, spread: 1.4 }); toast('Sparkling clean! You fly faster for a minute'); }, 1.4);
    if (me.mode === 'walk' && S.job?.id === 'plant' && ground(P.x, P.z) > 1.4 && Math.hypot(P.x, P.z + 34) > 16) add('Plant a seed', () => { S.plants.push([+P.x.toFixed(1), +P.z.toFixed(1), Date.now(), rnd(4)]); if (S.plants.length > 24) S.plants.shift(); sfx.pick(); grow(); work('plant'); net.send(profile()); }, .3);
    if (!S.nest && S.bag.twig && (me.mode === 'perch' || me.mode === 'walk' && ground(P.x, P.z) > .6)) add('Start a nest', startNest, me.mode === 'perch' ? 1.2 : 3);
    if (me.mode !== 'perch') { let b = null, d0 = 6.5; for (const q of world.perches) { const dy = q.y - P.y; if (Math.abs(dy) > 5) continue; const d = Math.hypot(q.x - P.x, dy, q.z - P.z); if (d < d0) { d0 = d; b = q; } } if (b) add('Sit here', () => sit(b), me.mode === 'fly' ? 1.3 : 2.8); }
  } if (S.tummy < 40 && snack()) add('Eat a snack', () => { const k = snack(); if (!k) return; S.food[k]--; eat(k); touch(); }, 1.1);
  out.sort((a, b) => a.pr - b.pr); acts = out.slice(0, 3); const box = $('acts'); acts.forEach((a, i) => { let b = box.children[i]; if (!b) { b = h('button'); b.onclick = () => { wakeAudio(); acts[i]?.go(); findActs(); }; box.append(b); } if (b.textContent !== a.t) b.textContent = a.t; }); while (box.children.length > acts.length) box.lastChild.remove(); box.hidden = !!fanFor;
}
function sit(q) { me.goal = q; me.perch = null; me.mode = 'fly'; me.v.set(0, 1, 0); me.goalT = 0; }

// ---------- input ----------
const keys = new Set(), look = { id: null }, joy = { id: null, x: 0, y: 0 }, base = $('stick'), knob = base.firstChild;
canvas.addEventListener('pointerdown', e => { wakeAudio(); if (!playing) return; shutFan(); if (opened() && opened() !== 'style') shut(); const left = e.pointerType === 'mouse' ? false : e.clientX < innerWidth * .48; if (left && joy.id === null) { joy.id = e.pointerId; joy.cx = clamp(e.clientX, 74, innerWidth); joy.cy = clamp(e.clientY, 74, innerHeight - 74); Object.assign(base.style, { left: joy.cx - 62 + 'px', top: joy.cy - 62 + 'px', bottom: 'auto' }); moveJoy(e); } else if (look.id === null) Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch { } });
function moveJoy(e) { let x = (e.clientX - joy.cx) / 48, y = (e.clientY - joy.cy) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = -y; knob.style.transform = `translate(${x * 40}px,${y * 40}px)`; }
canvas.addEventListener('pointermove', e => { if (e.pointerId === joy.id) moveJoy(e); else if (e.pointerId === look.id) { camYaw -= (e.clientX - look.x) * .006; camPitch = clamp(camPitch + (e.clientY - look.y) * .004, -.5, 1.2); look.x = e.clientX; look.y = e.clientY; look.t = clock; } });
const endPtr = e => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; base.removeAttribute('style'); } if (e.pointerId === look.id) look.id = null; }; for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, endPtr);
const hold = (b, k) => { const el = $(b); el.addEventListener('pointerdown', e => { e.preventDefault(); wakeAudio(); try { el.setPointerCapture(e.pointerId); } catch { } me[k] = true; el.classList.add('on'); if (k === 'flap') flapNow(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, () => { me[k] = false; el.classList.remove('on'); }); }; hold('flap', 'flap'); hold('dive', 'dive');
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || !playing) return; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { wakeAudio(); me.flap = true; flapNow(); } } else if (e.code === 'ShiftLeft') me.dive = true; else if (e.code === 'KeyE' && !e.repeat) $('acts').children[0]?.click(); else if (e.code === 'Escape') { shut(); shutFan(); } else keys.add(e.code); });
addEventListener('keyup', e => { if (e.code === 'Space') me.flap = false; if (e.code === 'ShiftLeft') me.dive = false; keys.delete(e.code); }); addEventListener('blur', () => { keys.clear(); me.flap = me.dive = false; });
for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
function flapNow() { if (!playing) return; me.dance = 0; me.goal = null; if (me.mode === 'under') return; const g = me.mode; if (g !== 'fly') { me.mode = 'fly'; me.perch = null; me.noPerch = clock + .9; me.v.y = 6.5; if (g === 'swim') { sfx.splash(); burst('drop', me.p, 8, { up: 2.5, fall: 7 }); } step('fly'); } else me.v.y = Math.max(me.v.y, 4.5); sfx.flap(1); }

// ---------- movement ----------
let flapT = 0; function move(dt) {
  let sx = joy.x, sy = joy.y; if (keys.size) { sx += (keys.has('KeyD') || keys.has('ArrowRight')) - (keys.has('KeyA') || keys.has('ArrowLeft')); sy += (keys.has('KeyW') || keys.has('ArrowUp')) - (keys.has('KeyS') || keys.has('ArrowDown')); } let mag = Math.min(1, Math.hypot(sx, sy)); if (mag < .14) mag = 0;
  const P = me.p, v = me.v, fx = Math.sin(camYaw), fz = Math.cos(camYaw), l = Math.hypot(sx, sy) || 1, dx = (fx * sy - fz * sx) / l, dz = (fz * sy + fx * sx) / l, sp = SP(), slow = S.tummy < 12 ? .7 : 1, quick = me.gleam > 0 ? 1.25 : 1; me.gleam = Math.max(0, me.gleam - dt);
  if (mag && me.dance) me.dance = 0;
  if (me.goal) { // gliding to a branch that was tapped
    const q = me.goal, d = V3(q.x, q.y, q.z).sub(P), L = d.length(); me.goalT += dt; if (mag > .5 && me.goalT > .35 || me.goalT > 4) me.goal = null; else if (L < .25) { P.set(q.x, q.y, q.z); v.set(0, 0, 0); me.mode = 'perch'; me.perch = q; me.goal = null; me.wantYaw = q.yaw; sfx.land(); step('perch'); return; } else { d.multiplyScalar(Math.min(9, 2.5 + L * 3) / L); v.lerp(d, damp(10, dt)); P.addScaledVector(v, dt); if (L > .8) me.yaw += angle(Math.atan2(v.x, v.z) - me.yaw) * damp(9, dt); return; }
  }
  const turn = k => { if (mag) { const d = angle(Math.atan2(dx, dz) - me.yaw); me.yaw += d * damp(k, dt); me.bank = lerp(me.bank, clamp(-d, -.7, .7) * -.9, damp(6, dt)); } else me.bank = lerp(me.bank, 0, damp(6, dt)); };
  const go = (s, k) => { v.x = lerp(v.x, dx * s * mag, damp(k, dt)); v.z = lerp(v.z, dz * s * mag, damp(k, dt)); }, gy = ground(P.x, P.z);
  if (me.mode === 'perch') { v.set(0, 0, 0); if (mag) { me.yaw += angle(Math.atan2(dx, dz) - me.yaw) * damp(8, dt); me.wantYaw = null; } else if (me.wantYaw != null) me.yaw += angle(me.wantYaw - me.yaw) * damp(6, dt); if (me.dive) { me.mode = 'fly'; me.perch = null; me.noPerch = clock + .8; v.y = -3; } }
  else if (me.mode === 'walk') { turn(12); go(5.2 * slow, 12); P.x += v.x * dt; P.z += v.z * dt; const g = ground(P.x, P.z); if (g < -.12) { me.mode = 'swim'; burst('drop', P, 4, { up: 1.6, fall: 6 }); } else P.y = lerp(P.y, g, damp(22, dt)); v.y = 0; }
  else if (me.mode === 'swim') { turn(6); go(4.4 * slow, 4); P.x += v.x * dt; P.z += v.z * dt; v.y = 0; P.y = lerp(P.y, 0, damp(10, dt)); if (ground(P.x, P.z) > -.08) me.mode = 'walk'; else if (me.dive && ground(P.x, P.z) < -1) { me.mode = 'under'; me.air = 1; v.y = -4; sfx.splash(); burst('drop', P, 8, { up: 2.4, fall: 7 }); } }
  else if (me.mode === 'under') {
    turn(5); go((4 + sp.dive * 1.5) * slow, 3); v.y = lerp(v.y, me.dive ? -4.6 : me.flap ? 5.5 : .5, damp(3.5, dt)); P.addScaledVector(v, dt); P.y = Math.max(P.y, ground(P.x, P.z) + .25); me.air -= dt / sp.breath; if (Math.random() < dt * 5) burst('drop', headOf(me), 1, { up: 1.6, size: .16, life: 1.4 });
    if (me.air <= 0) { me.air = 0; v.y = 7; } if (P.y > -.15) { P.y = 0; sfx.splash(); burst('drop', P, 10, { up: 3, fall: 7 }); if (me.flap && me.air > 0) { me.mode = 'fly'; v.y = 7; me.noPerch = clock + .5; } else me.mode = 'swim'; }
  } else {
    turn(sp.hover ? 7 : 4.2); go(sp.fly * slow * quick * (me.dive ? 1.25 : 1), mag ? 1.9 : 1.5); const vy = me.dive ? -15 : me.flap ? 6.6 : sp.hover ? -.35 : mag ? -1.7 : -2.6; v.y = lerp(v.y, vy, damp(me.dive ? 2.6 : me.flap ? 4.5 : 2.2, dt)); P.addScaledVector(v, dt); if (P.y > 72) { P.y = 72; v.y = Math.min(v.y, 0); }
    if (me.flap && (flapT -= dt) < 0) { flapT = .27; sfx.flap(.6); } const g = ground(P.x, P.z);
    if (g < -.12 && P.y <= 0) { if (me.dive && g < -1) { me.mode = 'under'; me.air = 1; v.y *= .6; burst('drop', P, 16, { up: 4, fall: 8, spread: 1.2 }); } else { P.y = 0; me.mode = 'swim'; burst('drop', P, 6, { up: 2, fall: 7 }); } sfx.splash(); } else if (P.y <= g) { P.y = g; if (!me.flap || v.y < 0) { me.mode = 'walk'; v.y = 0; sfx.land(); burst('puff', P, 4, { size: .3, up: .6 }); } }
    else if (!me.flap && clock > me.noPerch && Math.hypot(v.x, v.z) < 9) for (const q of world.perches) { const dy = P.y - q.y; if (dy < 1.1 && dy > -.7 && Math.hypot(q.x - P.x, q.z - P.z) < .95) { sit(q); break; } }
  }
  for (const [x, z, r, top] of world.trunks) if (P.y < top) { const ax = P.x - x, az = P.z - z, d = Math.hypot(ax, az), R = r + .3; if (d < R && d > .001 && me.mode !== 'perch') { P.x = x + ax / d * R; P.z = z + az / d * R; } }
  const far = Math.hypot(P.x, P.z); if (far > SIZE - 14) { P.x *= (SIZE - 14) / far; P.z *= (SIZE - 14) / far; if (clock > (me.edge || 0)) { me.edge = clock + 8; toast('Only open sea out there. Better turn back'); } }
  if (mag && sy > -.4 * l && clock - (look.t || -9) > .5) camYaw += angle(me.yaw - camYaw) * damp(me.mode === 'fly' ? 1.5 : 1.1, dt);
}
const eye = V3(), aim = V3(); function camera(dt, snap) {
  const s = me.bird.scale, H = me.bird.height, face = !playing || opened() === 'style'; show = lerp(show, face ? 1 : 0, snap ? 1 : damp(6, dt)); const D = 4.6 + s * 1.5 + clamp(Math.hypot(me.v.x, me.v.z) * .07, 0, 1.3), wide = innerWidth > innerHeight;
  const a = V3(me.p.x - Math.sin(camYaw) * Math.cos(camPitch) * D, me.p.y + H + Math.sin(camPitch) * D * .95, me.p.z - Math.cos(camYaw) * Math.cos(camPitch) * D), A = V3(me.p.x, me.p.y + H * .75, me.p.z);
  if (show > .002) { const y = me.yaw + .55 + Math.sin(clock * .4) * .25, d = (1.7 + H * 1.55) * (wide ? .95 : 1.25), b = V3(me.p.x + Math.sin(y) * d, me.p.y + H * .75 + .25, me.p.z + Math.cos(y) * d), B = V3(me.p.x, me.p.y + H * .5, me.p.z), r = V3(Math.cos(y), 0, -Math.sin(y)); if (wide) B.addScaledVector(r, d * .3); else B.y -= d * .32; if (wide) b.addScaledVector(r, 0); a.lerp(b, show); A.lerp(B, show); }
  const g = me.mode === 'under' && show < .5 ? ground(a.x, a.z) + .3 : Math.max(ground(a.x, a.z), 0) + .35; if (me.mode === 'under') a.y = Math.min(a.y, -.25); a.y = Math.max(a.y, g); const k = snap ? 1 : damp(show > .5 ? 7 : 9, dt); eye.lerp(a, k); aim.lerp(A, snap ? 1 : damp(16, dt)); if (me.mode === 'under') eye.y = Math.min(eye.y, -.2); else eye.y = Math.max(eye.y, .3); cam.position.copy(eye); cam.lookAt(aim); cut.value = eye.distanceTo(aim);
}

// ---------- the loop ----------
let clock = 0, last = 0, sendT = 0, meT = 0, actT = 0, saveT = 0, slowT = 0, frames = 0, beatT = 0; const T0 = Date.now() - Date.now() % 6e5;
function frame(ms) {
  requestAnimationFrame(frame); const raw = (ms - last) / 1000; last = ms; if (document.hidden) return; tick(clamp(raw, .001, .05)); gl.render(scene, cam);
  if (playing && !opened()) { slowT += raw; if (++frames === 90) { const f = slowT / 90; if (f > .03 && f < .3) { if (ratio > 1.25) { ratio = Math.max(1.25, ratio - .4); resize(); } else if (world.sun.castShadow) world.sun.castShadow = false; else if (ratio > .9) { ratio = .9; resize(); } } frames = 0; slowT = 0; } }
}
function tick(dt) {
  clock += dt; const t = (Date.now() - T0) / 1000; if (playing) { let n = dt; while (n > 0) { move(Math.min(n, .025)); n -= .025; } } me.sing = Math.max(0, me.sing - dt);
  const b = me.bird, sp = Math.hypot(me.v.x, me.v.z), sitting = me.mode === 'perch' && inNest(me, S.nest); b.root.position.copy(me.p); b.root.rotation.y = me.yaw; b.pose({ mode: sitting ? 'sit' : me.mode, speed: sp, vy: me.v.y, flap: me.flap || me.goal, bank: me.bank, dance: me.dance, sing: me.sing }, t, dt);
  camera(dt); world.update(Date.now(), cam, me.p, dt); follow(me, t, dt); myNest.tick(t, dt);
  const g = ground(me.p.x, me.p.z), sy = Math.max(g, 0); shadowDot.visible = me.p.y - sy > .4 && me.p.y - sy < 45 && !me.perch; shadowDot.position.set(me.p.x, sy + .12, me.p.z); shadowDot.scale.setScalar(b.scale * (1 + (me.p.y - sy) * .02));
  let party = me.dance > 0; const nearDance = [];
  for (const f of friends.values()) { if (!f.bird) continue; f.p.lerp(f.to, damp(f.p.distanceTo(f.to) > 25 ? 60 : 9, dt)); f.yaw += angle(f.toYaw - f.yaw) * damp(10, dt); f.sing = Math.max(0, f.sing - dt); f.bird.root.position.copy(f.p); f.bird.root.rotation.y = f.yaw; f.bird.pose({ mode: f.mode === 'perch' && inNest(f, f.home) ? 'sit' : f.mode, speed: f.speed, vy: f.v.y, flap: f.flap, dance: f.dance, sing: f.sing }, t, dt); follow(f, t, dt); f.nest.tick(t, dt); f.tag.position.set(f.p.x, f.p.y + f.bird.height + .5, f.p.z); if (f.dance && f.p.distanceTo(me.p) < 14) { party = true; if (me.dance) nearDance.push(f); } }
  const night = world.night > .6; for (const f of folk) { const d = f.p.distanceTo(me.p); f.sing = Math.max(0, (f.sing || 0) - dt); if (d > 85) { f.b.root.visible = f.tag.visible = false; continue; } f.b.root.visible = true; f.tag.visible = d < 40; if (d < 7) f.yaw += angle(Math.atan2(me.p.x - f.p.x, me.p.z - f.p.z) - f.yaw) * damp(4, dt); const near = [me, ...friends.values()].find(o => o.dance && o.p.distanceTo(f.p) < 13); f.dance = near ? (f.id.length + near.dance) % 5 + 1 : 0; if (f.dance && me.dance && d < 13) nearDance.push(f); f.b.root.rotation.y = f.yaw; f.b.pose({ mode: night && f.id !== 'mayor' && d > 7 && !f.dance ? 'sit' : 'walk', speed: 0, vy: 0, dance: f.dance, sing: f.sing }, t + f.p.x, dt); }
  if (playing) band(party); if (S.nest && STEPS[S.step]?.id === 'nest') step('nest'); if (me.dance) { step('dance'); if (nearDance.length) { work('dance', dt); if ((beatT += dt) > 2.1) { beatT = 0; burst('note', headOf(me), 2); nearDance.forEach(f => { burst(Math.random() < .5 ? 'heart' : 'note', headOf(f), 2); if (f.lines) love(f, .5); }); } } else if ((beatT += dt) > 2.1) { beatT = 0; burst('note', headOf(me), 2); } }
  showItems(t); stepBits(dt); if (!playing) return;
  S.tummy = Math.max(0, S.tummy - dt * (me.mode === 'fly' ? .16 : .09)); warmth(dt);
  for (const r of rings) { const i = r.userData.i, on = i === Math.floor(S.job?.n || 0); r.visible = i >= (S.job?.n || 0); r.rotation.y = Math.atan2(me.p.x - r.position.x, me.p.z - r.position.z); r.scale.setScalar(on ? 1.1 + Math.sin(t * 5) * .06 : .7); r.material.opacity = 1; if (on && r.position.distanceTo(me.p) < 3.8) { burst('star', r.position, 12, { spread: 3 }); sfx.ring(); r.visible = false; work('patrol'); break; } }
  $('air').hidden = me.mode !== 'under'; if (me.mode === 'under') $('air').firstChild.style.width = me.air * 100 + '%';
  const m = (k, v, text, color, o) => mark(k, v, cam, { text: `${text}${v.distanceTo(me.p) > 12 ? ` ${Math.round(v.distanceTo(me.p))} m` : ''}`, color, ...o });
  if (!opened()) { for (const f of friends.values()) if (f.name && f.p.distanceTo(me.p) > 14) m('f' + f.id, headOf(f).add(V3(0, .6, 0)), f.name, '#ff7ed1'); const s = STEPS[S.step], j = S.job; if (j) { const q = j.id === 'mail' ? headOf(folk.find(f => f.id === j.to)).add(V3(0, .8, 0)) : j.id === 'patrol' ? rings[Math.floor(j.n)]?.position : j.id === 'worms' ? nearest('worm') : j.id === 'fisher' ? nearest('fish') : j.id === 'stones' ? nearest('stone') : j.id === 'dance' ? V3(RING[0], ground(...RING) + 2, RING[1]) : null; if (q && q.distanceTo(me.p) > 3) m('job', q, '', '#ffc93c'); } else if (s?.at) { const q = s.at(); if (q && q.distanceTo(me.p) > 3) m('step', q, '', '#ffc93c'); } if (S.nest && Math.hypot(S.nest.x - me.p.x, S.nest.z - me.p.z) > 20) m('home', V3(S.nest.x, S.nest.y + 1.5, S.nest.z), 'Home', '#9be37a'); if (dawn() && Date.now() - S.dawn > 3e5 && !s) m('oak', V3(OAK[0], 12, OAK[1] + 6), 'Dawn chorus', '#ffb27a'); }
  for (const [id, s] of says) { const o = id === 'me' ? me : friends.get(id); if (!o || clock > s.until) says.delete(id); else mark('say' + id, headOf(o).add(V3(0, .75, 0)), cam, { text: s.t, bubble: true, edge: false }); } sweepMarks();
  if ((actT += dt) > .12) { actT = 0; findActs(); } if (wasDawn !== dawn()) { wasDawn = dawn(); if (wasDawn && S.step >= STEPS.length) { toast('Sunrise! Come and sing under the Grand Oak', 5000); call('robin', .4); } }
  if (net.code) { const idle = me.mode !== 'fly' && sp < .1; if ((sendT += dt) > (net.direct ? .07 : .14) * (idle ? 4 : 1)) { sendT = 0; if (friends.size) net.send({ k: 'p', v: pose() }); } if ((meT += dt) > 5) { meT = 0; net.send(profile()); } }
  if ((saveT += dt) > 3) { saveT = 0; hud(); if (dirty || friends.size || playing) { dirty = 0; save(); } }
}
document.addEventListener('visibilitychange', () => { save(); if (!document.hidden) { wakeAudio(); if (net.code) net.wake(); } else { me.flap = me.dive = false; } }); addEventListener('pagehide', () => { save(); if (net.code) net.post({ k: 'bye', f: net.id, n: ++net.n }); }); addEventListener('pageshow', e => { if (e.persisted && net.code) net.wake(); });
document.addEventListener('pointerup', wakeAudio);

// ---------- choosing a bird ----------
function portraits() { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, canvas: document.createElement('canvas') }), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, .1, 20), out = {}; r.setSize(132, 132, false); s.add(new THREE.HemisphereLight('#fff', '#d8c8e0', 2.3)); const l = new THREE.DirectionalLight('#fff', 1.8); l.position.set(2, 3, 3); s.add(l); for (const k in SPECIES) { const b = new Bird(k); b.pose({ mode: 'walk', speed: 0, vy: 0 }, 0, 1); b.root.updateMatrixWorld(true); const p = b.head.getWorldPosition(V3()), q = b.scale; c.position.set(p.x + 1.5 * q, p.y + .25 * q, p.z + 2.6 * q); c.lookAt(p.x, p.y - .1 * q, p.z + (/toucan|needle/.test(SPECIES[k].look.beak[0]) ? .28 : .08) * q); s.add(b.root); r.render(s, c); out[k] = r.domElement.toDataURL(); b.dispose(); } r.dispose(); r.forceContextLoss(); return out; }
function describe() { const s = SP(), a = $('about'); a.querySelector('h2').textContent = s.name; a.querySelector('em').textContent = s.latin; a.querySelector('p').textContent = s.fact; for (const b of $('picker').children) b.classList.toggle('on', b.dataset.sp === S.sp); }
function intro() { playing = false; shut(); me.dance = 0; me.v.set(0, 0, 0); if (me.mode !== 'perch') { const q = world.perches.filter(q => Math.hypot(q.x - OAK[0], q.z - OAK[1]) > 8 && q.y < 12 && q.z > OAK[1] + 6)[0] || world.perches[0]; me.mode = 'perch'; me.perch = q; me.p.set(q.x, q.y, q.z); me.yaw = q.yaw; me.wantYaw = null; } me.yaw = .5; document.body.className = 'intro'; describe(); buttons(); }
const linkCode = () => { const c = cleanCode(location.hash.slice(1)); return c.length === 8 ? c : ''; };
function buttons() {
  const code = linkCode(), go = code2 => { S.name = txt($('nick').value.trim(), 12) || pick(NAMES); wakeAudio(); playing = true; document.body.className = 'play'; camYaw = me.yaw + Math.PI; camPitch = .2; if (code2 && code2 !== net.code) start(code2); else net.send(profile()); myNest.key = ''; myNest.show(S.nest, S.sp, S.style, S.name, true); call(S.sp); touch(); save(); if (S.step === 0) { me.p.set(1.5, ground(1.5, 9), 9); me.mode = 'walk'; me.perch = null; me.yaw = camYaw = Math.PI; camera(0, true); } };
  if (net.code) $('go').replaceChildren(h('button.btn', { onclick: () => go(net.code) }, 'Keep flying')); else if (code) $('go').replaceChildren(h('button.btn', { onclick: () => go(code) }, S.code === code ? 'Rejoin your flock' : 'Join the flock'), h('button.btn.alt', { onclick: () => { history.replaceState(null, '', location.pathname + location.search); go(''); }, style: { flex: '0 0 110px' } }, 'Solo'));
  else $('go').replaceChildren(h('button.btn', { onclick: () => { go(S.code || newCode()); flock(); } }, 'Play together'), h('button.btn.alt', { onclick: () => go('') }, 'Play solo'));
} addEventListener('hashchange', () => { const c = linkCode(); if (!playing) buttons(); else if (c && c !== net.code) start(c); });
$('nick').value = S.name; $('nick').addEventListener('keydown', e => e.key === 'Enter' && e.target.blur());
const faces = portraits(); for (const k in SPECIES) { const b = h('button', { ariaLabel: SPECIES[k].name, onclick: () => { S.sp = k; sfx.tap(); dress(); me.yaw = .5; call(k, .6); describe(); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } }, h('img', { src: faces[k], alt: '' })); b.dataset.sp = k; $('picker').append(b); }
dress(); raise(); setRings(); grow(); hud(); myNest.show(S.nest, S.sp, S.style, S.name, true); intro(); camera(0, true); $('picker').querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
requestAnimationFrame(t => { last = t; frame(t); $('wait').style.opacity = 0; setTimeout(() => $('wait').remove(), 450); });
if (query.has('test')) window.game = { me, S, world, friends, net, folk, tick, warp, gl, scene, cam, lay, nestChanged, touch, startJob, sit, frame: () => gl.render(scene, cam), set yaw(v) { camYaw = v; }, get acts() { return acts; }, V3 };
