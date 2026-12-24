// Flying tricks, for whoever wants them. A tap on Flap, or just holding it, works as it always has. Hold it and drag:
// up is a loop, left or right a barrel roll and then a tight turn, down a fast dive. A dive stores speed, which you can
// spend on a far glide, a steep climb or a much bigger loop.
import { clamp, damp } from './kit.js';
import { toast } from './ui.js';
import { hiss, tone, sfx } from './audio.js';

const FAR = 36, BACK = 22, TAU = Math.PI * 2, NAMES = { loop: 'Loop the loop', roll: 'Barrel roll', dive: 'Power dive', big: 'Rocket loop' };

export function makeTricks(X) {
  const { S, me, friends, burst, earn, touch, btn } = X; let from = null, pull = null, t = 0, kind = null, side = 0, V = 0, last = 0, air = 0, lastAt = -9, chain = 0, blow = 0;
  me.zip = 0; me.trick = 0; me.loop = 0; me.rolling = 0; // zip: speed saved up in a dive
  const can = () => me.mode === 'fly' && !me.room && !me.rail && !me.shot && !me.goal, clock = () => X.clock;
  function did(k) { const now = clock(); chain = now - lastAt < 3.5 ? chain + 1 : 1; lastAt = now; last = k === 'big' ? 'loop' : k; [523, 659, 784, 988, 1175].slice(0, Math.min(5, chain + 1)).forEach((f, i) => tone(f, f, .12, { t: i * .06, v: .14 })); if (chain > 1) burst('star', me.p, 4 + chain * 2, { spread: 1.5 });
    if (!S.tricks[k]) { S.tricks[k] = 1; earn(3, 2); toast(`New trick: ${NAMES[k]}! 3 seeds`, 3000); touch(); } else if (chain === 5) toast('Five tricks in a row!', 2000);
    const f = !X.hunting() && [...friends.values()].find(f => f.name && f.trickK === last && now - f.trickAt < 1.6 && f.p.distanceTo(me.p) < 20); if (f) { burst('heart', X.headOf(me), 10); if (X.once('sync', 5)) { earn(3, 1); toast(`In sync with ${f.name}! 3 seeds`, 2600); } else toast(`In sync with ${f.name}!`, 2000); } }
  function begin(k, s = 0) { kind = k; t = 0; side = s; V = clamp(Math.hypot(me.v.x, me.v.z), 11, 17) + me.zip * 9; me.trick = k === 'loop' ? 1 : s > 0 ? 2 : 3; hiss(k === 'loop' ? .8 : .45, k === 'loop' ? 500 : 900, { v: .22 }); }
  function end(ok) { const k = kind; kind = null; me.loop = me.rolling = me.trick = 0; if (ok) did(k === 'loop' && V > 22 ? 'big' : k); }
  function aim(dx, dy) { // where the thumb has dragged the button to
    const d = Math.hypot(dx, dy), was = pull; if (d < (pull ? BACK : dy > Math.abs(dx) ? FAR + 6 : FAR)) pull = null; else pull = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy < 0 ? 'up' : 'down';
    const k = Math.min(1, 16 / (d || 1)); btn.style.transform = `translate(${dx * k}px,${dy * k}px)`; btn.firstElementChild.style.transform = pull ? `rotate(${{ up: 0, right: 90, down: 180, left: -90 }[pull]}deg)` : ''; btn.classList.toggle('trick', !!pull && me.mode === 'fly');
    if (pull !== was) { me.flap = !pull || !can(); if (pull && can() && !kind) start(); }
  }
  function start() { if (pull === 'up') begin('loop'); else if (pull === 'left' || pull === 'right') begin('roll', pull === 'right' ? 1 : -1); else if (pull === 'down') { hiss(.5, 1100, { v: .2 }); t = 0; } }
  btn.addEventListener('pointerdown', e => { from = { id: e.pointerId, x: e.clientX, y: e.clientY }; }); btn.addEventListener('pointermove', e => { if (from?.id === e.pointerId) aim(e.clientX - from.x, e.clientY - from.y); });
  const drop = e => { if (e && from?.id !== e.pointerId) return; from = pull = null; btn.style.transform = btn.firstElementChild.style.transform = ''; btn.classList.remove('trick'); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(n, drop);
  return {
    get kind() { return kind; }, get pull() { return pull; }, stop() { kind = null; me.loop = me.rolling = me.trick = 0; me.zip = 0; },
    // Runs before normal flying. 'loop' means the whole movement is taken care of here.
    step(dt) {
      if (!can()) { if (kind) end(); me.zip = Math.max(0, me.zip - dt * 2); air = 0; return null; }
      if ((air += dt) > 7 && !S.tricks.told && X.ready() && !Object.keys(S.tricks).length) { S.tricks.told = 1; toast('Try this: hold Flap and drag it. Up is a loop, sideways a roll, down a dive', 7000); touch(); }
      const down = pull === 'down' && !kind; me.trick = kind ? me.trick : down ? 4 : 0; if (down) { const was = t; t += dt; me.zip = Math.min(1.4, me.zip + dt * .75); if (was < 1 && t >= 1) did('dive'); } else me.zip = Math.max(0, me.zip - dt * (me.flap ? .55 : .28));
      if (me.zip > .35 && (blow -= dt) < 0) { blow = .07; burst('puff', me.p, 1, { size: .16 + me.zip * .1, spread: .8, up: 0, life: .5 }); if (me.p.y < 1.6 && X.ground(me.p.x, me.p.z) < -.5) burst('drop', me.p, 3, { up: 2.5, fall: 7, spread: .8 }); }
      if (kind === 'roll') { t += dt / .55; const e = clamp(t, 0, 1); me.rolling = -side * TAU * (e * e * (3 - 2 * e)); const s = Math.sin(e * Math.PI) * 8 * dt * side; me.p.x -= Math.cos(me.yaw) * s; me.p.z += Math.sin(me.yaw) * s; if (t >= 1) end(1); }
      if (kind === 'loop') { const w = TAU / (1.05 + me.zip * .15); t += dt * w; if (t >= TAU) { me.v.set(Math.sin(me.yaw) * V, 1, Math.cos(me.yaw) * V); end(1); return null; } me.loop = t; me.v.set(Math.sin(me.yaw) * V * Math.cos(t), V * Math.sin(t), Math.cos(me.yaw) * V * Math.cos(t)); return 'loop'; }
      return down ? 'down' : !kind && (pull === 'left' || pull === 'right') ? 'carve' : null;
    },
    carve: () => pull === 'right' ? -1 : 1, hit: () => { if (kind) end(); },
    // A friend's tricks, seen from here
    seen(f, k) { if (k && k !== f.trickN) { f.trickT = 0; f.trickK = k === 1 ? 'loop' : k === 4 ? 'dive' : 'roll'; f.trickAt = clock(); } if (k || f.trickN !== 4) f.trickS = k || f.trickS; f.trickN = k; },
    look(f, dt) { if (f.trickT == null || f.trickS === 4) return {}; f.trickT += dt / (f.trickS === 1 ? 1.1 : .55); if (f.trickT >= 1) { f.trickT = null; return {}; } return f.trickS === 1 ? { loop: f.trickT * TAU } : { rolling: (f.trickS === 2 ? -1 : 1) * TAU * f.trickT }; },
  };
}
