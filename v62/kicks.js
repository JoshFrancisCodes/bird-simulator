// Fresh Feet, the shoe store at Ala Manu: buying, trying on, making your own, and what shoes do while you walk.
import { h, toast, sheet, refresh, shut, opened } from './ui.js';
import { sfx, tone, hiss } from './audio.js';
import { BRANDS, SHOES, BENCH, PAINT, BADGES, shoeOf, shoeName, mineShoe, freshMine, dropOf } from './shoes.js';

const OWN = 120, MANY = 10, dot = c => h('i.dot.in', { style: { background: c, display: 'inline-block', width: '16px', height: '16px', marginRight: '7px', verticalAlign: '-2px' } });
export function makeKicks(A) {
  const { S, me, net, burst, touch, K, X } = A; let trying = null, d = freshMine(), stepN = 0, stepT = 0, beat = 0; if (!Array.isArray(K.shoes)) K.shoes = [];
  const own = k => K.shoes.includes(k), drop = () => dropOf(X.today()), cost = (w, k) => Math.max(1, Math.round((w.id === 'mine' ? OWN : w.price) * (X.play.perk('lacey') ? .8 : 1) * (k === drop() ? .7 : 1)));
  // Trying on never touches your style, so nothing you have not paid for can end up in a save or on a friend's phone
  function tryOn(k) { trying = k; X.dress(); }
  function wearIt(k) { trying = null; if (k) S.style.feet = k; else delete S.style.feet; X.dress(); burst('star', X.headOf(me), 7, { size: .24 }); sfx.pick(); touch(); net.send(X.profile()); }
  function buy(k) {
    const w = shoeOf(k).w, c = cost(w, k); if (S.seeds < c) return toast(`You need ${c - S.seeds} more seeds. Shifts at Plumaria pay well, two doors down`, 3600); S.seeds -= c; K.shoes.push(k); wearIt(k); sfx.good(); burst('star', X.headOf(me), 18, { spread: 1.5, up: 4 });
    toast(w.id === 'mine' ? 'One of a kind! Nobody else has these' : ['Fresh! They look great on you', '“No box? You are walking out in them? Excellent.”', 'Squeaky clean. For now'][K.shoes.length % 3], 3200); if (K.shoes.length >= MANY && !own('golden.0')) { K.shoes.push('golden.0'); setTimeout(() => toast('Ten pairs! Lacey gives you the Goose Egg Golds. They are with your other shoes', 6000), 3400); } touch(); refresh();
  }
  const buttons = k => own(k) ? S.style.feet === k && !trying ? h('span.dim', 'You have these on') : h('button.btn.small', { onclick: () => { wearIt(k); refresh(); } }, 'Wear them') : [h('button.btn.small.alt', { onclick: () => { tryOn(trying === k ? null : k); sfx.tap(); refresh(); } }, trying === k ? 'Take them off' : 'Try them on'), h('button.btn.small.gold', { onclick: () => buy(k) }, `Buy, ${cost(shoeOf(k).w, k)} seeds`)];
  const at = {}; function card(w) {
    const i = at[w.id] || 0, k = `${w.id}.${i}`; return h('div.card', h('div.row', X.pic('feet:' + k), h('div', w.name, h('small', `${w.cols[i][0]}, ${cost(w, k)} seeds${k === drop() ? '. Today\'s fresh drop!' : ''}`))), h('p', { style: { fontSize: '15px', margin: '6px 0' } }, w.say),
      h('div.wrap', w.cols.map((c, j) => h('button.chip' + (j === i ? '.on' : ''), { onclick: () => { at[w.id] = j; if (trying?.split('.')[0] === w.id) tryOn(`${w.id}.${j}`); sfx.tap(); refresh(); } }, dot(c[1]), c[0]))), h('div.wrap', { style: { marginTop: '10px' } }, buttons(k)));
  }
  const open = (title, f) => { trying = null; sheet('shoes', title, f); };
  const wall = b => { const [id, name, , , say] = BRANDS[b]; open(name, () => [h('p', say), h('p.dim', h('small', `You have ${S.seeds} seeds`)), SHOES.filter(w => w.brand === id).map(card)]); };
  const today = () => { const k = drop(), o = shoeOf(k); open('Today\'s fresh drop', () => [h('p', '“One pair a day, a bit cheaper. Tomorrow it is something else, and you will be sorry.”'), h('div.card', h('div.row', X.pic('feet:' + k), h('div', o.w.name, h('small', `${o.col[0]}, ${cost(o.w, k)} seeds instead of ${o.w.price}`))), h('p', { style: { fontSize: '15px', margin: '6px 0' } }, o.w.say), h('div.wrap', buttons(k)))]); };
  function make() {
    const PART = [['Main color', 1], ['Sides', 2], ['Toe', 3], ['Sole', 4], ['Laces', 5]]; let part = 1; const set = (i, v) => { d[i] = v; tryOn(mineShoe(d)); sfx.tap(); refresh(); };
    open('Make your own shoes', () => { const k = mineShoe(d), show = BENCH[d[0]][0]; return [h('div.row', X.pic('feet:' + k), h('div', 'Your own design', h('small', `${cost({ id: 'mine' })} seeds a pair. You have ${S.seeds}`))), h('div.wrap', { style: { margin: '6px 0 4px' } }, own(k) || trying === k ? null : h('button.btn.small.alt', { onclick: () => { tryOn(k); sfx.tap(); refresh(); } }, 'See them on me'), own(k) ? h('button.btn.small', { onclick: () => { wearIt(k); refresh(); } }, 'You made these. Wear them') : h('button.btn.small.gold', { onclick: () => buy(k) }, 'Make them'), h('button.btn.small.alt', { onclick: () => { d = d.map((_, i) => Math.random() * [BENCH.length, ...Array(5).fill(PAINT.length), BADGES.length][i] | 0); tryOn(mineShoe(d)); sfx.tap(); refresh(); } }, 'Surprise me')),
      h('h3', 'Shape'), h('div.wrap', BENCH.map(([, n], i) => h('button.chip' + (d[0] === i ? '.on' : ''), { onclick: () => set(0, i) }, n))), h('h3', 'Colors'), h('div.wrap', PART.filter(([, i]) => !(i === 5 && /boot|disco/.test(show))).map(([n, i]) => h('button.chip' + (part === i ? '.on' : ''), { onclick: () => { part = i; sfx.tap(); refresh(); } }, dot(PAINT[d[i]][1]), n))), h('div.wrap', { style: { marginTop: '10px' } }, PAINT.map(([n, c], i) => h('button.sw' + (d[part] === i ? '.on' : ''), { ariaLabel: n, onclick: () => set(part, i), style: { background: c } }))),
      h('h3', 'Sign on the side'), h('div.wrap', BADGES.map((n, i) => h('button.chip' + (d[6] === i ? '.on' : ''), { onclick: () => set(6, i) }, n)))]; });
  }
  const shelf = () => { const real = K.shoes.filter(k => k !== 'golden.0').length; open('Your shoes', () => [h('p', `“${real ? `${real} ${real === 1 ? 'pair' : 'pairs'}! ` : 'Bare feet? No problem. That is why I am here. '}${own('golden.0') ? 'And the golden ones. You are my favorite.' : `At ${MANY} pairs there is something special under this desk.`}”`), ...chips((_, v) => { wearIt(v); refresh(); }, S.style), h('p.dim', { style: { marginTop: '12px' } }, h('small', 'You can change your shoes anywhere: Tap your name, then Style. Your chicks can wear them too.'))]); };
  function chips(put, st) { return K.shoes.length ? [h('h3', 'Shoes'), h('div.wrap', h('button.chip' + (st.feet ? '' : '.on'), { onclick: () => put('feet', null) }, 'Bare feet'), K.shoes.map(k => h('button.chip' + (st.feet === k ? '.on' : ''), { onclick: () => put('feet', k) }, X.pic('feet:' + k, '.in'), shoeName(k))))] : []; }
  const STEP = { squeak: n => tone(n % 2 ? 760 : 690, n % 2 ? 1150 : 1040, .06, { v: .05 }), clonk: n => { tone(n % 2 ? 210 : 180, 120, .05, { v: .2, type: 'triangle' }); hiss(.02, 2200, { v: .05 }); }, flap: () => hiss(.045, 1300, { v: .12 }), peep: n => n % 4 === 0 && tone(2300, 2900, .06, { v: .05 }), spark: n => n % 3 === 0 && burst('star', me.p, 1, { size: .16, up: .8 }) };
  return {
    DO: { shoe0: () => wall(0), shoe1: () => wall(1), shoe2: () => wall(2), shoe3: () => wall(3), shoe4: () => wall(4), shoedrop: today, shoemake: make, shoedesk: shelf, shoeglass: () => X.styles(1) },
    get trying() { return trying; }, get pace() { const o = shoeOf(S.style.feet); return o && /^(run|light)$/.test(o.w.cut) ? 1.12 : 1; }, chips, wall, make, today, shelf, buy, wearIt,
    offers: f => f.id === 'lacey' ? [h('button.btn.small.gold', { onclick: () => { shut(); today(); } }, 'Today\'s fresh drop'), h('button.btn.small.alt', { onclick: () => { shut(); make(); } }, 'Make your own shoes')] : [],
    tick(dt, t) {
      if (trying && opened() !== 'shoes') { trying = null; X.dress(); }
      const fx = STEP[shoeOf(S.style.feet)?.w.fx], v = Math.hypot(me.v.x, me.v.z); beat += dt; if (!fx || me.mode !== 'walk' || v < .6 || me.rail) return; const n = Math.floor(t * Math.min(15, 7 + v * 1.6) / Math.PI); if (n !== stepN && beat - stepT > .14) { stepT = beat; stepN = n; fx(me.stepN = (me.stepN || 0) + 1); }
    },
  };
}
