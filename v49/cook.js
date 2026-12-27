// The rules of the kitchen at the Hungry Nēnē, and nothing else: no drawing, no network, no page. One shift is one plain
// object, so it can be sent to another phone and carried on there. use() gives the same result on every phone.
// What it looks like is in cooklook.js, and the shift itself (buttons, orders, friends) in kitchen.js.

// Every ingredient: its names, and what has to happen to it, in order. cut and pound are done on a board, the rest on the hot side
export const ING = {
  pine: { raw: 'pineapple', name: 'cut pineapple', steps: ['cut'] },
  papaya: { raw: 'papaya', name: 'cut papaya', steps: ['cut'] },
  rice: { raw: 'rice', name: 'cooked rice', steps: ['pot'], two: 1 },
  ahi: { raw: 'ʻahi', name: 'cubed ʻahi', steps: ['cut'] },
  loaf: { raw: 'luncheon meat', name: 'grilled slices', mid: 'slices', steps: ['cut', 'grill'] },
  nori: { raw: 'nori', name: 'nori', steps: [] },
  patty: { raw: 'patty', name: 'grilled patty', steps: ['grill'] },
  gravy: { raw: 'gravy', name: 'gravy', steps: [] },
  shrimp: { raw: 'shrimp', name: 'garlic shrimp', steps: ['grill'] },
  greens: { raw: 'greens', name: 'chopped greens', steps: ['cut'] },
  noodles: { raw: 'noodles', name: 'hot noodles', steps: ['pot'] },
  cake: { raw: 'fish cake', name: 'sliced fish cake', steps: ['cut'] },
  dough: { raw: 'dough', name: 'golden dough', steps: ['fry'] },
  sugar: { raw: 'sugar', name: 'sugar', steps: [] },
  pork: { raw: 'pork', name: 'kālua pork', steps: ['imu'] },
  cabbage: { raw: 'cabbage', name: 'chopped cabbage', steps: ['cut'] },
  lau: { raw: 'laulau bundle', name: 'steamed laulau', steps: ['imu'] },
  kalo: { raw: 'kalo', name: 'poi', mid: 'steamed kalo', steps: ['imu', 'pound'] },
};
// [what is in it, the rank that knows it, price]
export const DISHES = {
  fruit: { name: 'Fruit bowl', of: ['pine', 'papaya'], lv: 0, price: 6 },
  poke: { name: 'Poke bowl', of: ['rice', 'ahi'], lv: 0, price: 9 },
  musubi: { name: 'Musubi', of: ['rice', 'loaf', 'nori'], lv: 1, price: 11 },
  loco: { name: 'Loco moco, no egg', of: ['rice', 'patty', 'gravy'], lv: 1, price: 11 },
  shrimp: { name: 'Garlic shrimp', of: ['rice', 'shrimp', 'greens'], lv: 2, price: 13 },
  saimin: { name: 'Saimin', of: ['noodles', 'cake', 'greens'], lv: 2, price: 13 },
  malasada: { name: 'Malasadas', of: ['dough', 'sugar'], lv: 3, price: 9 },
  kalua: { name: 'Kālua plate', of: ['pork', 'cabbage', 'rice'], lv: 3, price: 15 },
  laulau: { name: 'Laulau and poi', of: ['lau', 'kalo'], lv: 4, price: 16 },
  luau: { name: 'The big lūʻau plate', of: ['pork', 'lau', 'kalo', 'pine'], lv: 5, price: 26 },
};
export const HOT = { // seconds until it is done, seconds until it burns after that, the name, and what the button says
  pot: [9, 15, 'Pot', 'Cook the'], grill: [7, 9, 'Grill', 'Grill the'], fry: [6, 8, 'Fryer', 'Fry the'], imu: [13, 1e9, 'Imu', 'Into the imu:'],
};
// Three kitchens, seen from above. The guests sit along the top. C ingredient, B board, K hot side, P plates, S sink, X bin, # counter, T the tree
export const LAYOUTS = [
  ['The long counter', ['C.......K', 'C.......K', 'C..BB#..K', 'C..#P#..K', 'C.......K', 'C.......X', 'CCC...#S#']],
  ['Two sides', ['C...#...K', 'C...B...K', 'C...P...K', 'C...B...K', 'C...#...K', 'C.......X', 'CCC...#S#']],
  ['Around the tree', ['C.......K', 'C.B...#.K', 'C...T...K', 'C.......K', 'C.#...B.K', 'C...P...X', 'CCC...#S#']],
];
export const CELL = 1.25, SEATS = [0, 1, 2, 3, 4].map(i => (i - 2) * 2.5), PASS = -4.4, SEAT_Z = -5.75, OPEN = 180, PLATES = 5;
const Z0 = -3.15, clamp = (v, a, b) => v < a ? a : v > b ? b : v, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// ---------- what an item is ----------
// 'ahi:0' fresh, 'ahi:1' one step further, 'ahi:x' burnt, 'plate|ahi,rice', 'dirty:2' two plates to wash
export const isPlate = i => !!i && i.startsWith('plate|'), onPlate = i => i.slice(6).split(',').filter(Boolean);
const idOf = i => i.split(':')[0], isFood = i => !!i && has(ING, idOf(i)), burnt = i => !!i && i.endsWith(':x');
export const nextStep = i => isFood(i) && !burnt(i) ? ING[idOf(i)].steps[+i.split(':')[1]] : undefined;
export const ready = i => isFood(i) && !burnt(i) && nextStep(i) === undefined;
const further = i => `${idOf(i)}:${+i.split(':')[1] + 1}`;
export function itemName(i) {
  if (!i) return ''; if (isPlate(i)) { const d = dishOf(i), l = onPlate(i); return d ? DISHES[d].name.toLowerCase() : l.length ? 'plate' : 'empty plate'; }
  if (i.startsWith('dirty')) return 'dirty plates'; const g = ING[idOf(i)]; return burnt(i) ? `burnt ${g.raw}` : ready(i) ? g.name : i.endsWith(':0') ? g.raw : g.mid;
}
const same = (a, b) => a.length === b.length && a.every(q => b.includes(q));
export const dishOf = i => isPlate(i) ? Object.keys(DISHES).find(d => same(DISHES[d].of, onPlate(i))) : undefined;
const fits = (s, l) => s.menu.some(d => l.every(q => DISHES[d].of.includes(q))); // could still become something on today's menu
const canAdd = (s, plate, i) => ready(i) && !onPlate(plate).includes(idOf(i)) && fits(s, [...onPlate(plate), idOf(i)]);
const added = (plate, i) => 'plate|' + [...onPlate(plate), idOf(i)].sort().join();

// ---------- the kitchen ----------
export const ingsOf = menu => [...new Set(menu.flatMap(d => DISHES[d].of))];
export const washing = s => s.lv >= 2;
const kept = new Map();
export function stations(s) { // every counter with a number of its own, the same on every phone
  const key = `${s.lay}|${s.menu}|${washing(s)}`; if (kept.has(key)) return kept.get(key);
  const ings = ingsOf(s.menu), kinds = Object.keys(HOT).filter(k => ings.some(i => ING[i].steps.includes(k))), use = k => ings.filter(i => ING[i].steps.includes(k)).length + (k === 'pot' ? 1 : 0), most = [...kinds].sort((a, b) => use(b) - use(a)), hot = [...kinds, ...most, ...most.slice(0, kinds.length - 1)], out = [];
  LAYOUTS[s.lay][1].forEach((row, r) => [...row].forEach((c, i) => {
    if (c === '.') return; const o = { k: c, x: (i - 4) * CELL, z: Z0 + r * CELL };
    if (c === 'K') { o.hot = hot.shift(); if (!o.hot) o.k = '#'; } if (c === 'S' && !washing(s)) o.k = '#'; out.push(o);
  }));
  const far = o => o.x < -4 && o.z > 4; for (const o of out.filter(o => o.k === 'C').sort((a, b) => far(a) - far(b))) { o.ing = ings.shift(); if (!o.ing) o.k = '#'; } // the corner is hard to reach, so it comes last
  SEATS.forEach((x, j) => out.push({ k: 'W', x, z: PASS, j })); out.forEach((o, i) => { o.i = i; }); if (kept.size > 20) kept.clear(); kept.set(key, out); return out;
}
export const guestAt = (s, j) => s.cs.find(c => c.seat === j && c.st === 'wait');
const wanting = (s, dish, j) => { const c = j == null ? null : guestAt(s, j); return c?.dish === dish ? c : s.cs.filter(c => c.st === 'wait' && c.dish === dish).sort((a, b) => a.pat - b.pat)[0]; };

// The one thing you can do at a counter with what you are holding: [what, words for the button]. Null when there is nothing
export function choice(s, who, k) {
  const S = stations(s)[k], h = s.hands[who] || '', o = s.st[k], i = o?.i; if (!S || S.k === 'T') return null;
  const plate = isPlate(h), take = () => ['take', `Take the ${itemName(i)}`], add = () => ['add', `Add the ${itemName(i)}`];
  if (S.k === 'C') { const raw = S.ing + ':0', name = ING[S.ing].raw; if (!h) return ['get', `Take ${name}`]; if (h === raw) return ['back', `Put the ${name} back`]; return plate && canAdd(s, h, raw) ? ['get+', `Add ${name}`] : null; }
  if (S.k === '#') { if (!h) return i ? take() : null; if (!i) return ['put', `Put down the ${itemName(h)}`]; if (plate && canAdd(s, h, i)) return add(); return isPlate(i) && canAdd(s, i, h) ? ['onto', 'Put it on the plate'] : null; }
  if (S.k === 'B') { const st = nextStep(i), word = q => q === 'pound' ? 'Pound' : 'Chop'; if (i && (st === 'cut' || st === 'pound')) return h ? null : ['chop', `${word(st)} the ${itemName(i)}`]; if (!i) { const q = nextStep(h); return q === 'cut' || q === 'pound' ? ['lay', `${word(q)} the ${itemName(h)}`] : null; } return !h ? take() : plate && canAdd(s, h, i) ? add() : null; }
  if (S.k === 'K') { if (!i) return nextStep(h) === S.hot ? ['cook', `${HOT[S.hot][3]} ${itemName(h)}`] : null; if (o.fire) return ['fan', 'Fan the fire out!']; if (burnt(i)) return h ? null : ['scrape', 'Scrape it out']; if (nextStep(i) === S.hot) return null; return !h ? take() : plate && canAdd(s, h, i) ? add() : null; }
  if (S.k === 'P') { if (h === 'plate|') return ['unplate', 'Put the plate back']; if (washing(s) && s.plates < 1) return null; return !h ? ['plate', 'Take a plate'] : ready(h) && fits(s, [idOf(h)]) ? ['dish', 'Put it on a plate'] : null; }
  if (S.k === 'S') { if (h.startsWith('dirty')) return ['soak', 'Wash the plates']; return !h && i ? ['scrub', 'Keep washing'] : null; }
  if (S.k === 'X') return !h || h === 'plate|' || h.startsWith('dirty') ? null : ['bin', plate ? 'Empty the plate' : `Throw away the ${itemName(h)}`];
  if (S.k === 'W') { const d = dishOf(h); if (d && wanting(s, d, S.j)) return ['serve', `Serve the ${DISHES[d].name.toLowerCase()}`]; return s.dirty[S.j] && (!h || h.startsWith('dirty')) ? ['clear', 'Clear the plate'] : null; }
  return null;
}
export const busyWork = v => v === 'chop' || v === 'scrub' || v === 'fan' || v === 'lay' || v === 'soak'; // goes on by itself while you stand there
// Does it. v says what the player saw on the button: if somebody else was quicker, nothing happens. Gives what happened, for the sounds
export function use(s, who, k, v) {
  const c = choice(s, who, k); if (!c || c[0] !== v) return null; const S = stations(s)[k], h = s.hands[who] || '', o = s.st[k], hold = i => { if (i) s.hands[who] = i; else delete s.hands[who]; }, out = { v, k };
  if (v === 'get') hold(S.ing + ':0'); else if (v === 'back') hold(''); else if (v === 'get+') hold(added(h, S.ing + ':0'));
  else if (v === 'put') { s.st[k] = { i: h, p: 0 }; hold(''); } else if (v === 'onto') { o.i = added(o.i, h); hold(''); }
  else if (v === 'take' || v === 'add') { hold(v === 'add' ? added(h, o.i) : o.i); if (o.n > 1) { o.n--; o.keep = 1; o.p = 0; } else delete s.st[k]; }
  else if (v === 'lay') { s.st[k] = { i: h, p: 0 }; hold(''); } else if (v === 'chop') { o.p += nextStep(o.i) === 'pound' ? .1 : .145; if (o.p >= 1) { o.i = further(o.i); o.p = 0; out.done = 1; } }
  else if (v === 'cook') { s.st[k] = { i: h, p: 0 }; hold(''); } else if (v === 'fan') { if (--o.fire <= 0) { delete s.st[k]; out.done = 1; } } else if (v === 'scrape') delete s.st[k];
  else if (v === 'plate') { hold('plate|'); if (washing(s)) s.plates--; } else if (v === 'dish') { hold(added('plate|', h)); if (washing(s)) s.plates--; } else if (v === 'unplate') { hold(''); if (washing(s)) s.plates++; }
  else if (v === 'soak') { s.st[k] = { i: 'dirty:1', p: o?.p || 0, n: (o?.n || 0) + +h.split(':')[1] }; hold(''); } else if (v === 'scrub') { o.p += .2; if (o.p >= 1) { o.p = 0; s.plates++; out.done = 1; if (--o.n < 1) delete s.st[k]; } }
  else if (v === 'bin') hold(isPlate(h) ? 'plate|' : '');
  else if (v === 'clear') { delete s.dirty[S.j]; hold(`dirty:${1 + (+h.split(':')[1] || 0)}`); }
  else if (v === 'serve') {
    const q = wanting(s, dishOf(h), S.j); hold(''); q.st = 'eat'; q.u = 0; q.star = +clamp(2.6 + 2.8 * q.pat, 1, 5).toFixed(1); s.combo++; const tip = Math.round((1 + 2.2 * q.pat) * (1 + Math.min(4, s.combo - 1) * .25)); s.stars.push(q.star); s.tips += tip; s.money += DISHES[q.dish].price; Object.assign(out, { tip, guest: q.i });
  }
  return out;
}

// ---------- time ----------
// Things on the fire cook by themselves, on every phone. The second helping of rice stays warm and never burns
export function heat(s, dt) {
  const l = stations(s), out = []; for (const k in s.st) { const o = s.st[k], S = l[k]; if (S?.k !== 'K' || o.fire || o.keep) continue; const [t, more] = HOT[S.hot]; o.t = (o.t || 0) + dt;
    if (nextStep(o.i) === S.hot) { o.p = Math.min(1, o.t / t); if (o.p >= 1) { o.n = ING[idOf(o.i)].two && nextStep(o.i) === 'pot' ? 2 : 1; o.i = further(o.i); o.t = 0; out.push({ v: 'cooked', k: +k }); } }
    else if (!burnt(o.i)) { o.p = Math.min(1, o.t / more); if (o.p >= 1) { o.i = idOf(o.i) + ':x'; o.n = 1; o.t = 0; out.push({ v: 'burnt', k: +k }); } } else if (s.lv >= 2 && o.t > 8) { o.fire = 5; out.push({ v: 'fire', k: +k }); } } return out;
}
const work = dish => DISHES[dish].of.reduce((a, i) => a + 1 + ING[i].steps.length + (ING[i].steps.includes('imu') ? .6 : 0), 0); // how much there is to do for a dish, about 3 to 9
export const limit = (s, dish) => 52 + 9.5 * work(dish) - s.lv * 2; // seconds a guest is willing to wait
const pick = (l, R) => l[R() * l.length | 0];
export function pickMenu(lv, R = Math.random, first) {
  const all = Object.keys(DISHES).filter(d => DISHES[d].lv <= lv), n = [2, 3, 3, 3, 4, 4][lv], fresh = all.filter(d => DISHES[d].lv === lv); if (first) return ['fruit', 'poke'];
  for (let t = 0; t < 60; t++) { const l = [pick(R() < .75 ? fresh : all, R)]; while (l.length < n) { const d = pick(all, R); if (!l.includes(d)) l.push(d); } if (ingsOf(l).length <= 9) return l.sort((a, b) => all.indexOf(a) - all.indexOf(b)); } return ['fruit', 'poke'];
}
export const newShift = (id, host, lv, R = Math.random, first = 0) => ({ id, host, lv, lay: lv < 1 ? 0 : R() * (lv < 2 ? 2 : 3) | 0, menu: pickMenu(lv, R, first), t: 0, cs: [], st: {}, hands: {}, dirty: {}, ack: {}, plates: PLATES, stars: [], tips: 0, money: 0, combo: 0, best: 0, lost: 0, nx: 1, wait: 1, ev: null, evAt: 55 + R() * 30, rush: 0 });
export const seatsFor = (s, crew) => Math.min(5, 2 + (s.lv ? 1 : 0) + crew - 1);
export const gapFor = (s, crew) => Math.max(5.5, (19 - s.lv * .9) / (1 + .55 * (crew - 1)));
// Guests come, wait, eat and go, and things happen. Only the phone that runs the shift does this. env: { crew, birds: where everybody stands, guest() makes a new face, R }
export function serveTime(s, dt, env) {
  const R = env.R || Math.random, out = [], open = s.t < OPEN; s.t += dt;
  const on = s.cs.filter(c => c.st === 'come' || c.st === 'wait').length, free = SEATS.map((_, j) => j).filter(j => !s.dirty[j] && !s.cs.some(c => c.seat === j)), room = s.rush ? 5 : seatsFor(s, env.crew); if (open && !on) s.wait = Math.min(s.wait, 2.5);
  if (open && (s.wait -= dt) < 0 && on < room && free.length) { const last = s.cs.at(-1)?.dish, l = s.menu.filter(d => d !== last), dish = s.rush ? s.rushDish : pick(l.length ? l : s.menu, R); s.cs.push({ i: s.nx++, seat: free.sort((a, b) => Math.abs(a - 2) - Math.abs(b - 2) || a - b)[R() < .6 ? 0 : R() * free.length | 0], dish, st: 'come', u: 0, pat: 1, star: 0, ...env.guest() }); if (s.rush) s.rush--; s.wait = s.rush ? 1.6 : gapFor(s, env.crew) * (.75 + R() * .5) * (.45 + .13 * work(dish)); }
  for (const c of [...s.cs]) {
    c.u += dt; if (c.st === 'come' && c.u > 1.8) { c.st = 'wait'; c.u = 0; } else if (c.st === 'wait') { c.pat -= dt / limit(s, c.dish); if (c.pat <= 0) { c.pat = 0; c.st = 'go'; c.u = 0; s.stars.push(1); s.lost++; s.combo = 0; out.push({ v: 'left', guest: c.i }); } }
    else if (c.st === 'eat' && c.u > 5) { c.st = 'go'; c.u = 0; if (washing(s)) s.dirty[c.seat] = 1; } else if (c.st === 'go' && c.u > 1.8) s.cs.splice(s.cs.indexOf(c), 1);
  }
  if (s.combo > s.best) s.best = s.combo; const l = stations(s);
  if (open && !s.ev && s.t > s.evAt) { s.evAt = s.t + 45 + R() * 30; const prey = Object.keys(s.st).filter(k => l[k].k === '#'); if (s.lv >= 1 && prey.length && R() < .6) { s.ev = { t: 'thief', at: +pick(prey, R), e: 0 }; out.push({ v: 'thief', k: s.ev.at }); } else if (s.lv >= 2 && s.t < OPEN - 40) { s.rush = Math.min(3, 1 + env.crew); s.rushDish = pick(s.menu, R); s.wait = 0; out.push({ v: 'rush', dish: s.rushDish }); } }
  if (s.ev) { const S = l[s.ev.at], o = s.st[s.ev.at]; s.ev.e += dt; if (!o) s.ev = null; else if (s.ev.e > 1 && env.birds.some(([x, z]) => Math.hypot(x - S.x, z - S.z) < 1.7)) { s.ev = null; out.push({ v: 'shoo', k: S.i }); } else if (s.ev.e > 7.5) { if (isPlate(o.i)) o.i = 'plate|'; else delete s.st[S.i]; s.ev = null; out.push({ v: 'stolen', k: S.i }); } }
  if (!open && !s.cs.some(c => c.st !== 'go') || s.t > OPEN + 60) s.over = 1; return out;
}
// Somebody lost the connection for good: what they held goes on a free counter
export function letGo(s, who) { const h = s.hands[who]; if (!h) return; delete s.hands[who]; const c = stations(s).find(S => S.k === '#' && !s.st[S.i]); if (c && !h.startsWith('dirty')) s.st[c.i] = { i: h, p: 0 }; else if (washing(s)) s.plates += h.startsWith('dirty') ? +h.split(':')[1] : isPlate(h) ? 1 : 0; }

// ---------- a hint for whoever is new: [counter, words] ----------
export function hint(s, who, at = [0, 0]) {
  const l = stations(s), h = s.hands[who] || '', close = f => l.filter(f).sort((a, b) => Math.hypot(a.x - at[0], a.z - at[1]) - Math.hypot(b.x - at[0], b.z - at[1]))[0], say = (S, t) => S && [S.i, t], empty = S => !s.st[S.i], room = i => { const n = nextStep(i); return !n || l.some(S => empty(S) && (S.hot === n || S.k === 'B' && (n === 'cut' || n === 'pound'))); }, orders = s.cs.filter(c => c.st === 'wait').sort((a, b) => a.pat - b.pat).map(c => c.dish), held = Object.entries(s.hands).filter(([p]) => p !== who).map(q => q[1]);
  if (h) { const go = close(S => { const c = choice(s, who, S.i); return c && !['put', 'back', 'bin', 'unplate', 'dish', 'get+', 'add'].includes(c[0]); }); if (go) return say(go, choice(s, who, go.i)[1]);
    if (isPlate(h)) { const more = close(S => ['add', 'get+'].includes(choice(s, who, S.i)?.[0]) && orders.some(d => [...onPlate(h), S.ing || idOf(s.st[S.i].i)].every(q => DISHES[d].of.includes(q)))); if (more) return say(more, choice(s, who, more.i)[1]); return say(close(S => S.k === '#' && empty(S)), 'Put the plate down for now'); }
    if (ready(h)) return say(close(S => choice(s, who, S.i)?.[0] === 'onto') || close(S => S.k === 'P' && choice(s, who, S.i)), 'Put it on a plate'); return say(close(S => S.k === '#' && empty(S)), 'Put it down, everything is full'); }
  const fire = close(S => s.st[S.i]?.fire) || close(S => S.k === 'K' && burnt(s.st[S.i]?.i)); if (fire) return say(fire, choice(s, who, fire.i)[1]);
  if (Object.keys(s.dirty).length && s.plates < 2) return say(close(S => S.k === 'W' && s.dirty[S.j]), 'Clear the plate'); const sink = l.find(S => S.k === 'S'); if (sink && s.st[sink.i] && s.plates < 2) return say(sink, 'Keep washing');
  const pool = [...Object.values(s.st).flatMap(o => o.n > 1 ? [o.i, o.i] : [o.i]), ...held], plates = pool.filter(isPlate), loose = pool.filter(i => isFood(i) && !burnt(i)).map(idOf);
  for (const d of orders) {
    const pi = plates.findIndex(p => onPlate(p).every(q => DISHES[d].of.includes(q))), p = pi < 0 ? '' : plates.splice(pi, 1)[0], need = DISHES[d].of.filter(q => !p || !onPlate(p).includes(q)); let allIn = 1, full = 0;
    for (const q of need) { const j = loose.indexOf(q); if (j >= 0) { loose.splice(j, 1); const S = close(S => { const o = s.st[S.i]; return o && isFood(o.i) && idOf(o.i) === q && ['chop', 'take'].includes(choice(s, who, S.i)?.[0]) && !ready(o.i) && (choice(s, who, S.i)[0] === 'chop' || room(o.i)); }); if (S) return say(S, choice(s, who, S.i)[1]); if (!l.some(S => ready(s.st[S.i]?.i) && idOf(s.st[S.i].i) === q)) allIn = 0; continue; } if (!ING[q].steps.length) continue; if (!room(q + ':0')) { allIn = 0; full = 1; continue; } return say(l.find(S => S.ing === q), `Take ${ING[q].raw}`); }
    if (!allIn && !(full && need.some(q => l.some(S => S.k !== 'C' && ready(s.st[S.i]?.i) && idOf(s.st[S.i].i) === q)))) continue; if (p) { const S = close(S => s.st[S.i]?.i === p); if (S) return say(S, 'Take the plate'); } else return say(close(S => S.k === 'P' && choice(s, who, S.i)), 'Take a plate');
  } return null;
}

// Another phone may send anything, so only a shift that makes sense gets through
export function tidy(d, okBird) {
  const num = (v, a, b, e = 0) => Number.isFinite(+v) ? clamp(+v, a, b) : e, obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, item = i => typeof i === 'string' && i.length < 60 && (/^dirty:\d$/.test(i) || isPlate(i) && onPlate(i).every(q => has(ING, q)) || /^[a-z]+:[0-2x]$/.test(i) && has(ING, idOf(i)) && (burnt(i) || +i.split(':')[1] <= ING[idOf(i)].steps.length)) ? i : '';
  if (!d || typeof d !== 'object' || typeof d.id !== 'string' || !Array.isArray(d.menu) || !Array.isArray(d.cs)) return null; const menu = d.menu.filter(q => has(DISHES, q)).slice(0, 4); if (!menu.length || ingsOf(menu).length > 9) return null;
  const s = { id: d.id.slice(0, 12), host: String(d.host).slice(0, 16), lv: num(d.lv, 0, 5) | 0, lay: num(d.lay, 0, LAYOUTS.length - 1) | 0, menu, t: num(d.t, 0, 400), st: {}, hands: {}, dirty: {}, ack: {}, plates: num(d.plates, 0, 9, 5) | 0, stars: (Array.isArray(d.stars) ? d.stars : []).slice(0, 90).map(v => num(v, 1, 5, 1)), ev: null, rushDish: has(DISHES, d.rushDish) ? d.rushDish : menu[0], solo: d.solo ? 1 : 0 };
  for (const [k, a, b] of [['tips', 0, 2000], ['money', 0, 5000], ['combo', 0, 200], ['best', 0, 200], ['lost', 0, 200], ['nx', 1, 999], ['wait', -9, 60], ['evAt', 0, 999], ['rush', 0, 5], ['term', 0, 999], ['most', 0, 8]]) s[k] = num(d[k], a, b);
  const l = stations(s), n = l.length; for (const [k, o] of Object.entries(obj(d.st)).slice(0, 60)) { const i = item(o?.i); if (l[k] && 'BK#S'.includes(l[k].k) && i) { s.st[k] = { i, p: num(o.p, 0, 1), t: num(o.t, 0, 1e4), n: num(o.n, 0, 9) | 0 }; if (o.keep) s.st[k].keep = 1; if (o.fire) s.st[k].fire = num(o.fire, 1, 5, 1) | 0; } }
  for (const [p, i] of Object.entries(obj(d.hands)).slice(0, 12)) if (item(i)) s.hands[p.slice(0, 16)] = i; for (const [p, v] of Object.entries(obj(d.ack)).slice(0, 12)) s.ack[p.slice(0, 16)] = num(v, 0, 1e9); for (const j of Object.keys(obj(d.dirty))) if (SEATS[j] != null) s.dirty[j] = 1;
  s.cs = d.cs.slice(0, 8).filter(c => c && has(DISHES, c.dish) && okBird(c.sp) && SEATS[c.seat] != null && /^(come|wait|eat|go)$/.test(c.st)).map(c => ({ i: num(c.i, 0, 999) | 0, seat: c.seat | 0, dish: c.dish, st: c.st, u: num(c.u, 0, 99), pat: num(c.pat, 0, 1), star: num(c.star, 0, 5), sp: c.sp, nm: String(c.nm || '').slice(0, 14), hat: String(c.hat || 'none').slice(0, 12) }));
  if (d.ev?.t === 'thief' && num(d.ev.at, 0, n - 1, -1) >= 0) s.ev = { t: 'thief', at: d.ev.at | 0, e: num(d.ev.e, 0, 9) }; return s;
}
