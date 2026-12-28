// The local artists' rail at Plumaria: what everybody in the flock made and hung up there, under their own labels.
// You can try things on and buy them, customers on a shift ask for them, and whoever made it gets the money.
// All of that also works while the maker is not playing: this phone remembers the rails, and so does the little server (server/).
import { h, sheet, refresh, opened, jot, toast } from './ui.js';
import { sfx } from './audio.js';
import { CLOTHS, INKS, SHAPES } from './sewdata.js';
import { isSewn, designOf, plainName, badge, OWN, MOTIFS } from './sewcloth.js';
import { rankOf } from './atelier.js';
import { ARTISTS } from './atelook.js';

const tidy = (s, n) => (typeof s === 'string' ? s : '').replace(/[<>\u0000-\u001f\u200b-\u200f\u2028-\u202e]/g, '').trim().slice(0, n), int = (v, a, b) => Math.min(b, Math.max(a, Number.isFinite(+v) ? +v | 0 : a));
const star = n => h('span.stars', '★'.repeat(n) + '☆'.repeat(5 - n)), DR = /^[0-9A-Za-z_-]{0,250}$/;
export const worth = k => { const d = designOf(k); return d ? 20 + CLOTHS[d.fb].price * 2 + d.q * 6 : 0; }; // the same on every phone
export function cleanRail(r) { // somebody else's rail, from their phone or from the server
  if (!r || typeof r !== 'object') return null; const b = r.b && typeof r.b === 'object' ? r.b : {}, lg = int(b.lg, 0, OWN);
  return { t: Number.isFinite(r.t) ? r.t : 0, n: tidy(r.n, 12), b: { name: tidy(b.name, 18), lg: MOTIFS[lg] || lg === OWN ? lg : 3, lc: int(b.lc, 0, INKS.length - 1), dr: typeof b.dr === 'string' && DR.test(b.dr) ? b.dr : '' }, l: (Array.isArray(r.l) ? r.l : []).filter(q => Array.isArray(q) && isSewn(q[0])).slice(0, 3).map(([k, n]) => [k, tidy(n, 24) || plainName(designOf(k))]) };
}

export function makeRail(A) {
  const { S, K, me, X, P, net, friends, burst, earn, touch, D } = A, s = K.sew; let sew = null; // the other parts are ready once the first tick comes
  s.rails = s.rails && typeof s.rails === 'object' && !Array.isArray(s.rails) ? s.rails : {}; for (const id in s.rails) { const r = cleanRail(s.rails[id]); if (r) s.rails[id] = r; else delete s.rails[id]; }
  for (const k of ['owed', 'cashed', 'sold']) if (!Array.isArray(s[k])) s[k] = []; if (s.railCode === undefined) s.railCode = '';
  const here = () => me.room === 'plumaria' && X.play.room?.R.id === 'plumaria', brandOf = (b, n) => b.name || `${n || 'Somebody'}’s label`;
  // Only what you made yourself can hang under your own label
  const ownRail = () => ({ t: s.railT || 0, n: S.name || '', b: { name: s.brand.name, lg: s.brand.lg, lc: s.brand.lc, dr: s.brand.lg === OWN ? s.brand.dr || '' : '' }, l: s.rail.map(k => s.made.find(o => o.k === k && !o.by)).filter(Boolean).slice(0, 3).map(o => [o.k, o.n]) });
  // Everybody with something on the rail: [id, brand, bird, pieces], yours first
  const makers = () => [[S.pid, ownRail()], ...(s.railCode === (S.code || '') ? Object.entries(s.rails).filter(([id]) => id !== S.pid) : [])].filter(([, r]) => r.l.length).map(([id, r]) => ({ id, n: r.n, b: r.b, brand: brandOf(r.b, r.n), l: r.l }));
  const all = () => makers().flatMap(m => m.l.map(([k, n]) => ({ k, n, b: m.brand, to: m.id })));
  function got(id, r) { r = cleanRail(r); if (!r || !id || id === S.pid || typeof id !== 'string' || id.length > 24) return; if (s.railCode !== (S.code || '')) { s.railCode = S.code || ''; s.rails = {}; } const was = s.rails[id]; if (was && (r.t < was.t || JSON.stringify(was) === JSON.stringify(r))) return; delete s.rails[id]; s.rails[id] = r; const ks = Object.keys(s.rails); if (ks.length > 14) delete s.rails[ks[0]]; touch(); if (opened() === 'atelier') refresh(); }

  // ---------- money for the maker ----------
  // A slip stays in `owed` until the maker's phone or the server says it has it
  const pay = (o, who, sum) => { if (o.to === S.pid) return cash({ id: Math.random().toString(36).slice(2, 12) + 'x', sum, nm: o.n, who }); s.owed.push({ id: Math.random().toString(36).slice(2, 12) + 'x', to: o.to, sum, nm: o.n, who }); if (s.owed.length > 60) s.owed.shift(); touch(); payT = 0; };
  function cash(o) { const id = o && typeof o.id === 'string' && /^[a-z0-9]{6,24}$/.test(o.id) ? o.id : '', sum = int(o?.sum, 0, 400), n = tidy(o?.nm, 24), who = tidy(o?.who, 24) || 'Somebody'; if (!id || s.cashed.includes(id)) return; s.cashed.push(id); if (s.cashed.length > 200) s.cashed.shift(); if (!sum) return; earn(sum, 2); s.sold.unshift([n || 'something of yours', who, sum]); s.sold.length = Math.min(s.sold.length, 8); jot(`${who} bought ${n || 'something of yours'} from the artists’ rail. ${sum} seeds for you`); touch(); if (opened() === 'atelier') refresh(); }
  let payT = 4, sent = '';
  function post() { for (const o of s.owed) { const f = [...friends.values()].find(f => f.pid === o.to && net.ago(f.id) < 6000); if (f) net.send({ k: 'hi', s: 'railpay', to: f.id, d: o }, { sure: true }); X.town?.({ t: 'slip', slip: o }); } }
  const settled = id => { const i = s.owed.findIndex(o => o.id === id); if (i >= 0) { s.owed.splice(i, 1); touch(); } };

  // ---------- the pages ----------
  const name = k => all().find(o => o.k === k)?.n || sew.nameOf(k) || plainName(designOf(k)), sub = k => h('small', CLOTHS[designOf(k).fb].name);
  const head = m => h('div.row', (c => { Object.assign(c.style, { width: '52px', height: '52px' }); return c; })(badge(m.b.lg, m.b.lc, m.b.dr, 104)), h('div', h('b', m.brand), h('small', m.id === S.pid ? 'That is you' : `Made by ${m.n || 'a friend'}`)));
  function buy(o) { const sum = worth(o.k); if (s.made.some(q => q.k === o.k)) return; if (s.made.length > 60) return toast('Your collection is full. Give something away first', 3200); if (S.seeds < sum) return toast(`That is ${sum} seeds. You could always work a shift here!`, 3800); S.seeds -= sum; s.made.push({ k: o.k, n: o.n, by: o.b }); pay(o, S.name || 'A friend', sum); sew.wear(o.k); burst('star', X.headOf(me), 20, { spread: 1.6, up: 4 }); sfx.good(); touch(); refresh(); }
  function look() {
    // First a step to the side, where you can see yourself
    { const r = X.play.room.R; P.x = r.x + ARTISTS[0] - 1.8; P.z = r.z + ARTISTS[1] + 1.5; me.v.set(0, 0, 0); } X.look(X.camYaw, 1, .12); sew.tryOn(null); sheet('atelier', 'The local artists’ rail', () => { const l = makers(), others = l.filter(m => m.id !== S.pid), mine = l.find(m => m.id === S.pid); return [
      !l.length && h('p', '“Local birds only on this one,” says Margaux. “It looks a little empty. I am told somebody on Molokaʻi teaches sewing.”'),
      others.map(m => h('div.card', head(m), m.l.map(([k, n]) => { const has = s.made.some(q => q.k === k), on = sew.trying === k; return [h('div.row', X.pic('top:' + k), h('div', h('b', n), sub(k), star(designOf(k).q)), h('span', has ? '' : `${worth(k)}`, has ? '' : h('small', 'seeds'))), h('div.wrap', { style: { marginBottom: '10px' } }, has ? S.style.top === k && !sew.trying ? h('span.dim', 'You have this on') : h('button.btn.small', { onclick: () => { sew.wear(k); refresh(); } }, 'You own this. Wear it') : [h('button.btn.small.alt', { onclick: () => { sew.tryOn(on ? null : k); sfx.tap(); refresh(); } }, on ? 'Take it off' : 'Try it on'), h('button.btn.small', { onclick: () => buy({ k, n, b: m.brand, to: m.id }) }, `Buy it for ${worth(k)}`)])]; }))),
      others.length > 0 && h('p.dim', h('small', `You have ${S.seeds} seeds. The money goes to the bird who made it.`)),
      mine && h('div.card', head(mine), mine.l.map(([k, n]) => h('div.row', X.pic('top:' + k), h('div', h('b', n), sub(k)), h('span', String(worth(k)), h('small', 'seeds')))), h('button.btn.small.alt', { onclick: () => sew.takings() }, 'What did mine earn today?')),
      s.sold.length > 0 && [h('h3', 'Sold lately'), s.sold.slice(0, 5).map(([n, who, sum]) => h('div.row', h('div', n, h('small', `Bought by ${who}`)), `${sum}`))],
      !mine && l.length > 0 && h('p.dim', h('small', rankOf(s.xp) ? 'There is room for yours. Hang something up from your collection in the sewing studio.' : 'Clothes on this rail are made in the sewing studio on Molokaʻi.'))]; });
  }
  // On a shift: take one for a customer. Pieces somebody asks for are always there, even if this phone has never met the maker
  function fetchFor(asked, take, full) { const l = all(); for (const o of asked) if (!l.some(q => q.k === o.k)) l.push(o); sheet('rack', 'The local artists’ rail', () => [h('p.dim', h('small', 'One size. They are cut to fit anybody.')), l.map(o => h('div.row', X.pic('top:' + o.k), h('div', h('b', o.n), h('small', `${CLOTHS[designOf(o.k).fb].name}. By ${o.b}`)), h('button.btn.small', { onclick: () => { if (full()) return toast('Your wings are full. Hand something over first', 2800); take(o.k, o.n); } }, 'Take it')))]); }

  // What a customer on a shift might want from here, and how they say it
  const wish = () => { const l = all(); return l.length ? l[Math.random() * l.length | 0] : null; };
  const words = (o, vague) => vague ? `Do you have anything by a local artist? ${/^[AEIOU]/.test(plainName(designOf(o.k))) ? 'An' : 'A'} ${plainName(designOf(o.k)).toLowerCase()}, if there is one.` : [`I heard about the local artists’ rail. Do you have “${o.n}” by ${o.b}?`, `My neighbor has “${o.n}” by ${o.b}. I need one too.`][o.k.charCodeAt(5) % 2];
  const cleanWish = o => o && typeof o === 'object' && isSewn(o.k) ? { k: o.k, n: tidy(o.n, 24) || plainName(designOf(o.k)), b: tidy(o.b, 24) || 'a local artist', to: tidy(o.to, 24) } : null;

  let looks = '', drawnIn = null, wasT = 0;
  return {
    all, makers, look, got, buy, wish, words, cleanWish, fetchFor, name, worth, cash, sold: (o, who) => pay(o, who, Math.ceil(worth(o.k) / 2)),
    get near() { const r = here() && X.play.room.R; return !!r && Math.abs(P.x - r.x - ARTISTS[0]) < 2.8 && Math.abs(P.z - r.z - ARTISTS[1]) < 1.9; },
    acts(add) { if (!me.work && this.near) add('The local artists’ rail', look, .12); },
    extra: () => ({ rail: ownRail() }),
    msg(f, m) { if (m.k === 'me' && m.rail) return got(f.pid, { ...m.rail, n: f.name }); if (m.k !== 'hi') return; if (m.s === 'railpay' && m.to === net.id && m.d && m.d.to === S.pid) { cash(m.d); net.send({ k: 'hi', s: 'railgot', to: f.id, id: m.d.id }, { sure: true }); } else if (m.s === 'railgot' && m.to === net.id) settled(m.id); },
    // From the server. ready: the line is open, so tell it what hangs here
    post(m) { if (m.t === 'rails' && m.rails && typeof m.rails === 'object') { for (const [id, r] of Object.entries(m.rails)) got(id, r); sent = ''; } else if (m.t === 'slips' && Array.isArray(m.l)) { for (const o of m.l) cash(o); X.town?.({ t: 'cashed', ids: m.l.map(o => o?.id).filter(id => typeof id === 'string') }); } else if (m.t === 'slipped') settled(m.id); },
    tick(dt) { sew ||= A.parts.sew;
      if ((payT -= dt) < 0) { payT = 9; if (s.owed.length) post(); }
      if ((wasT -= dt) < 0) { wasT = 1; const r = ownRail(), now = JSON.stringify([r.n, r.b, r.l]); if (now !== s.railSig) { const first = !s.railSig && !r.l.length; s.railSig = now; s.railT = first ? 0 : Date.now(); touch(); if (!first && friends.size) net.send(X.profile()); sent = ''; } if (sent !== s.railSig && s.railT && X.town?.({ t: 'rail', rail: ownRail() })) sent = s.railSig; }
      if (!here()) { looks = ''; drawnIn = null; return; } const l = makers(), sig = JSON.stringify(l); if (looks !== sig || drawnIn !== X.play.room) { looks = sig; drawnIn = X.play.room; X.play.room.artists?.(l); }
    },
  };
}
