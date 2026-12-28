// The work itself: laying out and cutting, sewing the seams, pressing. Each one opens over the game, takes a design
// and hands back a score from 0 to 1. What a design is and what the cloth looks like is in sewcloth.js.
import { needlePic, ironPic, clothPic, threadPic } from './sewpics.js';
import { h } from './ui.js';
import { sfx, tone, hiss } from './audio.js';
import { kit } from './games.js';
import { board, finger, disc, box, line, text, R, rnd, D, PI, INK, ghost, caption, glide } from './jobkit.js';
import { CLOTHS, NEEDLES, IRONS, NEEDLE_CLUE, IRON_CLUE, piecesOf } from './sewdata.js';
import { paintCloth, sewnCloth, oneWay } from './sewcloth.js';

const mixed = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), WIDE = 8, LONG = 15; // squares: how wide the cloth is, and how much of it lies on the table

// ---------- laying out the pieces ----------
// A piece is a list of squares [along, across]. Turned 0 the neck points left, against the way the cloth runs. 1 is across it, 2 upside down
export function shapeOf(rows, r) { const H = rows.length, W = rows[0].length, l = []; rows.forEach((s, j) => { for (let i = 0; i < W; i++) if (s[i] === '#') l.push(r === 0 ? [j, W - 1 - i] : r === 1 ? [i, j] : r === 2 ? [H - 1 - j, i] : [W - 1 - i, H - 1 - j]); }); return l; }
const sizeOf = (rows, r) => r % 2 ? [rows[0].length, rows.length] : [rows.length, rows[0].length];
// How short a careful cutter can make it: many quick tries, every piece the right way round
export function parOf(pieces, way) {
  let best = 99; const cells = pieces.reduce((n, p) => n + shapeOf(p.rows, 0).length, 0); for (let k = 0; k < 90 && best > Math.ceil(cells / WIDE); k++) {
    const l = pieces.map(p => [p, p.rows.length * p.rows[0].length + (k ? R() * 14 : 0)]).sort((a, b) => b[1] - a[1]), full = new Set(); let L = 0;
    for (const [p] of l) { let put = null; for (let a = 0; a < 40 && !put; a++) for (const r of way ? [0] : R() < .5 ? [0, 2] : [2, 0]) { const c = shapeOf(p.rows, r), [w, t] = sizeOf(p.rows, r); for (let b = 0; b + t <= WIDE && !put; b++) if (c.every(([i, j]) => !full.has((a + i) * 9 + b + j))) put = [c, a, b, a + w]; if (put) break; } if (!put) return best; for (const [i, j] of put[0]) full.add((put[1] + i) * 9 + put[2] + j); L = Math.max(L, put[3]); }
    best = Math.min(best, L);
  } return best;
}
// o: { price(length) => seeds, can(seeds) => true if you have them, pay(seeds) }. done(score, length, share that is left over)
export function cutting(d, o, done) {
  const W = 340, S = 21, T = 10, X0 = 14, H = T + S * WIDE + 142, [c, x, at] = board(W, H, 270), way = oneWay(d), f = CLOTHS[d.fb], ps = piecesOf(d).map(p => ({ ...p, r: R() < .55 ? 0 : 1 + rnd(3), at: null })), cells = ps.reduce((n, p) => n + shapeOf(p.rows, 0).length, 0), par = parOf(ps, way), cloth = document.createElement('canvas');
  cloth.width = LONG * S * 2; cloth.height = WIDE * S * 2; { const y = cloth.getContext('2d'); y.translate(0, WIDE * S * 2); y.rotate(-PI / 2); paintCloth(y, WIDE * S * 2, LONG * S * 2, d); }
  const say = h('p'), go = h('button.btn', { onclick: snip }, 'Cut it out'), tell = t => { say.textContent = t; }; let hold = null, cut = 0, tap = null;
  const off = p => p.r % 2, wrong = p => way && p.r === 2, len = () => Math.max(0, ...ps.map(p => p.at ? p.at[0] + sizeOf(p.rows, p.r)[0] : 0)), taken = not => { const s = new Set(); for (const p of ps) if (p.at && p !== not) for (const [i, j] of shapeOf(p.rows, p.r)) s.add((p.at[0] + i) * 9 + p.at[1] + j); return s; };
  const fits = (p, a, b) => { const [w, t] = sizeOf(p.rows, p.r); if (a < 0 || b < 0 || a + w > LONG || b + t > WIDE) return false; const full = taken(p); return shapeOf(p.rows, p.r).every(([i, j]) => !full.has((a + i) * 9 + b + j)); };
  // the tray under the cloth holds what is not laid out yet, a bit smaller
  let K = 14; function tray() { while (low() > H - 4 && K > 8) K -= 1; } function low() { let a = 10, b = T + S * WIDE + 26, row = 0; for (const p of ps) { if (!show && (p.at || p === hold?.p)) continue; const [w, t] = sizeOf(p.rows, p.r); if (a + w * K > W - 6) { a = 10; b += row + 8; row = 0; } p.home = [a, b, w * K, t * K]; a += w * K + 12; row = Math.max(row, t * K); } return b + row; }
  const under = (a, b) => { for (const p of [...ps].reverse()) { if (p.at) { if (shapeOf(p.rows, p.r).some(([i, j]) => (a - X0) / S - p.at[0] - i >= 0 && (a - X0) / S - p.at[0] - i < 1 && (b - T) / S - p.at[1] - j >= 0 && (b - T) / S - p.at[1] - j < 1)) return p; } else if (p.home && a > p.home[0] - 6 && a < p.home[0] + p.home[2] + 6 && b > p.home[1] - 6 && b < p.home[1] + p.home[3] + 6) return p; } };
  // until you touch the table, a hand shows it with the first piece: drag it onto the cloth, and tap it so that its arrow runs along
  let show = 1, clock = 0; const one = ps[0]; one.r = 3; const stopShow = () => { if (!show) return; show = 0; one.at = null; one.r = 3; hold = null; words(); draw(); };
  function lesson(dt) {
    clock = (clock + dt) % 7.4; const t = clock, [w, n] = sizeOf(one.rows, 3), to = [2, Math.max(0, (WIDE - Math.max(n, one.rows[0].length)) >> 1)], home = [one.home[0] + one.home[2] / 2, one.home[1] + one.home[3] / 2], end = [X0 + (to[0] + w / 2) * S, T + (to[1] + n / 2) * S], m = glide(t, 1.1, 2.4), a = mixed(home[0], end[0], m), b = mixed(home[1], end[1], m);
    one.r = t > 3.7 ? 0 : 3; one.at = t > 2.6 ? to : null; hold = t > .8 && t <= 2.6 ? { p: one, was: null, dx: w * S / 2, dy: n * S / 2, a, b, up: 1 } : null; draw();
    const see = glide(t, 0, .4) * (1 - glide(t, 4.6, 5)), down = t < 2.6 ? glide(t, .6, .8) : t < 3 ? 1 - glide(t, 2.6, 2.8) : glide(t, 3.5, 3.65) * (1 - glide(t, 3.85, 4.05)); ghost(x, a, b, down, see);
    caption(x, t < 2.8 ? 'Drag a piece onto the cloth' : t < 4.4 ? 'Tap it to turn it' : 'Good: its arrow runs along the cloth', W / 2, T + S * WIDE - 18, glide(t, .1, .4) * (1 - glide(t, 7, 7.3)));
  }
  finger(c, at, (a, b) => { if (cut) return; stopShow(); const p = under(a, b); if (!p) return; const [w, t] = sizeOf(p.rows, p.r), g = p.at ? [a - X0 - p.at[0] * S, b - T - p.at[1] * S] : [(a - p.home[0]) / K * S, (b - p.home[1]) / K * S]; tap = [a, b]; hold = { p, was: p.at, dx: clamp(g[0], 0, w * S), dy: clamp(g[1], 0, t * S), a, b, up: 0 }; p.at = null; sfx.tap(); draw(); },
    (a, b) => { if (!hold) return; hold.a = a; hold.b = b; if (D(a - tap[0], b - tap[1]) > 7) { hold.up = 1; tap = [-99, -99]; } draw(); }, () => {
      const q = hold; hold = null; if (!q) return; const p = q.p; if (!q.up) { p.r = (p.r + 1) % 4; p.at = q.was; if (q.was && !fits(p, ...q.was)) { let to = null; for (let k = 1; k < 3 && !to; k++) for (const [i, j] of [[-k, 0], [0, -k], [0, k], [k, 0]]) if (!to && fits(p, q.was[0] + i, q.was[1] + j)) to = [q.was[0] + i, q.was[1] + j]; p.at = to; if (!to) tell('No room to turn it there, so it is back on the table.'); } tone(500, 640, .07, { v: .2 }); }
      else { const [a, b] = spot(q); if (fits(p, a, b)) { p.at = [a, b]; tone(240, 180, .07, { v: .3, type: 'triangle' }); } else { p.at = q.b < T + S * WIDE + 14 && q.was && fits(p, ...q.was) ? q.was : null; if (q.b < T + S * WIDE) sfx.tug(); } }
      if (p.at && off(p)) tell(`The arrow on the ${p.n.toLowerCase()} should run along the cloth. Tap it to turn it.`); else if (p.at && wrong(p)) tell(way === 'pile' ? 'This cloth has a direction, like fur. Upside down, that piece will look darker. Tap it twice.' : 'Your print has a top and a bottom. On that piece everything stands on its head. Tap it twice.'); else words(); draw(); });
  const spot = q => { const [w, t] = sizeOf(q.p.rows, q.p.r); return [clamp(Math.round((q.a - q.dx - X0) / S), 0, LONG - w), clamp(Math.round((q.b - q.dy - T) / S), 0, WIDE - t)]; };
  function words() { const n = ps.filter(p => !p.at).length, L = len(); tell(n === ps.length ? `Drag the paper pieces onto the cloth, close together. Tap one to turn it. The arrows go along the cloth.${way ? ' All of them to the right!' : ''}` : n ? `${n} more ${n === 1 ? 'piece' : 'pieces'} to lay out.` : L > par ? 'Everything fits. Can you push them closer? Less cloth, less waste.' : 'That is as tight as it gets!'); go.disabled = n > 0; go.textContent = n ? 'Cut it out' : o.price(L) ? `Cut it out, ${o.price(L)} seeds of cloth` : 'Cut it out'; }
  function piece(p, a, b, k, o2 = 1) { // one paper piece, its corner at a, b, with squares of size k
    const cs = shapeOf(p.rows, p.r), has = new Set(cs.map(([i, j]) => i * 9 + j)), [w, t] = sizeOf(p.rows, p.r), bad = p.at && (off(p) || wrong(p)); x.save(); x.globalAlpha = o2; x.fillStyle = bad ? 'rgba(255,214,206,.93)' : 'rgba(255,248,228,.9)'; for (const [i, j] of cs) x.fillRect(a + i * k - .3, b + j * k - .3, k + .6, k + .6);
    x.strokeStyle = bad ? '#d8452f' : INK; x.lineWidth = k > 15 ? 1.8 : 1.2; x.setLineDash([k * .22, k * .16]); x.beginPath(); for (const [i, j] of cs) for (const [u, v, l] of [[1, 0, [1, 0, 1, 1]], [-1, 0, [0, 0, 0, 1]], [0, 1, [0, 1, 1, 1]], [0, -1, [0, 0, 1, 0]]]) if (!has.has((i + u) * 9 + j + v) || j + v < 0) { x.moveTo(a + (i + l[0]) * k, b + (j + l[1]) * k); x.lineTo(a + (i + l[2]) * k, b + (j + l[3]) * k); } x.stroke(); x.setLineDash([]);
    const mx = a + cs.reduce((n, q) => n + q[0] + .5, 0) / cs.length * k, my = b + cs.reduce((n, q) => n + q[1] + .5, 0) / cs.length * k, [ux, uy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][p.r], L = Math.min(k * 1.05, (p.r % 2 ? t : w) * k * .4), col = bad ? '#d8452f' : '#c2578f', w2 = k > 15 ? 2.6 : 1.6; line(x, [[mx - ux * L, my - uy * L], [mx + ux * L, my + uy * L]], col, w2); const e = [mx + ux * L, my + uy * L], z = k * .3; line(x, [[e[0] - ux * z - uy * z * .8, e[1] - uy * z - ux * z * .8], e, [e[0] - ux * z + uy * z * .8, e[1] - uy * z + ux * z * .8]], col, w2); x.restore();
  }
  function draw() {
    tray(); const L = len(), end = X0 + LONG * S; x.clearRect(0, 0, W, H); box(x, 0, 0, W, H, '#e9d3b2', 14); box(x, 0, T + S * WIDE + 12, W, H, '#dfc29b', 0); x.drawImage(cloth, X0, T, LONG * S, WIDE * S); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(X0, T, LONG * S, 2.5); x.fillRect(X0, T + WIDE * S - 2.5, LONG * S, 2.5); box(x, end - 5, T - 6, 14, WIDE * S + 12, '#b98a5c', 6); box(x, end - 2, T - 6, 4, WIDE * S + 12, '#d9ad7c', 3);
    if (L && L < LONG) { x.fillStyle = 'rgba(40,20,50,.26)'; x.fillRect(X0 + L * S, T, end - 5 - X0 - L * S, WIDE * S); } if (L) line(x, [[X0 + L * S, T - 4], [X0 + L * S, T + WIDE * S + 4]], '#ffffff', 2.4, [6, 5]);
    text(x, 'The cloth runs this way', X0 + 4, T + WIDE * S + 13.5, 10.5, '#7a5236', 'left'); line(x, [[X0 + 124, T + WIDE * S + 13.5], [X0 + 154, T + WIDE * S + 13.5]], '#7a5236', 1.6); line(x, [[X0 + 149, T + WIDE * S + 10], [X0 + 154, T + WIDE * S + 13.5], [X0 + 149, T + WIDE * S + 17]], '#7a5236', 1.6);
    if (hold?.up) { const [a, b] = spot(hold), near = hold.b < T + S * WIDE + 14; if (near) { const ok = fits(hold.p, a, b); x.globalAlpha = .55; for (const [i, j] of shapeOf(hold.p.rows, hold.p.r)) box(x, X0 + (a + i) * S, T + (b + j) * S, S, S, ok ? '#9be88a' : '#ff8a7a'); x.globalAlpha = 1; } }
    for (const p of ps) if (p !== hold?.p) p.at ? piece(p, X0 + p.at[0] * S, T + p.at[1] * S, S) : piece(p, p.home[0], p.home[1], K); if (hold) hold.up || hold.was ? piece(hold.p, hold.up ? hold.a - hold.dx : X0 + hold.was[0] * S, hold.up ? hold.b - hold.dy : T + hold.was[1] * S, S, .92) : piece(hold.p, ...hold.p.home.slice(0, 2), K);
    if (cut) { const px = X0 + Math.min(1, cut) * L * S, sn = Math.sin(cut * 40) * .32; for (const k of [1, -1]) { x.save(); x.translate(px, T + WIDE * S * (.5 + Math.sin(cut * 9) * .36)); x.rotate(k * (.24 + sn)); line(x, [[-20, 0], [22, 0]], '#8f97ab', 5); disc(x, -26, k * 4, 8, '#ff5f8a'); disc(x, -26, k * 4, 4, '#e9d3b2'); x.restore(); } }
  }
  function snip() {
    if (cut || ps.some(p => !p.at)) return; const L = len(), cost = o.price(L); if (!o.can(cost)) return tell(`That much cloth costs ${cost} seeds, and you do not have them. Lay it tighter, or pick a simpler cloth.`); cut = .001; go.disabled = true; o.pay(cost); const nOff = ps.filter(off).length, nWay = ps.filter(wrong).length, waste = 1 - cells / (L * WIDE), score = clamp(1 - (L - par) * .11 - nOff * .16 - nWay * .13, .15);
    let q = 0; kit.run(id, (t, dt) => { if (cut > 1) return; cut += dt / 1.5; if ((q -= dt) < 0) { q = .13; hiss(.05, 5200, { v: .3 }); } draw(); }); kit.later(id, 1700, () => { cut = 2; const pc = Math.round(waste * 100); kit.end(); done(score, L, waste, `${L <= par ? 'You could not have laid it closer.' : `With a bit of pushing it would have fitted on ${par} squares instead of ${L}.`} ${pc}% of the cloth is on the floor now${pc > 25 ? '. Real workshops lose 15 to 25%.' : ', and that is about what a real workshop manages.'}${nOff ? ' Something was cut crooked, across the cloth. It will hang a little odd.' : ''}${nWay ? ' And one piece is upside down.' : ''}`); });
  }
  const id = kit.open('Lay it out and cut', [h('div.duo', h('div', h('div.order.hold', say)), c, h('div', go))], o.closed); words(); draw(); say.textContent = 'Lay out the paper pieces, close together. Start whenever you like.'; kit.run(id, (t, dt) => { if (show) lesson(dt); }); if (o.test) o.test({ stop: stopShow, at: v => { clock = v; }, ps, fits, par, words, draw, snip, len });
}

// ---------- questions with a right answer ----------
// You guess. A wrong guess costs nothing: that choice says at once why not, and you guess again. What matters about the cloth is on the page
const upper = t => t[0].toUpperCase() + t.slice(1);
// q: { d, clue, threads, say, title, list: [picture, name, a few words, what it is for], ok(i), why, next }. done(i) when you go on
function guess(ask, q, done) {
  let over = 0; const f = CLOTHS[q.d.fb], go = h('button.btn', { hidden: true }, q.next); q.say.textContent = q.title;
  const cards = q.list.map(([pic, name, what, use], i) => { const small = h('small', what), b = h('button.card.option', { onclick: () => {
    if (over || b.disabled) return; if (!q.ok(i)) { b.disabled = true; b.classList.add('no'); small.textContent = `No, this is the one ${use}.`; q.say.textContent = 'Not quite. Look at your cloth, and guess again.'; sfx.tug(); return; }
    over = 1; b.classList.add('yes'); small.textContent = `${upper(use)}.`; q.say.textContent = `Yes! ${q.why}`; cards.forEach(c => { c.disabled = c !== b; }); sfx.good(); b.after(go); go.hidden = false; go.onclick = () => { sfx.tap(); done(i); }; go.scrollIntoView({ block: 'nearest' });
  } }, h('div.row', pic, h('div', h('b', name), small))); return b; });
  ask.replaceChildren(h('div.row.clue', q.threads ? threadPic(+(f.made === 'Knitted')) : clothPic(q.d, { pt: 0 }, '', 300), h('div', h('b', `Your cloth: ${f.name.toLowerCase()}`), h('small', q.clue))), ...cards, go);
}

// ---------- sewing ----------
const SEAMS = [['The shoulders', 'Sleeve into the armhole', 'The long side seam', 'The hem'], ['The shoulders', 'The curve at the waist', 'The hem'], ['The side seam', 'The waistband', 'The hem'], ['The legs', 'The straps', 'The hem'], ['The shoulders', 'Sleeve into the armhole', 'The front edge'], ['The shoulders', 'Sleeve into the armhole', 'The long front edge'], ['The middle seam', 'The curve at the neck', 'The hem'], ['The ties', 'The curved edge', 'The hem']];
const bend = n => /curve|armhole/i.test(n) ? 2 : /hem|front/i.test(n) ? 1 : 0;
export function machine(d, o, done) { // done(score, what went well or wrong)
  const f = CLOTHS[d.fb], knit = f.made === 'Knitted'; let needle = -1, stitch = -1; const ask = h('div.wrap'), say = h('p');
  function choose() {
    const zig = i => { const c = h('canvas'); c.width = c.height = 120; c.style.width = '60px'; const x = c.getContext('2d'); x.scale(2, 2); box(x, 0, 0, 60, 60, '#ffffff', 12); line(x, i ? Array.from({ length: 9 }, (_, i) => [8 + i * 5.5, i % 2 ? 21 : 39]) : [[8, 30], [52, 30]], INK, 2.6, i ? undefined : [7, 5]); return c; };
    if (needle < 0) guess(ask, { d, say, threads: 1, clue: NEEDLE_CLUE[f.id], title: 'Which needle goes into the machine? Take a guess.', list: NEEDLES.map(([n, what, use], i) => [needlePic(i), n, what, use]), ok: i => i === f.needle, why: ['Sharp enough to get between the threads, and not too thin.', 'A sharp tip would cut a loop, and then a hole runs down the cloth.', 'Thin cloth shows every hole, so make them small.', 'In cloth like this, a thin needle bends or snaps.'][f.needle], next: 'Now the stitch' }, i => { needle = i; choose(); });
    else guess(ask, { d, say, threads: 1, clue: knit ? f.stretch > 2 ? 'It is knitted. Pull at it, and it stretches.' : 'It is knitted, but it hardly stretches.' : 'It is woven. Pull at it, and nothing happens.', title: 'And which stitch? Take a guess.', list: [[zig(0), 'Straight', 'Strong and neat, one after the other', 'for cloth that does not stretch'], [zig(1), 'Zigzag', 'Side to side, a bit like a spring', 'for cloth that stretches']], ok: i => knit && f.stretch < 3 || i === +knit, why: knit ? f.stretch > 2 ? 'A straight stitch would pop when the cloth stretches.' : 'On this cloth both stitches hold.' : 'On cloth like this, a straight stitch is the strongest.', next: 'Start sewing' }, i => { stitch = i; start(); });
  }
  function start() {
    let names = SEAMS[d.sh];
    if (d.sh === 0 && !d.sl) names = names.filter(n => !/Sleeve/.test(n)); if (d.sh === 0 && d.sl) names = names.filter(n => !/shoulders/.test(n));
    if (d.sh > 3 && d.sh < 6 && !d.sl) names = names.filter(n => !/Sleeve/.test(n)); const W = 340, H = 300, NX = 170, NY = 118, [c, x, at] = board(W, H, 250), tex = document.createElement('canvas'), hint = h('p'), LEN = 400, speed = f.tough > 4 ? 66 : 80, drift = f.slip ? 15 : 0;
    let k = 0, s = 0, v = 0, on = 0, fx = 0, v0 = 0, want = 0, run = 0, snapT = 0, tick = 0, pins = [], stitches = [], err = [], hits = 0, wait = 0, over = 0, wob = R() * 9; let show = 1, clock = 0; const all = [], pt = u => { if (show) return Math.sin(u / 34) * 24 * clamp(u / 45); const b = bend(names[k]), e = clamp(u / 50) * clamp((LEN - u) / 40 + .4); return b === 2 ? Math.sin(u / 62 + k) * 44 * e : b === 1 ? Math.sin(u / 95 + k * 2) * 20 * e : Math.sin(u / 130 + k * 3) * 7 * e; };
    tex.width = 340; tex.height = 780; paintCloth(tex.getContext('2d'), 340, 780, { ...d, pt: d.pt === 9 || d.pt === 11 ? 0 : d.pt }); // one long strip, so that no print is cut in half
    const words = () => { hint.textContent = `${k + 1} of ${names.length}: ${names[k].toLowerCase()}. ${show ? 'Start whenever you like.' : k ? 'Hold to sew, and pull the pins out first.' : 'Keep the white line under the needle, and pull each pin out before you get there.'}`; };
    const seam = () => { s = 0; v = v0 = want = 0; stitches = []; err = []; pins = [.24, .5, .76].slice(0, k ? 3 : 2).map((q, i) => ({ u: LEN * (q + R() * .08 - .04), c: ['#ff5f8a', '#ffd23f', '#5cc8ea'][i], out: 0 })); words(); };
    // until you touch the cloth, a hand shows it: hold to sew, slide along the line, let go and tap the pin
    const PIN = 158, stopShow = () => { if (!show) return; show = 0; seam(); };
    function lesson(dt) {
      clock += dt; if (clock > 8.2) { clock = 0; seam(); } const t = clock, stop = 1 + (PIN - 34) / 52, go = t > 1 && t < stop || t > stop + 1.9 && s < 262; if (!t || pins.length !== 1) pins = [{ u: PIN, c: '#ff5f8a', out: 0 }];
      if (go) { run += dt; s += 52 * dt; if (s - (stitches.at(-1)?.u ?? -9) > 8) stitches.push({ u: s, l: pt(s), z: stitch }); } v = want = pt(s); if (t > stop + 1.15 && !pins[0].out) pins[0].out = .01; on = go; draw(t); on = 0;
      const m = glide(t, stop + .35, stop + 1) * (1 - glide(t, stop + 1.35, stop + 1.8)), hx = NX - 62 - v, tapped = glide(t, stop + 1, stop + 1.12) * (1 - glide(t, stop + 1.25, stop + 1.4)), held = t < stop + .4 ? glide(t, .7, .95) * (1 - glide(t, stop, stop + .2)) : glide(t, stop + 1.75, stop + 1.95) * (1 - glide(t, 7.1, 7.3));
      ghost(x, mixed(hx, NX + pt(PIN) - v + 25, m), mixed(NY + 60, NY + PIN - s, m), Math.max(tapped, held), glide(t, 0, .4) * (1 - glide(t, 7.4, 7.8)));
      caption(x, t < 2 ? 'Hold to sew' : t < stop ? 'Slide to stay on the line' : t < stop + 1.8 ? 'Let go, and tap the pin' : 'Hold again, and sew on', W / 2, H - 42, glide(t, .1, .4) * (1 - glide(t, 7.7, 8.1)));
    }
    finger(c, at, (a, b) => { if (wait || over) return; stopShow(); const u = s + b - NY; for (const p of pins) if (!p.out && p.u > s - 4 && D(a - NX - pt(p.u) + v - 18, u - p.u) < 34) { p.out = .01; tone(900, 1500, .09, { v: .2 }); return; } on = 1; fx = a; v0 = want; }, a => { if (on) want = v0 - (a - fx); }, () => { on = 0; });
    function draw(t) {
      x.clearRect(0, 0, W, H); x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 16); x.clip(); x.fillStyle = '#cfd6e2'; x.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) line(x, [[NX + 46 + i * 16, 0], [NX + 46 + i * 16, H]], '#b3bccd', 1.5);
      // the cloth lies with its pretty side down, so what you see is the paler inside. It moves up and away, and the line comes from below
      const Y = u => NY + (u - s), X = l => NX + l - v, e = 40; x.save(); x.beginPath(); x.moveTo(-60, Y(-26)); for (let u = -26; u <= LEN + 26; u += 13) x.lineTo(X(pt(clamp(u, 0, LEN)) + e), Y(u)); x.lineTo(-60, Y(LEN + 26)); x.closePath(); x.shadowColor = 'rgba(40,20,60,.35)'; x.shadowBlur = 8; x.fillStyle = '#fff'; x.fill(); x.shadowBlur = 0; x.clip(); for (let i = -1; i < 2; i++) x.drawImage(tex, X(0) - NX + i * 340, Y(-160)); x.fillStyle = 'rgba(255,250,244,.44)'; x.fillRect(0, 0, W, H); x.restore();
      const chalk = []; for (let u = Math.max(0, s - 2); u <= LEN; u += 8) chalk.push([X(pt(u)), Y(u)]); if (chalk.length > 1) { line(x, chalk, 'rgba(60,30,70,.4)', 5); line(x, chalk, '#ffffff', 2.8, [9, 6]); }
      const thread = '#e8315f'; for (const q of stitches) { const y = Y(q.u); if (y < -10) continue; q.z ? line(x, [[X(q.l) - 4, y - 3], [X(q.l) + 4, y + 1], [X(q.l) - 4, y + 5]], thread, 2) : line(x, [[X(q.l), y - 3], [X(q.l), y + 4]], thread, 2.6); }
      for (const p of pins) { if (p.out > 1) continue; const a = X(pt(p.u)), b = Y(p.u), g = p.out * 60; if (!show && !k && !p.out && p.u - s < 80 && p.u > s) { const q = run * 1.6 % 1; x.strokeStyle = p.c; x.lineWidth = 2.5; x.globalAlpha = .8 - q * .6; x.beginPath(); x.arc(a + 25, b, 11 + q * 9, 0, 7); x.stroke(); } x.globalAlpha = 1 - p.out; line(x, [[a - 16 + g, b - g], [a + 20 + g, b - g]], '#8790a5', 2.4); disc(x, a + 25 + g, b - g, 8, p.c); disc(x, a + 23 + g, b - 2.5 - g, 2.4, 'rgba(255,255,255,.8)'); x.globalAlpha = 1; }
      // the machine: foot, needle, and the arm over it
      const nd = on && !wait && !over ? Math.abs(Math.sin(run * 26)) * 13 : 4; for (const q of [-9, 9]) box(x, NX + q - 4, NY - 26, 8, 40, '#eef1f7', 4); box(x, NX - 13, NY - 30, 26, 10, '#d5dbe7', 4); if (snapT <= 0) line(x, [[NX, NY - 40], [NX, NY - 13 + nd]], '#6d7690', 3); line(x, [[NX, 0], [NX, NY - 40]], '#aeb7c9', 8); box(x, NX - 70, -30, 190, 74, '#ff8fb0', 26); box(x, NX - 70, 20, 190, 10, '#ffb3ca', 5); disc(x, NX + 88, 12, 13, '#fff4f8'); disc(x, NX + 88, 12, 6, '#ff8fb0'); disc(x, NX - 38, 8, 5, '#ffd84d');
      box(x, 14, H - 18, W - 28, 7, 'rgba(255,255,255,.6)', 4); box(x, 14, H - 18, (W - 28) * clamp(s / LEN), 7, '#e8315f', 4); x.restore();
    }
    function finish() { // this seam is done
      const e = err.length ? err.reduce((a, b) => a + b, 0) / err.length : 9, z = clamp(1.12 - e / 15 - hits * .16, .1); all.push(z); wait = 1; on = 0; hits = 0; hint.textContent = z > .88 ? ['Straight as a flight home!', 'So neat!', 'That will hold forever.'][rnd(3)] : z > .6 ? 'Good. It will hold.' : 'A bit wild. Nobody looks inside. Probably.'; z > .6 ? sfx.good() : sfx.tug(); if (o.seam) o.seam(k / names.length);
      kit.later(id, 1500, () => { if (++k < names.length) { wait = 0; seam(); return; } over = 1; kit.end(); const m = all.reduce((a, b) => a + b, 0) / all.length; done(clamp(m * .72 + .28), m > .8 ? 'Neat seams, and hardly a wobble.' : 'It holds together. The line wandered a bit.'); });
    }
    kit.end(); const id = kit.open('At the sewing machine', [h('div.duo', h('div', h('div.order.hold', hint)), c)], o.closed); seam(); draw(0);
    kit.run(id, (t, dt) => {
      if (over) return; if (show) { for (const p of pins) if (p.out && p.out < 1.1) p.out += dt * 3; return lesson(dt); } for (const p of pins) if (p.out && p.out < 1.1) p.out += dt * 3; if (snapT > 0) { snapT -= dt; if (snapT <= 0) words(); draw(t); return; } if (drift && !wait) want += Math.sin(t * 1.3 + wob) * drift * dt * (on ? 1 : 0); v += (want - v) * Math.min(1, dt * 11);
      if (on && !wait) { run += dt; s += speed * dt; const l = v; err.push(Math.abs(l - pt(Math.min(s, LEN)))); const n = stitches.length, last = n ? stitches[n - 1].u : -9; if (s - last > 8) stitches.push({ u: s, l, z: stitch }); if ((tick -= dt) < 0) { tick = .075; tone(150, 110, .03, { v: .14, type: 'square' }); hiss(.02, 3000, { v: .05 }); }
        const p = pins.find(p => !p.out && s > p.u - 3); if (p) { p.out = 1.2; hits++; snapT = 1.1; on = 0; tone(2400, 900, .16, { v: .35 }); hiss(.1, 6000, { v: .3 }); hint.textContent = 'PING! The needle hit a pin and broke. A new one goes in.'; } if (s >= LEN) finish(); } draw(t);
    }); if (o.test) o.test({ stop: stopShow, at: v => { while (clock < v) lesson(.03); }, get s() { return s; }, get wait() { return wait; }, get pins() { return pins; }, go(b) { on = b; }, to(l) { want = l; }, pt, LEN, get k() { return k; } });
  }
  kit.open('At the sewing machine', [h('div.order', say), ask], o.closed); choose(); if (o.pick) { needle = o.pick[0]; stitch = o.pick[1]; start(); }
}

// ---------- pressing ----------
export function pressing(d, o, done) {
  const f = CLOTHS[d.fb], heat = f.iron, say = h('p'), ask = h('div.wrap'); kit.open('Press it', [h('div.order', say), ask], o.closed);
  guess(ask, { d, say, clue: IRON_CLUE[f.id], title: 'Last step: press the seams flat. How hot should the iron be? Take a guess.', list: IRONS.map(([n, use], i) => [ironPic(i), n, ['For anything that melts or scorches easily', 'In between, and the steam does half the work', 'For cloth that can take it'][i], use]), ok: i => i === heat, why: 'You find the same dots on the label inside your own clothes.', next: 'Start pressing' }, start);
  function start() {
    const W = 340, H = 240, [c, x, at] = board(W, H, 250), tex = sewnCloth({ ...d, sh: 0 }, 420), hint = h('p', 'Get every crease out. Start whenever you like.'), cr = Array.from({ length: 11 }, (_, i) => ({ a: 46 + (i % 4) * 82 + (R() - .5) * 26, b: 52 + (i / 4 | 0) * 66 + (R() - .5) * 20, r: R() * 3, l: 24 + R() * 16, v: 1 })), burns = [], steam = []; let on = 0, I = [280, 60], still = 0, over = 0, show = 1, clock = 0; const last = [0, 0];
    // until you touch it, a hand shows it: the iron slides over the creases and never rests
    const stopShow = () => { if (!show) return; show = 0; for (const q of cr) q.v = 1; I = [280, 60]; hint.textContent = 'Slide the iron over the creases, and never let it rest in one spot.'; };
    function lesson(dt) {
      clock += dt; if (clock > 6) { clock = 0; for (const q of cr) q.v = 1; } const t = clock, k = glide(t, 1, 4.6); I = k <= 0 ? [280, 60] : [170 + Math.cos(k * PI * 3) * 110, 60 + k * 66]; if (t > 1 && t < 4.6) for (const q of cr) if (Math.abs(q.a - I[0]) < 38 && Math.abs(q.b - I[1]) < 26) q.v = Math.max(0, q.v - dt * 3.6);
      if (t > 1 && t < 4.6 && R() < dt * 10) steam.push({ a: I[0] + (R() - .5) * 50, b: I[1] - 10, t: 0 }); draw(t); ghost(x, I[0] + 6, I[1] + 2, glide(t, .6, .9) * (1 - glide(t, 4.7, 4.9)), glide(t, 0, .4) * (1 - glide(t, 5, 5.4))); caption(x, t < 2.8 ? 'Slide over the creases' : 'Keep moving, or it burns', W / 2, H - 28, glide(t, .1, .4) * (1 - glide(t, 5.5, 5.9)));
    }
    finger(c, at, (a, b) => { if (over) return; stopShow(); on = 1; I = [a, b]; hiss(.3, 2600, { v: .16 }); }, (a, b) => { I = [a, b]; }, () => { on = 0; still = 0; });
    const draw = t => { x.clearRect(0, 0, W, H); box(x, 0, 0, W, H, '#e8e2f2', 16); x.save(); x.beginPath(); x.roundRect(14, 14, W - 28, H - 28, 12); x.clip(); x.drawImage(tex, 0, 0); for (const q of cr) if (q.v > .02) { x.globalAlpha = q.v; const u = Math.cos(q.r) * q.l, w = Math.sin(q.r) * q.l * .6; line(x, [[q.a - u, q.b - w], [q.a - u * .2 + w * .3, q.b + w * .1 - 5], [q.a + u, q.b + w]], 'rgba(40,20,50,.5)', 4); line(x, [[q.a - u, q.b - w + 4], [q.a - u * .2 + w * .3, q.b + w * .1 - 1], [q.a + u, q.b + w + 4]], 'rgba(255,255,255,.65)', 3); } x.globalAlpha = 1; for (const [a, b] of burns) { disc(x, a, b, 30, 'rgba(110,60,20,.4)', 19); disc(x, a, b, 20, 'rgba(90,45,15,.4)', 12); } x.restore();
      for (const s of steam) { x.globalAlpha = Math.max(0, .5 - s.t * .5); disc(x, s.a, s.b - s.t * 34, 9 + s.t * 16, '#ffffff'); } x.globalAlpha = 1; x.save(); x.translate(...I); x.fillStyle = 'rgba(40,20,60,.25)'; x.beginPath(); x.ellipse(2, 8, 42, 22, 0, 0, 7); x.fill(); x.fillStyle = '#c4ccdb'; x.beginPath(); x.moveTo(-42, 0); x.quadraticCurveTo(-10, -26, 34, -20); x.lineTo(34, 20); x.quadraticCurveTo(-10, 26, -42, 0); x.fill(); x.fillStyle = ['#7fd0c8', '#ffb96a', '#ff7a6a'][heat]; x.beginPath(); x.moveTo(-30, -2); x.quadraticCurveTo(-6, -20, 30, -15); x.lineTo(30, 13); x.quadraticCurveTo(-6, 18, -30, -2); x.fill(); box(x, -12, -6, 42, 9, '#4a3a55', 5); x.restore(); };
    kit.end(); const id = kit.open('Press it', [h('div.duo', h('div', h('div.order.hold', hint)), c)], o.closed);
    const end = () => { over = 1; on = 0; const score = clamp(1 - burns.length * .18, .05); score > .8 ? sfx.good() : sfx.tug(); hint.textContent = burns.length ? 'Flat! With one small memory of where the iron stood.' : 'Flat and crisp. Look at that!'; kit.later(id, 1900, () => { kit.end(); done(score, `${IRONS[heat][0]} is the heat ${IRONS[heat][1]}.`); }); };
    kit.run(id, (t, dt) => { if (over) { for (const s of steam) s.t += dt; draw(t); return; } if (show) { for (const s of steam) s.t += dt; while (steam[0]?.t > 1.2) steam.shift(); return lesson(dt); } if (on) { const m = D(I[0] - last[0], I[1] - last[1]); still = m > 1.2 ? 0 : still + dt; last[0] = I[0]; last[1] = I[1]; if (R() < dt * 16) steam.push({ a: I[0] + (R() - .5) * 50, b: I[1] - 10, t: 0 }); if (still > 1.5 && heat) { still = -2; burns.push([...I]); sfx.tug(); hint.textContent = 'It smells burnt! Keep it moving.'; } for (const q of cr) if (Math.abs(q.a - I[0]) < 38 && Math.abs(q.b - I[1]) < 26) q.v = Math.max(0, q.v - dt * 3.6); if (cr.every(q => q.v < .05)) end(); } for (const s of steam) s.t += dt; while (steam[0]?.t > 1.2) steam.shift(); draw(t); }); if (o.test) o.test({ stop: stopShow, at: v => { clock = v; }, cr, move: (a, b) => { on = 1; I = [a, b]; }, get over() { return over; } });
  }
  if (o.pick != null) start();
}
export const starsOf = w => Math.round(1 + 4 * clamp(w.cut * .35 + w.sew * .5 + w.press * .15));
