// Four more jobs: the runway tower, the feather clinic, the photo ride and the chick nursery. This file holds what they
// share: their buildings, their hats, and working next to a friend at the same time.
import { Mesher, G, stick } from './kit.js';
import { h, toast } from './ui.js';
import { group, put, sign, addSolid } from './isles.js';
import { JOBS } from './hijobs.js';
import { TOWER, CLINIC } from './extradata.js';
import { PI } from './jobkit.js';
import { makeRunway } from './runway.js';
import { makeClinic } from './clinic.js';
import { makeSafari } from './safari.js';
import { makeNursery } from './nursery.js';

export function makeExtra(A) {
  const { X, scene, world, near, by, ground, S, K } = A, now = () => performance.now() / 1000;
  // ---------- a friend doing the same job right now ----------
  const heard = new Map(); let mine = null, sent = 0;
  A.along = id => {
    const el = h('p.dim'), m = mine = { id, v: 0, el, best: 0 }; el.hidden = true; sent = 0; const leave = () => { if (mine === m) mine = null; }; // an old shift that closes late must not end the new one
    return { el, set(v) { m.v = v; }, quit: leave, end() { leave(); return alongside(id).length || m.best ? 1.25 : 1; } };
  };
  const alongside = id => [...heard.values()].filter(q => q.id === id && now() - q.t < 9);
  A.prize = (id, hat, lv = 2) => { if (A.lv(id) >= lv && !S.hats.includes(hat)) { X.play.wear(hat); setTimeout(() => toast('A new hat, for good work! It is on the style page', 4200), 1200); } };

  // ---------- the places ----------
  let built = 0, builtHome = 0;
  function hawaii() {
    { // the tower: a round glass room on top of four white legs
      const g = group(world, ...TOWER, 300), m = new Mesher(), [x, z] = TOWER, y = ground(x, z); m.add(G.tube, '#f2ead8', { at: [x, y + 3.2, z], s: [1.15, 6.8, 1.15], top: '#ffffff' }); for (let i = 0; i < 3; i++) m.add(G.tube, '#ff8a5a', { at: [x, y + 1.4 + i * 2, z], s: [1.18, .5, 1.18] }); m.add(G.disc, '#ff8a5a', { at: [x, y + 6.7, z], s: [2.5, .3, 2.5] }); m.add(G.tube, '#a9d9e6', { at: [x, y + 7.8, z], s: [2.05, 2, 2.05] });
      for (let i = 0; i < 8; i++) { const a = i * PI / 4; stick(m, [x + Math.cos(a) * 2.1, y + 6.8, z + Math.sin(a) * 2.1], [x + Math.cos(a) * 2.1, y + 8.9, z + Math.sin(a) * 2.1], .07, '#ffffff', G.tube); } m.add(G.disc, '#ffffff', { at: [x, y + 8.95, z], s: [2.75, .34, 2.75] }); m.add(G.ball, '#ff8a5a', { at: [x, y + 9.1, z], s: [2, .7, 2] }); stick(m, [x, y + 9.6, z], [x, y + 12, z], .06, '#8f8799', G.tube); m.add(G.small, '#ff5470', { at: [x, y + 12.1, z], s: .16 });
      m.add(G.box, '#5b3a26', { at: [x, y + 1.05, z + 1.1], s: [1.1, 2.1, .2] }); m.add(G.box, '#c98a4a', { at: [x, y + 1, z + 1.18], s: [.9, 1.9, .14] }); m.add(G.box, '#b98347', { at: [x + 3.3, y + .5, z + 2.6], s: [1.5, .9, .7], top: '#d9ae78' }); m.add(G.box, '#3b1f3f', { at: [x + 3.3, y + 1.15, z + 2.5], rot: [-.35, 0, 0], s: [.9, .5, .08] }); m.add(G.box, '#7fe08a', { at: [x + 3.3, y + 1.16, z + 2.56], rot: [-.35, 0, 0], s: [.76, .38, .06] });
      put(g, m); sign(g, world, 'Runway tower', x, y + 13, z); addSolid(x, z, 1.1, 1.1, y - 1, y + 6.6); addSolid(x, z, 2.3, 2.3, y + 6.5, y + 9.2);
    }
    { // the clinic: a white house with a leaf on its sign and a row of recovery nests outside
      const g = group(world, ...CLINIC, 300), m = new Mesher(), [x, z] = CLINIC, y = ground(x, z), b = (c, a, u, v, s, o = {}) => m.add(o.g || G.box, c, { at: [x + a, y + u, z + v], s, ...o });
      b('#fbf4e8', 0, 1.4, 0, [6, 3.4, 4.4], { top: '#ffffff' }); b('#4fb8a0', 0, .25, 0, [6.2, .6, 4.6]); for (const k of [1, -1]) b('#4fb8a0', 0, 3.75, k * 1.3, [6.9, .22, 3.1], { rot: [k * .42, 0, 0], top: '#7fd8c0' }); b('#fbf4e8', 0, 3.4, 0, [5.9, 1.1, 1.9]);
      b('#5b3a26', 0, 1.15, 2.2, [1.5, 2.4, .2]); b('#c98a4a', 0, 1.1, 2.28, [1.2, 2.1, .16]); for (const k of [-2, 2]) { b('#ffffff', k, 1.8, 2.2, [1.4, 1.3, .16]); b('#a9d9e6', k, 1.8, 2.26, [1.16, 1.06, .14]); b('#c98a4a', k, .98, 2.42, [1.5, .3, .4]); for (let i = 0; i < 5; i++) b(['#ff8fb8', '#ffd84d', '#ffffff'][i % 3], k - .5 + i * .25, 1.22, 2.44, .13, { g: G.small }); }
      b('#ffffff', 0, 3.05, 2.3, [1.5, 1.1, .14]); b('#4fb86a', -.12, 3.08, 2.4, [.34, .2, .05], { g: G.ball, rot: [0, 0, .7] }); b('#7fd86a', .16, 3.0, 2.4, [.3, .17, .05], { g: G.ball, rot: [0, 0, -.6] });
      for (let i = 0; i < 3; i++) { b('#b98347', -4.6, .32, -1.2 + i * 1.6, [.62, .32, .62], { g: G.tube, top: '#d9ae78' }); b('#fff6e6', -4.6, .5, -1.2 + i * 1.6, [.5, .16, .5], { g: G.ball }); }
      put(g, m); sign(g, world, 'Feather Clinic', x, y + 5.7, z); addSolid(x, z, 3, 2.2, y - 1, y + 3.4);
    }
  }
  const places = { hawaii: [hawaii], home: [] };
  A.place = (sea, f) => places[sea].push(f);
  const parts = [makeRunway(A), makeClinic(A), makeSafari(A), makeNursery(A)];

  return {
    offers: f => parts.flatMap(p => p.offers?.(f) || []), acts(add) { for (const p of parts) p.acts?.(add); }, talked: f => parts.forEach(p => p.talked?.(f)),
    busy() { for (const p of parts) { const b = p.busy?.(); if (b) return b; } return null; }, get riding() { return parts.some(p => p.riding); }, ride: (dt, x, y) => parts.find(p => p.riding).ride(dt, x, y), flap: () => parts.find(p => p.riding)?.flap?.(),
    msg(f, m) { if (m.s === 'xg' && JOBS[m.g]) heard.set(f.id, { id: m.g, v: Math.max(0, Math.min(9999, +m.v || 0)), t: now(), name: f.name || 'A friend' }); for (const p of parts) p.msg?.(f, m); },
    tick(dt, t) {
      const hi = A.P.x > 750; if (hi && !built) { built = 1; places.hawaii.forEach(f => f()); } if (!hi && !builtHome) { builtHome = 1; places.home.forEach(f => f()); }
      if (mine) { if ((sent -= dt) < 0) { sent = 2; X.net.send({ k: 'hi', s: 'xg', g: mine.id, v: Math.round(mine.v) }); } const l = alongside(mine.id); if (l.length) mine.best = 1; mine.el.hidden = !l.length; if (l.length) { const s = `${l.map(q => `${q.name}: ${q.v}`).join(', ')}. You: ${Math.round(mine.v)}. Together you earn a quarter more`; if (mine.el.textContent !== s) mine.el.textContent = s; } }
      for (const p of parts) p.tick?.(dt, t);
    },
  };
}
