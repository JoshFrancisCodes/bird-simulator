// The DJ stage by the water at Ala Manu. You pick records for the crowd, get the next one to run at the same speed, hit the
// sound pads on the beat, and slide from song to song. Friends nearby hear your set, dance to it, or join in on the pads.
// The records are in djdata.js, how they get their sound in djsynth.js and djmix.js, and how the stage looks in djlook.js.
import { clamp, damp, lerp, smooth, angle } from './kit.js';
import { h, toast, mark } from './ui.js';
import { sfx, tone, hiss, call } from './audio.js';
import { kit } from './games.js';
import { SPECIES } from './data.js';
import { JOBS } from './hijobs.js';
import { board, disc, box, line, text, R, rnd, pick, D, PI, INK } from './jobkit.js';
import { STAGE, BOOTH, DECK, FLOOR, RECORDS, MOODS, ASK } from './djdata.js';
import { makeMix, wrap } from './djmix.js';
import { makeStage } from './djlook.js';

JOBS.dj = ['Sunset Sound', 'shimmy', ['Crate carrier', 'Beat matcher', 'Scratcher', 'Party starter', 'Headliner'], 'DJ Shimmy, on the sunset side of the Big Island', ['A tempo slider: make two songs run at the same speed', 'Scratching, five songs, and the mirror ball hat', 'The big drop', 'Birds who do not say what they want, and six songs']];

const W = 360, H = 366, PADS = [['Clap', '#ff5f8a'], ['Horn', '#ffb52e'], ['Bird', '#2fc6a8'], ['Whoosh', '#8f6bff']], SLOW = 92, FAST = 130, ROUND = 48; // beats from one song to the next
// What to play on the pads, four beats at a time: [beat, pad]. 4 is a scratch, which lasts two beats
const CELLS = [
  [[[0, 0], [2, 0]], [[0, 1]], [[0, 2], [2, 2]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [2, 1]]],
  [[[0, 0], [1, 0], [2, 1]], [[0, 2], [1, 2], [2, 0], [3, 0]], [[0, 0], [1.5, 0], [2, 0]], [[0, 1], [2, 2], [3, 2]], [[0, 0], [1, 2], [2, 0], [3, 2]]],
  [[[0, 0], [1, 0], [1.5, 0], [2, 1]], [[0, 2], [.5, 2], [1, 2], [2, 0], [3, 0]], [[0, 1], [1.5, 0], [2.5, 0]], [[0, 0], [1, 1], [2, 0], [3, 2]]],
];

export function makeDj(A) {
  const { S, P, me, X, V3, net, friends, burst, earn, touch, by, ground } = A, mix = makeMix(), look = makeStage(A), [d0, d1] = mix.decks, dist = () => D(P.x - STAGE[0], P.z - STAGE[1]) + Math.max(0, P.y - 14), near = r => !me.room && P.x > 750 && dist() < r;
  let G = null, heard = null, master = -1, filter = 0, hype = 0, crowd = 0, sent = 0, danced = 0, jams = null, built = 0, muteT = 0;
  A.place('hawaii', () => { look.build(); built = 1; });

  // ---------- the pads: everybody near the stage hears them ----------
  function sound(i, sp, v = 1) {
    if (i === 0) for (const t of [0, .011, .024]) hiss(t ? .07 : .16, 1500, { t, v: .5 * v, q: .9 });
    else if (i === 1) for (const [t, d] of [[0, .11], [.15, .11], [.3, .5]]) for (const f of [466, 587, 698]) tone(f * 1.03, f, d, { t, v: .11 * v, type: 'sawtooth', a: .012 });
    else if (i === 2) call(SPECIES[sp] ? sp : 'robin', 1.5 * v); else if (i === 3) hiss(.5, 1200, { v: .2 * v, q: .5 });
  }

  // ---------- the screen ----------
  const [cv, x, at] = board(W, H), say = h('p.djsay'), meter = h('i'), count = h('b'), quit = h('button', { icon: 'x', ariaLabel: 'Stop the set', onclick: () => G && leave() }), stars = h('div.djword'), ui = h('div', h('div.djtop', count, h('div.djhype', h('span', 'Party'), h('div', meter)), quit), stars, h('div.djdeck', say, cv)); cv.style.width = ''; ui.id = 'dj'; ui.hidden = true; document.body.append(ui);
  const tell = (t, big) => { if (say.textContent !== t) say.textContent = t; say.classList.toggle('big', !!big); };
  const shout = (t, c = '#ffffff') => { const w = h('b', { style: { color: c } }, t); stars.replaceChildren(w); clearTimeout(stars.t); stars.t = setTimeout(() => w.remove(), 1300); };
  const slider = () => G.lv > 0 || G.free, DX = () => slider() ? [72, 214] : [96, 264], DY = 116, DR = 58, SL = { x: 322, y0: 66, y1: 168 }, FY = 201, padAt = i => [8 + i * 87, 236, 83, 122], cardAt = i => [6 + i * 88, 190, 84, 168];
  const cur = () => mix.decks[G.cur], nxt = () => mix.decks[1 - G.cur], B = () => G.beat, toward = () => G.cur ? 1 - G.x : G.x, setToward = p => { G.x = G.cur ? 1 - p : p; };

  // ---------- a set ----------
  const fresh = (mood, not = []) => { const l = RECORDS.map((r, i) => i).filter(i => RECORDS[i].mood === mood), m = l.filter(i => !not.includes(i)); return pick(m.length ? m : l); };
  function crate() { const now = cur().rec, last = G.played.slice(-3); return kit.mix(Object.keys(MOODS)).map(m => fresh(m, [now, ...last])); }
  function deal() { G.cards = crate(); for (const i of G.cards) mix.want(i); }
  function wish() { const all = Object.keys(MOODS), now = G.ask?.mood, m = pick(all.filter(k => k !== now && !(G.round < 2 && k === 'wild'))), l = ASK[m][G.lv > 3 ? 1 : 0]; G.ask = { mood: m, text: pick(l), who: rnd(4) }; }
  function start(free) {
    const f = other(); if (f) return toast(`${f} is at the decks right now. Dance, or join in on the sound pads!`, 3600); if (me.room || me.rail) return toast('Come outside first', 1800); X.shut(); X.shutFan(); if (X.play.pal) X.play.bye(); mix.quiet(); heard = null; danced = 0;
    const lv = A.lv('dj'); G = { free, lv, songs: free ? 1e9 : [4, 4, 5, 5, 6][lv], round: 0, beat: 0, live: 0, cur: 0, x: 0, phase: 'pick', played: [], cues: [], fx: [], t: 0, hold: 0, f: 0, hy: free ? 40 : 24, peak: 24, right: 0, asked: 0, mixes: [], hits: 0, chances: 0, drop: null, held: new Map(), spin: [0, 0], mate: A.along('dj'), M: 0, jam: 0, from: P.clone(), id: Math.random() };
    G.cards = null; me.rail = 1; me.perch = me.goal = null; me.dance = 0; me.lie = 0; me.v.set(0, 0, 0); me.mode = 'walk'; P.set(DECK[0], ground(...DECK), DECK[1]); me.yaw = PI; X.look(PI, 1, .2); document.body.classList.add('djing'); ui.hidden = false; if (!free) wish(); deal(); sfx.good();
  }
  function choose(i) { // a record from the crate
    const c = G.cards[i]; if (c == null) return; sfx.pick(); hiss(.12, 2600, { v: .2 }); if (!G.free) { G.asked++; const ok = RECORDS[c].mood === G.ask.mood; if (ok) { G.right++; cheer(9); shout('Just what they wanted!', '#ffe07a'); } else { cheer(-5); shout('Hm. Not quite that…', '#d9cfe6'); } G.ask.done = ok ? 1 : 2; }
    G.played.push(c); G.cards = null;
    if (!G.live) { cur().put(c, 0, 1); cur().v = 1; cur().tune = 1; G.live = 1; G.beat = 0; setToward(0); G.M = 0; G.round = 1; return next(); }
    const n = nxt(); n.put(c, wrap(B() - G.M), 1); n.v = 0; n.tune = 0; if (G.lv > 0 && !G.free) { G.phase = 'match'; G.near = 0; G.mt = 0; } else lock();
  }
  function lock() { const n = nxt(); G.phase = 'play'; n.v = 0; n.put(n.rec, wrap(B() - G.M), cur().bpm / RECORDS[n.rec].bpm); if (G.lv > 0 && !G.free) { sfx.ring(); shout('In step!', '#8ff0c8'); cheer(4); } }
  // The time from here to the next song: what they want, and what there is to play on the pads
  function next() {
    const last = G.round >= G.songs, a = G.M; G.at = a; G.M = a + (last ? 32 : ROUND); G.cues = []; G.drop = null; G.phase = last ? 'last' : 'pick'; if (!last && !G.free) { wish(); deal(); }
    if (G.free) return; const lv = G.lv, set = CELLS[Math.min(2, lv)], end = G.M - 4, drop = lv > 2 && (G.round % 2 === 0 || last); let b = a + (last ? 4 : 12), i = 0; if (drop) G.drop = { a: G.M - 16, b: G.M - 8 };
    for (; b < end; b += 4, i++) { if (drop && b >= G.drop.a - 1) break; if (lv > 1 && i % 4 === 1) { G.cues.push({ t: b, p: 4, len: 2, turn: 0 }, { t: b + 3, p: 0 }); continue; } if (lv < 2 && i % 3 === 2) continue; for (const [t, p] of pick(set)) G.cues.push({ t: b + t, p }); }
  }
  const cheer = n => { G.hy = clamp(G.hy + n, 0, 100); G.peak = Math.max(G.peak, G.hy); };
  const float = (t, X0, y, c = '#fff') => G.fx.push({ t: 0, s: t, x: X0, y, c });
  function pad(i, who) {
    const [px, py, pw] = padAt(i); G.flash = G.flash || [0, 0, 0, 0]; G.flash[i] = 1; sound(i, S.sp); net.send({ k: 'hi', s: 'dj', e: 'pad', i, sp: S.sp }); if (i === 1) look.jump(.5); if (G.free || !G.live) return; const spb = 60 / cur().bpm; let q = null, best = .26;
    for (const c of G.cues) if (!c.done && c.on && c.p === i) { const d = Math.abs(c.t - B()) * spb; if (d < best) { best = d; q = c; } } if (!q) return; q.done = 1; const good = best < .11; G.hits += good ? 1 : .7; cheer(good ? 2.4 : 1.5); float(good ? 'Perfect!' : 'Nice', px + pw / 2, py - 6, good ? '#ffe07a' : '#ffffff'); burst('note', X.headOf(me), 2);
  }
  function release() { // letting go of the whoosh pad
    G.hold = 0; const d = G.drop; if (!d || !d.on || d.done) return; if (B() < d.b - 2) { if (B() > d.a + 1) { shout('A bit early!', '#d9cfe6'); d.done = 1; } return; } d.done = 1; const e = Math.abs(B() - d.b) * 60 / cur().bpm; boom(e < .16 ? 2 : e < .45 ? 1 : 0);
  }
  function boom(k) { G.chances += 4; G.hits += [1, 3, 4][k]; cheer([3, 11, 17][k]); shout(['Late, but loud!', 'What a drop!', 'THE DROP!!!'][k], '#ffe07a'); tone(150, 32, .9, { v: .9 }); hiss(.8, 4200, { v: .35, q: .5 }); look.jump(3.2); for (let i = 0; i < 6; i++) burst('star', V3(STAGE[0] + (R() - .5) * 8, look.top + 1.5, STAGE[1] + (R() - .5) * 5), 6, { up: 5, spread: 2, tint: pick(['#ff5fa8', '#ffcf2e', '#4fd0e6', '#a46bff']) }); net.send({ k: 'hi', s: 'dj', e: 'boom' }); }
  function mixed() { // the fader has reached the other side
    const n = nxt(), o = cur(), c = G.cross ?? B(), e = Math.abs(c - G.M); if (!G.free) { const s = e < 1.2 ? 2 : e < 3 ? 1 : 0; G.mixes.push([.45, .8, 1][s]); cheer([4, 10, 15][s]); shout([c < G.M ? 'A little early' : 'A little late', 'Good mix!', 'Smooth as butter!'][s], s ? '#8ff0c8' : '#ffffff'); if (s > 1) { sfx.love(); burst('heart', V3(STAGE[0], look.top + 1.5, STAGE[1]), 12, { spread: 4 }); } }
    o.clear(); G.cur = 1 - G.cur; G.x = G.cur; n.v = 1; n.tune = 1; G.cross = null; if (e > 6) { G.M = Math.floor(B() / 4) * 4; } G.round++; next();
  }
  const total = () => G.free ? 0 : clamp((G.asked ? G.right / G.asked : 0) * .25 + (G.songs > 1 ? G.mixes.reduce((a, b) => a + b, 0) / (G.songs - 1) : 0) * .35 + (G.chances ? G.hits / G.chances : 0) * .28 + G.peak / 100 * .12, 0, 1);
  function close() { const g = G; G = null; ui.hidden = true; document.body.classList.remove('djing'); cv.style.width = ''; me.rail = 0; me.mode = 'walk'; me.v.set(0, 0, 0); P.set(DECK[0], ground(...DECK), DECK[1] + .4); X.cam.fov = 60; net.send({ k: 'hi', s: 'dj', e: 'end', hy: Math.round(g.hy) }, { sure: true }); muteT = 2.5; mix.quiet(); X.snap(); return g; }
  function leave() { const g = close(); g.mate.quit(); toast(g.free ? 'Nice playing! The decks are always here' : 'DJ Shimmy jumps in and saves the party', 2800); }
  function finish() {
    const s = total(), hy = G.hy, guests = G.jam, g = close(), team = Math.max(g.mate.end(), guests ? 1.25 : 1), good = g.mixes.filter(m => m > .9).length; sfx.good(); burst('star', X.headOf(me), 20, { up: 4, spread: 2 });
    A.paid2('dj', { score: s, pay: (7 + s * (23 + g.lv * 4)) * team, best: Math.round(g.peak), words: s > .85 ? pick(['“They did not want to go home. I had to turn off the sun.”', '“Who taught you that? Me? I am VERY good.”']) : s > .6 ? pick(['“See their feet? That was you.”', '“A lovely set. My tail did not stop once.”']) : s > .35 ? '“Good ears. Next time, slide on the count of one.”' : g.lv ? '“A wobbly night. Even I have those. The floor will be here tomorrow.”' : '“Everybody\'s first set sounds like a drawer of spoons. Come back tomorrow.”',
      rows: [['Just what they asked for', `${g.right} of ${g.asked}`], ['Perfectly smooth mixes', `${good} of ${g.songs - 1}`], ['Sounds on the beat', `${Math.round(g.chances ? g.hits / g.chances * 100 : 0)}%`], ['Best party', `${Math.round(g.peak)} of 100`], ...(team > 1 ? [['Friends at the party', 'a quarter more']] : [])] }); A.again = A.again || {}; A.again.dj = () => start(); A.prize('dj', 'mirrorball');
  }

  // ---------- fingers: several at once, a DJ has two feet and a beak ----------
  const inBox = ([a, b, w, k], X0, y) => X0 >= a - 2 && X0 <= a + w + 2 && y >= b - 2 && y <= b + k + 2;
  function down(id, a, b) {
    if (!G) return; const f = { kind: '', a, b };
    if (G.cards && b > 184) { const i = [0, 1, 2, 3].find(i => inBox(cardAt(i), a, b)); if (i != null) choose(i); return; }
    if (!G.live) return; const dx = DX(), k = dx.findIndex(q => D(a - q, b - DY) < DR + 4);
    if (k >= 0) { const d = mix.decks[k]; if (G.free && d.rec < 0) { sfx.tap(); return deal(); } if (d.rec < 0 || d !== cur()) return; f.kind = 'disc'; f.k = k; f.ang = Math.atan2(b - DY, a - dx[k]); f.v = 0; f.move = 0; mix.hold(d); }
    else if (slider() && a > SL.x - 34 && b > SL.y0 - 26 && b < SL.y1 + 22) { if (G.phase === 'match') { f.kind = 'tempo'; f.from = nxt().bpm; } }
    else if (b > FY - 27 && b < FY + 27 && a > dx[0] - 40 && a < dx[1] + 40) { f.kind = 'fade'; f.x0 = G.x; }
    else if (b > 232) { const i = [0, 1, 2, 3].find(i => inBox(padAt(i), a, b)); if (i == null) return; f.kind = 'pad'; f.i = i; pad(i); if (i === 3) { G.hold = 1; if (G.drop && !G.drop.done && B() > G.drop.a - 1.5) G.drop.on = 1; } }
    if (f.kind) G.held.set(id, f);
  }
  function move(id, a, b) {
    const f = G?.held.get(id); if (!f) return; if (f.kind === 'fade') { const dx = DX(); G.x = clamp(f.x0 + (a - f.a) / (dx[1] - dx[0]), 0, 1); }
    if (f.kind === 'tempo') { const n = nxt(), v = clamp(f.from - (b - f.b) / (SL.y1 - SL.y0) * (FAST - SLOW), SLOW, FAST); n.rate = v / RECORDS[n.rec].bpm; }
    if (f.kind === 'disc') { const q = Math.atan2(b - DY, a - DX()[f.k]), d = angle(q - f.ang); f.ang = q; f.move += d; for (const c of G.cues) if (c.p === 4 && c.on && !c.done && B() > c.t - .5 && B() < c.t + c.len + .4) { c.turn += Math.abs(d); if (c.turn > 2.4) { c.done = 1; G.hits += 2; cheer(5); shout('Wicka wicka!', '#ffe07a'); burst('star', X.headOf(me), 6); } } }
  }
  function up(id) { const f = G?.held.get(id); if (!f) return; G.held.delete(id); if (f.kind === 'disc') mix.letGo(mix.decks[f.k]); if (f.kind === 'pad' && f.i === 3) release(); }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { } down(e.pointerId, ...at(e)); }); cv.addEventListener('pointermove', e => move(e.pointerId, ...at(e))); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(k, e => up(e.pointerId));

  // ---------- every frame of a set ----------
  function play(d, dt) {
    const g = G, c = cur(), n = nxt(); g.t += dt; for (const f of g.held.values()) if (f.kind === 'disc') { f.v = lerp(f.v, clamp(f.move / Math.max(dt, .004) / 3.2, -4, 4), .6); f.move = 0; mix.scratch(mix.decks[f.k], f.v, dt); g.spin[f.k] += f.v * dt * 3.2; }
    g.f = g.hold ? Math.min(1, g.f + dt * (g.drop?.on && !g.drop.done ? .26 : 1.6)) : Math.max(0, g.f - dt * 9); if (g.hold && g.drop?.on && !g.drop.done && R() < dt * 9) hiss(.16, 500 + 5200 * clamp((g.beat - g.drop.a) / 8, 0, 1), { v: .1 + .1 * g.f, q: 1.5 });
    if (!g.live) { const loud = g.cards; if (loud) tell(g.free ? 'Pick a record to start with.' : `“${g.ask.text}” Pick your first record.`); return; }
    g.beat += d * c.bpm / 60; c.rate += (1 - c.rate) * damp(.9, d); if (Math.abs(1 - c.rate) < .0008) c.rate = 1; const b = g.beat, left = g.M - b, held = [...g.held.values()], sliding = held.some(f => f.kind === 'fade'), last = g.phase === 'last';
    if (g.phase === 'play' && n.rec >= 0) { n.rate = c.bpm / RECORDS[n.rec].bpm; const p = wrap(b - g.M); if (Math.abs(wrap(p - n.pos)) > .03) n.put(n.rec, p); else n.pos = p; }
    let p = toward(); if (g.phase !== 'play' && !sliding || g.phase === 'play' && !sliding && p < .5 && p > 0 && left > 5) { p = Math.max(0, p - dt * 3); setToward(p); } if (g.phase !== 'play' && p > .35) { p = .35; setToward(p); } // without a second record there is nothing to slide to
    if (g.phase === 'play' && !sliding && p > .5) { p = Math.min(1, p + dt * 2.4); setToward(p); } if (g.phase === 'play' && p > .5) g.cross ??= b; else if (p < .4) g.cross = null;
    c.v = Math.cos(p * PI / 2); c.tune = 1 - smooth(.42, .68, p); n.v = g.phase === 'match' ? .32 : g.phase === 'play' ? Math.sin(p * PI / 2) : 0; n.tune = g.phase === 'match' ? 0 : smooth(.34, .6, p); if (g.phase === 'play' && p > .97) return mixed();
    if (g.phase === 'match') { // close enough for a moment, and the two songs hold on to each other
      g.mt += dt; const off = Math.abs(n.bpm - c.bpm), wide = [2, 2, 1.7, 1.4, 1.1][g.lv] + Math.max(0, g.mt - 7) * .3; g.near = off < wide ? g.near + dt : 0; if (g.near > .3) { for (const [k, f] of g.held) if (f.kind === 'tempo') g.held.delete(k); lock(); }
    }
    if (left < (g.phase === 'play' ? -6 : 1) && !last) { g.M += 16; for (const q of g.cues) if (!q.on) q.done = 1; if (!g.free) { cheer(-6); shout('The same song again?', '#d9cfe6'); } }
    for (const q of g.cues) { if (q.done) continue; if (!q.on) { if (q.t - b < 4.2) { if (g.phase === 'play' || last) { q.on = 1; g.chances += q.p === 4 ? 2 : 1; } else q.done = 1; } } else if (b > q.t + (q.len || 0) + .5) { q.done = 2; cheer(-1.4); } }
    const dr = g.drop; if (dr && !dr.done) { if (!(g.phase === 'play' || last) && b > dr.a) dr.done = 1; else if (b > dr.b + 1.6) { dr.done = 1; if (dr.on) boom(0); else cheer(-3); } }
    const pals = dancers(); g.hy = clamp(g.hy + d * c.bpm / 60 * (pals.length * .16 - (g.free ? 0 : .09)), 0, 100); if (pals.length) { g.peak = Math.max(g.peak, g.hy); g.jam = 1; } if (pals.length && !g.saw) { g.saw = 1; shout(`${pals[0].name} is dancing!`, '#ff9fd0'); }
    if (g.free) tell(g.cards ? 'Free play! Pick any record.' : n.rec >= 0 ? 'Slide the fader over whenever you like the moment.' : 'Play the pads, rub the record, hold Whoosh. Tap the empty deck for the next song.');
    else if (last) tell(dr && !dr.done && b > dr.a - 8 ? b < dr.a ? 'Last drop! Get ready to hold Whoosh…' : g.hold ? b > dr.b - 1 ? 'LET GO!' : 'Hold it… hold it…' : 'Hold Whoosh!' : 'Last song! Give them everything.', dr && b > dr.a);
    else if (g.phase === 'pick') tell(`“${g.ask.text}”`); else if (g.phase === 'match') tell(n.bpm < c.bpm ? 'The new song is too slow. Slide the tempo up!' : 'The new song is too fast. Slide the tempo down!');
    else if (dr && !dr.done && b > dr.a - 5 && left > 5) tell(b < dr.a ? 'Get ready to hold Whoosh…' : g.hold ? b > dr.b - 1 ? 'LET GO!' : 'Hold it… hold it…' : 'Hold Whoosh!', 1); else if (left < 8.2) { const k = Math.ceil(left); tell(left > .3 ? k > 4 ? 'Get ready to slide…' : `Slide in ${k}…` : 'Slide it over NOW!', left < 4.2); } else tell('Play along! Tap a pad when its note reaches the ring.');
    if (last && b > g.M) { cheer(6); finish(); }
  }
  const dancers = () => [...friends.values()].filter(f => f.name && !f.room && f.dance && f.mode === 'walk' && Math.abs(f.p.x - STAGE[0]) < 9 && Math.abs(f.p.z - STAGE[1]) < 8);

  // ---------- drawing ----------
  const icon = (m, a, b, r) => { // one little picture for each mood
    x.save(); x.translate(a, b); if (m === 'sunny') { for (let i = 0; i < 8; i++) { x.rotate(PI / 4); box(x, -r * .09, -r, r * .18, r * .34, '#fff', r * .08); } disc(x, 0, 0, r * .52, '#fff'); } else if (m === 'dreamy') { x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, r * .8, -.9, 2.5); x.quadraticCurveTo(r * .1, r * .1, r * .497, -r * .627); x.fill(); disc(x, -r * .55, -r * .45, r * .12, '#fff'); disc(x, -r * .1, -r * .75, r * .08, '#fff'); }
    else if (m === 'groovy') { for (const [q, w] of [[-.55, .75], [.45, .5]]) { disc(x, q * r, w * r, r * .27, '#fff', r * .2, -.3); line(x, [[(q + .23) * r, w * r], [(q + .23) * r, (w - 1.25) * r]], '#fff', r * .13); } line(x, [[-.32 * r, -.5 * r], [.68 * r, -.75 * r]], '#fff', r * .24); } else { x.fillStyle = '#fff'; x.beginPath(); for (const [p, q] of [[.2, -1], [-.6, .15], [-.05, .15], [-.25, 1], [.62, -.25], [.08, -.25]]) x.lineTo(p * r, q * r); x.fill(); } x.restore();
  };
  function record(k, a) {
    const d = mix.decks[k], on = d.rec >= 0; box(x, a - DR - 7, DY - DR - 7, DR * 2 + 14, DR * 2 + 14, '#3a2f4a', 16); disc(x, a, DY, DR + 1, '#241d31'); if (!on) { if (G.free && !G.cards && G.live) { disc(x, a, DY, 36 + Math.sin(G.t * 4) * 2, '#ffe07a'); text(x, 'Next', a, DY - 8, 16); text(x, 'record', a, DY + 9, 16); } else text(x, 'empty', a, DY, 14, '#8a7c9c'); return; }
    const m = MOODS[RECORDS[d.rec].mood], live = d === cur(), turn = (d.pos * 1.05 + G.spin[k]) % (PI * 2); disc(x, a, DY, DR, '#17131f'); x.strokeStyle = 'rgba(255,255,255,.09)'; x.lineWidth = 1; for (const r of [27, 34, 41, 48, 54]) { x.beginPath(); x.arc(a, DY, r, 0, 7); x.stroke(); }
    x.save(); x.translate(a, DY); x.rotate(turn); x.fillStyle = 'rgba(255,255,255,.13)'; for (const q of [0, PI]) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, DR - 2, q, q + .5); x.fill(); } disc(x, 0, 0, 22, m[1]); x.fillStyle = m[2]; x.beginPath(); x.arc(0, 0, 22, 0, PI); x.fill(); icon(RECORDS[d.rec].mood, 0, 0, 13); x.restore(); disc(x, a, DY, 2.6, '#17131f');
    if (live) { x.strokeStyle = m[1]; x.lineWidth = 3 + (1 - B() % 1) * 3; x.beginPath(); x.arc(a, DY, DR + 2, 0, 7); x.stroke(); } const sc = live && G.cues.find(c => c.p === 4 && c.on && !c.done && B() > c.t - 1 && B() < c.t + c.len); if (sc) { const w = Math.sin(G.t * 11) * .7; x.strokeStyle = '#ffe07a'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.arc(a, DY, 40, -PI / 2 + w - .5, -PI / 2 + w + .5); x.stroke(); text(x, 'Rub me!', a, DY + 38, 16, '#ffe07a', 'center', INK); }
  }
  function draw() {
    const g = G, b = B(), dx = DX(), dt = 1 / 60; x.clearRect(0, 0, W, H); // the lane, where the notes come in
    box(x, 6, 4, W - 12, 42, 'rgba(255,255,255,.1)', 14); const per = 66, ring = 46, sx = q => ring + (q - b) * per; if (g.live) { for (let k = Math.ceil(b - .5); k < b + 4.8; k++) line(x, [[sx(k), k % 4 ? 17 : 10], [sx(k), k % 4 ? 33 : 40]], 'rgba(255,255,255,.22)', k % 4 ? 2 : 3); }
    if (g.drop && !g.drop.done && b > g.drop.a - 5) { const a = clamp(sx(g.drop.a), ring, W - 8), e = clamp(sx(g.drop.b), ring, W - 8); if (e > a) box(x, a, 14, e - a, 22, PADS[3][1], 11); if (sx(g.drop.b) < W - 14) { disc(x, sx(g.drop.b), 25, 14, '#ffe07a'); text(x, '!', sx(g.drop.b), 26, 18, INK); } }
    for (const q of g.cues) { if (q.done && q.done !== 1 || !q.on) continue; const X0 = sx(q.t); if (q.done || X0 > W + 10 || X0 < 8) continue; if (q.p === 4) { x.strokeStyle = '#ffe07a'; x.lineWidth = 5; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= 16; i++) x.lineTo(Math.max(12, X0 + i / 16 * q.len * per), 25 + (i % 2 ? 8 : -8)); x.stroke(); } else { disc(x, X0, 25, 14, PADS[q.p][1]); glyph(q.p, X0, 25, 8); } }
    x.strokeStyle = '#fff'; x.lineWidth = 3.5; x.beginPath(); x.arc(ring, 25, 17 + (g.live ? (1 - b % 1) * 2 : 0), 0, 7); x.stroke(); const left = g.M - b; if (g.live && g.phase === 'play' && left < 8 && left > -1 && !g.free) { const X0 = sx(g.M); if (X0 < W - 10) { box(x, X0 - 3, 6, 6, 38, '#8ff0c8', 3); } }
    record(0, dx[0]); record(1, dx[1]); if (g.cards) return cards(); if (slider()) tempo();
    // the fader
    const ready = g.phase === 'play', go = ready && (g.free || left < 4.2), p = g.x, a = dx[0], w = dx[1] - dx[0]; if (g.phase !== 'match') box(x, a - 14, FY - 5, w + 28, 10, '#241d31', 5); if (go) { const s = g.cur ? -1 : 1; for (let i = 0; i < 4; i++) { const u = (g.t * 1.4 + i / 4) % 1, X0 = g.cur ? a + w - u * w : a + u * w; x.globalAlpha = Math.sin(u * PI); line(x, [[X0 - 5 * s, FY - 9], [X0 + 4 * s, FY], [X0 - 5 * s, FY + 9]], '#8ff0c8', 4); x.globalAlpha = 1; } }
    if (g.phase !== 'match') { const fx = a + p * w; box(x, fx - 15, FY - 21, 30, 42, go ? '#8ff0c8' : '#ffffff', 9); box(x, fx - 2, FY - 14, 4, 28, go ? '#1f6f55' : '#b9aec6', 2); }
    PADS.forEach(([t, c], i) => { const [X0, y, pw, ph] = padAt(i), l = g.flash?.[i] || 0, wait = g.cues.some(q => q.on && !q.done && q.p === i && Math.abs(q.t - b) < .3), hot = i === 3 && g.drop && !g.drop.done && b > g.drop.a - .6 && b < g.drop.b, press = l * 4 + (i === 3 && g.hold ? 4 : 0); box(x, X0, y + 6, pw, ph - 6, 'rgba(0,0,0,.32)', 18); box(x, X0, y + press, pw, ph - 8, c, 18); if (l > 0 || wait || hot || i === 3 && g.hold) { x.globalAlpha = Math.max(l * .6, wait || hot ? .3 + Math.sin(g.t * 14) * .15 : 0, i === 3 && g.hold ? .25 : 0); box(x, X0, y + press, pw, ph - 8, '#fff', 18); x.globalAlpha = 1; } glyph(i, X0 + pw / 2, y + 44 + press, 19); text(x, i === 3 && hot ? g.hold ? 'Hold…' : 'HOLD' : t, X0 + pw / 2, y + 88 + press, 17, '#fff'); if (g.flash) g.flash[i] = Math.max(0, l - dt * 5); });
    for (const f of g.fx) { f.t += dt; x.globalAlpha = clamp(1.6 - f.t * 2, 0, 1); text(x, f.s, f.x, f.y - f.t * 30, 16, f.c, 'center', INK); x.globalAlpha = 1; } g.fx = g.fx.filter(f => f.t < .8);
  }
  function glyph(i, a, b, r) { // what the pads and the notes show
    if (i === 0) { for (const s of [-1, 1]) { x.save(); x.translate(a + s * r * .34, b); x.rotate(s * .35); disc(x, 0, 0, r * .36, '#fff', r * .86); x.restore(); } } else if (i === 1) { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(a - r * .9, b - r * .22); x.lineTo(a - r * .1, b - r * .3); x.lineTo(a + r * .75, b - r * .85); x.lineTo(a + r * .75, b + r * .85); x.lineTo(a - r * .1, b + r * .3); x.lineTo(a - r * .9, b + r * .22); x.fill(); }
    else if (i === 2) { disc(x, a - r * .1, b + r * .15, r * .66, '#fff', r * .52); disc(x, a + r * .42, b - r * .4, r * .38, '#fff'); x.fillStyle = '#ffd23f'; x.beginPath(); x.moveTo(a + r * .74, b - r * .55); x.lineTo(a + r * 1.15, b - r * .34); x.lineTo(a + r * .74, b - r * .2); x.fill(); disc(x, a + r * .5, b - r * .46, r * .09, INK); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(a - r * .5, b); x.lineTo(a - r * 1.1, b - r * .35); x.lineTo(a - r * .95, b + r * .3); x.fill(); } else for (let k = 0; k < 3; k++) { const y = b + (k - 1) * r * .55; x.strokeStyle = '#fff'; x.lineWidth = r * .2; x.lineCap = 'round'; x.beginPath(); x.moveTo(a - r * .85, y); x.bezierCurveTo(a - r * .3, y - r * .5, a + r * .3, y + r * .5, a + r * .85, y); x.stroke(); }
  }
  function tempo() {
    const g = G, n = nxt(), c = cur(), on = g.phase === 'match', yOf = v => lerp(SL.y1, SL.y0, (v - SLOW) / (FAST - SLOW)), v = on ? n.bpm : c.bpm || 110; text(x, 'Tempo', SL.x, 56, 13, on ? '#ffe07a' : '#a294b5'); box(x, SL.x - 4, SL.y0, 8, SL.y1 - SL.y0, '#241d31', 4);
    if (on) { const y = yOf(c.bpm); box(x, SL.x - 24, y - 7, 48, 14, 'rgba(143,240,200,.45)', 7); // two rows of dots: when they move together, the songs do too
      const off = n.bpm - c.bpm; for (const [k, d, col] of [[0, c, '#ffffff'], [1, n, '#ffe07a']]) for (let i = 0; i < 5; i++) { const u = i - (d.pos % 1 + 1) % 1; if (u >= 0) disc(x, 34 + u * 54, FY - 10 + k * 20, 6.5, col); } text(x, Math.abs(off) < 2.4 ? 'Almost!' : off < 0 ? 'Faster!' : 'Slower!', SL.x, 208, 16, '#ffe07a'); if (Math.sin(g.t * 6) > 0) { const s = off < 0 ? -1 : 1, y0 = yOf(v) + s * 24; line(x, [[SL.x - 8, y0], [SL.x, y0 + s * 8], [SL.x + 8, y0]], '#ffe07a', 4); } }
    box(x, SL.x - 22, yOf(v) - 10, 44, 20, on ? '#ffe07a' : '#ffffff', 7); box(x, SL.x - 14, yOf(v) - 1.5, 28, 3, on ? '#a8761a' : '#b9aec6', 1); text(x, `${Math.round(v)}`, SL.x, 188, 14, '#fff');
  }
  function cards() {
    G.cards.forEach((c, i) => { const r = RECORDS[c], m = MOODS[r.mood], [a, y, w, k] = cardAt(i), up = Math.sin(G.t * 3 + i) * 2; box(x, a, y + 5, w, k - 6, 'rgba(0,0,0,.3)', 14); box(x, a, y + up, w, k - 8, '#fff', 14); const q = x.createLinearGradient(a, y, a + w, y + 84); q.addColorStop(0, m[1]); q.addColorStop(1, m[2]); box(x, a + 5, y + up + 5, w - 10, 78, q, 10); disc(x, a + w / 2, y + up + 44, 30, 'rgba(23,19,31,.28)'); icon(r.mood, a + w / 2, y + up + 44, 22); const ws = r.name.split(' '), ln = []; for (const t of ws) { const l = ln.at(-1); if (l && (l + ' ' + t).length < 11) ln[ln.length - 1] = l + ' ' + t; else ln.push(t); } ln.slice(0, 3).forEach((t, j) => text(x, t, a + w / 2, y + up + 98 + j * 15, 13)); text(x, m[0], a + w / 2, y + up + 148, 12, m[2]); });
  }

  // ---------- friends ----------
  const other = () => heard && heard.id && performance.now() / 1000 - heard.t < 5 ? friends.get(heard.id)?.name || 'A friend' : '';
  const pack = d => d.rec < 0 ? 0 : [d.rec, +d.pos.toFixed(3), +d.rate.toFixed(4), +d.v.toFixed(2), +d.tune.toFixed(2)];
  function hear(f, m) {
    const at0 = Date.now(), lag = at0 - (+m.at || at0); if (G) { if (G.t < 4 && f.id < net.id) { close().mate.quit(); toast(`${f.name} was at the decks first. Dance, or join in on the pads!`, 3500); } else return; }
    if (!heard || heard.id !== f.id) { mix.quiet(); heard = { id: f.id, min: lag }; } heard.min = Math.min(heard.min + 2, lag); const late = heard.min > -30 && heard.min < 900 ? lag : lag - heard.min + 70; heard.t = performance.now() / 1000; heard.hy = clamp(+m.hy || 0, 0, 100); heard.fl = clamp(+m.fl || 0, 0, 1); heard.b = +m.b || 0; // clocks that agree are the best way to know how old this is
    (Array.isArray(m.d) ? m.d : []).slice(0, 2).forEach((q, i) => { const d = mix.decks[i]; if (!Array.isArray(q) || !RECORDS[q[0] | 0]) return d.clear(); const rec = q[0] | 0, rate = clamp(+q[2] || 1, .6, 1.6), pos = (+q[1] || 0) + clamp(late, 0, 4000) / 60000 * RECORDS[rec].bpm * rate; d.put(rec, Math.abs(wrap(pos - d.pos)) < .06 && d.rec === rec ? d.pos + wrap(pos - d.pos) * .3 : pos, rate); d.v = clamp(+q[3] || 0, 0, 1); d.tune = clamp(+q[4] || 0, 0, 1); });
  }
  function jam() { // a friend on the sound pads
    if (!other()) return; const words = h('p', `Play along with ${other()}. On the beat, the party gets bigger!`), l = PADS.slice(0, 3).map(([t, c], i) => kit.tapper(t, () => { sound(i, S.sp); net.send({ k: 'hi', s: 'dj', e: 'pad', i, sp: S.sp }); const b = master, on = Math.abs(b * 2 - Math.round(b * 2)) / 2 < .13; if (on) { danced += .8; burst('note', X.headOf(me), 2); } words.textContent = on ? pick(['On the beat!', 'Yes!', 'They love it!']) : pick(['Listen for the drum…', 'Almost on the beat']); }, '.djpad')); l.forEach((b, i) => { b.style.background = PADS[i][1]; }); kit.open('Sound pads', [words, h('div.djpads', l)], () => { jams = null; }); jams = 1;
  }
  function own(d) { // nobody is playing: Shimmy does, and by the clock, so that everybody hears the same
    const T = Date.now() / 60000, l = RECORDS.map(r => 64 / r.bpm), sum = l.reduce((a, b) => a + b, 0); let u = T % sum, i = 0; while (u > l[i]) u -= l[i++]; const b = u * RECORDS[i].bpm, k = clamp(Math.min(b / 2, (64 - b) / 2), 0, 1); if (d0.rec !== i || Math.abs(wrap(b - d0.pos)) > .12) d0.put(i, b, 1); d0.v = .8 * k; d0.tune = 1; d0.rate = 1; if (d1.rec >= 0) d1.clear(); mix.want((i + 1) % RECORDS.length); return b;
  }

  const howto = lv => ['The crowd tells you what they want to hear. Pick a record that fits.', lv ? 'Slide the tempo until both songs run at the same speed.' : 'Tap a pad when its note reaches the ring.', 'On the count of one, slide the fader over to the new song.', ...(lv > 1 ? ['A zigzag means: rub the record back and forth!'] : []), ...(lv > 2 ? ['Hold Whoosh for the big drop, and let go on the star.'] : [])];
  const office = () => A.office('dj', howto(A.lv('dj')), () => start(), h('button.btn.alt', { onclick: () => { X.shut(); start(1); } }, 'Just play'));
  (A.test = A.test || {}).dj = { get g() { return G; }, get heard() { return heard; }, get master() { return master; }, get crowd() { return crowd; }, mix, start, choose, padAt, cardAt, DX, SL, DY, FY, cur, nxt, look, total, leave, jam, setLv: v => { G.lv = v; } };
  return {
    offers: f => f.id === 'shimmy' && [h('button.btn.small.gold', { onclick: () => { X.shut(); office(); } }, 'Be the DJ')], busy: () => G ? [] : null, get riding() { return !!G; }, ride() { me.mode = 'walk'; me.v.set(0, 0, 0); P.set(DECK[0], ground(...DECK), DECK[1]); me.yaw += angle(PI - me.yaw) * .2; me.dance = G.live ? 5 : 0; }, flap() { },
    acts(add) { if (!built || !near(20)) return; const f = other(); if (D(P.x - DECK[0], P.z - DECK[1]) < 5 && !f) add('Be the DJ', office, .3); if (f && dist() < 13) add('Join in on the pads', jam, .4); },
    // Dancing birds near the stage move to the song that is on, not to the band in audio.js
    get sound() { return master >= 0 && near(42); }, time: p => master >= 0 && !me.room && Math.abs(p.x - STAGE[0]) < 30 && Math.abs(p.z - STAGE[1]) < 30 ? master / 1.9 : 0,
    film() { if (!G) return null; const wide = innerWidth > innerHeight, t = G.t, s = Math.sin(t * .21), [a, b] = STAGE, y = look.top; return wide ? [[a + 3.2 + s, y + 4.6, b + 10.6], [a + 3.2 + s * .5, y + .9, b - 1]] : [[a + s * 1.5, y + 5.3, b + 14], [a + s * .4, y - 3.7, b + .6]]; },
    msg(f, m) {
      if (m.s !== 'dj') return; if (m.e === 'st') return hear(f, m); if (!near(60)) return; const v = clamp(1.3 - dist() / 40, .1, 1);
      if (m.e === 'pad') { const i = clamp(m.i | 0, 0, 3); sound(i, m.sp, v * .8); if (f.p) burst('note', X.headOf(f), 1); if (G?.live && !G.free) { const b = B(); G.jam = 1; if (Math.abs(b * 2 - Math.round(b * 2)) / 2 < .16) cheer(.9); } else if (i === 1) look.jump(.5); } if (m.e === 'boom') { tone(150, 32, .9, { v: .9 * v }); hiss(.8, 4200, { v: .3 * v, q: .5 }); look.jump(3.2); }
      if (m.e === 'end' && heard?.id === f.id) { heard = null; mix.quiet(); muteT = 2.5; if (jams) { kit.end(); jams = null; } if (danced > 12 && +m.hy > 0) { const paid = X.play.once('djdance', 3); if (paid) earn(8, 3); toast(`What a party! ${f.name} played, and you danced.${paid ? ' 8 seeds' : ''}`, 4000); sfx.good(); touch(); } danced = 0; }
    },
    tick(dt, T) {
      const hi = P.x > 750 && !me.room, r = hi ? dist() : 1e9; if (G && me.room) close().mate.quit(); if (heard?.id && !other()) { heard = null; mix.quiet(); if (jams) { kit.end(); jams = null; } } muteT = Math.max(0, muteT - dt);
      const on = built && r < 58, d = mix.step(!on ? 0 : G ? 1 : clamp(1.25 - r / 42, 0, 1) * (heard ? .95 : .5), G ? G.f : heard ? heard.fl || 0 : 0);
      if (G) { const q = A.folkOf('shimmy'); if (q?.tag) q.tag.visible = false; play(d, dt); if (G) { master = G.live ? B() : -1; hype = G.hy; crowd = G.live ? Math.min(10, 3 + Math.floor(G.hy / 12)) : 3; meter.style.width = `${G.hy}%`; count.textContent = G.free ? 'Free play' : `Song ${Math.max(1, Math.min(G.songs, G.round))} of ${G.songs}`; draw(); if (!G.free && G.ask && !G.ask.done && G.cards) { const q = look.birds[G.ask.who % Math.max(1, look.birds.length)]; if (q) mark('djask', V3(q.p.x, q.p.y + q.b.height + .3, q.p.z), X.cam, { text: G.ask.text, bubble: true, edge: false }); }
        const busy = G.f > .02 || G.phase === 'play' && G.M - G.beat < 3; if ((sent -= dt) < 0) { sent = busy ? .16 : .6; if (friends.size) net.send({ k: 'hi', s: 'dj', e: 'st', d: G.phase === 'match' ? (l => (l[1 - G.cur] = 0, l))(mix.decks.map(pack)) : mix.decks.map(pack), fl: +G.f.toFixed(2), hy: Math.round(G.hy), b: +G.beat.toFixed(2), at: Date.now() }); } } }
      else if (heard) { heard.b += d * Math.max(d0.v > d1.v ? d0.bpm : d1.bpm, 0) / 60; master = heard.b; hype = heard.hy; crowd = Math.min(10, 3 + Math.floor(hype / 12)); if (me.dance && r < 12) danced += dt; }
      else if (on && !muteT) { master = own(d); hype = 34; crowd = 3; } else { master = -1; if (d0.rec >= 0 || d1.rec >= 0) mix.quiet(); }
      if (built) look.tick(dt, T, { beat: master, hype, crowd, decks: mix.decks, near: r < 90 });
    },
  };
}
