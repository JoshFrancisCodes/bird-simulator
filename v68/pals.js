// Surfing together. Birds on the same wave share its curl, turtles and stars. They can bump each other, throw coconuts,
// spray, stand on each other's heads and do tricks at the same time. Every phone decides for its own bird: somebody else
// can only say "I bumped you", and your phone says what that does to you.
import { THREE, Mesher, G, SOFT, clamp, damp, lerp } from './kit.js';
import { h, toast } from './ui.js';
import { sfx, tone, hiss } from './audio.js';

const PI = Math.PI, R = Math.random, pick = l => l[R() * l.length | 0], SOLID = .35; // higher than this over the water, nothing in it can touch you
const GRIN = ['Hehe!', 'Oops!', 'My wave!', 'Too slow!', 'Bye bye!', 'Sorry! Not sorry!'], OUCH = ['Hey!', 'Rude!', 'Glub!', 'I will be back!', 'My feathers!'], FLY = 1.15;
// Nalu's second list, for friends: [id, words, seeds]. The number is compared with what the ride counted under that id's first word.
export const DUOS = [['five.1', 'High five a friend on a wave', 6], ['twin.1', 'Do a trick at the same time as a friend', 12], ['tower.3', 'Stand on a friend for 3 seconds', 14], ['party.3', 'Be in the barrel with a friend for 3 seconds', 18], ['knock.1', 'Knock a friend off the board', 10], ['dodge.3', 'Dodge three attacks in one ride', 14], ['back.1', 'Fall off, climb back on, and ride all the way in', 12], ['twin.3', 'Three tricks together in one ride', 25]];

// W is what surf.js lends: run(), trick(), pop(), out(), friendsOn(), spot(), soft()
export function makePals(A, W) {
  const { X, P, me, V3, scene, burst } = A, mem = new Map(), of = f => { let m = mem.get(f.id); if (!m) mem.set(f.id, m = {}); return m; }, id = () => A.net.id, now = () => X.clock;
  let nuts = [], shells = null, crown = null, wet = null, list = '', shown = 0, hinted = 0;
  const tell = (s, m, sure = true) => A.net.send({ k: 'hi', s, ...m }, { sure });
  const same = () => { const r = W.run(); return r ? W.friendsOn().filter(f => f.wv.seed === r.seed) : []; }, up = f => !f.wv.gone && f.wv.k > .9, near = () => same().filter(up);
  const top = f => (f.bird?.height || 1) + .12, rider = o => same().find(f => f.wv.on === o && up(f)); // who stands on this bird

  function build() {
    const m = new Mesher(); m.add(G.ball, '#7a4a2a', { s: .4, top: '#a5713f' }).add(G.tube, '#ff4f7a', { rot: [PI / 2, 0, 0], s: [.41, .1, .41] }); for (const k of [-1, 1]) m.add(G.small, '#1b1a22', { at: [k * .13, .12, .37], s: .06 }); m.add(G.small, '#1b1a22', { at: [0, -.06, .39], s: .05 });
    const g = m.geometry(), M = SOFT; shells = Array.from({ length: 5 }, () => { const o = new THREE.Mesh(g, M); o.visible = false; scene.add(o); return o; });
    const c = new Mesher(); c.add(G.tube, '#ffcb2e', { s: [.24, .1, .24] }); for (let i = 0; i < 6; i++) c.add(G.cone, '#ffcb2e', { at: [Math.cos(i * PI / 3) * .22, .14, Math.sin(i * PI / 3) * .22], s: [.07, .2, .07], top: '#fff0a0' }); crown = c.mesh(SOFT); crown.visible = false; scene.add(crown);
  }
  // Somebody (f) did something to us
  function hit(f, d, nut) {
    const r = W.run(); if (!r || r.gone || r.fade || r.t < (r.safe || 3)) return; if (r.on) return hop(); if (r.air > SOLID) { r.n.dodge++; W.trick('dodge', 'Dodged!', 20, .05); return tell('miss', { o: f.id }); }
    if (W.soft()) { W.pop('You stand firm'); return tell('miss', { o: f.id, w: 1 }); } r.by = { id: f.id, name: f.name, t: r.t }; me.sing = 1; if (r.wob > 0) return W.out(nut ? 'Bonk! A coconut' : 'Knocked off!');
    r.wob = 2.2 * r.calm; r.vf = d * 1.1; r.v *= .9; r.power -= .03; sfx.splash(); burst('drop', P, 10, { up: 3, spread: 1.4, fall: 8 }); W.pop(nut ? 'Bonk!' : `${f.name} bumped you!`); X.bubble('me', 'Whoa!');
  }
  function hop() { const r = W.run(); if (!r?.on) return; r.on = null; r.onT = 0; r.noOn = r.t + 1.2; r.va = 4.6; r.air = Math.max(r.air, .9); r.big = 0; r.sv = 0; sfx.flap(.6); }
  // Falling off: whoever pushed us in the last seconds gets the honor
  function fell() { const r = W.run(), b = r.by && r.t - r.by.t < 2.6 ? r.by : null; r.on = null; r.co = r.backs < 5 && near().length > 0; if (b) { r.why = `${b.name} knocked you off!`; W.pop(r.why); X.bubble('me', pick(OUCH)); X.bubble(b.id, pick(GRIN)); tell('off', { o: b.id }); } r.by = null; r.nut = 0; }

  // The bigger trick was landed just now. Was a friend in the air at the same time?
  function did(name) { const r = W.run(); if (!r) return; r.didT = now(); r.did = name; if (near().length) tell('tr', { t: name }); for (const f of near()) together(f); }
  function together(f) {
    const r = W.run(), m = of(f); if (!r || r.gone || !r.did || !m.did || Math.abs(m.didT - r.didT) > 2 || now() - Math.min(m.didT, r.didT) > 2.4) return; const more = now() - (r.duoT ?? -9) < 1.5, eq = m.did === r.did; m.did = ''; r.duoT = now(); r.n.twin++;
    W.trick('twin' + r.n.twin, more ? 'All together!' : eq ? `Twin ${r.did === 'Air' ? 'air' : r.did.toLowerCase()}!` : `Together with ${f.name}!`, more ? 150 : eq ? 110 : 70, .2, 0, 1); burst('heart', P, 10); [660, 830, 990].forEach((q, i) => setTimeout(() => tone(q, q * 1.02, .2, { v: .16 }), i * 90)); X.bubble(f.id, pick(['Yes!', 'Twins!', 'Again!', 'Woohoo!']));
  }
  // A sharp turn throws water at friends behind you
  function spray() { const r = W.run(), g = r.s - r.cx; for (const f of near()) { const m = of(f), d = f.wv.g - g; if (d > -1 || d < -10 || Math.abs(f.wv.f - r.f) > .45 || now() < (m.wetT || 0) || f.wv.on) continue; m.wetT = now() + 7; W.trick('spray', `Sprayed ${f.name}!`, 20, .03); tell('spray', { o: f.id }); X.bubble(f.id, 'Pfff!'); for (let i = 0; i < 6; i++) burst('drop', V3(P.x - i * 1.2, P.y + .3, P.z), 4, { up: 3, spread: 1, fall: 7 }); return; } }

  function toss() { const r = W.run(); if (!r?.nut || r.gone) return; const g = r.s - r.cx, f = near().sort((a, b) => Math.abs(a.wv.g - g) - Math.abs(b.wv.g - g))[0]; if (!f) return; r.nut = 0; tell('nut', { o: f.id }); fling('me', f.id); X.bubble('me', 'Catch!'); }
  function fling(a, b) { if (!shells) build(); nuts.push({ a, b, t: 0, from: (a === 'me' ? P : X.friends.get(a)?.p || P).clone(), f: W.run()?.f }); if (nuts.length > 5) nuts.shift(); tone(700, 300, .35, { v: .14 }); }

  // Every step of a ride. Says whether it moved the bird itself, because it stands on somebody.
  function ride(dt, g) {
    const r = W.run(), l = near(); if (r.fade) { r.on = null; return false; }
    if (r.on) {
      const f = l.find(f => f.id === r.on); if (!f || f.wv.on === id()) { hop(); return false; } const w = f.wv, e = damp(16, dt); r.s = lerp(r.s, r.cx + w.g, e); r.f = lerp(r.f, w.f, e); r.air = lerp(r.air, Math.max(0, w.air) + top(f), e); r.va = r.vf = 0; r.v = r.sp; r.spin = r.flip = r.fv = r.sv = 0; r.nose = 0; r.onT += dt; r.n.tower = Math.max(r.n.tower, r.onT); r.pts += dt * 25; r.power = Math.min(1, r.power + dt * .05); r.inn = lerp(r.inn, r.T > .4 && w.g < 10.5 ? 1 : 0, e * .2);
      if (r.onT > 1.2 && !r.onS) { r.onS = 1; W.trick('tower', w.on ? 'Triple tower!' : `Standing on ${f.name}!`, 50, .1); if (!hinted) { hinted = 1; toast('Flap hops off again', 2200); } } return true;
    }
    const low = r.air < SOLID, u = rider(id()); if (u) { r.pts += dt * 25; r.power = Math.min(1, r.power + dt * .05); r.upT = (r.upT || 0) + dt; if (r.upT > 1.2 && !r.upS) { r.upS = 1; W.trick('under', `${u.name} is standing on you!`, 30, .08); } } else r.upT = r.upS = 0;
    for (const f of l) {
      const w = f.wv, m = of(f), dg = w.g - g, df = w.f - r.f, by = w.on === id(); if (by || r.t < 3) continue; const close = Math.abs(dg) < 1.6 && Math.abs(df) < .22;
      if (r.va < 0 && close && !w.on && w.air < .4 && r.air < 1.3 && r.air > .3 && r.t > (r.noOn || 0)) { // coming down on somebody's head
        if (r.big) { if (now() < (m.bo || 0)) continue; m.bo = now() + 1; r.va = 6.4; r.air = Math.max(r.air, .9); W.trick('boing', `Boing off ${f.name}!`, 35, .08); tell('boing', { o: f.id }); X.bubble(f.id, 'Oof!'); tone(180, 620, .28, { v: .22 }); }
        else { let b = f; const o = rider(f.id); if (o) b = o; r.on = b.id; r.onT = r.onS = 0; r.air = Math.max(r.air, .9); tone(500, 760, .15, { v: .16 }); burst('puff', P, 4, { size: .4 }); } return true;
      }
      if (!low || w.air > SOLID || w.on) continue;
      if (close && Math.abs(r.vf) > .5 && (Math.sign(df) === Math.sign(r.vf) || Math.abs(df) < .05) && now() > (m.hit || 0)) { m.hit = now() + 1.1; const d = Math.sign(r.vf); r.vf *= -.6; W.trick('bump', `Bumped ${f.name}!`, 15, .03); tell('bump', { o: f.id, d }); tone(150, 80, .16, { v: .3 }); hiss(.2, 1200, { v: .25 }); burst('drop', P, 8, { up: 3, spread: 1.6, fall: 8 }); r.five = Math.max(r.five || 0, r.t + 3); }
      else if (Math.abs(dg) < 2.6 && Math.abs(df) < .3 && Math.abs(r.vf) < .4 && r.t > (r.five || 6)) { r.five = r.t + 10; r.n.five++; W.trick('five', `High five, ${f.name}!`, 40, .1); burst('heart', P, 8); }
    }
    // in the barrel together
    const mate = r.tube > 0 && l.find(f => f.wv.T > .5 && f.wv.g < 11); if (mate) { r.party += dt; r.n.party = Math.max(r.n.party, r.party); r.pts += dt * 30; r.power = Math.min(1, r.power + dt * .05); if (r.party > .8 && !r.partyS) { r.partyS = 1; W.trick('party', 'Barrel party!', 50, .1); burst('heart', P, 6); } } else if (r.tube <= 0) r.party = r.partyS = 0;
    return false;
  }
  function takeGift(g) { const r = W.run(); if (r.nut || !near().length) return; for (const o of r.gifts) if (!o.got && Math.abs(o.s - r.s) < 1.3 && Math.abs(o.f - r.f) < .22 && r.air < 1.8) { o.got = 1; r.nut = 1; W.pop('A coconut! Throw it'); tone(520, 1040, .2, { v: .18 }); } }

  function msg(f, m) {
    const mine = m.o === id(), r = W.run(), on = r && f.wv?.seed === r.seed;
    if (m.s === 'bump' && mine && on) hit(f, m.d < 0 ? -1 : 1);
    else if (m.s === 'boing' && mine && on) { if (!r.gone && !r.fade && r.air < 1) { r.wob = Math.max(r.wob, .5); r.vf = -.4; W.pop(`${f.name} bounced on your head!`); X.bubble('me', 'Oof!'); tone(420, 160, .2, { v: .2 }); } }
    else if (m.s === 'spray' && mine && on) { W.pop(`${f.name} sprayed you!`); splash(); }
    else if (m.s === 'tr' && on) { const q = of(f); q.did = String(m.t || 'Air').slice(0, 24); q.didT = now(); together(f); }
    else if (m.s === 'nut' && on && typeof m.o === 'string') { fling(f.id, mine ? 'me' : m.o); if (mine) W.pop('Coconut! Hop!', 1); }
    else if (m.s === 'miss' && mine && on) W.pop(m.w ? `${f.name} stands firm` : `${f.name} dodged!`);
    else if (m.s === 'off' && on) { if (mine) { r.n.knock++; if (!r.gone) W.trick('knock', `You knocked ${f.name} off!`, 80, .15, 0, 1); X.bubble('me', pick(GRIN)); sfx.good(); } X.bubble(f.id, pick(OUCH)); }
  }
  function splash() { if (!wet) { wet = h('div', { id: 'wet' }); document.getElementById('hud').append(wet); } wet.className = ''; void wet.offsetWidth; wet.className = 'on'; hiss(.5, 900, { v: .3 }); }

  // Coconuts, the crown over the best bird, and everybody's points
  function draw(dt, hud) {
    const r = W.run(), l = same(); if (!shells) { if (!l.length) return; build(); } let i = 0;
    for (const n of nuts) { n.t += dt / FLY; const to = n.b === 'me' ? P : X.friends.get(n.b)?.p; if (!to) { n.t = 2; continue; } const k = Math.min(1, n.t), o = shells[i++]; if (o) { o.visible = true; o.position.lerpVectors(n.from, to, k); o.position.y += .7 + Math.sin(k * PI) * 3; o.rotation.set(n.t * 9, n.t * 5, 0); }
      if (n.t >= 1) { burst('drop', to, 12, { up: 4, spread: 1.5, fall: 8 }); if (n.b === 'me' && r) { const f = X.friends.get(n.a); if (f && Math.abs(r.f - n.f) < .28) hit(f, r.f > .5 ? -1 : 1, 1); else if (f && !r.gone) { r.n.dodge++; W.trick('dodge', 'It missed you!', 20, .05); tell('miss', { o: f.id }); } } } }
    nuts = nuts.filter(n => n.t < 1); if (r && l.length && !r.nut && !r.gone && !r.fade) for (const o of r.gifts) if (!o.got && o.s > r.s - 8 && o.s < r.s + 58 && i < 5) { const q = shells[i++]; q.visible = true; q.position.copy(W.spot(o.s, o.f, .75)); q.position.y += Math.sin(r.t * 4 + o.s) * .12; q.rotation.set(0, r.t * 2, 0); }
    for (; i < 5; i++) shells[i].visible = false;
    if (!r) { crown.visible = false; return; } for (const f of l) r.board.set(f.id, { name: f.name, pts: Math.max(f.wv.pts, r.board.get(f.id)?.pts || 0) });
    const best = l.filter(f => !f.wv.gone).sort((a, b) => b.wv.pts - a.wv.pts)[0], mine = !best || r.pts >= best.wv.pts, p = mine ? P : best.p, b = mine ? me.bird : best.bird; crown.visible = l.length > 0 && !!b && (!mine || !r.gone); if (crown.visible) { crown.position.set(p.x, p.y + b.height + (mine ? .3 : .85), p.z); crown.rotation.y = now() * 1.5; }
    if ((shown -= dt) < 0) { shown = .4; const t = l.sort((a, b) => b.wv.pts - a.wv.pts).map(f => `${f.name} ${f.wv.gone ? 'fell off' : Math.round(f.wv.pts)}`).join('\n'); if (t !== list) hud.textContent = list = t; }
  }
  return {
    same, near, ride, did, spray, msg, draw, hop, fell, takeGift, busy: () => { const r = W.run(); return r?.nut && !r.gone && near().length ? [{ t: 'Throw the coconut', go: toss, pr: 0 }] : []; },
    clear() { list = ''; mem.clear(); if (wet) wet.className = ''; },
    // the friend that decides where the curl is: the first of us who is still riding
    lead: () => { const l = near(); if (!l.length) return null; const f = l.sort((a, b) => a.id < b.id ? -1 : 1)[0], r = W.run(); return r.gone || f.id < id() ? f : null; },
    rows: r => r.board.size ? [h('h3', 'Everybody on this wave'), ...[{ name: 'You', pts: Math.round(r.pts), me: 1 }, ...r.board.values()].sort((a, b) => b.pts - a.pts).map((q, i) => h('div.row', h('div', `${i + 1}. ${q.name}`, q.me && r.n.knock > 0 && h('small', `Knocked somebody off ${r.n.knock} time${r.n.knock > 1 ? 's' : ''}`)), h('b', `${Math.round(q.pts)}`)))] : [],
  };
}
