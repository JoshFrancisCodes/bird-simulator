// Living in the towers of Waikīkī: renting a home, painting it, riding the elevator, mail, house parties, the rooftop pool
// and the zip line. The buildings are in towers.js. Everything here happens in the open world, so everybody can look in.
import { THREE, Mesher, G, SOFT, clamp, lerp, drop, damp, angle } from './kit.js';
import { h, toast, sheet, refresh, shut, opened } from './ui.js';
import { sfx, tone, hiss, call } from './audio.js';
import { Bird } from './bird.js';
import { DEN_WALLS, DEN_FLOORS, RECIPES } from './more.js';
import { TOWERS, HOMES, ROOMS8, W, D, FH, LIFT, POOL, ZIP, GLASS, homeAt, towerAt, stops, lamps } from './towers.js';
import { nameOfThing } from './placed.js';
import { SHOPS, PAPERS, FLOORS8, CEIL, WALL, papered, swatch, channel } from './cozy.js';
import { TREATS } from './more.js';
import { wash } from './wash.js';

const R = Math.random, rnd = n => R() * n | 0, pick = l => l[rnd(l.length)], hyp = Math.hypot, PI = Math.PI;
const GUESTS = [['Tita Bea', 'waxbill'], ['Uncle Moki', 'nene'], ['Sunny', 'redcrest'], ['Little Kai', 'zebradove'], ['Pono', 'myna'], ['Leilani', 'whitetern'], ['DJ Coco', 'javasparrow'], ['Big Al', 'moa'], ['Miss Pearl', 'kolea'], ['Makoa', 'pueo']];
const CHAT = ['I came for the snacks', 'You can see my nest from here!', 'Whose balcony is this? I am moving in', 'I flew up. The elevator scares me', 'Is this song about birds?', 'Sorry I am late. I live downstairs', 'This is the best party on this floor', 'I brought a mango. I also ate it', 'Do not tell the neighbors. I AM the neighbors'];
const SEES = [n => `Ooh, a ${n}!`, n => `Where did you find that ${n}?`, n => `I want a ${n} too`, n => `The ${n} really ties the room together`, n => `I sat on the ${n}. Sorry`];
const MAIL = ['Dear neighbor, somebody has been cannonballing into the pool at night. It was magnificent. Yours, the seventh floor.', 'Congratulations! You may already have won a mango. (You have not.)', 'To whoever sings at sunrise: we love it. Please never stop. Please start later.', 'A postcard from Alaska: “Cold. Flat. Lots of bugs. Wonderful.”', 'Lost: one sock. Birds do not wear socks, so it should be easy to find.', 'The elevator will be cleaned on Tuesday. Please keep your feathers inside the elevator.', 'Your balcony is the nicest one we can see from the sea. Signed, a turtle.', 'Dear neighbor, I baked too much. Then I ate it. I just wanted to tell somebody.', 'This is a reminder that nothing is due. Have a nice day.', 'Thank you for the wave yesterday! I was cleaning the window, but still.'];

export function makeHomes(A) {
  const { S, K, P, me, X, scene, world, friends, net, burst, earn, touch, by, V3 } = A;
  { const a = K.apt; K.apt = a && ROOMS8[a.i] ? { i: a.i, paid: +a.paid || 0, w: a.w | 0, f: a.f | 0 } : null; if (!K.next || typeof K.next !== 'object') K.next = { code: '', who: {} }; }
  const NW = DEN_WALLS.length, NF = DEN_FLOORS.length; if (!Array.isArray(K.papers)) K.papers = [];
  const out = () => X.out, mine = i => K.apt?.i === i, title = i => `${TOWERS[HOMES[i][0]].name}, ${HOMES[i][3].toLowerCase()}`, here = () => me.room ? null : homeAt(P.x, P.y, P.z), short = i => HOMES[i][3].replace(/^The /, '');
  // Everybody who lives in a home: [name, wall, floor, their id, the friend if they are here now]
  function living(i) { const l = mine(i) ? [[S.name, K.apt.w, K.apt.f, S.pid, null]] : [], seen = new Set([S.pid]); for (const f of friends.values()) if (f.pid && !seen.has(f.pid)) { seen.add(f.pid); if (f.apt?.[0] === i) l.push([f.name, f.apt[1], f.apt[2], f.pid, f]); } if (S.code && K.next.code === S.code) for (const [pid, q] of Object.entries(K.next.who)) if (!seen.has(pid) && q.a[0] === i) l.push([q.n, q.a[1], q.a[2], pid, null]); return l; }
  const names = l => l.map(q => q[0]).join(' and '), cost = i => { const l = living(i), p = l.length ? Math.round(HOMES[i][2] / 2) : HOMES[i][2]; return Math.max(0, p - (K.apt?.paid || 0)); };
  const cleanApt = a => { const n = (v, m) => clamp(+v | 0, 0, m); return Array.isArray(a) && ROOMS8[+a[0]] ? [+a[0], n(a[1], NW + PAPERS.length - 1), n(a[2], NF + FLOORS8.length - 1)] : null; };

  // ---------- what you see of who lives there: paint, a sign on the balcony ----------
  const shown = new Map();
  function paint(i, l) {
    const r = ROOMS8[i], g = new THREE.Group(), m = new Mesher(), b = (c, dx, y, dz, sx, sy, sz) => m.add(G.box, c, { at: [r.x + dx, r.y + y + sy / 2, r.z + dz], s: [sx, sy, sz] }), wi = l[0]?.[1] || 0, fi = l[0]?.[2] || 0, w = DEN_WALLS[wi] || PAPERS[wi - NW]?.[2] || DEN_WALLS[0], f = DEN_FLOORS[fi] || FLOORS8[fi - NF]?.[2] || DEN_FLOORS[0];
    b(w, 0, 0, -D / 2 + .32, W - .6, r.h, .04); for (const q of [1, -1]) b(w, q * (W / 2 - .32), 0, -3, .04, r.h, 4.5); for (let k = 0; k < 10; k++) b(f, 0, .005 + (k % 2) * .008, -D / 2 + .8 + k * 1.02, W - .6, .03, 1.015);
    const o = m.mesh(SOFT); o.castShadow = false; o.receiveShadow = true; g.add(o); const add = (p, x, y, z, ry = 0, rx = 0) => { p.position.set(r.x + x, r.y + y, r.z + z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; g.add(p); };
    if (PAPERS[wi - NW]) { add(papered(PAPERS, wi - NW, W - .6, r.h), 0, r.h / 2, -D / 2 + .35); for (const q of [1, -1]) add(papered(PAPERS, wi - NW, 4.5, r.h), q * (W / 2 - .35), r.h / 2, -3, -q * PI / 2); } if (FLOORS8[fi - NF]) add(papered(FLOORS8, fi - NF, W - .6, 10.2), 0, .05, -D / 2 + 5.39, 0, -PI / 2); const s = X.label(l.length ? `Home of ${names(l)}` : `For rent, ${HOMES[i][2]} seeds`, { size: 36, ...(l.length ? { bg: '#ffffff' } : { bg: '#ffc93c' }) }); s.position.set(r.x - 3.4, r.y + 1.7, r.z + D / 2 + 2.2); g.add(s); scene.add(g); return { g, s };
  }
  const keyFor = l => JSON.stringify(l.slice(0, 1).map(q => [q[1], q[2]]).concat([names(l)]));
  function look() {
    lamps(r => r.kind === 'L' || !!living(r.i).length);
    ROOMS8.forEach((r, i) => { const far = hyp(r.x - P.x, r.z - P.z), was = shown.get(i), l = living(i), k = keyFor(l); if (was && (far > 130 || was.k !== k || me.room)) { drop(was.g); shown.delete(i); } if (!me.room && far < 110 && !shown.has(i)) shown.set(i, { ...paint(i, l), k }); });
  }

  // ---------- renting ----------
  function moveIn(i) {
    const c = cost(i); if (S.seeds < c) return toast(`You need ${c - S.seeds} more seeds. Jobs at Ala Manu pay well`, 3800); const old = K.apt, a = old && ROOMS8[old.i], r = ROOMS8[i], l = living(i).filter(q => q[3] !== S.pid); S.seeds -= c;
    if (a) for (const p of S.placed) if (homeAt(p.x, p.y, p.z) === a) { p.x = +(p.x - a.x + r.x).toFixed(2); p.z = +(p.z - a.z + r.z).toFixed(2); const id = p.k.slice(2), up = p.y - a.y; p.y = +(r.y + (p.k[0] === 'h' && CEIL[id] ? r.h - .2 : up > r.h - 1 ? p.k[0] === 'p' || WALL[id] ? 1.7 : 0 : up)).toFixed(2); } // the movers carry everything over
    K.apt = { i, paid: Math.max(old?.paid || 0, l.length ? Math.round(HOMES[i][2] / 2) : HOMES[i][2]), w: l[0]?.[1] ?? old?.w ?? 0, f: l[0]?.[2] ?? old?.f ?? 0 }; shut(); touch(); out().sync(); net.send(X.profile()); look(); sfx.good(); burst('star', X.headOf(me), 24, { spread: 2, up: 4 }); net.send({ k: 'hi', s: 'movein', i }, { sure: true });
    toast(l.length ? `You live with ${names(l)} now!` : `Welcome home! ${title(i)} is yours`, 5000); toast(old ? 'The movers brought all your things over' : 'Decorate it with anything you own. Your home has its own page when you are inside', 5500);
  }
  const card = i => { const l = living(i), c = cost(i), m = mine(i); return h('div.card', h('h3', { style: { margin: '0 0 4px' } }, title(i)), h('p', { style: { margin: '0 0 8px' } }, HOMES[i][4]), h('p.dim', h('small', m ? 'You live here.' : l.length ? `${names(l)} ${l.length > 1 ? 'live' : 'lives'} here. As a roommate you pay half.` : `${HOMES[i][2]} seeds, once. Then it is yours for as long as you like.`)), h('div.wrap', !m && h('button.btn.small', { onclick: () => moveIn(i) }, l.length ? `Move in with ${names(l)}, ${c} seeds` : c ? `Rent it for ${c} seeds` : 'Move here for free'), here()?.i !== i && here()?.t === TOWERS[HOMES[i][0]] && h('button.btn.small.alt', { onclick: () => { shut(); lift(TOWERS[HOMES[i][0]], HOMES[i][1]); } }, 'Take me up'))); };
  const list = t => sheet('homes', t ? t.name : 'Homes in Waikīkī', () => [h('p', '“Real glass, real balconies. Fly in, fly out, and wave at everybody.”'), K.apt && h('p.dim', h('small', `What you paid for ${title(K.apt.i)} counts toward a new home, and the movers bring your things.`)), ...HOMES.map((q, i) => (!t || TOWERS[q[0]] === t) && card(i)), t && h('button.btn.small.alt', { onclick: () => { shut(); list(); } }, 'See all four towers')]);
  const view = i => sheet('homes', HOMES[i][3], () => [card(i)]);

  // ---------- your own page ----------
  function setColor(k, v) { K.apt[k] = v; sfx.pick(); touch(); net.send(X.profile()); look(); refresh(); }
  // Colors come with the home. Patterns are bought once
  function setPattern(k, i, l) { const id = k + i, base = k === 'w' ? NW : NF; if (!K.papers.includes(id)) { if (S.seeds < l[i][1]) return toast(`${l[i][1] - S.seeds} seeds to go for ${l[i][0].toLowerCase()}`); S.seeds -= l[i][1]; K.papers.push(id); sfx.good(); toast(`${l[i][0]}! It is up already`, 2600); } setColor(k, base + i); }
  const patterns = (k, l) => h('div.wrap', l.map((q, i) => h('button.btn.small.alt' + (K.apt[k] === (k === 'w' ? NW : NF) + i ? '.sel' : ''), { style: { display: 'flex', alignItems: 'center', gap: '8px', ...(K.apt[k] === (k === 'w' ? NW : NF) + i ? { boxShadow: '0 0 0 3px var(--hot)' } : {}) }, onclick: () => setPattern(k, i, l) }, h('span', { style: { width: '34px', height: '34px', borderRadius: '10px', background: swatch(l, i) } }), q[0], !K.papers.includes(k + i) && h('small', `${q[1]}`))));
  const page = () => sheet('myhome', title(K.apt.i), () => { const l = living(K.apt.i).filter(q => q[3] !== S.pid); return [l.length > 0 && h('p.dim', `You share this home with ${names(l)}.`), h('div.wrap', h('button.btn', { onclick: () => { shut(); store(); } }, 'Furniture store'), h('button.btn', { onclick: () => { shut(); out().page(); } }, 'Decorate'), h('button.btn.alt', { onclick: () => { shut(); throwParty(); } }, 'Throw a party')),
    h('h3', 'Walls'), h('div.wrap', DEN_WALLS.map((c, i) => h('button.sw' + (K.apt.w === i ? '.on' : ''), { ariaLabel: `Wall ${i + 1}`, style: { background: c }, onclick: () => setColor('w', i) }))), h('h3', 'Wallpaper'), patterns('w', PAPERS), h('h3', 'Floor'), h('div.wrap', DEN_FLOORS.map((c, i) => h('button.sw' + (K.apt.f === i ? '.on' : ''), { ariaLabel: `Floor ${i + 1}`, style: { background: c }, onclick: () => setColor('f', i) }))), h('h3', 'Special floors'), patterns('f', FLOORS8)]; });
  // The furniture store: one kind of thing at a time
  const FIRST = RECIPES.filter(r => r.buy && !Object.values(SHOPS).some(l => l.some(q => q[0] === r.id))), KINDS8 = [...Object.entries(SHOPS).map(([n, l]) => [n, l.map(q => RECIPES.find(r => r.id === q[0]))]), ['Classics', FIRST]]; let kind = 0;
  const store = () => sheet('homeshop', 'Furniture store', () => { const [n, l] = KINDS8[kind], has = l.filter(r => S.homeware.includes(r.id)).length; return [h('p.dim', h('small', 'Delivered right away. Buy it once and put out as many as you like, here, outside or in your nest.')), h('div.wrap', KINDS8.map(([t], i) => h('button.chip' + (i === kind ? '.on' : ''), { onclick: () => { kind = i; sfx.tap(); refresh(); } }, t))), h('p.dim', `${has} of ${l.length} are yours.${n === 'For the wall' ? ' Walk up to a wall to hang one. Fly to hang it higher.' : n === 'For the ceiling' ? ' These need the ceiling of a tower home.' : n === 'Small things' ? ' They fit on tables.' : ''}`),
    ...l.map(r => h('div.row', X.pic('h:' + r.id), h('div', r.name), S.homeware.includes(r.id) ? h('button.btn.small.alt', { onclick: () => { shut(); out().take('h:' + r.id); } }, 'Put it out') : h('button.btn.small', { onclick: () => { if (S.seeds < r.buy) return toast(`${r.buy - S.seeds} seeds to go`); S.seeds -= r.buy; S.homeware.push(r.id); sfx.good(); touch(); shut(); out().take('h:' + r.id); toast(`${r.name}! Walk to a good place and put it down`, 3500); } }, `${r.buy} seeds`)))]; });

  // ---------- things you can use at home ----------
  const once8 = (k, n) => X.play.once(k, n), READ = ['“How to Sit.” Chapter one: find something. Chapter two: sit. The end.', 'A white tern lays its egg on a bare branch. No nest at all. It just trusts the branch.', '“A Very Short History of Crumbs”, in nine volumes. You own volume seven.', 'The nēnē nearly vanished: about thirty were left. Now there are thousands.', '“My Life on a Mast”, by an old booby. It is mostly about the mast.', 'The word ʻāina means land, and also: that which feeds.', 'A humpback whale sings the same long song as all the others around it, and changes it a little every year.'], SKY = ['Hōkūleʻa, the star of gladness. It passes right over Hawaiʻi, so sailors knew they were home.', 'Makaliʻi, a small crowd of stars. When it rises at sunset, the season of peace begins.', 'A whale, far out. It waved. You waved back. Nobody will believe you.', 'The moon. Somebody left the lights on.', 'Another bird with a telescope, looking at you.', 'A ship, very small, going somewhere very big.'];
  const USE = {
    snack() { if (!once8('snack8')) return toast('You washed the pan. You are proud of the pan', 2600); const t = pick(TREATS); S.treats[t.id] = (S.treats[t.id] || 0) + 1; touch(); sfx.good(); burst('puff', X.headOf(me), 8, { up: 2 }); toast(`You made ${t.name.toLowerCase()}! It is in your pouch`, 3200); },
    fridge() { if (S.tummy > 92) return toast(pick(['You looked inside. Nothing has changed since last time', 'You are full. You looked anyway']), 2600); if (!once8('fridge8', 4)) return toast('Only a lemon left. It has been there for years', 2800); S.tummy = Math.min(100, S.tummy + 30); sfx.eat(); toast(pick(['Cold mango. Perfect', 'Leftover rice and seaweed. Even better the next day', 'You drank the juice straight from the bottle. It is your house']), 3000); touch(); },
    coffee8() { sfx.eat(); hiss(.9, 1800, { v: .12 }); burst('puff', X.headOf(me), 6, { up: 2, size: .3 }); me.dance = me.dance || 2; toast(pick(['One coffee. Now you can hear colors', 'A leaf drawn in the milk! It looks like a foot', 'Strong. Your feathers stand up by themselves']), 2800); },
    channel() { sfx.tap(); toast(channel(), 1800); }, stars8() { tone(880, 1320, .5, { v: .1 }); toast(pick(SKY), 5000); }, read8() { sfx.pick(); sheet('letter', 'From the bookcase', () => [h('p.quote', pick(READ)), h('button.btn.small.alt', { onclick: () => { shut(); USE.read8(); } }, 'Another one')]); }, arcade8: () => arcade(),
  };
  // Bug Bop: they pop up, you tap them. Gold ones count three times
  function arcade() {
    let on = 0, n = 0, left = 20, next = 0, bugs = [], raf = 0, was = 0; const best = () => K.best.arcade8 || 0, say = h('p', { style: { textAlign: 'center', fontWeight: 600, fontSize: '20px' } }, `Best: ${best()}`), go = h('button.btn', { onclick: () => { if (on) return; on = 1; n = 0; left = 20; next = 0; was = 0; go.hidden = true; raf = requestAnimationFrame(run); } }, 'Start');
    const cells = Array.from({ length: 9 }, (_, i) => { const b = h('button', { ariaLabel: `Hole ${i + 1}` }, h('i')); b.addEventListener('pointerdown', e => { e.preventDefault(); const q = bugs.find(q => q.i === i); if (!on || !q) return; bugs.splice(bugs.indexOf(q), 1); n += q.gold ? 3 : 1; b.className = ''; tone(500 + n * 12, 900 + n * 16, .08, { v: .2 }); }); return b; });
    function run(ms) { if (opened() !== 'arcade8') return; const dt = Math.min(.1, was ? (ms - was) / 1000 : 0); was = ms; left -= dt; next -= dt; for (const q of [...bugs]) if ((q.t -= dt) <= 0) { bugs.splice(bugs.indexOf(q), 1); cells[q.i].className = ''; } if (next <= 0 && bugs.length < 4) { const i = rnd(9); if (!bugs.some(q => q.i === i)) { const gold = R() < .14; bugs.push({ i, gold, t: gold ? .75 : .7 + left * .025 }); cells[i].className = gold ? 'up gold' : 'up'; next = .22 + left * .016; } } say.textContent = `${n} points, ${Math.ceil(Math.max(0, left))} seconds`; if (left > 0) return void requestAnimationFrame(run);
      on = 0; bugs.forEach(q => { cells[q.i].className = ''; }); bugs = []; const top = n > best(); if (top) K.best.arcade8 = n; const pay = once8('arcade8', 3) ? clamp(Math.round(n / 4), 1, 14) : 0; if (pay) earn(pay, 1); touch(); sfx.good(); say.textContent = `${n} points${top ? ', a new best!' : `. Best: ${best()}`}${pay ? ` ${pay} seeds` : ''}`; go.textContent = 'Again'; go.hidden = false; }
    sheet('arcade8', 'Bug Bop', () => [say, h('div.bugs', cells), go]);
  }
  // Who may put things down at a spot
  function may(p) { const r = homeAt(p.x, p.y, p.z); if (!r) return ''; if (r.kind === 'L') return 'The lobby belongs to everybody'; if (mine(r.i)) return ''; const l = living(r.i); return l.length ? `Only ${names(l)} can decorate here` : 'Rent this home first, then you can decorate it'; }
  // Before there were homes up here, things could stand on these roofs
  { let n = 0; for (const p of S.placed) { const t = towerAt(p.x, p.z), r = homeAt(p.x, p.y, p.z); if (t && p.y > t.y + 1 && p.y < t.top - .5 && !(r && mine(r.i))) { p.y = +t.top.toFixed(2); n++; } } if (n) touch(); }

  // ---------- the elevator ----------
  const cabs = new Map(); let trip = null; const shaft = t => [t.x + LIFT, t.z - D / 2 - 1.25], doorAt = (t, y) => V3(t.x + LIFT, y, t.z - D / 2 + 2.5);
  function cabOf(t) { let c = cabs.get(t.id); if (!c) { const g = new THREE.Group(), m = new Mesher(), box = G.box; m.add(box, '#f4e3c4', { at: [0, -.08, 0], s: [2, .16, 2] }); m.add(box, t.c2, { at: [0, 3.1, 0], s: [2, .16, 2] }); m.add(box, '#ffe9a8', { at: [0, 3, 0], s: [1, .05, 1] }); m.add(box, '#ffc93c', { at: [0, 1, -.95], s: [1.8, .08, .08] }); for (const a of [1, -1]) for (const b of [1, -1]) m.add(box, t.c2, { at: [a * .94, 1.5, b * .94], s: [.09, 3, .09] }); g.add(m.mesh(SOFT)); const w = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.9, 1.9), GLASS); w.position.y = 1.5; w.userData.shared = 1; g.add(w); const [x, z] = shaft(t); g.position.set(x, t.y, z); scene.add(g); cabs.set(t.id, c = { g, y: t.y }); } return c; }
  function lift(t, lv) { const s = stops(t).find(q => q[0] === lv); if (!s || me.rail) return; const from = homeAt(P.x, P.y, P.z)?.y ?? (P.y > t.top - 1 ? t.top : t.y); trip = { t, y0: from, y1: s[1], s, k: 0, len: Math.max(1.6, Math.abs(s[1] - from) / 5.5) }; me.rail = 1; me.perch = me.goal = null; me.dance = 0; me.mode = 'walk'; me.v.set(0, 0, 0); me.lie = 0; const [x, z] = shaft(t); P.set(x, from + .02, z); cabOf(t).y = from; me.yaw = PI; tone(660, 660, .3, { v: .2 }); tone(880, 880, .4, { v: .12 }); X.snap(); }
  function ride(dt) { const r = trip; r.k = Math.min(1, r.k + dt / r.len); const e = r.k * r.k * (3 - 2 * r.k), y = lerp(r.y0, r.y1, e); P.y = y + .02; me.v.set(0, 0, 0); cabOf(r.t).y = y; me.yaw += angle(PI - .5 - me.yaw) * damp(4, dt); X.look(-.75, damp(5, dt), .3); if (r.k >= 1) land(); }
  function land() { const r = trip; trip = null; me.rail = 0; P.copy(doorAt(r.t, r.y1 + .02)); me.yaw = 0; me.mode = 'walk'; X.look(0, 1, .22); X.snap(); tone(880, 880, .25, { v: .2 }); setTimeout(() => tone(660, 660, .5, { v: .16 }), 180); const l = r.s[3]?.i >= 0 ? living(r.s[3].i) : []; toast(r.s[3]?.i >= 0 ? mine(r.s[3].i) ? 'Home sweet home' : l.length ? `${r.s[2]}. ${names(l)} ${l.length > 1 ? 'live' : 'lives'} here` : `${r.s[2]}, for rent` : r.s[2], 2200); }
  const panel = t => sheet('lift', t.name, () => { const at = here(), y = at ? at.y : P.y > t.top - 1 ? t.top : t.y; return [...stops(t)].reverse().map(([lv, sy, n, r]) => { const l = r?.i >= 0 ? living(r.i) : []; return h('div.row', h('div', n, h('small', Math.abs(sy - y) < 1 ? 'You are here' : r?.i >= 0 ? l.length ? names(l) : 'For rent' : lv ? 'Under the open sky' : 'The way out')), Math.abs(sy - y) > 1 && h('button.btn.small', { onclick: () => { shut(); lift(t, lv); } }, lv ? 'Go' : 'Go down')); }); });
  function nearLift() { const t = towerAt(P.x, P.z, 1); if (!t) return null; const r = here(), y = r ? r.y : P.y > t.top - .6 ? t.top : null; return y != null && Math.abs(P.y - y) < 1.2 && hyp(P.x - t.x - LIFT, P.z - t.z + D / 2 - .8) < 1.9 ? t : null; }

  // ---------- mail ----------
  function mail() { if (!X.play.once('mail8')) return toast('Your mailbox is empty. New mail every day', 2600); const n = 6 + rnd(10), k = pick(['petal', 'silk', 'shell', 'clay']); S.mats[k] = (S.mats[k] || 0) + 2; K.done.mail = (K.done.mail || 0) + 1; earn(n, 2); sfx.good(); touch(); sheet('letter', 'Your mail', () => [h('p.quote', MAIL[(K.done.mail - 1) % MAIL.length]), h('p.dim', `And a small envelope with ${n} seeds and something nice for your pouch.`)]); }

  // ---------- house parties ----------
  let party = null;
  function throwParty() { if (!K.apt || party) return; const i = K.apt.i; if (here()?.i !== i) return toast('Go home first, or nobody will let your guests in'); start(i, 1); net.send({ k: 'hi', s: 'party', i }, { sure: true }); toast('Your guests are on their way! Leave the balcony door open', 4000); }
  function start(i, own) {
    const r = ROOMS8[i], things = out().live ? [...out().live.values()].filter(o => homeAt(o.p.x, o.p.y, o.p.z) === r && o.p.k[0] === 'h').map(o => nameOfThing(o.p.k).toLowerCase()) : []; party = { i, r, own, t: 0, beat: 0, things, said: 1, l: GUESTS.map(g => [R(), g]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, [n, sp]], j) => { const b = new Bird(sp, { hat: pick(['party', 'none', 'flowers', 'none']) }), tag = X.label(n, { size: 32 }); scene.add(b.root, tag); return { n, b, tag, p: V3(r.x - 14 + j * 5, r.y + 5 + j % 3 * 2, r.z + 34 + j * 4), at: j * 1.1, to: spot(r), yaw: PI, st: 0, next: 5 + R() * 6, dance: 1 + rnd(4), v: 0 }; }) };
  }
  const free = (r, x, z) => { const p = V3(x, r.y + .05, z), y = A.floor(x, z, r.y + .4); if (y > r.y + .2) return false; X.shove(p); return hyp(p.x - x, p.z - z) < .02; };
  function spot(r) { for (let n = 0; n < 20; n++) { const x = r.x + (R() - .5) * 9, z = r.z - 3 + R() * 7.4; if (free(r, x, z)) return V3(x, r.y, z); } return V3(r.x, r.y, r.z + 3); }
  const line = () => party.things.length && R() < .55 ? pick(SEES)(pick(party.things)) : pick(CHAT);
  function partyTick(dt, t) {
    const q = party, near = P.distanceTo(V3(q.r.x, q.r.y, q.r.z)) < 45; q.t += dt; const over = q.t > 55; if (near && !over && q.t > 6 && (q.beat -= dt) < 0) { q.beat += .26; if (q.beat < -1) q.beat = 0; q.n = (q.n || 0) + 1; const v = .16 * clamp(1.3 - P.distanceTo(V3(q.r.x, q.r.y, q.r.z)) / 35, .15, 1), k = q.n % 16; if (k % 4 === 0) tone(110, 60, .14, { v: v * 1.5 }); if (k % 4 === 2) hiss(.05, 5000, { v: v * .5 }); if ([0, 3, 6, 8, 11, 14].includes(k)) { const f = [262, 330, 392, 440][(q.n / 16 + k) % 4 | 0]; tone(f, f, .16, { v: v * .7, type: 'triangle' }); } }
    for (const g of q.l) {
      const goal = over ? V3(q.r.x + (g.at - 3) * 5, q.r.y + 9, q.r.z + 60) : g.to, inn = g.p.z < q.r.z + D / 2, gate = V3(q.r.x + (g.at - 3) * .3, q.r.y + (over ? 1.4 : 1), q.r.z + D / 2 + .8); if (q.t < g.at) { g.b.root.visible = g.tag.visible = false; continue; } g.b.root.visible = g.tag.visible = near;
      const to = !over && !inn && g.p.z > gate.z + .8 || over && inn ? gate : goal, d = to.clone().sub(g.p), L = d.length(), fly = !inn || over, sp = fly ? 11 : 2.4, moving = L > .25; if (moving) { d.multiplyScalar(Math.min(sp, L * 4 + .6) / L); g.p.addScaledVector(d, dt); g.yaw += angle(Math.atan2(d.x, d.z) - g.yaw) * damp(8, dt); } if (inn && !over) g.p.y = lerp(g.p.y, q.r.y, damp(9, dt)); const down = g.p.y < q.r.y + .15;
      if (!over && q.t > g.next && !moving) { g.next = q.t + 5 + R() * 7; g.to = spot(q.r); g.dance = 1 + rnd(4); }
      if (near) { g.b.root.position.copy(g.p); g.b.root.rotation.y = g.yaw; g.b.pose({ mode: down ? 'walk' : 'fly', speed: moving ? sp : 0, vy: 0, flap: !down, dance: moving || !down ? 0 : g.dance }, t + g.at, dt); g.tag.position.set(g.p.x, g.p.y + g.b.height + .5, g.p.z); if (g.say) { g.say.position.set(g.p.x, g.p.y + g.b.height + 1.05, g.p.z); if (q.t > g.sayT) { drop(g.say); g.say = null; } } }
    }
    if (near && !over && q.t > 9 && q.t > q.said) { q.said = q.t + 3.2; const g = pick(q.l); if (g.say) drop(g.say); g.say = X.label(line(), { size: 34 }); g.sayT = q.t + 4; scene.add(g.say); call(g.b.sp || 'robin', .3); }
    if (over && !q.bye) { q.bye = 1; if (q.own) { if (X.play.once('party8')) { const n = 14 + Math.min(16, q.things.length * 2); earn(n, 5); S.treats.cake = (S.treats.cake || 0) + 1; toast(`What a party! Your guests left ${n} seeds and a whole cake`, 5000); sfx.good(); touch(); } else toast('What a party! Somebody left a feather in the sink', 4000); } } if (q.t > 63) endParty();
  }
  function endParty() { for (const g of party.l) { g.b.dispose(); drop(g.tag); if (g.say) drop(g.say); } party = null; }

  // ---------- the rooftop pool ----------
  let fall = 0, wet = false; const inPool = p => Math.abs(p.x - POOL.x) < POOL.hx && Math.abs(p.z - POOL.z) < POOL.hz && p.y < POOL.y + 1 && p.y > POOL.y - .5;
  for (const [x, z, yaw] of [[-1.4, .7, .4], [1.6, -.8, 2]]) X.beach.towels.push({ x: POOL.x + x, y: POOL.y + .33, z: POOL.z + z, yaw, up: .62, n: 'Float on the ring' });
  function poolTick(dt) {
    const now = !me.room && inPool(P); if (now && !wet) { const v = -fall; if (v > 9 && !me.rail) { const s = clamp(5 + (v - 9) * .32, 5, 10), n = Math.round(s * 10) / 10; for (let i = 0; i < 4; i++) burst('drop', V3(P.x, POOL.y + .9, P.z), 16, { up: 5 + i * 2, spread: 2 + i, fall: 9 }); sfx.splash(); hiss(.6, 700, { v: .35 }); const b = K.best.cannon || 0; if (n > b) K.best.cannon = n; const paid = X.play.once('cannon8', 3); if (paid) earn(Math.round(n), 1); toast(`Cannonball! ${n.toFixed(1)} out of 10${n > b && b ? ', your best yet' : ''}. ${n > 9 ? 'The whole roof is wet' : n > 7 ? 'Ikaika pretends he did not see it' : 'Come in faster!'}`, 4200); net.send({ k: 'hi', s: 'cannon', v: n }); touch(); } else { sfx.splash(); burst('drop', P, 6, { up: 2, fall: 7 }); } }
    if (now && me.mode === 'walk' && hyp(me.v.x, me.v.z) > 1.5 && R() < dt * 7) burst('drop', V3(P.x, POOL.y + .8, P.z), 2, { up: 1.5, fall: 7 }); wet = now; fall = me.mode === 'fly' ? Math.min(fall * .8, me.v.y) : 0;
  }
  function zip() { const { path, stars } = ZIP; X.lands.api.go({ path, stars, wide: 1.4, lift: .1, min: 9, max: 25, pull: 14, dust: 'petal', seat: 1, done(got) { const best = K.best.zip8 || 0; if (got > best) K.best.zip8 = got; const paid = got && X.play.once('zip8', 5); if (paid) earn(got, 1); sfx.good(); burst('star', P, 14, { up: 3 }); toast(`${got} of ${stars.length} flowers${got > best && best ? ', your best yet!' : ''}${paid ? ` ${got} seeds` : ''}`, 3600); touch(); } }); toast('Over the beach and across the water! Lean to catch the flowers', 3200); }

  // ---------- window washing ----------
  const washing = () => A.office('glass', ['You hang outside on a little wooden seat, with a bucket.', 'Wipe the whole pane. The brown spots are from gulls, and need a few more strokes.', 'Do not stare at the people inside. They are staring at you anyway.'], () => wash(A));

  let slow = 9, hello = 0;
  return {
    api: { mine, living, homeAt }, may, page, store, list, lift, start, cabOf, get party() { return party; }, get riding() { return !!trip; }, ride, flap() { },
    home: () => K.apt && { name: title(K.apt.i), go() { const r = ROOMS8[K.apt.i]; X.warp(V3(r.x, r.y + .05, r.z + 2)); } },
    extra: () => ({ apt: K.apt ? [K.apt.i, K.apt.w, K.apt.f] : 0 }), DO: { ...USE, records: () => { const n = 'cdefgab', s = [0, 2, 4, 5, 4, 2, 1, 0]; s.forEach((k, i) => setTimeout(() => { const f = [262, 294, 330, 349, 392, 440, 494][k]; tone(f, f, .5, { v: .18, type: 'triangle' }); tone(f / 2, f / 2, .5, { v: .1 }); }, i * 260)); me.dance = me.dance || 1; toast(pick(['Side A: Waves for relaxing', 'Uncle Moki and his nose flute, live', 'It skips a little. That is the best part']), 2600); } },
    acts(add) {
      if (me.room || me.rail || P.x < 1520 || P.x > 1590) return; const t = nearLift(); if (t) add('Elevator', () => panel(t), .1); const r = here();
      if (r?.kind === 'L') { if (hyp(P.x - r.x - W / 2, P.z - r.z + 2.9) < 2.4 && K.apt && TOWERS[HOMES[K.apt.i][0]] === r.t) add('Check your mail', mail, .4); if (hyp(P.x - r.x + 3.2, P.z - r.z + .4) < 2.6) add('See the homes', () => list(r.t), .3); }
      else if (r) { if (mine(r.i)) { add('Your home', page, .8); if (hyp(P.x - r.x + 2.6, P.z - r.z + D / 2 - 1.6) < 1.7) add('Bake something', () => X.play.DO.cook(), .7); } else add(living(r.i).length ? 'About this home' : 'Rent this home', () => view(r.i), .4); }
      if (ZIP.a && P.distanceTo(ZIP.a) < 2.8) add('Ride the zip line', zip, .05);
    },
    offers: f => { const t = TOWERS.find(t => t.boss === f.id); return t ? [h('button.btn.small.gold', { onclick: () => { shut(); list(t); } }, 'See the homes'), f.id === 'ikaika' && h('button.btn.small', { onclick: () => { shut(); washing(); } }, 'Wash windows')] : []; },
    msg(f, m) {
      if (m.k === 'me') { f.apt = cleanApt(m.apt); if (S.code && f.pid && f.pid !== S.pid) { if (K.next.code !== S.code) K.next = { code: S.code, who: {} }; const w = K.next.who, was = JSON.stringify(w[f.pid]); if (f.apt) w[f.pid] = { n: f.name, a: f.apt }; else delete w[f.pid]; const ks = Object.keys(w); if (ks.length > 11) delete w[ks[0]]; if (JSON.stringify(w[f.pid]) !== was) { touch(); slow = 9; } } }
      if (m.k !== 'hi' || !f.name) return; const i = +m.i; if (m.s === 'movein' && ROOMS8[i]) toast(mine(i) ? `${f.name} is your new roommate!` : `${f.name} moved into ${title(i)}`, 4500); if (m.s === 'party' && ROOMS8[i]) { toast(`${f.name} is having a house party! ${title(i)}`, 5500); if (!party) start(i, 0); }
      if (m.s === 'cannon' && f.p.distanceTo(P) < 40) { for (let j = 0; j < 3; j++) burst('drop', V3(f.p.x, POOL.y + .9, f.p.z), 14, { up: 5 + j * 2, spread: 2 + j, fall: 9 }); sfx.splash(); toast(`${f.name}: ${clamp(+m.v || 0, 0, 10).toFixed(1)} out of 10`, 2500); }
    },
    tick(dt, t) {
      if ((slow += dt) > 1) { slow = 0; look(); } if (party) partyTick(dt, t); if (P.x > 1500 && P.x < 1600) poolTick(dt);
      if (P.x > 1500 && P.x < 1600 && !me.room) for (const t2 of TOWERS) { const c = cabOf(t2), [x, z] = shaft(t2); for (const f of friends.values()) if (f.name && !f.room && hyp(f.p.x - x, f.p.z - z) < .6 && trip?.t !== t2) c.y = f.p.y; c.g.position.y = lerp(c.g.position.y, c.y, trip?.t === t2 ? 1 : damp(12, dt)); }
      if (!hello && !K.apt && here()?.i >= 0) { hello = 1; toast('You can live here! Press “Rent this home”, or ask at the desk in the lobby', 5000); }
    },
  };
}
