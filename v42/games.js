// Little games that open over the world: the loom, music, the quiz and the Lucky Duck
import { h, $, toast } from './ui.js';
import { tone, hiss, sfx } from './audio.js';
import { SPECIES } from './data.js';
import { COLORS_OF } from './more.js';

const rnd = n => Math.random() * n | 0, mix = l => { l = [...l]; for (let i = l.length; i-- > 1;) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
let stop = null, live = 0;
export const playing = () => !$('game').hidden;
export function closeGame() { live++; const f = stop; stop = null; $('game').hidden = true; f?.(); }
// Opens the overlay. onclose runs once, however it is closed.
function open(title, kids, onclose) { closeGame(); stop = onclose || null; const x = h('button', { ariaLabel: 'Close', icon: 'x', onclick: closeGame }); x.id = 'gshut'; $('game').replaceChildren(h('div.panel', h('header', h('h2', title), x), ...kids)); $('game').hidden = false; return live; }
// Calls f(seconds since the start, seconds since the last call) on every frame until the game closes
function run(id, f) { let t0 = 0, last = 0; const go = ms => { if (id !== live) return; t0 = t0 || ms; const t = (ms - t0) / 1000; f(t, Math.min(.1, t - last)); last = t; requestAnimationFrame(go); }; requestAnimationFrame(go); }
const later = (id, ms, f) => setTimeout(() => { if (id === live) f(); }, ms);
const tapper = (label, fn, cls = '') => { const b = h('button.btn' + cls, label); b.addEventListener('pointerdown', e => { e.preventDefault(); fn(); }); return b; };
export const kit = { open, run, later, tapper, rnd, mix, live: id => id === live, end() { stop = null; closeGame(); } }; // for games in other files

// ---------- the loom ----------
export function weave(recipe, easy, done) {
  const cols = Object.keys(recipe.in).map(k => COLORS_OF[k] || '#ffd98a'), rows = Array.from({ length: 5 }, () => h('i')), zone = h('b'), dot = h('u'), track = h('div.track', zone, dot), say = h('p', 'Tap when the shuttle is over the green part.');
  let n = 0, hits = 0, x = 0, dir = 1, z = .5, lock = 0; const wide = easy ? .3 : .21, place = () => { z = .2 + Math.random() * .6; zone.style.left = (z - wide / 2) * 100 + '%'; zone.style.width = wide * 100 + '%'; };
  const tap = () => { if (n > 4 || performance.now() < lock) return; const ok = Math.abs(x - z) < wide / 2 + .02; rows[n].style.background = ok ? `repeating-linear-gradient(90deg,${cols[n % cols.length]} 0 14px,${cols[(n + 1) % cols.length]} 14px 28px)` : 'repeating-linear-gradient(90deg,#cbbccd 0 9px,transparent 9px 16px)'; ok ? (hits++, tone(440 + n * 90, 520 + n * 90, .16, { v: .25, type: 'triangle' })) : sfx.tug(); say.textContent = ok ? ['Lovely!', 'Over, under!', 'So neat!'][rnd(3)] : 'A loose thread. Keep going!'; lock = performance.now() + 260; place();
    if (++n > 4) { const s = hits > 4 ? 3 : hits > 2 ? 2 : 1; dot.hidden = zone.hidden = true; say.textContent = ''; say.append(h('span.stars', '★'.repeat(s) + '☆'.repeat(3 - s))); sfx.good(); const me = live; later(me, 900, () => { stop = null; closeGame(); done(s); }); } };
  const id = open(`Weaving: ${recipe.name}`, [h('div.cloth', rows), track, say, tapper('Weave', tap)], () => toast('You put the weaving down. Nothing was used')); place(); run(id, (t, dt) => { x += dir * dt * (.62 + n * .1); if (x > 1) { x = 1; dir = -1; } if (x < 0) { x = 0; dir = 1; } dot.style.left = x * 100 + '%'; });
}

// ---------- reeling in a big fish ----------
export function reel(fish, easy, done) {
  const fishy = h('u'), zone = h('b'), track = h('div.reel', zone, fishy), prog = h('i'), b = h('button.btn', 'Hold to reel'); let on = false, y = .3, vy = 0, f = .5, to = .5, wait = 0, p = .35, over = 0; const size = easy ? .36 : .27;
  b.addEventListener('pointerdown', e => { e.preventDefault(); on = true; try { b.setPointerCapture(e.pointerId); } catch { } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { on = false; });
  const id = open('It is a big one!', [h('p', 'Hold and let go to keep the fish inside the green part.'), h('div.reelbox', track, h('div.tall', prog)), b], () => done(false));
  run(id, (t, dt) => { if (over) return; if ((wait -= dt) < 0) { wait = .5 + Math.random() * (1.7 - fish.rare * .22); to = .08 + Math.random() * .84; } f += (to - f) * Math.min(1, dt * (1 + fish.rare * .45)); vy += (on ? 2.5 : -2.3) * dt; vy *= 1 - dt * 1.6; y += vy * dt; if (y < 0) { y = 0; vy = 0; } if (y > 1 - size) { y = 1 - size; vy = 0; } const ok = f > y - .02 && f < y + size + .02; p += dt * (ok ? .3 : t < 1.5 ? 0 : -.2); zone.style.bottom = y * 100 + '%'; zone.style.height = size * 100 + '%'; fishy.style.bottom = f * 100 + '%'; prog.style.height = Math.max(0, Math.min(1, p)) * 100 + '%'; track.classList.toggle('ok', ok); if (p >= 1 || p <= 0) { over = 1; stop = null; closeGame(); done(p >= 1); } });
}

// ---------- music ----------
const NOTE = [262, 294, 330, 392, 440, 523, 587, 659], HUES = ['#ff5470', '#ff9a3c', '#ffd93b', '#8fe06a', '#2fc6c0', '#5cc8ea', '#8a63f0', '#ff7ed1'];
export const pling = (n, v = .3) => { const f = NOTE[n % 8]; tone(f, f, .7, { v, type: 'triangle' }); tone(f * 2, f * 2, .4, { v: v * .3 }); }, thump = (n, v = 1) => [() => tone(140, 45, .25, { v: .6 * v }), () => { hiss(.16, 1900, { v: .4 * v }); tone(220, 160, .1, { v: .2 * v }); }, () => hiss(.06, 8000, { v: .3 * v }), () => hiss(.7, 5200, { v: .3 * v, q: .6 })][n % 4]();
export const tune = (l, each) => l.forEach((n, i) => setTimeout(() => { pling(n, .32); each?.(i); }, i * 360));
// Two birds take turns: four notes each, twice over. Then both hear the whole song.
export function duet(name, first, o) {
  const all = [], TOTAL = 16; let over = false; const mine = () => ((all.length >> 2) % 2 === 0) === first, say = h('p'), dots = h('div.song', Array.from({ length: TOTAL }, () => h('i'))), keys = HUES.map((c, i) => { const b = h('button', { ariaLabel: `Note ${i + 1}`, style: { background: c } }); b.addEventListener('pointerdown', e => { e.preventDefault(); if (over || !mine()) return; o.sing(i); put(i); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 180); }); return b; }), box = h('div.keys', keys);
  const show = () => { const m = !over && mine(); say.textContent = over ? 'Your song, all together' : m ? `Your turn: ${4 - all.length % 4} ${all.length % 4 === 3 ? 'note' : 'notes'}` : `Listen to ${name}…`; box.style.opacity = m ? 1 : .4; };
  function put(n) { if (over) return; const i = all.length; all.push(n); pling(n); const d = dots.children[i]; d.style.background = HUES[n]; d.style.transform = `translateY(${(3.5 - n) * 5}px)`; if (all.length >= TOTAL) { over = true; later(id, 900, () => all.forEach((n, i) => later(id, i * 360, () => { pling(n, .34); if (i % 2 === 0) pling((n + 2) % 8, .14); dots.children[i].classList.add('on'); setTimeout(() => dots.children[i].classList.remove('on'), 300); o.both(i); }))); later(id, 900 + TOTAL * 360 + 500, () => { stop = null; closeGame(); o.done(all); }); } show(); }
  const id = open(`A duet with ${name}`, [say, dots, box], () => o.quit()); show(); return { note(n) { if (!over && !mine()) { put(n); o.heard(); } }, end() { if (id === live) { stop = null; closeGame(); } } };
}
export function piano(send) { open('The piano', [h('p', 'Play whatever you like. A friend in this room can hear you.'), h('div.keys', HUES.map((c, i) => { const b = h('button', { ariaLabel: `Note ${i + 1}`, style: { background: c } }); b.addEventListener('pointerdown', e => { e.preventDefault(); pling(i); send(i); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 180); }); return b; }))]); }
export function drums(send) { open('The drums', [h('p', 'Boom, tap, tss, crash!'), h('div.pads', ['Boom', 'Tap', 'Tss', 'Crash'].map((t, i) => { const b = h('button', { style: { background: HUES[i * 2] } }, t); b.addEventListener('pointerdown', e => { e.preventDefault(); thump(i); send(8 + i); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 120); }); return b; }))]); }
// Follow the four chimes: the tune gets one note longer each time
export function chimes(done) {
  const seq = []; let at = 0, listen = true; const say = h('p', 'Listen…'), bs = [0, 1, 2, 3].map(i => { const b = h('button', { ariaLabel: `Chime ${i + 1}`, style: { background: HUES[[0, 2, 4, 6][i]] } }); b.addEventListener('pointerdown', e => { e.preventDefault(); if (listen) return; ring(i); if (i !== seq[at]) { listen = true; sfx.tug(); say.textContent = `Not quite! You remembered ${seq.length - 1}.`; later(live, 1300, () => { stop = null; closeGame(); done(seq.length - 1); }); return; } if (++at === seq.length) { listen = true; if (seq.length === 10) { stop = null; closeGame(); done(10); } else later(live, 700, next); } }); return b; });
  const ring = i => { pling([0, 2, 4, 6][i]); bs[i].classList.add('on'); setTimeout(() => bs[i].classList.remove('on'), 260); }, next = () => { seq.push(rnd(4)); at = 0; say.textContent = `Listen… ${seq.length}`; seq.forEach((n, k) => later(live, 500 + k * 480, () => ring(n))); later(live, 500 + seq.length * 480, () => { listen = false; say.textContent = 'Your turn'; }); };
  open('The four chimes', [say, h('div.pads', bs)], () => done(Math.max(0, seq.length - 1))); next();
}
// A show at the bandstand: tap as each note crosses the ring
export function show(done) {
  const lane = h('div.lane', h('b')), say = h('p', 'Tap when a note is inside the ring.'), N = 20, gap = .62, tune = [0, 2, 4, 5, 4, 2, 0, 3, 5, 7, 5, 3, 2, 4, 6, 4, 2, 1, 2, 5], notes = tune.map((n, i) => ({ n, t: 2.2 + i * gap + (i % 4 === 3 ? gap / 2 : 0), el: lane.appendChild(h('i', { style: { background: HUES[n] } })) })); let now = 0, good = 0, over = 0;
  const tap = () => { const q = notes.filter(q => !q.hit).sort((a, b) => Math.abs(a.t - now) - Math.abs(b.t - now))[0]; if (!q || Math.abs(q.t - now) > .22) { sfx.tap(); return; } q.hit = 1; const k = Math.abs(q.t - now) < .1; good += k ? 1 : .6; pling(q.n, .4); say.textContent = k ? 'Perfect!' : 'Nice'; q.el.classList.add('hit'); };
  const id = open('On stage', [lane, say, tapper('Tap', tap)], () => done(0)); run(id, t => { now = t; notes.forEach(q => { q.el.style.left = 18 + (q.t - t) * 46 + '%'; q.el.hidden = q.t - t > 1.9 || q.t - t < -.6; }); const b = Math.floor(t / gap); if (b !== run.b) { run.b = b; tone(b % 2 ? 98 : 131, b % 2 ? 98 : 131, .18, { v: .22, type: 'triangle' }); hiss(.03, 7000, { v: .08 }); } if (t > notes[N - 1].t + 1 && !over) { over = 1; stop = null; closeGame(); done(good / N); } });
}

// ---------- the library ----------
const ASK = [
  () => { const k = mix(Object.keys(SPECIES)).slice(0, 3), a = k[0]; return [`"${SPECIES[a].fact}" Which bird is this about?`, SPECIES[a].name, SPECIES[k[1]].name, SPECIES[k[2]].name]; },
  () => { const k = mix(Object.keys(SPECIES)).slice(0, 3); return [`Which bird has the science name ${SPECIES[k[0]].latin}?`, ...k.map(x => SPECIES[x].name)]; },
  () => mix([['What do we call a group of crows?', 'A murder', 'A giggle', 'A sandwich'], ['Which bird can fly backwards?', 'Hummingbird', 'Eagle', 'Puffin'], ['What are feathers made of?', 'Keratin, like your nails', 'Wood', 'Tiny bones'], ['Why do flamingos turn pink?', 'From the food they eat', 'Too much sun', 'They are shy'], ['Which bird lays the biggest egg?', 'Ostrich', 'Swan', 'Owl'], ['What is a group of flamingos called?', 'A flamboyance', 'A puddle', 'A pinkie'], ['How far can an owl turn its head?', 'Three quarters of the way round', 'All the way round', 'Not at all'], ['Which bird stores nuts to eat in winter?', 'Blue jay', 'Pelican', 'Penguin']])[0],
];
export function quiz(done) { let n = 0, good = 0; const box = h('div'), next = () => { if (n === 3) { stop = null; closeGame(); return done(good); } const [q, a, ...w] = ASK[(n + rnd(2)) % 3](); n++; box.replaceChildren(h('p', `Question ${n} of 3`), h('p', { style: { fontSize: '19px' } }, q), h('div.wrap', { style: { flexDirection: 'column' } }, mix([a, ...w]).map(t => h('button.chip', { onclick: e => { if (box.done === n) return; box.done = n; const ok = t === a; if (ok) { good++; sfx.good(); } else sfx.tug(); for (const b of e.target.parentNode.children) if (b.textContent === a) b.style.background = '#a9e58f'; if (!ok) e.target.style.background = '#ffc2cb'; later(live, 1300, next); } }, t)))); }; open('Quiz book', [box], () => { }); next(); }

// ---------- the Lucky Duck: seeds from the game only ----------
export const PRIZES = [['5 seeds', 5], ['A stone', 'stone'], ['15 seeds', 15], ['Weaving things', 'mats'], ['10 seeds', 10], ['25 seeds', 25], ['5 seeds', 5], ['Lucky top hat', 'tophat'], ['Snacks', 'food'], ['40 seeds', 40]];
const table = X => { // the shared bits: a bet picker, the purse, and the daily limit
  const say = h('p.big', 'Pick a bet.'), purse = h('p.dim'), bets = h('div.wrap'); let bet = 2, busy = false; const draw = () => { purse.textContent = `You have ${X.seeds()} seeds. Just for fun: over time the house always wins a little.`; bets.replaceChildren(...[2, 6, 10, 20].map(n => h('button.chip' + (bet === n ? '.on' : ''), { disabled: busy, onclick: () => { bet = n; sfx.tap(); draw(); } }, `${n} seeds`))); };
  const start = () => { if (busy) return false; if (X.tired()) { say.textContent = 'Ace says that is enough luck for one day. Come back tomorrow!'; return false; } if (X.seeds() < bet) { say.textContent = 'Not enough seeds. Jobs pay well!'; return false; } busy = true; X.bet(bet); draw(); return true; }, end = (won, text) => { busy = false; if (won) { X.win(won); sfx.good(); } else X.lose(bet); say.textContent = text; draw(); }; draw(); return { say, purse, bets, start, end, get bet() { return bet; }, get busy() { return busy; } };
};
const SYM = [['🍒', 5, 5], ['🪱', 4, 8], ['🌰', 3, 15], ['⭐', 2, 40], ['🦆', 1, 150]];
export function slots(X) {
  const T = table(X), roll = () => { let r = rnd(15); return SYM.findIndex(s => (r -= s[1]) < 0); }, w = [0, 1, 2].map(i => h('div', SYM[i][0])), b = h('button.btn', { onclick: () => { if (!T.start()) return; const out = [roll(), roll(), roll()], bet = T.bet; w.forEach((el, i) => { el.classList.add('spin'); const id = live, t0 = performance.now(), go = () => { if (id !== live) return; if (performance.now() - t0 > 700 + i * 500) { el.textContent = SYM[out[i]][0]; el.classList.remove('spin'); tone(300 + i * 120, 300 + i * 120, .12, { v: .25 }); if (i === 2) { const n = SYM.map((_, k) => out.filter(o => o === k).length), three = n.indexOf(3), cherry = n[0] === 2, won = three >= 0 ? bet * SYM[three][2] : cherry ? bet * 1.5 : 0; T.end(won, three === 4 ? `THREE DUCKS! ${won} seeds!` : won ? `You won ${won} seeds!` : 'So close! Try again?'); if (three >= 3) X.jackpot(); } } else { el.textContent = SYM[rnd(5)][0]; tone(500, 500, .02, { v: .05 }); setTimeout(go, 70); } }; go(); }); } }, 'Pull the lever');
  open('Lucky slots', [h('div.slots', w), T.say, T.bets, h('div', { style: { margin: '12px 0' } }, b), h('p.dim', h('small', `Three of a kind pays: ${SYM.map(s => `${s[0]} ×${s[2]}`).join('  ')}. Two cherries pay ×1.5.`)), T.purse]);
}
const BEETLES = [['Zoom', '#e5324f', .38, 2.5], ['Dizzy', '#3f8cff', .28, 3.5], ['Pudding', '#8fe06a', .2, 5], ['Nap', '#c69bff', .14, 7]];
export function race(X) {
  const T = table(X), lanes = BEETLES.map(b => h('div.track.run', h('u', { style: { background: b[1], left: 0 } }))), go = i => { if (!T.start()) return; const bet = T.bet; let r = Math.random(), win = BEETLES.findIndex(b => (r -= b[2]) < 0); if (win < 0) win = 0; const sp = BEETLES.map((_, k) => k === win ? 4.2 : 4.6 + Math.random() * 1.3), ph = BEETLES.map(() => Math.random() * 6), id = live; T.say.textContent = 'And they are off!'; let over = 0; run(id, t => { if (over) return; BEETLES.forEach((_, k) => { const p = Math.min(1, t / sp[k] + Math.sin(t * 2.6 + ph[k]) * .045 * Math.sin(Math.min(1, t / sp[k]) * Math.PI)); lanes[k].firstChild.style.left = Math.max(0, p) * 100 + '%'; }); if (Math.floor(t * 8) !== run.b) { run.b = Math.floor(t * 8); hiss(.02, 2600, { v: .09 }); } if (t >= sp[win]) { over = 1; const won = i === win ? Math.round(bet * BEETLES[i][3]) : 0; T.end(won, won ? `${BEETLES[win][0]} wins! You get ${won} seeds!` : `${BEETLES[win][0]} wins. ${BEETLES[i][0]} tried very hard.`); } }); };
  open('Beetle races', [h('div', BEETLES.map((b, i) => h('div.beetle', h('button.chip', { onclick: () => go(i) }, b[0], h('small', `×${b[3]}`)), lanes[i]))), T.say, T.bets, h('p.dim', h('small', 'Pick a bet, then tap the beetle you believe in. Slow beetles win less often but pay more.')), T.purse]);
}
export function eggs(X) {
  const T = table(X), at = [0, 1, 2]; let gold = 0, ready = false, streak = 0; const cups = at.map(i => h('button', { ariaLabel: `Cup ${i + 1}`, onclick: () => choose(i) }, h('i'))), put = () => cups.forEach((c, i) => { c.style.left = at[i] * 33.3 + '%'; }), box = h('div.cups', cups);
  const choose = i => { if (!ready) return; ready = false; const bet = T.bet; cups[gold].classList.add('up'); if (i !== gold) cups[i].classList.add('up'); const ok = i === gold; streak = ok ? streak + 1 : 0; T.end(ok ? bet * 2 : 0, ok ? `Sharp eyes! ${bet * 2} seeds. The next one is faster.` : 'It was over there!'); };
  const go = () => { if (!T.start()) return; cups.forEach(c => c.classList.remove('up', 'gold')); gold = rnd(3); cups[gold].classList.add('gold', 'up'); T.say.textContent = 'Watch the golden egg…'; const id = live, n = 6 + streak * 2, ms = Math.max(110, 430 - streak * 75); box.style.setProperty('--ms', ms * .9 + 'ms'); later(id, 900, () => { cups[gold].classList.remove('up'); let k = 0; const step = () => { const [a, b] = mix([0, 1, 2]); [at[a], at[b]] = [at[b], at[a]]; put(); hiss(.05, 900, { v: .15 }); if (++k < n) later(id, ms, step); else later(id, ms + 100, () => { ready = true; T.say.textContent = 'Where is it? Tap a cup.'; }); }; later(id, 400, step); }); };
  open('Egg shuffle', [box, T.say, T.bets, h('div', { style: { margin: '12px 0' } }, h('button.btn', { onclick: go }, 'Shuffle')), T.purse]); put();
}
export function spin(free, done) {
  const N = PRIZES.length, w = h('div.wheel', { style: { background: `conic-gradient(${PRIZES.map((_, i) => `${HUES[i % 8]} ${i * 360 / N}deg ${(i + 1) * 360 / N}deg`).join(',')})` } }, PRIZES.map(([t], i) => h('span', { style: { transform: `rotate(${(i + .5) * 360 / N}deg)` } }, t))), say = h('p.big', free ? 'One free spin, every day!' : 'You had your free spin. Come back tomorrow!');
  const b = h('button.btn', { disabled: !free, onclick: () => { b.disabled = true; const p = [18, 13, 14, 14, 16, 7, 12, 2, 12, 3], i = (() => { let r = rnd(p.reduce((a, c) => a + c)); return p.findIndex(v => (r -= v) < 0); })(), id = live, turn = 360 * 5 - (i + .5) * 360 / N; w.style.transform = `rotate(${turn}deg)`; for (let k = 0; k < 24; k++) later(id, 40 * k + k * k * 5, () => tone(900, 900, .02, { v: .12 })); stop = () => done(i); setTimeout(() => { if (id !== live) return; stop = null; say.textContent = `${PRIZES[i][0]}!`; sfx.good(); done(i); }, 3600); } }, 'Spin');
  open('Prize wheel', [h('div.wheelbox', w), say, b]);
}

// ---------- the Frozen Hollow ----------
// Nine lanterns. Touching one also changes its neighbours. The puzzle is made backwards from the answer, so it can always be solved.
export function lanterns(day, done) {
  let s = [...day].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 5); const on = Array(9).fill(1), flip = i => { for (const j of [i, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3]) if (j >= 0 && j < 9) on[j] ^= 1; }; for (const i of mix([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [(s = s * 1103515245 + 12345 >>> 0) >>> 8, i])).sort((a, b) => a[0] - b[0]).slice(0, 4)) flip(i[1]);
  const start = [...on], say = h('p', 'Light all nine. Each one also switches the ones next to it.'), bs = on.map((_, i) => { const b = h('button', { ariaLabel: `Lantern ${i + 1}` }); b.addEventListener('pointerdown', e => { e.preventDefault(); if (on.every(Boolean)) return; flip(i); pling(i % 8); draw(); if (on.every(Boolean)) { say.textContent = 'They are all awake!'; for (let k = 0; k < 5; k++) setTimeout(() => pling(k + 2), 150 + k * 110); later(live, 1300, () => { stop = null; closeGame(); done(); }); } }); return b; }), draw = () => bs.forEach((b, i) => b.classList.toggle('lit', !!on[i]));
  draw(); open('The sleeping lights', [say, h('div.lamps', bs), h('button.btn.small.alt', { style: { marginTop: '14px' }, onclick: () => { start.forEach((v, i) => { on[i] = v; }); draw(); } }, 'Start over')]);
}
// Paper-cut snowflake: whatever you draw is repeated six times, both ways round
export function drawFlake(cv, lines) {
  const x = cv.getContext('2d'), c = cv.width / 2; x.setTransform(1, 0, 0, 1, 0, 0); const g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, '#6f9fe8'); g.addColorStop(1, '#2f4f9f'); x.fillStyle = g; x.fillRect(0, 0, c * 2, c * 2); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#ffffff'; x.lineWidth = c * .055;
  for (let k = 0; k < 12; k++) { x.setTransform(1, 0, 0, 1, c, c); x.rotate((k >> 1) * Math.PI / 3); if (k & 1) x.scale(-1, 1); for (const l of [[[0, 0], [0, -88]], ...lines]) { x.beginPath(); l.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a / 100 * c, b / 100 * c)); if (l.length === 1) x.lineTo(l[0][0] / 100 * c + .1, l[0][1] / 100 * c); x.stroke(); } }
}
export function snowflake(old, done) {
  let lines = old.map(l => [...l]), cur = null, n = lines.reduce((a, l) => a + l.length, 0); const cv = h('canvas', { width: 520, height: 520 }); cv.className = 'flake'; const at = e => { const r = cv.getBoundingClientRect(), a = (e.clientX - r.left) / r.width * 200 - 100, b = (e.clientY - r.top) / r.height * 200 - 100, d = Math.hypot(a, b), k = d > 95 ? 95 / d : 1; return [Math.round(a * k), Math.round(b * k)]; }, draw = () => drawFlake(cv, lines);
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (n > 400) return toast('That is all the paper there is. Start over, or hang it up'); try { cv.setPointerCapture(e.pointerId); } catch { } cur = [at(e)]; lines.push(cur); n++; draw(); hiss(.06, 3000, { v: .1 }); }); cv.addEventListener('pointermove', e => { if (!cur || n > 400) return; const p = at(e), q = cur.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 4) { cur.push(p); n++; draw(); } }); for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { cur = null; });
  open('Cut a snowflake', [h('p', 'Draw anywhere. The ice repeats it all the way round.'), cv, h('div.wrap', { style: { marginTop: '12px', justifyContent: 'center' } }, h('button.btn', { onclick: () => { if (!lines.length) return toast('Draw something first'); const l = lines; stop = null; closeGame(); done(l); } }, 'Hang it up'), h('button.btn.alt', { onclick: () => { lines = []; n = 0; draw(); } }, 'Start over'))]); draw();
}
