// The Hungry Nēnē in Kāneʻohe: cooking for guests, alone or with friends. The rules are in cook.js, the looks in cooklook.js.
// The phone of whoever starts the shift runs it. The others see everything they do at once and send it over; if the first
// phone goes quiet, the next one carries on from the last thing it heard, so nobody loses a shift over a bad connection.
import { THREE, G, clamp, damp, angle } from './kit.js';
import { h, toast, sheet, refresh, shut, mark, bar } from './ui.js';
import { sfx, tone, hiss, call } from './audio.js';
import { Bird } from './bird.js';
import { SPECIES } from './data.js';
import { ROOMS, ROOM_Y as Y } from './more.js';
import { glow } from './world.js';
import { ING, DISHES, HOT, LAYOUTS, SEATS, PASS, SEAT_Z, OPEN, stations, choice, use, heat, serveTime, limit, letGo, hint, newShift, tidy, busyWork, dishOf, isPlate, ready, itemName, washing } from './cook.js';
import { itemMesh, buildCounters, topOf } from './cooklook.js';

const R = Math.random, D = Math.hypot, R0 = ROOMS.find(r => r.id === 'grill'), PI = Math.PI, pick = l => l[R() * l.length | 0];
export const COOK_RANKS = [[0, 'Dish bird', 'Two easy dishes. Aunty Kēhau shows you where to go'], [25, 'Prep cook', 'Musubi and loco moco, a second kitchen, and your own apron'], [80, 'Line cook', 'Garlic shrimp and saimin. Plates have to be washed, and forgotten pans catch fire'], [170, 'Sous-chef', 'Kālua plates and malasadas, and a hibachi for your home'], [300, 'Head chef', 'Laulau and poi, and four dishes a day'], [500, 'Kitchen legend', 'The big lūʻau plate, and the golden apron']];
const NAMES = ['Keoki', 'Bev', 'Tita Flo', 'Mrs. Plover', 'Dash', 'Pearl', 'Zed', 'Aunty Lo', 'Bingo', 'Miss Wren', 'Kuʻulei', 'Doug', 'Fern', 'Old Sal', 'Coco', 'Winnie', 'Pip', 'Mr. Teal', 'Nani', 'Gus', 'Olive', 'Beaks', 'Lulu', 'Tad', 'Hoku', 'Marge', 'Rocky', 'Peep', 'Dr. Heron', 'Uncle Bill'], HATS = ['none', 'none', 'none', 'daisy', 'bow', 'glasses', 'straw', 'cowboy', 'phones'];
const YUM = ['Ono!', 'So good!', 'Mahalo!', 'Broke da beak!', 'Just like Tūtū makes!', 'I want another one!', 'Oh wow.'], BAD = ['I will eat a worm instead.', 'My stomach left before me.', 'Never mind!', 'I have eggs to sit on!'];
const HAT = c => HATS.includes(c) ? c : 'none', okBird = sp => !!SPECIES[sp];
const BLOB = new THREE.PlaneGeometry(1.5, 1.7).rotateX(-PI / 2).translate(-.08, .035, -.1); let blobM; const blob = () => new THREE.Mesh(BLOB, blobM || (blobM = new THREE.MeshBasicMaterial({ map: glow(), color: '#7a5240', transparent: true, opacity: .45, depthWrite: false })));
const flat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: false, ...o });

export function makeCook(A) {
  const { S, me, scene, net, friends, burst, earn, touch, K, P, X } = A, V3 = A.V3, here = () => me.room === 'grill' && X.play.room?.R.id === 'grill';
  const J = () => { const j = K.jobs.cook = { xp: 0, n: 0, best: 0, cust: 0, ...(K.jobs.cook || {}) }; j.xp = Math.max(0, +j.xp || 0); return j; }, rankAt = xp => COOK_RANKS.reduce((a, r, i) => xp >= r[0] ? i : a, 0), rank = () => rankAt(K.jobs.cook?.xp || 0);
  const lx = () => P.x - R0.x, lz = () => P.z - R0.z, at = (x, y, z) => V3(R0.x + x, Y + y, R0.z + z);

  // ---------- the shift: who runs it, and how it gets to the other phones ----------
  let sh = null, seen = null, mine = [], serial = 0, sendT = 0, soon = 0, actT = 0, fed = 0, clockT = 0, hostName = '', lost = 0, away = {}, level = null, idle = null;
  const host = () => sh?.host === net.id, mates = () => [...friends.values()].filter(f => f.cook && f.cook === sh?.id && net.ago(f.id) < 5000).map(f => f.id).sort(), crewHere = () => 1 + [...friends.values()].filter(f => f.room === 'grill' && f.cook === sh?.id && net.ago(f.id) < 8000).length;
  const packed = () => ({ ...sh, t: +sh.t.toFixed(2), wait: +sh.wait.toFixed(1), base: undefined, cs: sh.cs.map(c => ({ ...c, u: +c.u.toFixed(2), pat: +c.pat.toFixed(3) })), st: Object.fromEntries(Object.entries(sh.st).map(([k, o]) => [k, { ...o, p: +(o.p || 0).toFixed(2), t: +(o.t || 0).toFixed(2) }])) }), send = () => { sendT = 0; soon = 0; if (friends.size) net.send({ k: 'hi', s: 'ksh', d: packed() }); };
  function start(lv) { const j = J(); sh = newShift(R().toString(36).slice(2, 8), net.id, lv, R, !j.n); join(); send(); toast(j.n ? pick(['“Hands washed? Feet washed? Go!”', '“If it smells ready, it is late.”', '“The guests are landing. Look busy!”']) : '“Follow the yellow arrow, little one. Cook what they order, put it on a plate, bring it to the counter by the sea.”', j.n ? 2600 : 6500); sfx.good(); }
  function join() { fed = clockT = Date.now(); hostName = ''; mine = []; auto = null; sel = -1; away = {}; me.work = 1; me.mode = 'walk'; me.perch = me.goal = null; me.dance = 0; P.y = Y; me.v.set(0, 0, 0); document.body.classList.add('shift', 'cooking'); hud.hidden = false; shut(); net.send(X.profile()); }
  function stop(r) { const s = sh; sh = null; mine = []; me.work = 0; document.body.classList.remove('shift', 'cooking'); hud.hidden = true; seen = null; net.send(X.profile()); if (r) report(r, s); }
  const result = () => ({ stars: sh.stars, tips: sh.tips, money: sh.money, best: sh.best, lost: sh.lost, crew: Math.max(crewHere(), sh.most || 1), lv: sh.lv });
  function finish() { const r = result(); net.send({ k: 'hi', s: 'kend', id: sh.id, r }, { sure: true }); stop(r); }
  function quit() { if (host() && mates().length) return pass(); const r = sh.t > 45 ? result() : null; if (host()) return r ? finish() : (net.send({ k: 'hi', s: 'kend', id: sh.id, r: null }, { sure: true }), stop(), toast('You hung up your apron', 2500)); stop(r); if (!r) toast('You hung up your apron', 2500); }
  function pass() { const to = mates()[0], r = sh.t > 45 ? result() : null; letGo(sh, net.id); net.send({ k: 'hi', s: 'kgive', to, d: packed() }, { sure: true }); stop(r); if (!r) toast('You hung up your apron. The others carry on', 3000); }
  function revive(d, more) { sh = structuredClone(d); Object.assign(sh, { host: net.id, ...more }); lost = 0; mine = []; away = {}; sh.base = [sh.stars.length, sh.tips, sh.money, sh.lost]; net.send(X.profile()); send(); } // carry on from the last thing we heard
  // Two phones may both think they run it after a dropout. The later handover wins, then the one that was not cut off
  const beats = (a, b) => ((a.term || 0) - (b.term || 0) || (b.solo ? 1 : 0) - (a.solo ? 1 : 0) || a.stars.length - b.stars.length || (a.host < b.host ? 1 : -1)) > 0;
  function follow(d) { // somebody else runs it: take their kitchen, and do again what they have not heard of yet
    if (d.host === sh.host) { if ((d.term || 0) < (sh.term || 0) || (d.term || 0) === (sh.term || 0) && d.t < sh.t - 6) return; } else { if (!beats(d, sh)) { if (host() && Date.now() - clockT > 700) { clockT = Date.now(); send(); } return; }
      if (host()) { const b = sh.base, s = sh; if (b) net.send({ k: 'hi', s: 'kmerge', to: d.host, id: s.id, v: [s.stars.slice(b[0]), s.tips - b[1], s.money - b[2], s.lost - b[3]] }, { sure: true }); mine = []; toast('You are back in the kitchen with the others', 3500); net.send(X.profile()); } }
    const ack = d.ack[net.id] || 0; mine = mine.filter(a => a[0] > ack); sh = d; for (const [, k, v] of mine) use(sh, net.id, k, v); fed = Date.now(); lost = 0; hostName = friends.get(d.host)?.name || hostName;
  }
  function guard() { // on every phone that does not run the shift
    const now = Date.now(); if (now - clockT > 2500) fed = now; clockT = now; hostName = friends.get(sh.host)?.name || hostName; const gone = !friends.has(sh.host), quiet = now - fed, l = mates().filter(id => id !== sh.host), turn = l.filter(id => id < net.id).length; lost = quiet > 2500; if (quiet < (gone ? 1500 : 6500) + turn * 2500) return;
    revive(sh, l.length ? { term: (sh.term || 0) + 1, solo: 0 } : { solo: 1 }); toast(l.length ? `${hostName || 'Somebody'} lost the connection. The kitchen stays open, and they can come right back` : `The connection to ${hostName || 'the others'} dropped. You keep cooking, and will meet again by yourselves`, 5500);
  }
  // Everything you do happens here at once. If another phone runs the shift, it hears about it until it says it has
  function act(k, v) {
    const out = use(sh, net.id, k, v); if (!out) return null; sounds(out, k); if (host()) soon = 1; else { serial = Math.max(serial + 1, Date.now() % 1e9); mine.push([serial, k, v]); if (mine.length > 40) mine.shift(); tell(); } return out;
  }
  const tell = () => { actT = 0; if (mine.length) net.send({ k: 'hi', s: 'kdo', to: sh.host, id: sh.id, l: mine }); };
  function heard(f, l) { if (!Array.isArray(l)) return; for (const a of l.slice(0, 40)) { if (!Array.isArray(a)) continue; const n = +a[0], k = a[1] | 0, v = String(a[2]); if (!(n > (sh.ack[f.id] || 0)) || n > 1e9) continue; sh.ack[f.id] = n; use(sh, f.id, k, v); soon = 1; } }

  // ---------- you at the counters ----------
  let sel = -1, auto = null, dashT = 0, dashAt = 0, last = '';
  const reach = S => { const w = S.k === 'W' ? 1.25 : .62, dx = Math.max(0, Math.abs(lx() - S.x) - w), dz = Math.max(0, Math.abs(lz() - S.z) - .62); return D(dx, dz); };
  function look() { // the counter in front of you where you can do something
    let b = -1, d0 = 9; for (const S of stations(sh)) { const d = reach(S); if (d > .95) continue; const c = choice(sh, net.id, S.i); if (!c) continue; const a = Math.atan2(S.x - lx(), S.z - lz()), turn = S.k === 'W' ? 0 : Math.abs(angle(a - me.yaw)); const v = d + turn * .42 + (/^(put|back|bin|unplate)$/.test(c[0]) ? .3 : 0) - (S.i === sel ? .16 : 0); if (v < d0) { d0 = v; b = S.i; } } sel = b;
  }
  function press() { look(); const c = sel >= 0 && choice(sh, net.id, sel); if (!c) return; const S = stations(sh)[sel]; if (S.k !== 'W') me.yaw = Math.atan2(S.x - lx(), S.z - lz()); if (act(sel, c[0]) && busyWork(c[0])) auto = { k: sel, t: .3, x: P.x, z: P.z }; }
  function working(dt) { // chopping and washing go on by themselves while you stand there
    if (!auto) return; if (D(P.x - auto.x, P.z - auto.z) > .55) { auto = null; return; } if ((auto.t -= dt) > 0) return; auto.t = .34; const c = choice(sh, net.id, auto.k); if (!c || !busyWork(c[0])) { auto = null; return; } act(auto.k, c[0]);
  }
  function dash() { const t = X.clock; if (t - dashAt < .55) return; dashAt = t; dashT = .19; hiss(.16, 700, { v: .16 }); burst('puff', P, 4, { size: .28, up: .5 }); }
  function sounds(o, k) {
    const S = stations(sh)[k], p = at(S.x, 1.2, S.z); if (o.v === 'chop' || o.v === 'lay') { hiss(.035, 2400, { v: .3, q: 2 }); tone(190, 120, .05, { v: .18 }); if (o.done) { tone(880, 1180, .1, { v: .2 }); burst('star', p, 4, { size: .2 }); } } else if (o.v === 'cook') hiss(.6, S.hot === 'pot' ? 700 : 3200, { v: .16 }); else if (o.v === 'scrub' || o.v === 'soak') { hiss(.14, 1500, { v: .14 }); if (o.done) tone(1200, 1700, .12, { v: .2 }); } else if (o.v === 'fan') { hiss(.2, 500, { v: .3 }); burst('puff', p, 5, { size: .4 }); } else if (o.v === 'bin' || o.v === 'scrape') sfx.tug(); else if (o.v !== 'serve') { tone(520, 700, .06, { v: .16 }); if (o.v === 'add' || o.v === 'onto' || o.v === 'get+' || o.v === 'dish') { const h1 = sh.hands[net.id], d = dishOf(isPlate(h1) ? h1 : sh.st[k]?.i || ''); if (d) { sfx.pick(); burst('star', p, 8, { size: .26 }); } } }
  }

  // ---------- what you see ----------
  let floor = null, birds = new Map(), was = new Map(), thief = null; const items = new Map(), hands = new Map(), bars = new Map(), alarms = {};
  const pink = new THREE.Group(), dots = [], arrow = new THREE.Group(); { const m = flat('#ff3f6a', { transparent: true, opacity: .95 }), w = flat('#ffffff', { transparent: true, opacity: .8 }); const frame = (mat, g) => { for (const [x, z, a, b] of [[0, -.58, 1.24, .1], [0, .58, 1.24, .1], [-.58, 0, .1, 1.24], [.58, 0, .1, 1.24]]) { const o = new THREE.Mesh(G.box, mat); o.position.set(x, 0, z); o.scale.set(a, .05, b); o.userData.shared = 1; g.add(o); } return g; }; frame(m, pink); for (let i = 0; i < 8; i++) { const g = frame(w, new THREE.Group()); g.scale.setScalar(.92); dots.push(g); } const c = new THREE.Mesh(G.cone, flat('#ffd23f')), c2 = new THREE.Mesh(G.cone, flat('#3b1f3f')); c.rotation.x = c2.rotation.x = PI; c.scale.set(.3, .55, .3); c2.scale.set(.38, .66, .38); c2.material.side = THREE.BackSide; arrow.add(c, c2); }
  const all = new THREE.Group(); all.add(pink, arrow, ...dots); all.visible = false;
  function floorFor(s) { // new counters when the menu or the kitchen changes, or when you come in
    const q = X.play.room, key = `${s.lay}|${s.menu}|${washing(s)}`; if (floor?.q === q && floor.key === key) return; if (floor) floor.mesh.geometry.dispose(), floor.mesh.removeFromParent(); clear(1); const b = buildCounters(s); q.solids.length = 0; for (const [x, z, a, c, y0, y1] of b.solids) q.solids.push([R0.x + x, R0.z + z, a, c, Y + y0, Y + y1]); q.g.add(b.mesh); if (all.parent !== q.g) q.g.add(all); all.visible = true; floor = { q, key, mesh: b.mesh };
  }
  function clear(some) { for (const m of [items, hands]) { for (const o of m.values()) o.o.removeFromParent(); m.clear(); } for (const b of bars.values()) b.g.removeFromParent(); bars.clear(); if (some) return; for (const b of birds.values()) b.b.dispose(); birds.clear(); was.clear(); thief?.dispose(); thief = null; tickets.forEach(t => { t.hidden = true; }); if (floor && !here()) { all.removeFromParent(); floor = null; } }
  const show = (map, key, item, parent) => { let o = map.get(key); if (!item) { if (o) { o.o.removeFromParent(); map.delete(key); } return null; } if (!o || o.i !== item) { o?.o.removeFromParent(); o = { i: item, o: itemMesh(item), pop: 1 }; map.set(key, o); parent.add(o.o); } return o; };
  const barM = {}; function gauge(key, x, y, z, v, c) { let b = bars.get(key); if (!b) { const mk = c => new THREE.Sprite(barM[c] = barM[c] || new THREE.SpriteMaterial({ color: c, depthTest: false, toneMapped: false, fog: false })), g = new THREE.Group(), a = mk('#3b1f3f'), f = mk(c); a.scale.set(1.08, .24, 1); a.renderOrder = 6; f.center.set(0, .5); f.renderOrder = 7; g.add(a, f); X.play.room.g.add(g); b = { g, f, c, mk }; bars.set(key, b); } if (b.c !== c) { b.c = c; b.mk(c); b.f.material = barM[c]; } b.g.position.set(x, y, z); b.f.position.set(-.49, 0, 0); b.f.scale.set(Math.max(.01, .98 * v), .15, 1); b.on = 1; }

  function draw(s, dt, t) {
    floorFor(s); const l = stations(s), g = X.play.room.g; for (const b of bars.values()) b.on = 0;
    for (const S of l) { // what lies on the counters
      const o = s.st[S.i]; let top = topOf(S), i = o?.i; if (S.k === 'W') { const c = s.cs.find(c => c.seat === S.j && c.st === 'eat'); i = c ? 'plate|' + [...DISHES[c.dish].of].sort().join() : s.dirty[S.j] ? 'dirty:1' : ''; } else if (S.k === 'S' && o) i = `dirty:${Math.min(5, o.n || 1)}`; else if (S.k === 'P') { const n = washing(s) ? Math.min(6, s.plates) : 6; i = n ? `clean:${n}` : ''; } const q = show(items, S.i, i, g); if (!q) continue; q.pop = Math.max(0, q.pop - dt * 5); const big = isPlate(i) || /^(dirty|clean)/.test(i) ? 1.12 : 1.05, hot = S.k === 'K' && !o.fire; if (S.k === 'P') q.pop = 0; q.o.scale.setScalar(big * (1 + Math.sin(q.pop * PI) * .22)); q.o.position.set(S.x, top + (hot && ING[i.split(':')[0]] ? Math.abs(Math.sin(t * 9 + S.i)) * .025 : 0), S.z + (S.k === 'W' ? -.1 : 0));
      if (S.k === 'B' && o.p > 0 || S.k === 'S') gauge(S.i, S.x, 1.75, S.z - .2, o.p, '#7be08f');
      if (S.k === 'K') { const burnt = i.endsWith(':x'); if (o.fire) { gauge(S.i, S.x, 2.1, S.z, o.fire / 5, '#ff5470'); if (R() < dt * 14) burst('star', at(S.x + R() * .6 - .3, 1.2, S.z), 1, { size: .3, up: 2.4 }); if (R() < dt * 7) burst('puff', at(S.x, 1.6, S.z), 1, { size: .5, up: 2 }); mark('kf' + S.i, at(S.x, 2.2, S.z), X.cam, { text: 'Fire!', color: '#ff5470', edge: false }); }
        else if (burnt) { if (R() < dt * 3) burst('puff', at(S.x, 1.3, S.z), 1, { size: .35, up: 1.4 }); } else if (ready(i) || ING[i.split(':')[0]].steps[+i.split(':')[1]] !== S.hot) { if (HOT[S.hot][1] < 1e6 && !o.keep) { const late = o.p > .55; gauge(S.i, S.x, 1.95, S.z - .2, 1 - o.p, late && t * 5 % 1 < .5 ? '#ffffff' : late ? '#ff5470' : '#ffd23f'); if (late && sh && (alarms[S.i] || 0) < t) { alarms[S.i] = t + .7; tone(1500, 1500, .05, { v: .1 }); } if (o.p < .55) mark('kr' + S.i, at(S.x, 2, S.z - .2), X.cam, { text: '✓', color: '#ffd23f', edge: false }); } else mark('kr' + S.i, at(S.x, 1.7, S.z - .2), X.cam, { text: '✓', color: '#ffd23f', edge: false }); }
        else { gauge(S.i, S.x, 1.95, S.z - .2, o.p, '#7be08f'); if (R() < dt * 1.6) burst('puff', at(S.x, 1.3, S.z), 1, { size: .22, up: 1.2 }); } }
    }
    for (const k of [...items.keys()]) if (!l[k]) { items.get(k).o.removeFromParent(); items.delete(k); } for (const [k, b] of bars) if (!b.on) { b.g.removeFromParent(); bars.delete(k); }
    const who = [[net.id, me], ...[...friends.values()].filter(f => f.room === 'grill' && f.bird).map(f => [f.id, f])]; // what everybody carries
    for (const [id, o] of who) { const q = show(hands, id, s.hands[id], g); if (!q) continue; const r = .5 + o.bird.scale * .22; q.pop = Math.max(0, q.pop - dt * 5); q.o.scale.setScalar(1.02 * (1 + Math.sin(q.pop * PI) * .25)); q.o.position.set(o.p.x - R0.x + Math.sin(o.yaw) * r, o.p.y - Y + Math.min(1.1, .28 + o.bird.height * .42), o.p.z - R0.z + Math.cos(o.yaw) * r); q.o.rotation.y = o.yaw; } for (const k of [...hands.keys()]) if (!who.some(w => w[0] === k)) { hands.get(k).o.removeFromParent(); hands.delete(k); }
    guests(s, dt, t); crook(s, dt, t);
  }
  function guests(s, dt, t) {
    const ids = new Set(); let made = 0; for (const c of s.cs) {
      ids.add(c.i); let b = birds.get(c.i); if (!b) { if (made++) continue; b = { b: new Bird(c.sp, { hat: HAT(c.hat) }) }; b.b.root.traverse(o => { o.castShadow = false; }); b.sh = blob(); b.b.root.add(b.sh); const k = Math.min(1, 1.25 / b.b.height); b.b.root.scale.setScalar(k); b.h = b.b.height * k; scene.add(b.b.root); birds.set(c.i, b); }
      const x = SEATS[c.seat], prev = was.get(c.i), fly = c.st === 'come' || c.st === 'go', k = c.st === 'come' ? 1 - clamp(c.u / 1.8, 0, 1) : c.st === 'go' ? clamp((c.u - .25) / 1.5, 0, 1) : 0, e = k * k, side = c.i % 2 ? 1 : -1; b.b.root.position.copy(at(x + e * 5 * side, .4 + e * 5 + Math.sin(k * PI) * .5, SEAT_Z - e * 11)); const want = c.st === 'come' ? Math.atan2(-side * 5, 11) : c.st === 'go' && k > 0 ? Math.atan2(side * 5, -11) : 0; b.yaw = b.yaw == null ? want : b.yaw + angle(want - b.yaw) * damp(9, dt); b.b.root.rotation.y = b.yaw; b.sh.visible = !fly || k < .1;
      b.b.pose(fly && k > 0 ? { mode: 'fly', speed: 3, vy: 0, flap: 1 } : { mode: 'walk', speed: 0, vy: 0, dance: c.st === 'eat' ? (c.u < 1 ? 4 : 5) : 0 }, t + c.i, dt);
      if (prev !== c.st) { const p = at(x, 1.5, SEAT_Z + .3); if (c.st === 'eat' && prev) { sfx.ring(); burst('heart', p, 6); b.say = [t + 1.7, YUM[c.i % YUM.length]]; } if (c.st === 'go' && prev === 'wait') { tone(330, 150, .35, { v: .22, type: 'triangle' }); burst('puff', p, 6, { size: .4 }); b.say = [t + 1.6, BAD[c.i % BAD.length]]; } if (c.st === 'wait' && prev) { call(c.sp, .35); tone(988, 988, .08, { v: .12 }); } was.set(c.i, c.st); }
      if (b.say && b.say[0] > t) mark('kg' + c.i, at(x, .5 + b.h, SEAT_Z), X.cam, { text: b.say[1], bubble: true, edge: false });
    } for (const [i, b] of birds) if (!ids.has(i)) { b.b.dispose(); birds.delete(i); was.delete(i); }
  }
  let thiefIn = 0; function crook(s, dt, t) { // a cheeky mynah who likes what lies around
    const S = s.ev && stations(s)[s.ev.at]; if (S) { if (!thief) { thief = new Bird('myna', { hat: 'none' }); thief.root.traverse(o => { o.castShadow = false; }); scene.add(thief.root); thiefIn = 1; call('myna', .8); } thiefIn = Math.max(0, thiefIn - dt * 1.4); thief.at = S; thief.root.position.copy(at(S.x + thiefIn * 8, .95 + thiefIn * 4, S.z - .3 - thiefIn * 3)); thief.root.rotation.y = -PI / 2 * thiefIn + .4; thief.pose(thiefIn ? { mode: 'fly', speed: 3, vy: -1, flap: 1 } : { mode: 'walk', speed: 0, vy: 0, dance: 5 }, t, dt); mark('kt', at(S.x, 2.4, S.z), X.cam, { text: 'Shoo it away!', color: '#ff5470' }); }
    else if (thief) { thiefIn += dt * 1.5; const T = thief.at; thief.root.position.copy(at(T.x + thiefIn * 9, .95 + thiefIn * 5, T.z - .3 - thiefIn * 3)); thief.root.rotation.y = PI / 2; thief.pose({ mode: 'fly', speed: 3, vy: 2, flap: 1 }, t, dt); if (thiefIn > 1.2) { thief.dispose(); thief = null; } }
  }

  // ---------- the orders on top, and the clock ----------
  const hud = h('div.cookbar'); hud.hidden = true; const wall = h('div.tickets'), tickets = SEATS.map(() => { const e = h('div.ticket'); e.hidden = true; e.setAttribute('role', 'img'); wall.append(e); return e; }); document.getElementById('hud').append(hud, wall);
  function orders(s, dt) {
    s.cs.forEach(c => { const e = tickets[c.seat]; if (c.st !== 'wait') return; if (e.i !== c.i || e.d !== c.dish) { e.i = c.i; e.d = c.dish; e.bar = h('i'); e.setAttribute('aria-label', DISHES[c.dish].name); e.replaceChildren(X.pic('dish:' + c.dish), h('div.of', DISHES[c.dish].of.map(q => X.pic('ing:' + q))), h('div.pat', e.bar)); e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } e.hidden = false; const w = `${Math.round(c.pat * 100)}%`; if (e.w !== w) { e.w = w; e.bar.style.width = w; e.bar.style.background = c.pat > .5 ? '#5dbb4c' : c.pat > .25 ? '#ffb52e' : '#ff5470'; e.classList.toggle('hurry', c.pat < .22); } e.style.transform = `translateX(${(seatX[c.seat] || 0).toFixed(1)}px) translateX(-50%)`; });
    tickets.forEach((e, j) => { if (!s.cs.some(c => c.seat === j && c.st === 'wait')) e.hidden = true; }); if (!sh) return;
    const left = Math.max(0, Math.ceil(OPEN - s.t)), txt = `${left ? `${left / 60 | 0}:${String(left % 60).padStart(2, '0')}` : 'Last orders!'}  ·  ${s.stars.length - s.lost} served  ·  ${s.tips} in tips${s.combo > 1 ? `  ·  ${s.combo} in a row!` : ''}${lost ? `  ·  Waiting for ${hostName || 'the others'}…` : ''}`; if (hud.t !== txt) { hud.t = txt; hud.textContent = txt; }
  }

  // ---------- looking down into the kitchen, all of it, whatever the size of the phone ----------
  const seatX = [], TILT = .98, FOV = 38, probe = V3(); let shape = '';
  function camera(cam) {
    const W = innerWidth, H = innerHeight, wide = W > H, bottom = sh ? wide ? 8 : 172 : wide ? 8 : 190, topY = wide ? sh ? 84 : 40 : 196, ppu = Math.min(W / 12.9, (H - bottom - topY) / 10.9), d = H / (2 * ppu * Math.tan(FOV * PI / 360)), up = Math.round(H / 2 - (topY + H - bottom) / 2);
    cam.position.set(R0.x, Y + .5 + Math.sin(TILT) * d, R0.z - .55 + Math.cos(TILT) * d); cam.lookAt(R0.x, Y + .5, R0.z - .55); const k = `${W}|${H}|${up}`; if (shape !== k || Math.abs(cam.fov - FOV) > .01) { shape = k; cam.fov = FOV; cam.setViewOffset(W, H, 0, up, W, H); } cam.updateMatrixWorld(); SEATS.forEach((x, j) => { probe.copy(at(x, 1, PASS)).project(cam); seatX[j] = (probe.x + 1) / 2 * W; }); return true;
  }
  const uncamera = () => { if (shape) { shape = ''; X.cam.clearViewOffset(); } };

  // ---------- the office: starting, the recipe book, the end of the day ----------
  const picOf = d => h('div.row', X.pic('dish:' + d), h('div', DISHES[d].name, h('small', DISHES[d].of.map(i => { const g = ING[i]; return g.steps.length ? `${g.raw} (${g.steps.map(s => ({ cut: 'chop', grill: 'grill', pot: 'cook in the pot', fry: 'fry', imu: 'imu', pound: 'pound' })[s]).join(', ')})` : g.raw; }).join(' + '))));
  function office() {
    const j = J(), lv = rank(), other = !sh && seen && Date.now() - seen.t < 4000 ? seen.d : null; if (level == null || level > lv) level = lv;
    sheet('cookp', 'The Hungry Nēnē', () => [h('p', j.n ? `You are a ${COOK_RANKS[lv][1]}. ${j.cust} guests fed in ${j.n} ${j.n === 1 ? 'shift' : 'shifts'}.` : '“You have wings? Good. You can carry two things. No? One thing? Fine. You are hired.”'), lv < 5 && bar((j.xp - COOK_RANKS[lv][0]) / (COOK_RANKS[lv + 1][0] - COOK_RANKS[lv][0]) * 100),
      other ? h('div.wrap', h('button.btn', { onclick: () => hop(other) }, `Join ${friends.get(other.host)?.name || 'the'}'s shift`)) : [lv > 0 && [h('h3', 'How hard today?'), h('div.wrap', COOK_RANKS.slice(0, lv + 1).map((r, i) => h('button.chip' + (i === level ? '.on' : ''), { onclick: () => { level = i; sfx.tap(); refresh(); } }, r[1])))], h('div.wrap', { style: { marginTop: '12px' } }, h('button.btn', { style: { whiteSpace: 'nowrap' }, onclick: () => { shut(); if (!sh) start(level); } }, 'Start, about 3 minutes'))],
      h('h3', 'How a shift goes'), ...['The guests land by the sea. Their orders are the cards on top.', 'Take ingredients on the left. Chop on a board, cook on the right. Watch the bars: food burns!', 'Put everything on one plate and bring it to the counter in front of the guests.', 'One button does it all, for the counter with the pink frame. Dash gets you there faster.', 'With friends: one chops, one cooks, one serves. Put things on a counter to pass them on.'].map((t, i) => h('p', { style: { margin: '3px 0' } }, `${i + 1}. ${t}`)),
      h('h3', 'Recipes'), ...Object.keys(DISHES).filter(d => DISHES[d].lv <= lv).map(picOf), h('h3', 'Your way up'), h('div.todo', COOK_RANKS.map((r, i) => h('div' + (i <= lv ? '.ok' : ''), h('i', i <= lv ? '✓' : ''), `${r[1]}: ${r[2]}`)))]);
  }
  function hop(d) { if (sh) return; sh = structuredClone(d); join(); toast('You are on the team!', 2500); sfx.good(); }
  function report(r, s) {
    const j = J(), lv0 = rank(), n = r.stars.length, avg = n ? r.stars.reduce((a, b) => a + b, 0) / n : 0, fed1 = Math.max(0, n - r.lost), crew = clamp(r.crew, 1, 8), full = X.play.once('cook', 3), tips = Math.round(r.tips * .4 / Math.sqrt(crew) * (X.play.perk('kehau') ? 1.25 : 1)), base = 12 + s.lv * 5, share = Math.round(r.money * .12), pay = Math.max(5, Math.round((base + share + tips) * (crew > 1 ? 1.25 : 1) * (full ? 1 : .4)));
    j.xp += Math.round(4 + (r.stars.reduce((a, b) => a + Math.max(0, b - 1), 0) * 1.1 + r.money / 8) / Math.sqrt(crew)); j.n++; j.cust += fed1; X.did('job.cook', n ? fed1 / n : 0); const best = fed1 > j.best; if (best) j.best = fed1; earn(pay, 4); S.tummy = 100; const lv = rank(), own = k => K.wear.includes(k), won = []; if (lv >= 1 && !own('cookapron.0')) { K.wear.push('cookapron.0'); won.push('cookapron.0'); } if (lv >= 5 && !own('cookapron.1')) { K.wear.push('cookapron.1'); won.push('cookapron.1'); } if (lv >= 3 && !S.homeware.includes('hibachi')) { S.homeware.push('hibachi'); won.push('hibachi'); } if (lv >= 5) A.top?.(); if (lv > lv0) level = lv; touch(); sfx.good(); burst('star', X.headOf(me), 20, { spread: 2, up: 4 });
    const words = !n ? '“Nobody came. More for us.”' : avg > 4.3 ? '“Now THAT is a kitchen. My tūtū would cry.”' : avg > 3.4 ? '“Good food, happy birds. Sit down, eat something.”' : avg > 2.4 ? '“Everybody survived. That counts.”' : '“We will tell nobody about today.”';
    sheet('kreport', 'The kitchen is closed', () => [h('p', { style: { fontSize: '19px' } }, words), h('div.row', h('div', 'Guests fed', h('small', best ? 'Your best shift yet!' : `Your best: ${j.best}`)), String(fed1)), r.lost > 0 && h('div.row', h('div', 'Left hungry'), String(r.lost)), h('div.row', h('div', 'How happy they were'), h('span.stars', '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg)))), r.best > 1 && h('div.row', h('div', 'Most in a row'), String(r.best)), h('div.row', h('div', crew > 1 ? 'Your part of the tips' : 'Tips'), String(tips)), crew > 1 && h('div.row', h('div', 'Team bonus'), 'a quarter more'), h('div.row', h('div', { style: { fontWeight: 600 } }, 'Your pay', !full && h('small', 'Less after three shifts in one day. Go outside!')), `${pay} seeds`), h('p.dim', h('small', 'And a staff meal. Your tummy is full.')),
      won.includes('cookapron.0') && h('div.row', X.pic('top:cookapron.0'), h('div', 'Your own apron!', h('small', 'Wear it from any mirror'))), won.includes('hibachi') && h('div.row', X.pic('h:hibachi'), h('div', 'A hibachi for your home', h('small', 'It is with your furniture'))), won.includes('cookapron.1') && h('div.row', X.pic('top:cookapron.1'), h('div', 'The golden apron!', h('small', 'Only for kitchen legends'))),
      h('h3', COOK_RANKS[lv][1]), lv < 5 && bar((j.xp - COOK_RANKS[lv][0]) / (COOK_RANKS[lv + 1][0] - COOK_RANKS[lv][0]) * 100), h('p.dim', h('small', lv > lv0 ? `You got promoted! ${COOK_RANKS[lv][2]}.` : lv < 5 ? `Next: ${COOK_RANKS[lv + 1][1]}. ${COOK_RANKS[lv + 1][2]}.` : '“I have nothing left to teach you. Stay anyway.”'))]);
  }

  return {
    get shift() { return sh; }, get sel() { return sel; }, get pending() { return mine.length; }, act, start, press, look, finish, stop, office, hop, get seen() { return seen; }, DO: { cookshift: () => sh || office() }, extra: () => ({ cook: sh ? sh.id : '' }), camera, locked: () => !!sh,
    offers: f => f.id === 'kehau' ? [h('button.btn.small.gold', { onclick: () => { shut(); sh ? toast('“Less talking, more chopping!”') : here() ? office() : toast('“Come inside, the kitchen is through the door.”', 3000); } }, 'Work here')] : [],
    flap() { if (!sh) return false; dash(); return true; },
    acts(add) {
      if (!here()) return; if (!sh) { const o = seen && Date.now() - seen.t < 4000 && seen.d; return add(o ? `Join ${friends.get(o.host)?.name || 'the'}'s shift` : 'Work a shift', () => o ? hop(o) : office(), .05); }
      look(); const c = sel >= 0 && choice(sh, net.id, sel); if (c) add(c[1], press, .01); if (lz() > 3.9 && Math.abs(lx()) < 1.7) add('Hang up your apron', quit, 9);
    },
    msg(f, m) {
      if (m.k !== 'hi') return; if (m.s === 'ksh') { const d = tidy(m.d, okBird); if (!d || d.host !== f.id) return; if (sh?.id === d.id) follow(d); else { if (seen?.d.id !== d.id || seen.d.host !== d.host || d.t >= seen.d.t - 6) seen = { t: Date.now(), d }; } }
      else if (m.s === 'kdo') { if (host() && m.id === sh.id) heard(f, m.l); } else if (m.s === 'kgive') { const d = tidy(m.d, okBird); if (!d || m.to !== net.id || !sh || d.id !== sh.id || d.host !== f.id || host()) return; const todo = mine.filter(a => a[0] > (d.ack[net.id] || 0)); revive(d, { term: (d.term || 0) + 1, solo: 0 }); for (const [, k, v] of todo) use(sh, net.id, k, v); toast(`${f.name} went home. You keep the kitchen going`, 4000); }
      else if (m.s === 'kmerge') { if (!host() || m.id !== sh.id || !Array.isArray(m.v) || !Array.isArray(m.v[0])) return; const n = i => clamp(+m.v[i] || 0, 0, 2000); sh.stars.push(...m.v[0].slice(0, 30).map(q => clamp(+q || 1, 1, 5))); sh.tips += n(1); sh.money += n(2); sh.lost += n(3); }
      else if (m.s === 'kend') { if (seen?.d.id === m.id) seen = null; if (!sh || host() || m.id !== sh.id) return; const r = m.r; if (!r || typeof r !== 'object') { stop(); return toast('The kitchen closed early', 2500); } r.stars = (Array.isArray(r.stars) ? r.stars : []).slice(0, 90).map(v => clamp(+v || 1, 1, 5)); for (const k of ['tips', 'money', 'best', 'lost', 'crew']) r[k] = clamp(+r[k] || 0, 0, 5000); stop(r); }
    },
    tick(dt, t) {
      if (!here()) { if (sh) quit(); if (floor) { clear(); uncamera(); } return; } X.look(PI, 1, .4);
      if (sh) {
        dt = Math.min(dt, .1); if (dashT > 0) { dashT -= dt; P.x += Math.sin(me.yaw) * dt * 8.5; P.z += Math.cos(me.yaw) * dt * 8.5; } working(dt);
        for (const e of heat(sh, dt)) { const S = stations(sh)[e.k]; if (e.v === 'cooked') tone(1320, 1760, .16, { v: .2 }); if (e.v === 'burnt') { tone(300, 180, .3, { v: .2, type: 'sawtooth' }); burst('puff', at(S.x, 1.3, S.z), 8, { size: .5 }); } if (e.v === 'fire') { toast('Fire! Stand next to it and fan it out', 3000); hiss(.7, 500, { v: .3 }); } if (host()) soon = 1; }
        if (host()) { const crew = crewHere(); sh.most = Math.max(sh.most || 1, crew); const spots = [[lx(), lz()], ...[...friends.values()].filter(f => f.cook === sh.id && f.room === 'grill').map(f => [f.p.x - R0.x, f.p.z - R0.z])]; for (const e of serveTime(sh, dt, { crew, birds: spots, guest: () => ({ sp: pick(Object.keys(SPECIES).filter(k => !SPECIES[k].story && !/ostrich|emperor/.test(k))), nm: pick(NAMES), hat: pick(HATS) }) })) if (e.v !== 'left') soon = 1;
          const on = mates(); for (const id of Object.keys(sh.hands)) if (id !== net.id) { if (on.includes(id)) delete away[id]; else if ((away[id] = (away[id] || 0) + dt) > 7) { letGo(sh, id); delete away[id]; soon = 1; } } sendT += dt; if (sendT > (net.direct ? .5 : .8) || soon && sendT > .1) send(); if (sh.over) return finish(); }
        else { sh.t += dt; for (const c of sh.cs) { c.u += dt; if (c.st === 'wait') c.pat = Math.max(.01, c.pat - dt / limit(sh, c.dish)); } if (sh.ev) sh.ev.e += dt; if ((actT += dt) > .55) tell(); guard(); }
        if (sh.rush && last !== sh.id + sh.rushDish + sh.nx) { if (!last.startsWith(sh.id + sh.rushDish)) toast(`A whole family, and all of them want ${DISHES[sh.rushDish].name}!`, 3200); last = sh.id + sh.rushDish + sh.nx; } if (!sh.rush) last = '';
      }
      const s = sh || (seen && Date.now() - seen.t < 4000 ? seen.d : idle = idle || newShift('idle', '', 0, R, 1)); draw(s, dt, t); orders(s, dt);
      // the pink frame: what the button does. White frames: where the thing in your wings can go. Yellow arrow: a hint while you are new
      pink.visible = false; dots.forEach(d => { d.visible = false; }); arrow.visible = false; if (!sh) return; const l = stations(sh); look(); if (sel >= 0) { const S = l[sel]; pink.visible = true; pink.position.set(S.x, topOf(S) + (S.k === 'C' ? .28 : .05), S.z); pink.scale.set((S.k === 'W' ? 2 : 1) * (1 + Math.sin(t * 6) * .025), 1, 1 + Math.sin(t * 6) * .025); }
      let n = 0; if (sh.hands[net.id]) for (const S of l) { if (S.i === sel || n >= dots.length) continue; const c = choice(sh, net.id, S.i); if (c && /^(lay|cook|onto|dish|serve|soak|get\+|add)$/.test(c[0])) { const d = dots[n++]; d.visible = true; d.position.set(S.x, topOf(S) + (S.k === 'C' ? .28 : .05), S.z); d.scale.set(S.k === 'W' ? 1.9 : .92, 1, .92); } }
      if (sh.lv < 2 && J().n < 6) { const q = hint(sh, net.id, [lx(), lz()]); if (q && q[0] !== sel) { const S = l[q[0]]; arrow.visible = true; arrow.position.set(S.x, 2.15 + Math.abs(Math.sin(t * 4)) * .35, S.z); mark('kh', at(S.x, 3, S.z - .3), X.cam, { text: q[1], bubble: true, edge: false }); } }
    },
  };
}
