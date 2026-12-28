// The living neighbors. Their minds are on a little private server (see server/README.md). This is the game's end of the line:
// where they are and what they do, what they say, talking with them, wishes, and the story of the islands.
// Without a server, or without a flock it knows, everything here stays quiet and the neighbors are as they always were.
import { THREE, Mesher, G, SOFT, stick, clamp, damp, angle, hash, drop, smooth } from './kit.js';
import { shove, SOLIDS } from './isles.js';
import { inPark, PARK_MID } from './park.js';
import { ROOMS, ROOM_Y } from './more.js';
import { keepIn } from './rooms.js';
import { inHawaii } from './hiland.js';
import { h, $, sheet, shut, refresh, opened, toast, told } from './ui.js';
import { call, sfx } from './audio.js';
import { makeMade } from './made.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const ALIVE = ['rio', 'dot', 'kip', 'atlas', 'inky', 'zip', 'cog', 'tansy'];
const WHY = { slow: 'One thing at a time. Try again in a minute.', spent: 'is all talked out. The money for Claude is used up for today, and starts fresh tomorrow.', key: 'cannot be reached. The key on the server does not work.', empty: 'cannot be reached. The Claude account on the server is out of credit.', busy: 'did not catch that. Try again in a moment.', lost: 'got distracted. Try saying it another way.', off: 'cannot be reached. The server has no key yet.', gone: 'did not hear you. The line is down for a moment.' };

export function makeTown(X) {
  const { S, me, scene, world, friends, folk, ground, floor, burst, headOf, play } = X, who = ALIVE.map(id => folk.find(f => f.id === id)).filter(Boolean), by = new Map(who.map(f => [f.id, f])), chat = new Map();
  let url = null, ws = null, on = false, off = 0, wait = 3, next = 0, lost = 0, tale = [], purse = null, names = new Map(), dreams = [], sentAt = 0, last = '', hush = 0, fresh = false; const now = () => Date.now() + off, send = o => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
  const made = makeMade({ ...X, get clock() { return X.clock; }, send, now, busy: () => !!(me.shot || me.trip || me.rail || X.playing()), bubble: (id, t) => X.say(id, t, 4) });
  for (const f of who) f.was = { p: f.p.clone(), yaw: f.yaw, in: f.in };

  // ---------- the line to the server ----------
  fetch('town.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(o => { const t = X.test && new URLSearchParams(location.search).get('town'); url = t || (/^https:\/\/[\w.-]+$/.test(o?.url || '') ? o.url.replace(/^http/, 'ws') : null); }).catch(() => { });
  async function dial() {
    const code = S.code; if (!url || !code || ws) return; const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('featherwick-town/1/' + code)); if (ws) return; let k; try { k = ws = new WebSocket(url + '/town', ['featherwick', hex(d)]); } catch { ws = null; return; } let open = false; k.code = code;
    k.onopen = () => { open = true; wait = 3; last = here(); send({ t: 'hi', id: S.pid, name: S.name, sp: X.species(S.sp), ...spotNow() }); }; k.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } hear[m?.t]?.(m); };
    k.onclose = () => { if (ws !== k) return; ws = null; lost = Date.now(); next = Date.now() + wait * 1000; wait = Math.min(open ? 60 : 600, wait * (open ? 2 : 4)); for (const c of chat.values()) if (c.busy) { c.busy = 0; c.lines.push([2, 'gone']); } paint(); };
  }
  function hang() { const k = ws; ws = null; try { k?.close(); } catch { } } // Nobody is looking, so nobody needs to think
  document.addEventListener('visibilitychange', () => { clearTimeout(hush); if (document.hidden) hush = setTimeout(() => { hang(); lost = Date.now(); }, 25e3); else next = 0; });
  const spotNow = () => { const R = me.room && ROOMS.find(r => r.id === me.room); return R ? { x: R.door[0], z: R.door[1], room: R.id } : { x: +me.p.x.toFixed(1), z: +me.p.z.toFixed(1), room: me.room ? 'nest' : '' }; }, here = () => { const p = spotNow(); return `${Math.round(p.x / 3)},${Math.round(p.z / 3)},${p.room}`; };
  const hear = {
    town(m) { off = m.now - Date.now(); on = true; fresh = true; for (const id in m.who) if (by.has(id)) place(by.get(id), m.who[id], true); made.reset(); for (const [id, k, v] of m.shared || []) made.saved(id, k, v, true); for (const o of m.things || []) made.set(o); made.wears(m.wear || {}); dreams = m.dreams || []; tale = m.tale || []; purse = m.purse; setTimeout(() => { fresh = false; }, 500); redraw(); },
    who(m) { names = new Map((m.players || []).map(p => [p.id, p.name])); }, go(m) { const f = by.get(m.id); if (f) place(f, m.at); }, said(m) { const f = by.get(m.id); if (!f) return; f.facing = m.to ? by.get(m.to) : null; X.say(m.id, m.text, clamp(2.6 + m.text.length * .055, 3.5, 11)); if (near(f, 20)) { f.sing = .7; call(f.sp, .25); } },
    reply(m) { const f = by.get(m.id), c = talkOf(m.id); c.busy = 0; c.lines.push(m.text ? [0, m.text] : [2, m.why]); if (f && m.text) { call(f.sp, .6); f.sing = .8; if (opened() !== 'talk') X.say(m.id, m.text, 7); } paint(); }, talk(m) { const c = talkOf(m.id); if (!c.lines.length) c.lines = m.lines || []; paint(); },
    thing(m) { made.set(m.o); const f = by.get(m.o.npc), mine = m.for && m.for === S.pid; if (m.fresh && f) { X.say(f.id, m.line, 7); if (mine) { talkOf(f.id).lines.push([0, m.line]); toast(m.o.kind === 'hat' ? `${m.o.name} is ready. Put it on in your journal, under Wishes` : `${m.o.name} is ready`, 4000); sfx.good(); paint(); } if (made.up.get(m.o.id) || m.o.x != null && near({ p: V3(m.o.x, me.p.y, m.o.z) }, 60)) burst('star', V3(m.o.x, Math.max(0, ground(m.o.x, m.o.z)) + 1.5, m.o.z), 14, { spread: 3 }); } if (m.o.state === 'failed' && mine && f) { talkOf(f.id).lines.push([0, m.line || 'I tried, and it fell apart in my wings. Tell me again, maybe a bit simpler?']); paint(); } redraw(); },
    try(m) { made.test(m.o); }, saved(m) { made.saved(m.id, m.k, m.v); }, wear(m) { made.wears(m.wear || {}); redraw(); }, tale(m) { tale.push(...(m.tale || [])); if (tale.length > 120) tale.splice(0, tale.length - 120); redraw(); }, dreams(m) { dreams = m.dreams || []; redraw(); }, purse(m) { purse = m.purse; redraw(); },
  };
  const near = (f, d) => f.p.distanceTo(me.p) < d, redraw = () => { if (opened() === 'journal' && !fresh) refresh(); };
  told(text => { if (on && /^(You|Your)\b/.test(text)) send({ t: 'did', what: `the news about them is "${text}"` }); }); // what you did lately, so that neighbors close by can bring it up

  // ---------- where they are ----------
  function place(f, at, first) { f.at2 = at; f.live = true; f.home = null; if (first) f.p.y = -99; f.water = undefined; prop(f, null); }
  function rest(f) { f.live = false; f.away = 0; f.in = f.was.in; f.show = undefined; f.sk = null; f.b.doze = 0; prop(f, null); f.p.copy(f.was.p); f.yaw = f.was.yaw; f.b.root.position.copy(f.p); f.b.root.rotation.set(0, f.yaw, 0); tagAt(f); }
  const tagAt = f => f.tag.position.set(f.p.x, f.p.y + f.b.height + .55, f.p.z);
  function prop(f, k) { // a book, or a fishing rod
    if ((f.prop?.k || null) === k) return; if (f.prop) drop(f.prop.g); f.prop = null; if (!k) return; const m = new Mesher(), g = new THREE.Group(); if (k === 'book') { for (const s of [-1, 1]) { m.add(G.box, '#ffffff', { at: [s * .15, .3, .62], rot: [-.5, 0, s * .22], s: [.3, .03, .36] }); m.add(G.box, f.id === 'inky' ? '#8a63f0' : '#ff7fa8', { at: [s * .155, .275, .62], rot: [-.5, 0, s * .22], s: [.34, .03, .4] }); } } else { stick(m, [.3, .3, .3], [.35, 1.7, 1.9], .025, '#8d5c33', G.tube); stick(m, [.35, 1.7, 1.9], [.35, -.6, 2.3], .008, '#ffffff', G.tube); m.add(G.small, '#ff5470', { at: [.35, -.5, 2.28], s: .07 }); }
    g.add(m.mesh(SOFT)); scene.add(g); f.prop = { k, g };
  }
  const top = (x, z, y) => Math.max(0, floor(x, z, y ?? ground(x, z) + .8));
  const clear = p => { p.y = Math.max(ground(p.x, p.z), 0); for (let i = 0; i < 3; i++) shove(p); for (const [x, z, r] of world.trunks) { const d = Math.hypot(p.x - x, p.z - z); if (d < r + .5) { p.x = x + (p.x - x) / (d || 1) * (r + .6); p.z = z + (p.z - z) / (d || 1) * (r + .6); } } return p; };
  function shore(f, x, z, want) { // the closest water to stand by (want 0) or to paddle in (want 1)
    if (f.water !== undefined) return f.water; for (let d = 0; d < 46; d += 1.5) for (let i = 0; i < 16; i++) { const a = i * .3927 + d, X1 = x + Math.cos(a) * d, Z1 = z + Math.sin(a) * d, g = ground(X1, Z1); if (want ? g < -.6 && g > -9 : g > .05 && g < .9 && ground(X1 + Math.cos(a) * 2, Z1 + Math.sin(a) * 2) < -.2) return f.water = { x: X1, z: Z1, a }; } return f.water = null;
  }
  // A slow walk that looks the same on every phone: every few seconds a new spot close by, picked by the clock
  function roam(f, cx, cz, r, every, t) { const T = t / 1000 / every + f.at2.n * .37, i = Math.floor(T), at = j => { const a = hash(f.at2.n, j) * 6.283, d = Math.sqrt(hash(j, f.at2.n + 7)) * r; return [cx + Math.cos(a) * d, cz + Math.sin(a) * d]; }, [ax, az] = at(i), [bx, bz] = at(i + 1), k = smooth(.15, .7, T - i); return [ax + (bx - ax) * k, az + (bz - az) * k]; }
  function skate(f, t, dt) { // rounds and eights, with a small jump now and then
    const a = f.at2, park = a.place === 'skatepark', cx = park ? PARK_MID?.[0] ?? a.to[0] : a.to[0], cz = park ? PARK_MID?.[1] ?? a.to[1] : a.to[1], R = park ? 9 : 4.6, s = t / 1000 * (park ? .62 : .8) + a.n * 1.7, p = clear(V3(cx + Math.sin(s) * R, 0, cz + Math.sin(s * 2) * R * .55)), hop = Math.max(0, Math.sin(s * 1.5 + a.n)) ** 12 * 1.1, g = ground(p.x, p.z), e = .4, up = V3(ground(p.x - e, p.z) - ground(p.x + e, p.z), 2 * e, ground(p.x, p.z - e) - ground(p.x, p.z + e)).normalize();
    f.sk ||= { b: a.n % 4, w: a.n % 2 ? 1 : 0, up: V3(0, 1, 0), to: V3(0, 1, 0), face: 0, faceTo: 0, duck: 0, side: 0, sideTo: 0, lean: 0, leanTo: 0, flip: null, fell: 0 }; f.sk.to.copy(up); f.sk.air = hop > .1; f.sk.leanTo = clamp(Math.cos(s) * .2, -.3, .3); return [p.x, Math.max(0, g) + hop, p.z];
  }
  function tick(dt) {
    const t = now(); if (!on) { if (url && S.code && !ws && Date.now() > next && !document.hidden) { next = Date.now() + 15e3; dial(); } return; }
    if (ws && ws.code !== S.code) { hang(); lost = 0; } if (!ws) { if (!document.hidden && S.code && Date.now() > next) { next = Date.now() + 15e3; dial(); } if (Date.now() - lost > 90e3 || !S.code) { on = false; for (const f of who) rest(f); made.reset(); return; } }
    if (Date.now() - sentAt > 4000 && ws) { const k = here(); if (k !== last) { last = k; sentAt = Date.now(); send({ t: 'at', name: S.name, ...spotNow() }); } }
    for (const f of who) if (f.live && f !== play.pal) move(f, f.at2, t, dt); made.tick(dt);
  }
  function move(f, a, t, dt) {
    const was = f.p.clone(), P = f.p, going = t < a.t1; let yaw = null, mode = 'walk', soft = 6; f.act = a.act; f.lie = 0; f.show = undefined; let sk = false, pr = null, doze = 0; f.away = 0;
    if (a.follow) {
      const mine = a.follow === S.pid, o = mine ? me : [...friends.values()].find(q => q.pid === a.follow); f.in = o ? o.room || null : 'nowhere'; if (o) { const d = V3(o.p.x - Math.sin(o.yaw) * 1.5 + Math.cos(o.yaw) * .9 - P.x, 0, o.p.z - Math.cos(o.yaw) * 1.5 - Math.sin(o.yaw) * .9 - P.z), L = Math.hypot(d.x, d.z); if (L > 50 || Math.abs(P.y - o.p.y) > 50) P.copy(o.p); else if (L > .5) { const v = Math.min(L, Math.max(5, L * 2.6) * dt); P.x += d.x / L * v; P.z += d.z / L * v; } const R = o.room && ROOMS.find(r => r.id === o.room), g = o.p.y > 131 ? ROOM_Y : top(P.x, P.z, o.p.y + .5); if (R) keepIn(play.room || R, P); const high = o.p.y - g > 1.2; P.y += ((high ? o.p.y + .2 : g) - P.y) * damp(high ? 4 : 9, dt); mode = P.y - g > .5 ? 'fly' : 'walk'; if (L < 1.2) yaw = Math.atan2(o.p.x - P.x, o.p.z - P.z); }
    } else if (going) { // on the way
      f.in = null; const k = (t - a.t0) / Math.max(1, a.t1 - a.t0), [ax, az] = a.from, [bx, bz] = a.to, left = (a.t1 - t) / 1000, gone = (t - a.t0) / 1000; let x, z, y;
      if (a.far) { const dir = Math.atan2(bx - ax, bz - az), fly = 26; if (gone < 4) { x = ax + Math.sin(dir) * gone * gone * 2; z = az + Math.cos(dir) * gone * gone * 2; y = top(ax, az) + gone * gone * 1.4; } else if (left < 5) { const b = left / 5; x = bx - Math.sin(dir) * fly * b; z = bz - Math.cos(dir) * fly * b; y = Math.max(top(bx, bz), top(x, z)) + 16 * b * b; } else { f.away = 1; P.set(bx, -99, bz); return; } yaw = dir; mode = 'fly'; }
      else { x = ax + (bx - ax) * k; z = az + (bz - az) * k; const d = Math.hypot(bx - ax, bz - az); yaw = Math.atan2(bx - ax, bz - az); if (d > 12) { mode = 'fly'; const g0 = top(ax, az), g1 = top(bx, bz), r = Math.sin(Math.PI * k); y = Math.max(g0 + (g1 - g0) * k + r * Math.min(12, 3 + d * .1), top(x, z, ground(x, z) + 32) + Math.min(1.6, r * 6)); mode = y - top(x, z) > .3 ? 'fly' : 'walk'; } else { const q = clear(V3(x, 0, z)); x = q.x; z = q.z; y = top(x, z); } }
      if (P.y < -50 || P.distanceTo(V3(x, y, z)) > 40) P.set(x, y, z); else P.lerp(V3(x, y, z), damp(10, dt));
    } else {
      let [x, z] = a.to, y; const R = a.room && ROOMS.find(r => r.id === a.room); f.in = a.room || null; let still = a.act;
      if (R) { const q = V3(R.x + ((a.n % 4) - 1.5) * 1.5, ROOM_Y, R.z + (a.n > 3 ? 1.6 : .2)); if (me.room === a.room && play.room) keepIn(play.room, q); x = q.x; z = q.z; y = ROOM_Y; if (still === 'stroll' || still === 'work') { const [rx, rz] = roam(f, x, z, 1.3, 7, t); x = rx; z = rz; } }
      else if (still === 'skate') { sk = true; [x, y, z] = skate(f, t, dt); soft = 30; }
      else if (still === 'swim') { const s = shore(f, x, z, 1); if (s) { const [rx, rz] = roam(f, s.x + Math.cos(s.a) * 2, s.z + Math.sin(s.a) * 2, 2.6, 8, t); if (ground(rx, rz) < -.3) { x = rx; z = rz; } else { x = s.x; z = s.z; } y = 0; mode = 'swim'; } }
      else if (still === 'fish') { const s = shore(f, x, z, 0); if (s) { x = s.x; z = s.z; yaw = Math.atan2(Math.cos(s.a), Math.sin(s.a)); pr = 'rod'; } }
      else if (still === 'sunbathe') { const s = shore(f, x, z, 0); if (s) { x = s.x - Math.cos(s.a) * 2 + (a.n % 3 - 1) * 1.7; z = s.z - Math.sin(s.a) * 2; } }
      else if (['stroll', 'garden', 'work'].includes(still)) [x, z] = roam(f, x, z, still === 'stroll' ? 4 : 2.2, still === 'stroll' ? 8 : 6, t); else if (still === 'dance') [x, z] = roam(f, x, z, .8, 4, t);
      if (y == null) { const q = clear(V3(x, 0, z)); x = q.x; z = q.z; y = top(x, z); } if (P.y < -50 || P.distanceTo(V3(x, y, z)) > 12) P.set(x, y, z); else P.lerp(V3(x, y, z), damp(sk ? 24 : 5, dt));
      const v = Math.hypot(P.x - was.x, P.z - was.z) / Math.max(dt, .001), calm = v < .35; if (mode === 'walk' && calm && !sk) { if (still === 'sit' || still === 'read' || still === 'write' || still === 'nap') mode = 'sit'; if (still === 'read' || still === 'write') pr = 'book'; if (still === 'nap') doze = 1; if (still === 'sunbathe') f.lie = 1; if (still === 'dance') f.show = 1 + (a.n + Math.floor(t / 14000)) % 5; if (still === 'sing' && Math.floor(t / 1000) % 6 === a.n % 6) { if (!f.sang) { f.sang = 1; f.sing = 1.2; if (near(f, 24) && (f.in || null) === (me.room || null)) { call(f.sp, .3); burst('note', headOf(f), 3); } } } else f.sang = 0; }
      const mate = f.facing && f.facing.p.distanceTo(P) < 14 ? f.facing : a.with && by.get(a.with)?.p.distanceTo(P) < 14 ? by.get(a.with) : null; if (calm && yaw == null && !f.lie && !sk) { if (chatting === f.id && opened() === 'talk' || near(f, 3.6) && !mate) yaw = Math.atan2(me.p.x - P.x, me.p.z - P.z); else if (mate) yaw = Math.atan2(mate.p.x - P.x, mate.p.z - P.z); }
    }
    if (!sk && f.sk) f.sk = null; prop(f, pr); f.b.doze += (doze - f.b.doze) * damp(3, dt); const dx = P.x - was.x, dz = P.z - was.z, v = Math.hypot(dx, dz) / Math.max(dt, .001); f.v += ((v < 60 ? v : 0) - f.v) * damp(9, dt); if (yaw == null && v > .4) yaw = Math.atan2(dx, dz); if (yaw != null) f.yaw += angle(yaw - f.yaw) * damp(sk ? 14 : soft, dt); f.mode = mode; tagAt(f);
    if (f.prop) { f.prop.g.position.copy(P); f.prop.g.rotation.y = f.yaw; f.prop.g.visible = f.b.root.visible; }
  }
  // Called for every one of them that is in sight, instead of the usual way to draw a neighbor
  function pose(f, t, dt, beat) { const r = f.b.root; if (!f.sk) { r.position.copy(f.p); r.rotation.set(0, f.yaw, 0); } const dance = f.mode === 'walk' && f.v < 1 && !f.lie && !f.sk ? f.show ?? f.dance : 0; f.b.pose({ mode: f.sk ? 'walk' : f.mode, speed: f.sk ? 0 : f.mode === 'fly' ? 6 : f.v > .3 ? f.v : 0, vy: 0, flap: f.mode === 'fly', dance, sing: f.sing, lie: f.lie }, dance ? beat : t + f.p.x, dt); }

  // ---------- talking ----------
  let chatting = ''; const talkOf = id => { if (!chat.has(id)) chat.set(id, { lines: [], busy: 0 }); return chat.get(id); }; let log = null;
  const bubble = (f, [who, s]) => h(who === 1 ? 'p.mine' : who === 2 ? 'p.sys' : 'p.their', who === 2 ? s === 'slow' ? WHY.slow : `${f.name} ${WHY[s] || WHY.busy}` : s);
  function paint() { const f = by.get(chatting); if (!f || !log || opened() !== 'talk') return; const c = talkOf(f.id); log.replaceChildren(...c.lines.slice(-14).map(l => bubble(f, l)), ...(c.busy ? [h('p.their.wait', { ariaLabel: `${f.name} is thinking` }, h('i'), h('i'), h('i'))] : [])); log.scrollTop = 1e6; const b = $('body'); if (b.contains(document.activeElement)) requestAnimationFrame(() => log.parentElement.scrollIntoView({ block: 'end' })); }
  function box(f) { // goes into the page that opens when you tap Talk (main.js)
    chatting = f.id; const c = talkOf(f.id); if (!c.asked) { c.asked = 1; send({ t: 'open', to: f.id }); } log = h('div.log', { ariaLive: 'polite' });
    const input = h('input', { type: 'text', maxLength: 500, placeholder: `Say something to ${f.name}`, autocomplete: 'off', enterKeyHint: 'send', ariaLabel: `Say something to ${f.name}` }), say = () => { const s = input.value.trim(); if (!s || c.busy) return; input.value = ''; c.lines.push([1, s]); if (!ws) c.lines.push([2, 'gone']); else { c.busy = Date.now(); send({ t: 'say', to: f.id, text: s }); setTimeout(() => { if (c.busy && Date.now() - c.busy > 88e3) { c.busy = 0; c.lines.push([2, 'busy']); paint(); } }, 9e4); } me.sing = .6; sfx.tap(); paint(); };
    input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); say(); } }; requestAnimationFrame(paint); return h('div.chat', log, h('div.say2', input, h('button.btn.small', { onpointerdown: e => e.preventDefault(), onclick: say }, 'Say')));
  }
  if (window.visualViewport) { const fit = () => { const v = visualViewport, k = Math.max(0, innerHeight - v.height - v.offsetTop); document.documentElement.style.setProperty('--kb', (k > 90 ? k : 0) + 'px'); document.body.classList.toggle('typing', k > 90); }; visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }

  // ---------- the journal ----------
  const ago = t => { const m = (now() - t) / 6e4; return m < 2 ? 'just now' : m < 90 ? `${Math.round(m)} minutes ago` : m < 2160 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`; };
  function story() { const ch = tale.filter(t => t.kind === 'chapter').slice().reverse(), l = tale.filter(t => t.kind === 'line').slice(-25).reverse(); return [h('p.dim', 'What the neighbors get up to, with or without you. Inky writes it down.'), ch.map((c, i) => h('details.chapter', { open: i === 0 }, h('summary', c.title, h('small', ago(c.t))), String(c.text).split(/\n\s*\n/).map(p => h('p', p)))), l.length > 0 && h('h3', 'Lately'), h('div.lately', l.map(t => h('p', t.text))), !l.length && !ch.length && h('p', 'Nothing has been written yet. Give them a little time.')]; }
  let counted = 0; function wishes() {
    if (Date.now() - counted > 2e4) { counted = Date.now(); send({ t: 'purse' }); }
    const all = [...made.all.values()].reverse(), mine = made.wear[S.pid], act = (o, t, f, alt = '.alt') => h('button.btn.small' + alt, { onclick: () => { sfx.tap(); f(o); } }, t), row = o => {
      const m = made.all.get(o.id), f = by.get(o.npc), said = o.by === f?.name ? `Made by ${o.by}` : `${o.by} wished for it, ${f?.name || 'a neighbor'} made it`; if (o.state === 'making') return h('div.row', h('div', `Something is in the works`, h('small', `${said.replace(' made it', ' is making it')}: ${o.want}`)));
      return h('div.row.wish', h('div', o.name, h('small', `${o.note} ${said}.${o.off ? ' Its program broke, so it only stands there now. Ask for a change to mend it.' : ''}${o.state === 'down' ? ' Taken down.' : ''}`)), h('div.wrap', o.state === 'live' && o.kind === 'hat' && act(o, mine === o.id ? 'Take off' : 'Wear', () => send({ t: 'wear', id: mine === o.id ? '' : o.id }), ''), o.state === 'live' && o.kind !== 'hat' && inHawaii(o.x) === inHawaii(me.p.x) && act(o, 'Show me', () => { shut(); X.lead(o.name, V3(o.x, Math.max(0, ground(o.x, o.z)) + (o.height || 0) + 3, o.z)); }, ''), o.olds > 0 && act(o, 'Undo last change', () => send({ t: 'undo', id: o.id })), act(o, o.state === 'down' ? 'Put back' : 'Take down', () => send({ t: 'put', id: o.id, down: o.state === 'down' ? 0 : 1 }))));
    };
    return [h('p.dim', 'Tell one of these neighbors what you wish existed: a building, a ride, a game, a hat, anything. They will make it.'), h('p.dim', who.map(f => f.name).join(', ')), all.length ? all.map(row) : h('p', 'Nothing has been wished for yet.'), dreams.length > 0 && h('h3', 'For another day'), dreams.slice().reverse().map(d => h('div.row', h('div', d.want, h('small', `${d.by}, ${ago(d.t)}`)))), purse && h('p.dim', { style: { marginTop: '14px' } }, h('small', `Claude has used $${purse.today.toFixed(2)} of today's $${purse.day}, and $${purse.month.toFixed(2)} this month.`))];
  }
  return { tick, pose, box, story, wishes, made, who: id => by.get(id) && !by.get(id).away && near(by.get(id), 45) ? { ...by.get(id), room: by.get(id).in || null } : made.who(id), get on() { return on; }, talks: f => on && f.live, by, hear, send, get purse() { return purse; } };
}
