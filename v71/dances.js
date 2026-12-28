// Dances you learn by doing something. Seeds cannot buy them. The first five in DANCES (data.js) everybody knows; each of the
// others has an id, and `how` says what teaches it. The moves themselves are in Bird.pose (bird.js).
import { h, toast, shut } from './ui.js';
import { sfx } from './audio.js';
import { DANCES } from './data.js';

export const BASIC = DANCES.filter(d => !d.id).length, LEARN = DANCES.filter(d => d.id);
const MEDLEY = 12, HOLD = 10;
// What happened in the game, and which dance it teaches. Stamps are 'island.stamp', jobs 'job.id', tricks 'trick.id'.
const FROM = { 'desert.race': 'strut', 'snap.woodcock.wobble': 'wobble', 'oahu.surf': 'feet', 'jungle.dance': 'ballet', 'trick.skip': 'rush', 'snow.goal': 'flap', 'job.cook': 'snap', 'job.tag': 'balloon', 'sky.bounce': 'jump', 'job.nursery': 'tail' };

export function makeDances(X) {
  const { S, me, folk, burst, earn, touch } = X, held = {}, said = {}; let fresh = null, calm = 0;
  const knows = d => !d.id || !!S.dances[d.id], count = () => LEARN.filter(knows).length, need = d => d.id === 'medley' ? `${d.how}. You know ${LEARN.filter(q => q.id !== 'medley' && knows(q)).length}` : d.how;
  function learn(id) {
    const d = LEARN.find(q => q.id === id); if (!d || knows(d)) return false; S.dances[id] = S.knows.dances = 1; fresh = id; earn(5, 3); sfx.good(); burst('note', X.headOf(me), 8); burst('star', X.headOf(me), 14);
    toast(`You learned a new dance: ${d.name}! Tap the music note to try it`, 5000); touch(); if (id !== 'medley' && LEARN.filter(q => q.id !== 'medley' && knows(q)).length >= MEDLEY) setTimeout(() => learn('medley'), 5200); return true;
  }
  // Something that has to go on for a while. A short break only costs a little
  function hold(id, on, dt, text) {
    if (S.dances[id]) return; const was = held[id] || 0, v = held[id] = Math.max(0, was + (on ? dt : -dt * 2)); if (on && v > 1.5 && !said[id]) { said[id] = 1; toast(text, 3000); } if (!v) said[id] = 0; if (v >= HOLD) learn(id);
  }
  function start(i) { const d = DANCES[i]; if (!X.landed()) return toast('Land first, then dance'); if (d.id && d.id === fresh) fresh = null; me.dance = i + 1; toast(d.note); X.wake(); }
  return {
    learn, knows, count,
    // score is how well a job went, from 0 to 1. Leaving at once teaches nobody anything
    did(what, score = 1) { if (FROM[what] && score > .15) learn(FROM[what]); },
    chain(n) { if (n >= 4) learn('flip'); },
    // near: everybody who dances close to you right now, friends and townsfolk
    tick(dt, near) {
      if (!S.knows.dances && X.ready() && me.mode === 'walk' && !me.room && (calm += dt) > 6) { calm = -1e9; X.news('dances', 'There are dances to learn. Each one comes from doing something. Tap the music note, then Learn more'); }
      const on = me.dance > 0, kaena = folk.find(f => f.id === 'hula');
      hold('moli', on && !!kaena && !me.room && kaena.p.distanceTo(me.p) < 7, dt, 'Kaʻena is watching your feet. Keep dancing!');
      hold('march', on && near.length >= 2, dt, 'It is a party! Keep dancing together');
      hold('mirror', on && near.some(f => !f.lines && f.name && f.dance === me.dance && f.p.distanceTo(me.p) < 9), dt, 'You two are in step! Keep going');
    },
    fan: () => [...DANCES.flatMap((d, i) => knows(d) ? [h('button', { onclick: () => { X.shutFan(); start(i); } }, d.name, d.id && d.id === fresh && ' ★')] : [])],
    more: () => count() < LEARN.length && h('button.learn', { onclick: () => { X.shutFan(); sfx.tap(); X.page(); } }, `Learn more: ${count()} of ${LEARN.length}`),
    page: () => (S.knows.dances = 1, [h('p.dim', `You know ${count()} of ${LEARN.length} special dances. Nobody sells them: you learn each one by doing something. Did you do one of these long ago? Do it once more and the dance is yours.`),
      ...DANCES.map((d, i) => [d, i]).filter(q => q[0].id).sort((a, b) => knows(b[0]) - knows(a[0])).map(([d, i]) => h('div.row', h('div', d.name, h('small', knows(d) ? d.note : need(d))), knows(d) ? h('button.btn.small', { onclick: () => { shut(); start(i); } }, 'Dance') : d.who && folk.some(f => f.id === d.who) && h('button.btn.small.alt', { onclick: () => { shut(); X.lead(folk.find(f => f.id === d.who)); } }, 'Show me')))]),
  };
}
