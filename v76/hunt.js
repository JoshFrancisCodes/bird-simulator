// Hide and seek for two or more birds. One bird covers its eyes and counts, the others hide inside a circle.
// Prop hunt is the same game, but who hides can become anything they tap (props.js), and the whole world is quiet except for the hiders. Guesses are free.
// The bird who starts the game sends everybody the same round. Each phone then runs its own clock.
import { THREE, clamp } from './kit.js';
import { $, h, sheet, shut, toast, opened } from './ui.js';
import { sfx, call, tone, hiss, hush, clue } from './audio.js';
import { makeProps, cleanSpec, SHAPES } from './props.js';
import { nameOfThing } from './placed.js';

export const SIZES = [['Small', 32, 30, 120], ['Medium', 55, 40, 180], ['Huge', 95, 50, 240]]; // name, circle, seconds to hide, seconds to look
const PEEP = 30, REACH = 3.4, CALLS = 12, POKE = 16, V3 = (x, y, z) => new THREE.Vector3(x, y, z), ms = s => s * 1000;

export function makeHunt(X) {
  const { S, me, scene, net, friends, burst, earn, touch, ground, floor } = X, now = () => performance.now();
  let ask = null, G = null, pick = { size: 1, seek: '', props: 0 }, left = 0;
  const nameOf = id => id === net.id ? 'You' : friends.get(id)?.name || 'A friend', others = () => [...friends.values()].filter(f => f.name), clock = t => `${t / 60 | 0}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const seeker = () => G?.seek === net.id, hiding = id => !!G && G.seek !== id && G.who.includes(id) && !G.found.includes(id), hidden = () => G ? G.who.filter(hiding) : [], playing = () => !!G && G.phase !== 'end';
  const kind = p => p ? 'ph' : 'hs', title = p => p ? 'Prop hunt' : 'Hide and seek', send = m => net.send({ k: kind(G.props), id: G.id, ...m }, { sure: true });
  // The counting screen, the clock, and the circle on the ground
  const eyes = h('div', { id: 'eyes', hidden: true }, h('b', 'Cover your eyes!'), h('span')), words = h('span'), pill = h('button', { id: 'hunt', hidden: true, icon: 'x', ariaLabel: 'Stop the game', onclick: () => sheet('huntstop', 'Stop the game?', () => h('div.wrap', h('button.btn', { onclick: () => { shut(); if (playing()) stop(); } }, 'Yes, stop'), h('button.btn.alt', { onclick: shut }, 'Keep playing'))) }); pill.prepend(words); document.body.append(eyes, pill);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64, 1, true).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: '#ff7ed1', transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, fog: false })); wall.visible = false; wall.frustumCulled = false; scene.add(wall);

  // ---------- asking friends ----------
  const canStart = () => me.room ? 'Go outside first' : ground(me.p.x, me.p.z) < .6 ? 'Find some dry land first' : '';
  function setup(props = pick.props) {
    pick.props = props ? 1 : 0;
    if (playing()) return shut(); if (!others().length) return toast(`You need a friend in your flock to play ${title(props).toLowerCase()}`); if (pick.seek && !friends.has(pick.seek)) pick.seek = '';
    sheet('hunt', title(props), () => [h('p', props ? 'One bird counts while the others hide by turning into things: tap a tree, a bench or a neighbor, and you look just like it. The bird who looks taps whatever seems odd, as often as they like. Everything goes quiet, so listen: the only sounds come from who hides.' : 'One bird counts while the others hide. Name tags and arrows are off while you play.'),
      h('h3', 'Who looks first?'), h('div.wrap', [['', 'Me'], ...others().map(f => [f.id, f.name])].map(([id, t]) => h('button.chip' + (pick.seek === id ? '.on' : ''), { onclick: () => { pick.seek = id; sfx.tap(); setup.draw(); } }, t))),
      h('h3', 'How big is the circle?'), h('div.wrap', SIZES.map(([t, r, a, b], i) => h('button.chip' + (pick.size === i ? '.on' : ''), { onclick: () => { pick.size = i; sfx.tap(); setup.draw(); } }, t, h('small', `${b / 60} min`)))), h('p.dim', h('small', 'The circle is around where you stand now. You can hide indoors too, if the door is inside it.')),
      h('div', { style: { marginTop: '14px' } }, h('button.btn', { onclick: invite }, 'Ask to play'))]);
  }
  setup.draw = () => { shut(); setup(); };
  function invite() { const no = canStart(); if (no) return toast(no); shut(); ask = { id: Math.random().toString(36).slice(2, 8), mine: 1, props: pick.props, yes: [], no: [], until: now() + ms(25) }; net.send({ k: kind(pick.props), s: 'ask', id: ask.id, seek: pick.seek || net.id }, { sure: true }); toast('Asking your flock…'); sfx.ring(); }
  function begin(who, seek, at, size, props) {
    const id = Math.random().toString(36).slice(2, 8), [, r, a, b] = SIZES[size], m = { k: kind(props), s: 'go', id, who, seek, at, r, a, b, size }; ask = null; net.send(m, { sure: true }); go({ ...m, props });
  }
  function go(m) {
    G = { ...m, found: [], phase: 'hide', t0: now(), peep: m.props ? CALLS : PEEP, say: 0, miss: 0, wait: 0 }; bare(); mine = null; ask = null; shut(); hush(m.props); X.start(); const a = G.who.indexOf(net.id) * 2.4, p = V3(G.at[0] + Math.sin(a) * 1.5, 0, G.at[1] + Math.cos(a) * 1.5); p.y = Math.max(0, floor(p.x, p.z, ground(p.x, p.z) + 3)) + .05; X.warp(p); wall.position.set(G.at[0], -2, G.at[1]); wall.scale.set(G.r, 14, G.r);
    sfx.ring(); toast(seeker() ? 'You look first. No peeking!' : G.props ? 'Hide! Tap anything you see, and you become it' : `Hide! ${nameOf(G.seek)} is counting`, G.props ? 6000 : 4000);
  }

  // ---------- being a thing ----------
  const { folk, cam } = X, worn = new Map(), P = makeProps({ scene, me, friends, folk, ground, cam, build: X.build, skip: () => [wall, ...X.skip(), ...[...worn.values()].map(q => q.q?.g).filter(Boolean)] }); let mine = null, vers = 0, tell = 0; // mine: what I am. worn: who looks like what
  const birdOf = id => id === net.id ? me : friends.get(id), puff = o => { if ((o.room || null) === (me.room || null)) burst('puff', o.p, 10, { spread: 1.2, up: 1.4 }); };
  function strip(id, seen) { const q = worn.get(id); if (!q) return; worn.delete(id); P.clear(q.q); const o = birdOf(id); if (o?.bird) { o.bird.root.visible = true; if (seen) puff(o); } }
  function bare() { for (const id of [...worn.keys()]) strip(id); }
  function wear(id, s) { const was = worn.get(id); if (was && JSON.stringify(was.s) === JSON.stringify(s)) return; strip(id); worn.set(id, { s, q: null, next: 0, tries: 0, wig: 0, turn: 0, room: birdOf(id)?.room || null }); const o = birdOf(id); if (o) puff(o); }
  const say = () => send({ s: 'be', v: ++vers, b: mine });
  function become(s) { if (!playing() || !G.props || !hiding(net.id)) return; if (s) { s = cleanSpec({ ...s, r: me.yaw }, folk); if (!s) return; mine = s; wear(net.id, s); const n = s.t === 'k' ? nameOfThing(s.i) : s.t === 'b' ? folk.find(f => f.id === s.i).name : ''; toast(n ? `You are ${s.t === 'b' ? n + ' now' : `now: ${n.toLowerCase()}`}` : s.k < 1 ? 'You are a tiny one of those' : 'Nobody will ever know', 2200); sfx.pick(); } else { mine = null; strip(net.id, true); sfx.tap(); } say(); tell = now() + 4000; }
  function shapes() { sheet('shapes', 'Become something', () => [h('p.dim', 'Or close this and tap anything you see.'), h('div.tiles', SHAPES.map(k => h('button', { onclick: () => { shut(); become({ t: 'k', i: k }); } }, X.pic(k), nameOfThing(k))))]); }
  function showAll(dt, t) {
    if (mine && now() > tell) { tell = now() + 4000; net.send({ k: 'ph', s: 'be', id: G.id, v: ++vers, b: mine }); } // once more, in case it got lost
    for (const [id, w] of worn) {
      const o = birdOf(id); if (!o?.bird) { strip(id); continue; } const here = (o.room || null) === (me.room || null);
      if ((o.room || null) !== w.room && w.s.t === 'w') { if (id === net.id) { become(null); toast('That did not fit through the door. You are a bird again', 3500); } else strip(id); continue; } w.room = o.room || null;
      if (!w.q && here && now() > w.next) { w.next = now() + 900; w.q = P.make(w.s, id === net.id, ++w.tries > 6); if (!w.q && id === net.id && w.tries > 1) { become(null); toast('That did not work. Try something else'); continue; } }
      o.bird.root.visible = here && !w.q; const q = w.q; if (!q) continue; q.g.visible = here; if (q.tag) q.tag.visible = false; if (!here) continue;
      const sp = id === net.id ? Math.hypot(me.v.x, me.v.z) : o.speed || 0, wig = clamp(1 - (now() - w.wig) / 1100, 0, 1); w.sway = (w.sway || 0) + (Math.min(1, sp / 4) * .07 - (w.sway || 0)) * Math.min(1, dt * 6);
      q.g.position.copy(o.p); q.g.rotation.set(0, o.yaw - (w.s.r || 0), q.bird ? 0 : Math.sin(t * 13) * (w.sway > .004 ? w.sway : 0) + Math.sin(t * 34) * wig * .13);
      if (seeker() && G.phase === 'seek' && id !== net.id && sp > 1 && now() > (w.step || 0)) { w.step = now() + 260; const d = o.p.distanceTo(me.p); if (d < 32) clue(() => { hiss(.09, 700, { v: .5 * (1 - d / 36) }); tone(150, 90, .07, { v: .4 * (1 - d / 36) }); }, clamp(sideOf(o)[0] * 1.2, -1, 1)); } // things that move can be heard
      if (q.moves) for (const f of q.moves) f(t, 0); if (q.bird) { q.g.rotation.y = o.yaw; q.bird.pose({ mode: o.mode === 'perch' ? 'walk' : o.mode, speed: sp, vy: o.v.y, flap: o.flap, sing: wig }, t + 3, dt); q.tag.position.set(o.p.x, o.p.y + q.bird.height + .55, o.p.z); q.tag.visible = X.nearTag(q.tag, o.p.distanceTo(me.p)); }
    }
  }
  // The bird who looks taps something. Only what is close counts, and from far away a bird gives itself away as little as a rock
  function poke(at, x, y) {
    if (now() < G.wait) return true; const props = [...worn].filter(([id, w]) => w.q?.g.visible && hiding(id)), hit = P.aimed(x, y, props.map(([, w]) => w.q.g)), who = hit && props.find(([, w]) => P.under(hit.object, w.q.g)); let id = who?.[0];
    if (!id) for (const f of friends.values()) { if (!canSee(f)) continue; const w = worn.get(f.id), big = w?.q ? Math.min(w.q.h, 2) : f.bird.height, q = at(f.p.x, f.p.y + big * .5, f.p.z); if (q && Math.hypot(q[0] - x, q[1] - y) < (w ? 24 : 34) && (!hit || hit.distance > cam.position.distanceTo(f.p) - 1.5)) id = f.id; } // small things are hard to hit with a thumb
    if (id) { const w = worn.get(id); if (friends.get(id).p.distanceTo(me.p) - (w?.q?.w || 0) / 2 > POKE) return false; G.wait = now() + 500; found(id); return true; }
    if (!hit || hit.point.distanceTo(me.p) > POKE || !P.solid(hit)) return false; G.wait = now() + 350; G.miss++; send({ s: 'miss', c: G.miss, p: hit.point.toArray().map(v => +v.toFixed(1)) }); burst('puff', hit.point, 6); toast('Only what it looks like', 1200); return true;
  }

  // ---------- playing ----------
  const canSee = f => playing() && G.phase === 'seek' && seeker() && hiding(f.id) && (f.room || null) === (me.room || null);
  function found(id) { if (!canSee(friends.get(id) || {})) return; send({ s: 'found', w: id }); spot(id); }
  function spot(id) {
    if (!G || !hiding(id)) return; G.found.push(id); strip(id); if (id === net.id) mine = null; const f = id === net.id ? me : friends.get(id); if (f) { burst('star', X.headOf(f), 18, { up: 3 }); burst('heart', X.headOf(f), 6); } sfx.good();
    toast(seeker() ? `You found ${nameOf(id)}!` : id === net.id ? `${nameOf(G.seek)} found you!` : `${nameOf(id)} was found!`, 3500); if (!hidden().length) finish();
  }
  function finish(quit) {
    if (!playing()) return; const G0 = G, safe = hidden(), secs = Math.max(0, (now() - G.t0) / 1000 - G.a); G.phase = 'end'; hush(false); bare(); mine = null; if (opened() === 'shapes') shut(); eyes.hidden = true; wall.visible = false; pill.hidden = true;
    if (quit) { G = null; toast(quit, 4000); return; } const n = seeker() ? G.found.length * 8 : safe.includes(net.id) ? 10 : 3, paid = X.play.left('hunt', 12) ? n : 0; if (paid) { X.play.once('hunt', 12); earn(paid, 2); }
    if (!safe.length) sfx.good(); else sfx.love(); touch(); const next = G0.who.find((id, i, l) => i > l.indexOf(G0.seek)) || G0.who[0];
    sheet('hunt', safe.length ? safe.length > 1 ? 'The hiders win!' : safe[0] === net.id ? 'You win!' : `${nameOf(safe[0])} wins!` : seeker() ? 'You found everybody!' : `${nameOf(G0.seek)} found everybody!`, () => [h('p', safe.length ? `Time is up, and ${safe.map(nameOf).join(' and ').replace(/^You$/, 'you')} never got found.` : `It took ${clock(secs)}.`), paid ? h('p', `${paid} seeds for playing.`) : null,
      h('div.wrap', { style: { marginTop: '12px' } }, h('button.btn', { onclick: () => again(G0, next) }, next === net.id ? 'Again, I look' : `Again, ${nameOf(next)} looks`), h('button.btn.alt', { onclick: () => { shut(); G = null; } }, 'Done'))]);
  }
  function again(g, next) { if (playing()) return shut(); const who = g.who.filter(id => id === net.id || friends.get(id)?.name); if (who.length < 2) { shut(); return toast('Everybody else flew home'); } begin(who, who.includes(next) ? next : net.id, g.at, g.size, g.props); }
  function stop() { send({ s: 'stop' }); finish('You stopped the game'); }

  function msg(f, m) {
    if (m.k !== 'hs' && m.k !== 'ph' || typeof m.id !== 'string' || !f.name) return; const props = m.k === 'ph' ? 1 : 0;
    if (m.s === 'ask' && !playing() && !(ask?.mine && ask.id > m.id)) { ask = { id: m.id, from: f.id, until: now() + ms(24) }; sfx.love(); sheet('huntask', title(props) + '?', () => [h('p', { style: { fontSize: '19px' } }, `${f.name} wants to play ${title(props).toLowerCase()}. ${m.seek === net.id ? `You look first, and the others ${props ? 'turn into things' : 'hide'}.` : `${nameOf(m.seek)} looks first, and you ${props ? 'can turn into anything you see' : 'hide'}.`}`), h('div.wrap', h('button.btn', { onclick: () => { shut(); if (ask?.id !== m.id) return toast('That was a while ago. Ask them again!'); net.send({ k: m.k, s: 'yes', id: m.id, to: f.id }, { sure: true }); toast('Get ready!'); } }, 'Play!'), h('button.btn.alt', { onclick: () => { shut(); net.send({ k: m.k, s: 'no', id: m.id, to: f.id }, { sure: true }); } }, 'Not now'))]); }
    if ((m.s === 'yes' || m.s === 'no') && ask?.mine && ask.id === m.id && !ask[m.s].includes(f.id)) { ask[m.s].push(f.id); if (m.s === 'no') toast(`${f.name} can't play right now`); }
    if (m.s === 'go' && Array.isArray(m.who) && m.who.includes(net.id) && m.who.includes(m.seek) && Array.isArray(m.at) && !(playing() && (G.id === m.id || G.id < m.id && now() - G.t0 < 3000))) { const s = SIZES[m.size | 0]; if (!s || !m.at.every(Number.isFinite)) return; go({ props, id: m.id.slice(0, 8), who: m.who.slice(0, 12), seek: m.seek, at: m.at.slice(0, 2).map(v => clamp(v, -700, 2200)), size: m.size | 0, r: s[1], a: s[2], b: s[3] }); }
    if (!G || m.id !== G.id) return;
    if (m.s === 'be' && G.props && hiding(f.id) && !(m.v <= G.vers?.[f.id])) { (G.vers ||= {})[f.id] = +m.v || 0; const s = m.b && cleanSpec(m.b, folk); if (s) wear(f.id, s); else strip(f.id, true); }
    if (m.s === 'miss' && f.id === G.seek && m.c > G.miss) { G.miss = Math.min(99, m.c | 0); if (Array.isArray(m.p) && m.p.every(Number.isFinite) && !me.room === m.p[1] < 131) { const p = V3(...m.p); burst('puff', p, 6); if (hiding(net.id) && p.distanceTo(me.p) < 6) { toast('Phew, that was close!', 2500); sfx.land(); } } }
    if (m.s === 'found' && f.id === G.seek) spot(m.w); if (m.s === 'end' && f.id === G.seek) finish(); if (m.s === 'stop' && G.who.includes(f.id)) finish(`${f.name} stopped the game`);
  }
  function tick(dt, clock0) {
    if (ask) { const n = others().length; if (ask.mine && (ask.yes.length + ask.no.length >= n || now() > ask.until)) { const props = ask.props, yes = ask.yes.filter(id => friends.has(id)), no = canStart(); ask = null; if (!yes.length) toast('Nobody can play right now. If their game is old, a refresh helps', 4500); else if (no) toast(no); else begin([net.id, ...yes], pick.seek && yes.includes(pick.seek) ? pick.seek : net.id, [+me.p.x.toFixed(1), +me.p.z.toFixed(1)], pick.size, props); } else if (now() > ask.until) { ask = null; if (opened() === 'huntask') shut(); } }
    if (!playing()) return; if (G.props) showAll(dt, clock0); const t = (now() - G.t0) / 1000, s = seeker();
    if (G.who.some(id => id !== net.id && !friends.has(id))) { const gone = G.who.filter(id => id !== net.id && !friends.has(id)); G.who = G.who.filter(id => !gone.includes(id)); if (gone.includes(G.seek) || G.who.length < 2) return finish('The other player flew home, so the game is over'); if (!hidden().length) return finish(); }
    if (G.phase === 'hide') { const l = Math.ceil(G.a - t); if (l !== left) { left = l; if (l > 0 && l < 6) clue(() => tone(520, 520, .1, { v: .2 })); eyes.lastChild.textContent = Math.max(0, l); } eyes.hidden = !s; if (t >= G.a) { G.phase = 'seek'; eyes.hidden = true; clue(() => tone(700, 1100, .3, { v: .3 })); toast(s ? G.props ? 'Ready or not, here you come! Tap whatever looks odd' : 'Ready or not, here you come! Tap a bird when you see it' : `${nameOf(G.seek)} is looking now. Stay still!`, 4000); } }
    else {
      const l = G.b - (t - G.a); if (l <= 0) { if (s) { send({ s: 'end' }); return finish(); } if (l < -4) return finish(); }
      if (t - G.a > G.peep) { G.peep += G.props ? CALLS : PEEP; G.props ? calls(s) : peep(s); }
    }
    wall.visible = !me.room; pill.hidden = s && G.phase === 'hide'; const text = G.phase === 'hide' ? `Hide! ${clock(Math.max(0, G.a - t))}` : `${clock(Math.max(0, G.b - (t - G.a)))} · ${s ? `${hidden().length} to find` : hiding(net.id) ? 'You are hiding' : 'You were found'}`; if (words.textContent !== text) words.textContent = text;
  }
  // In prop hunt whoever hides sings out loud every few seconds: you hear on which side and how near, notes rise from the thing, and it shakes
  const near = f => (f.room || null) === (me.room || null), sideOf = f => { const v = cam.getWorldDirection(V3()), dx = f.p.x - me.p.x, dz = f.p.z - me.p.z, l = Math.hypot(dx, dz) * Math.hypot(v.x, v.z) || 1; return [(dz * v.x - dx * v.z) / l, (dx * v.x + dz * v.z) / l]; }; // how far to the right, how far ahead
  function calls(s) {
    for (const q of worn.values()) q.wig = now(); const g = G; if (!s) { if (hiding(net.id)) { clue(() => call(S.sp, .5)); me.sing = .8; if (!g.told) { g.told = 1; toast(`You sing every ${CALLS} seconds, so ${nameOf(g.seek)} can hear you`, 3500); } } return; }
    const l = hidden().map(id => friends.get(id)).filter(Boolean).sort((a, b) => near(b) - near(a) || a.p.distanceTo(me.p) - b.p.distanceTo(me.p)), sing = f => { if (G !== g || !hiding(f.id)) return 0; const here = near(f); return clue(() => call(f.sp, here ? clamp(1.7 - f.p.distanceTo(me.p) / 55, .4, 1.6) : .4), here ? clamp(sideOf(f)[0] * 1.2, -1, 1) : 0); };
    l.forEach((f, i) => { setTimeout(() => { const t = sing(f) || 0; if (G === g && hiding(f.id) && near(f) && f.p.distanceTo(me.p) < 30) { burst('note', X.headOf({ p: f.p, bird: { height: Math.min(worn.get(f.id)?.q?.h || 1, 5) } }), 5); } setTimeout(() => sing(f), t * 1000 + 180); }, i * 1500); });
    const f = l[0]; if (!f) return; const d = f.p.distanceTo(me.p), [x, z] = sideOf(f), R = f.room && X.play.roomAt(f.to); toast(`${l.length > 1 ? 'The nearest one' : f.name} is ${near(f) ? `${d < 10 ? 'very close' : d < 25 ? 'close by' : 'far away'}, ${z > .92 ? 'straight ahead' : z < -.8 ? 'behind you' : x > 0 ? 'to your right' : 'to your left'}` : R ? `indoors: ${R.name}` : 'outside'}`, 4000);
  }
  // Every half minute each hidden bird lets out a peep, so nobody searches for ever
  function peep(s) { if (!s) { if (hiding(net.id)) { call(S.sp, .5); me.sing = .8; toast('Oh no, you peeped!', 1800); } return; } const l = hidden().map(id => friends.get(id)).filter(Boolean), d = f => (f.room || null) !== (me.room || null) ? f.room ? 'indoors somewhere' : 'outside somewhere' : (x => x < 12 ? 'very close!' : x < 28 ? 'close by' : 'far away')(f.p.distanceTo(me.p)); l.forEach((f, i) => setTimeout(() => { call(f.sp, clamp(1.1 - f.p.distanceTo(me.p) / 80, .12, 1)); if ((f.room || null) === (me.room || null) && f.p.distanceTo(me.p) < 28) burst('note', X.headOf(f), 2); }, i * 700)); if (l.length) toast(`Peep! ${l.length > 1 ? 'The nearest bird' : 'A bird'} is ${d(l.sort((a, b) => a.p.distanceTo(me.p) - b.p.distanceTo(me.p))[0])}`, 3500); }

  return {
    setup, msg, tick, playing, seeker, hiding, get game() { return G; }, get asking() { return ask; },
    // Nothing gives a player away: no arrows, no name for the bird who looks, no pins on the map
    secret: id => playing() && G.who.includes(id), masked: id => playing() && seeker() && hiding(id), alone: () => playing() && hiding(net.id),
    get props() { return playing() && !!G.props; }, get shape() { return worn.get(net.id)?.q; }, become, worn,
    frozen: () => playing() && seeker() && G.phase === 'hide',
    keep(p) { if (!playing() || me.room) return; const dx = p.x - G.at[0], dz = p.z - G.at[1], d = Math.hypot(dx, dz); if (d > G.r) { p.x = G.at[0] + dx / d * G.r; p.z = G.at[1] + dz / d * G.r; if (now() > G.say) { G.say = now() + 6000; toast('That is the edge of the circle', 1800); } } },
    acts(add) { if (!playing()) return; if (G.props) { if (hiding(net.id)) { add('Surprise me', () => become(P.surprise()), 1); add('Shapes', shapes, 2); if (mine) add('Be a bird', () => become(null), 3); } return; } for (const f of friends.values()) if (canSee(f) && f.p.distanceTo(me.p) < REACH) add(`Found ${f.name}!`, () => found(f.id), -1); },
    // A tap on a hidden bird counts from a little farther away
    tapped(at, x, y) { if (!playing()) return false; if (G.props) { if (seeker()) return G.phase === 'seek' && poke(at, x, y); if (!hiding(net.id)) return false; const s = P.tapped(x, y); if (s) become(s); else toast('Nothing to copy there', 1500); return true; } if (!seeker()) return false; for (const f of friends.values()) if (canSee(f) && f.p.distanceTo(me.p) < 14) { const q = at(f.p.x, f.p.y + f.bird.height * .5, f.p.z); if (q && Math.hypot(q[0] - x, q[1] - y) < 34) { found(f.id); return true; } } return false; },
    left() { if (playing()) finish('You left the flock, so the game is over'); ask = null; },
  };
}
