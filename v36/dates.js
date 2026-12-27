// Things two birds do together: a picnic, a snuggle, a duet and a photo
import { THREE, clamp, angle, damp } from './kit.js';
import { h, sheet, shut, toast } from './ui.js';
import { sfx, call } from './audio.js';
import { edible, nameOfThing } from './placed.js';
import * as games from './games.js';

export const PICTURE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,26000}$/;
const PICNIC = { x: 60, z: -100 }, id6 = () => Math.random().toString(36).slice(2, 8), V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function makeDates(X) {
  const { S, me, scene, net, friends, play, out, burst, earn, touch, gl, ground } = X; const now = () => Date.now(), clock = () => X.clock, landed = o => o.mode === 'perch' || o.mode === 'walk' && (o === me ? Math.hypot(me.v.x, me.v.z) : o.speed) < .5;
  const near = (f, d) => f.name && (f.room || null) === (me.room || null) && f.p.distanceTo(me.p) < d;

  // ---------- picnic ----------
  const shared = new Map(), on = (o, b) => Math.hypot(o.p.x - b.x, o.p.z - b.z) < 3.1 && Math.abs(o.p.y - b.y) < 2.5;
  function blanket() { const l = [...out.live.values()].filter(o => o.p.k === 'h:cloth').map(o => o.p); if (!me.room) l.push({ ...PICNIC, y: ground(PICNIC.x, PICNIC.z) }); return l.find(b => on(me, b)); }
  const basket = f => sheet('picnic', `A picnic with ${f.name}`, () => { const l = out.foods(); return [h('p', `Put something out for ${f.name}. When you have both tasted what the other one brought, you get a little treat.`), l.length ? h('div.wrap', l.map(k => h('button.btn.small', { onclick: () => { shut(); serve(k); } }, nameOfThing(k), h('small', ` ${out.count(k)}`)))) : h('p', 'You have no food with you. Pick some berries or seeds, or bake something in an oven and save it.')]; });
  function serve(k) { const b = blanket(); if (!b) return toast('Hop back on the blanket first'); const a = Math.atan2(me.p.x - b.x, me.p.z - b.z) + (Math.random() - .5) * 1.6, d = .5 + Math.random() * .7; if (out.serve(k, b.x + Math.sin(a) * d, b.z + Math.cos(a) * d, b.y)) sfx.land(); }
  function tasted(f, what) { // both of you have had something the other one brought
    const s = shared.get(f.pid) || {}; s[what] = now(); shared.set(f.pid, s); const b = blanket(); if (!b || !on(f, b) || !(now() - s.ate < 6e5 && now() - s.fed < 6e5)) return; shared.delete(f.pid);
    for (const o of [me, f]) burst('heart', X.headOf(o), 12); burst('star', V3(b.x, b.y + 1, b.z), 16); sfx.love(); setTimeout(sfx.good, 350); if (play.once('picnic' + f.pid)) { earn(8, 1); toast(`A lovely picnic with ${f.name}! 8 seeds, just for doing it together`, 5000); } else toast(`Another lovely picnic with ${f.name}!`, 4000); touch();
  }

  // ---------- snuggle ----------
  let heartT = 0, snugT = 0; const cosy = f => { if (!landed(me) || !landed(f)) return false; if (me.mode === 'perch' && f.mode === 'perch') return true; const b = blanket(); return !!b && on(f, b); };
  function snuggle(f) {
    const rx = Math.cos(f.yaw), rz = -Math.sin(f.yaw), side = (me.p.x - f.p.x) * rx + (me.p.z - f.p.z) * rz < 0 ? -1 : 1, d = .4 * (me.bird.scale + f.bird.scale); me.perch = { x: f.p.x + rx * side * d, y: f.p.y, z: f.p.z + rz * side * d, yaw: f.yaw, move: 1 }; me.goal = null; me.mode = 'perch'; me.p.set(me.perch.x, me.perch.y, me.perch.z); me.v.set(0, 0, 0); me.dance = 0; me.wantYaw = f.yaw; me.snug = f.id; snugT = 0;
    net.send({ k: 'snug', to: f.id }, { sure: true }); burst('heart', X.headOf(me), 6); sfx.love();
  }
  // How far a bird leans over, towards whoever it is snuggling with
  function lean(o) {
    if (!(o === me ? me.snug : o.snugOn)) return 0; let b = null, d0 = 2; for (const q of [me, ...friends.values()]) if (q !== o && q.name !== '') { const d = q.p.distanceTo(o.p); if (d < d0) { d0 = d; b = q; } } if (!b) return 0; return ((b.p.x - o.p.x) * Math.cos(o.yaw) - (b.p.z - o.p.z) * Math.sin(o.yaw)) > 0 ? -.2 : .2;
  }

  // ---------- duet ----------
  let ask = null, song = null;
  const invite = f => { net.send({ k: 'duet', to: f.id }, { sure: true }); ask = { out: f.id, t: clock() + 25 }; toast(`You asked ${f.name} to sing with you`, 3500); };
  function start(f, first) { ask = null; shut(); song = { f: f.id }; song.g = games.duet(f.name, first, { sing: n => { net.send({ k: 'dnote', to: f.id, v: n }, { sure: true }); me.sing = .5; }, heard: () => { f.sing = .5; burst('note', X.headOf(f), 1); }, both: () => { me.sing = f.sing = .4; burst('note', X.headOf(me), 1); burst('note', X.headOf(f), 1); },
    done: notes => { song = null; S.song = { n: f.name, l: notes }; burst('heart', X.headOf(me), 10); burst('star', X.headOf(f), 10); if (play.once('duet' + f.pid)) { earn(6, 1); toast(`What a song! 6 seeds. Any music box will play your duet with ${f.name} now`, 5500); } else toast(`Your new duet with ${f.name} is in the music box`, 4000); touch(); }, quit: () => { if (song) { song = null; net.send({ k: 'dend', to: f.id }, { sure: true }); } } }); }
  play.DO.song = () => { const l = S.song?.l || [0, 2, 4, 2, 5, 4, 2, 0]; toast(S.song ? `Your duet with ${S.song.n}` : 'A pretty tune. Sing a duet with a friend and it will play that instead', 3500); games.tune(l, () => burst('note', X.headOf(me), 1)); };

  // ---------- photo ----------
  const pcam = new THREE.PerspectiveCamera(50, 1, .1, 400), W = 288, H = 216; let shot = null; const asked = new Map(), album = new Map();
  play.DO.photo = u => { if (shot || !u) return; const p = u[4], a = p.r * Math.PI / 4, c = [p.x, p.y, p.z, a].map(v => +v.toFixed(2)); net.send({ k: 'snap', c }, { sure: true }); snap(c, 'You'); };
  function snap(c, by) { if (shot) return; shot = { c, t: 4 }; toast(by === 'You' ? 'Say cheese! Hop close, or strike a pose' : `${by} is taking a photo. Strike a pose!`, 2500); }
  const flash = document.createElement('div'); Object.assign(flash.style, { position: 'absolute', inset: 0, background: '#fff', opacity: 0, pointerEvents: 'none', transition: 'opacity .7s', zIndex: 5 }); document.getElementById('view').after(flash);
  function click() {
    const [x, y, z, a] = shot.c, w = gl.domElement.width, ht = gl.domElement.height, asp = w / ht, hide = []; shot = null; pcam.aspect = asp; const half = Math.tan(29 * Math.PI / 180); pcam.fov = 2 * Math.atan(asp < W / H ? half / asp : half * H / W) * 180 / Math.PI; pcam.position.set(x + Math.sin(a) * .3, y + 1.5, z + Math.cos(a) * .3); pcam.lookAt(x + Math.sin(a) * 3.4, y + .85, z + Math.cos(a) * 3.4); pcam.updateProjectionMatrix(); pcam.updateMatrixWorld();
    const who = [...friends.values()].filter(f => near(f, 9) && Math.hypot(f.p.x - x - Math.sin(a) * 3, f.p.z - z - Math.cos(a) * 3) < 3.6).map(f => f.name); scene.traverse(o => { if ((o.isSprite || o === X.target) && o.visible) { o.visible = false; hide.push(o); } });
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cw = asp < W / H ? w : ht * W / H, ch = cw * H / W; X.draw(pcam); cv.getContext('2d').drawImage(gl.domElement, (w - cw) / 2, (ht - ch) / 2, cw, ch, 0, 0, W, H); for (const o of hide) o.visible = true;
    const img = cv.toDataURL('image/jpeg', .72); flash.style.transition = 'none'; flash.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { flash.style.transition = 'opacity .7s'; flash.style.opacity = 0; })); sfx.tap(); if (!PICTURE.test(img)) return toast('That one came out blurry. Try again');
    const p = { id: id6(), img, who, d: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) }, used = new Set(S.placed.map(q => q.k)); S.photos.push(p); while (S.photos.length > 10) { const i = S.photos.findIndex(q => !used.has('p:' + q.id)); S.photos.splice(i < 0 ? 0 : i, 1); }
    if (who.length && play.once('photo')) earn(4, 1); touch(); setTimeout(() => view(p), 650);
  }
  const caption = p => (p.who.length ? `With ${p.who.join(' and ')}, ` : '') + p.d, frame = p => h('img', { src: p.img, alt: caption(p), style: { width: '100%', maxWidth: '380px', display: 'block', border: '8px solid #fff', borderRadius: '10px', boxShadow: '0 3px 12px rgba(59,31,63,.25)' } });
  function view(p) { sheet('photo', 'Your photo', () => [frame(p), h('p.dim', { style: { margin: '10px 0' } }, caption(p)), h('div.wrap', h('button.btn', { onclick: () => out.take('p:' + p.id) }, 'Hang it up'), h('button.btn.alt', { onclick: () => { S.photos = S.photos.filter(q => q !== p); shut(); touch(); } }, 'Throw away')), h('p.dim', h('small', 'Hang it on a wall indoors, or stand it anywhere outside. It stays in Decorate, under Photos.'))]); }
  // The picture for a frame. Somebody else's is fetched once, from them.
  function picture(id, owner) { const p = S.photos.find(p => p.id === id); if (p) return p.img; const got = album.get(id); if (got) return got; if (owner?.id && !(clock() - (asked.get(id) ?? -99) < 12)) { asked.set(id, clock()); net.send({ k: 'pic?', to: owner.id, i: id }); } return null; }

  // ---------- wiring ----------
  function acts(add) {
    if (ask?.in && clock() < ask.t) { const f = friends.get(ask.in); if (f && near(f, 6)) add(`Sing with ${f.name}`, () => { net.send({ k: 'duet!', to: f.id }, { sure: true }); start(f, false); }, .02); }
    let b = null; for (const f of friends.values()) if (near(f, 3.4)) { b ??= blanket() || 0; if (b && on(f, b) && !S.placed.some(p => edible(p.k) && Math.hypot(p.x - b.x, p.z - b.z) < 2.6)) add(`Share a picnic with ${f.name}`, () => basket(f), .08); if (cosy(f)) { if (!me.snug) add(`Snuggle with ${f.name}`, () => snuggle(f), .3); if (!ask) add('Sing a duet', () => invite(f), .35); } }
  }
  function msg(f, m) {
    if (m.k === 'snug' && near(f, 5) && landed(me)) { me.snug = f.id; snugT = 0; toast(`${f.name} snuggled up to you`, 2600); sfx.love(); }
    if (m.k === 'duet' && !song) { ask = { in: f.id, t: clock() + 25 }; toast(`${f.name} wants to sing a duet with you`, 4000); call(f.sp, .6); }
    if (m.k === 'duet!' && ask?.out === f.id) start(f, true);
    if (song?.f === f.id) { if (m.k === 'dnote') song.g.note(clamp(m.v | 0, 0, 7)); if (m.k === 'dend') { const g = song.g; song = null; g.end(); toast(`${f.name} stopped singing`); } }
    if (m.k === 'pic?') { const p = S.photos.find(p => p.id === m.i); if (p) net.send({ k: 'pic', to: f.id, i: p.id, img: p.img }); }
    if (m.k === 'pic' && asked.has(m.i) && typeof m.img === 'string' && PICTURE.test(m.img)) { album.set(m.i, m.img); if (album.size > 40) album.delete(album.keys().next().value); out.redo('p:' + m.i); }
  }
  function open(f, m) { if (m.k === 'snap' && Array.isArray(m.c) && m.c.length === 4 && m.c.every(Number.isFinite) && Math.hypot(m.c[0] - me.p.x, m.c[2] - me.p.z) < 8 && Math.abs(m.c[1] - me.p.y) < 5) snap(m.c.map(v => clamp(v, -760, 2300)), f.name); }
  function tick(dt) {
    if (ask && clock() > ask.t) ask = null; if (song && !friends.has(song.f)) { const g = song.g; song = null; g.end(); }
    if (shot) { const was = shot.t; shot.t -= dt; if (Math.ceil(shot.t) < Math.ceil(was) && shot.t > 0) sfx.tap(); const [x, , z] = shot.c; if (landed(me) && !me.dance && !me.snug) { me.wantYaw = null; me.yaw += angle(Math.atan2(x - me.p.x, z - me.p.z) - me.yaw) * damp(5, dt); } if (shot.t <= 0) click(); }
    if (me.snug) { const f = friends.get(me.snug); if (!f || !landed(me) || !near(f, 2.2) || me.dance) me.snug = null; else { snugT += dt; if ((heartT += dt) > 1.7) { heartT = 0; burst('heart', X.headOf(me), 2); } if (snugT > 10 && play.once('snug' + f.pid)) { me.gleam = Math.max(me.gleam, 180); S.tummy = Math.min(100, S.tummy + 15); toast(`So cozy with ${f.name}. You both fly faster for three minutes`, 4000); touch(); } } }
  }
  return { acts, msg, open, tick, lean, tasted, picture, view, frame, caption, snuggle, blanket, get song() { return song; }, get shot() { return shot; } };
}
