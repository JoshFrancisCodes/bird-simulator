// A game of B, I, R, D for two on skateboards. One bird lands a trick, the other has to land the same one. Miss it and you get a
// letter; four letters and it is over. Each phone only decides about its own bird, and sends the whole state after every move.
import { h, toast, shut } from './ui.js';
import { sfx, tone } from './audio.js';

const WORD = 'BIRD', TURN = 25;
export function makeDuel({ A, X, V3, pop, count, say, riding, on }) {
  let g = null, asked = null, mine = 0, left = 0, box = null, quiet = 0; const { P } = A, me = () => A.net.id, friend = id => X.friends.get(id), send = (to, q, o = {}) => A.net.send({ k: 'hi', s: 'skduel', to, q, ...o }, { sure: true });
  const other = () => g.a === me() ? g.b : g.a, actor = () => g.copy ? (g.turn === g.a ? g.b : g.a) : g.turn, name = () => friend(other())?.name || 'your friend', letters = id => WORD.slice(0, g.L[id === g.a ? 0 : 1]) || 'no letters';
  function begin(a, b) { g = { a, b, turn: a, copy: '', L: [0, 0], n: 0 }; turn(); pop('B, I, R, D!', 1); if (!riding()) on(); }
  function turn() { left = TURN; quiet = 0; const m = actor() === me(); if (m) { tone(523, 784, .2, { v: .18 }); toast(g.copy ? `${name()} landed: ${say(g.copy)}. Now you!` : 'Your turn. Land any trick you like', 3200); } }
  function push() { g.n++; send(other(), 'at', { g: [g.turn, g.copy, ...g.L, g.n] }); if (!over()) turn(); }
  function over() { const i = g.L.findIndex(v => v >= WORD.length); if (i < 0) return false; const won = (i ? g.b : g.a) !== me(), who = name(); g = null; box.hidden = true; if (won) { count('duel'); sfx.good(); A.burst('star', X.headOf(A.me), 20, { spread: 2, up: 4 }); X.earn(8, 3); toast(`You won against ${who}! 8 seeds`, 4500); } else { X.earn(4, 2); toast(`B, I, R, D. ${who} wins this one! 4 seeds for a good game`, 4500); } return true; }
  const lost = () => { const c = me() === g.a ? 0 : 1; g.L[c]++; pop(WORD.slice(0, g.L[c]), 1); tone(300, 150, .3, { v: .2 }); g.copy = ''; push(); }, pass = () => { g.turn = other(); g.copy = ''; push(); };
  function show() { if (!box) { box = h('div', { id: 'skduel' }, h('b'), h('span')); document.getElementById('hud').append(box); } box.hidden = !g; if (!g) return; const m = actor() === me(), a = `You: ${letters(me())}   ${name()}: ${letters(other())}`, b = m ? `${g.copy ? `Land this: ${say(g.copy)}` : 'Land any trick'} (${Math.ceil(left)})` : g.copy ? `${name()} tries your ${say(g.copy)}` : `${name()} picks a trick`; [a, b].forEach((t, i) => { if (box.children[i].textContent !== t) box.children[i].textContent = t; }); }
  return {
    get state() { return g; },
    did(t) { if (!g || actor() !== me()) return; if (!g.copy) { g.copy = t; push(); } else if (t === g.copy) { pop('Got it!', 1); sfx.ring(); g.copy = ''; g.turn = me(); push(); } },
    missed() { if (g && actor() === me()) g.copy ? lost() : pass(); },
    acts: () => { const l = []; if (asked && friend(asked) && !g) l.push({ t: `Play B, I, R, D with ${friend(asked).name}`, pr: .1, go: () => { const id = asked; asked = null; send(id, 'yes'); begin(id, me()); } }); if (g) l.push({ t: 'Stop the game', pr: 6, go: () => { send(other(), 'quit'); g = null; show(); } }); return l; },
    rows: here => g || !here ? [] : [...X.friends.values()].filter(f => f.name && f.p.distanceTo(P) < 60).map(f => h('div.row', h('div', `B, I, R, D with ${f.name}`, h('small', 'One lands a trick, the other copies it. Miss, and you get a letter')), h('button.btn.small.alt', { onclick: () => { mine = f.id; send(f.id, 'ask'); shut(); toast(`Asked ${f.name}`); } }, 'Ask'))),
    msg(f, m) {
      if (m.s !== 'skduel' || m.to !== me()) return; if (m.q === 'ask' && !g) { asked = f.id; toast(`${f.name} wants to play B, I, R, D on wheels`, 4000); setTimeout(() => { if (asked === f.id) asked = null; }, 30000); }
      if (m.q === 'yes' && mine === f.id && !g) { mine = 0; begin(me(), f.id); } if (!g || f.id !== other()) return; if (m.q === 'quit') { toast(`${f.name} stopped the game`); g = null; show(); return; }
      if (m.q === 'at' && Array.isArray(m.g) && m.g[4] > g.n) { const [t, c, x, y, k] = m.g; if (t !== g.a && t !== g.b) return; const was = g.L.join(); g.turn = t; g.copy = typeof c === 'string' ? c.slice(0, 40) : ''; g.L = [x, y].map(v => Math.max(0, Math.min(4, v | 0))); g.n = +k || 0; if (was !== g.L.join()) toast(`${f.name} has ${letters(f.id)}`, 2000); if (!over()) turn(); }
    },
    tick(dt) { if (!g) { if (box && !box.hidden) box.hidden = true; return; } if (!friend(other())) { toast('Your friend left. No winner this time'); g = null; return show(); } left -= dt; if (actor() === me()) { if (left <= 0) g.copy ? lost() : pass(); } else if (left < -20) { g = null; toast('The game went quiet, so it stopped'); } show(); },
  };
}
