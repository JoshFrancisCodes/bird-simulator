// Flying tricks, for whoever wants them. A tap on Flap, or just holding it, works as it always has. Hold it and drag:
// up is a loop, a little to the side turns you, all the way to the side is a barrel roll, down a fast dive. A dive stores speed, which you can
// spend on a far glide, a steep climb or a much bigger loop.
import { angle, clamp, damp } from './kit.js';
import { toast } from './ui.js';
import { hiss, tone, sfx } from './audio.js';

const FAR = 36, BACK = 22, SIDE = 20, WIDE = 84, TAU = Math.PI * 2, NAMES = { loop: 'Loop the loop', roll: 'Barrel roll', dive: 'Power dive', big: 'Rocket loop', twirl: 'Twirl', spin: 'Spin jump', bounce: 'Dive bounce', leap: 'Dolphin leap' };
export const MOVES = [['roll', 'Hold Flap and drag it far to the side'], ['loop', 'Hold Flap and drag it up'], ['dive', 'Hold Flap and drag it down'], ['big', 'Do a power dive, then drag up'], ['twirl', 'Spin the stick around and around'], ['spin', 'Tap Flap while you twirl'], ['bounce', 'Dive to the ground, and tap Flap as you land'], ['leap', 'Go deep under water, then hold Flap all the way up']].map(([k, t]) => [k, NAMES[k], t]);

export function makeTricks(X) {
  const { S, me, friends, burst, earn, touch, btn } = X; let from = null, pull = null, bend = 0, armed = true, t = 0, kind = null, side = 0, V = 0, last = 0, air = 0, lastAt = -9, chain = 0, blow = 0;
  let arc = 0, was = null, sent = 0, fell = 0, slam = -9, deep = -9, up = 0, spins = 0; me.twirl = 0; me.whirl = 0; // twirling: how far the stick has gone around lately, and how long the twirl lasts
  me.zip = 0; me.trick = 0; me.loop = 0; me.rolling = 0; // zip: speed saved up in a dive
  const can = () => me.mode === 'fly' && !me.room && !me.rail && !me.shot && !me.goal, clock = () => X.clock;
  function did(k) { const now = clock(); chain = now - lastAt < 3.5 ? chain + 1 : 1; lastAt = now; last = k === 'big' ? 'loop' : k; [523, 659, 784, 988, 1175].slice(0, Math.min(5, chain + 1)).forEach((f, i) => tone(f, f, .12, { t: i * .06, v: .14 })); if (chain > 1) burst('star', me.p, 4 + chain * 2, { spread: 1.5 });
    if (!S.tricks[k]) { S.tricks[k] = 1; earn(3, 2); toast(`New trick: ${NAMES[k]}! 3 seeds`, 3000); touch(); } else if (chain === 5) toast('Five tricks in a row!', 2000);
    const f = !X.hunting() && [...friends.values()].find(f => f.name && f.trickK === last && now - f.trickAt < 1.6 && f.p.distanceTo(me.p) < 20); if (f) { burst('heart', X.headOf(me), 10); if (X.once('sync', 5)) { earn(3, 1); toast(`In sync with ${f.name}! 3 seeds`, 2600); } else toast(`In sync with ${f.name}!`, 2000); } }
  function begin(k, s = 0) { kind = k; t = 0; side = s; V = clamp(Math.hypot(me.v.x, me.v.z), 11, 17) + me.zip * 9; me.trick = k === 'loop' ? 1 : s > 0 ? 2 : 3; hiss(k === 'loop' ? .8 : .45, k === 'loop' ? 500 : 900, { v: .22 }); }
  function end(ok) { const k = kind; kind = null; me.loop = me.rolling = me.trick = 0; if (ok) did(k === 'loop' && V > 22 ? 'big' : k); }
  function whirl(dt, x, y) {
    const l = Math.hypot(x, y), ok = !X.still() && !kind && !pull && (me.mode === 'walk' || me.mode === 'perch' || me.mode === 'fly' && !me.goal);
    if (l > .55 && ok) { const a = Math.atan2(y, x); if (was != null) { const d = angle(a - was); if (Math.abs(d) < 2.2) { if (d * arc < 0) arc *= .5; arc = clamp(arc + d, -9, 9); } } was = a; } else was = null;
    arc -= Math.sign(arc) * Math.min(Math.abs(arc), dt * 4.2); const on = me.twirl > 0;
    if (ok && Math.abs(arc) > (on ? 2.5 : 5.8)) { if (!on) { me.dance = 0; spins = Math.sign(arc); sent = 0; tone(300, 700, .3, { v: .15 }); } me.twirl = .35; } else me.twirl = Math.max(0, me.twirl - dt); if (!ok) me.twirl = 0;
    if (me.twirl > 0) { me.whirl = (me.whirl + spins * dt * 15) % TAU; if ((sent += dt) > .5 && !did.tw) { did.tw = 1; did('twirl'); } if ((blow -= dt) < 0) { blow = .12; hiss(.12, 700, { v: .08 }); burst(me.mode === 'fly' ? 'star' : 'puff', me.p, 1, { size: .25, spread: 1.6, up: .6, life: .6 }); } } else { did.tw = 0; if (kind !== 'spin') me.whirl = Math.abs(me.whirl) < .05 ? 0 : angle(me.whirl) * (1 - damp(9, dt)); }
  }
  function hop(k, power) { kind = k; t = 0; up = me.room ? Math.min(power, 7) : power; me.mode = 'fly'; me.perch = me.goal = null; me.dance = 0; me.twirl = 0; arc = 0; me.noPerch = clock() + 1.2; me.v.y = up; me.trick = k === 'spin' ? 6 : 1; tone(k === 'bounce' ? 160 : 320, 1100, .45, { v: .25 }); hiss(.4, 900, { v: .25 }); burst('puff', me.p, 10, { spread: 1.4, size: .5 }); return true; }
  function aim(dx, dy) { // where the thumb has dragged the button to
    const d = Math.hypot(dx, dy), was = pull, across = Math.abs(dx) > Math.abs(dy) * 1.1, side = pull === 'left' || pull === 'right', wide = Math.min(WIDE, Math.max(44, (dx > 0 ? innerWidth - from.x : from.x) - 7)); // near the edge of the screen there is less room to drag
    if (across && Math.abs(dx) > (side ? SIDE - 6 : SIDE)) pull = dx > 0 ? 'right' : 'left'; else if (!across && d > (pull && !side ? BACK : dy > 0 ? FAR + 6 : FAR)) pull = dy < 0 ? 'up' : 'down'; else pull = null;
    bend = pull === 'left' || pull === 'right' ? clamp((Math.abs(dx) - SIDE + 8) / (wide * .8 - SIDE + 8), 0, 1) : 0; if (Math.abs(dx) < wide * .7) armed = true;
    const k = Math.min(1, 16 / (d || 1)); btn.style.transform = `translate(${dx * k}px,${dy * k}px)`; btn.firstElementChild.style.transform = pull ? `rotate(${{ up: 0, right: 90, down: 180, left: -90 }[pull]}deg)` : ''; btn.classList.toggle('trick', !!pull && me.mode === 'fly');
    me.flap = !pull || !can() || bend > 0 && bend < .4; if (bend && armed && Math.abs(dx) >= wide && can() && !kind) { armed = false; begin('roll', dx > 0 ? 1 : -1); }
    if (pull !== was && pull && can() && !kind) start();
  }
  function start() { if (pull === 'up') begin('loop'); else if (pull === 'down') { hiss(.5, 1100, { v: .2 }); t = 0; } }
  btn.addEventListener('pointerdown', e => { from = { id: e.pointerId, x: e.clientX, y: e.clientY }; armed = true; }); btn.addEventListener('pointermove', e => { if (from?.id === e.pointerId) aim(e.clientX - from.x, e.clientY - from.y); });
  const drop = e => { if (e && from?.id !== e.pointerId) return; from = pull = null; bend = 0; btn.style.transform = btn.firstElementChild.style.transform = ''; btn.classList.remove('trick'); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(n, drop);
  return {
    drop: () => drop(), rise: () => up * (1 - t * .85), // how fast a hop is going up right now
    // Flap was tapped: does a twirl or a hard landing turn it into something bigger?
    leap() { if (kind || X.still()) return false; if (me.twirl > 0) return hop('spin', 14); if (clock() - slam < .5 && me.mode === 'walk') return hop('bounce', 13); return false; },
    breach() { if (!X.still() && clock() - deep < 1.6) { sfx.splash(); burst('drop', me.p, 18, { up: 6, fall: 9, spread: 1.4 }); hop('leap', 11); } }, get kind() { return kind; }, get pull() { return pull; }, stop() { kind = null; me.loop = me.rolling = me.trick = 0; me.zip = 0; },
    // Runs before normal flying. 'loop' means the whole movement is taken care of here.
    step(dt, sx = 0, sy = 0) {
      whirl(dt, sx, sy); if (me.mode === 'fly') fell = me.v.y; else { if (me.mode === 'walk' && fell < -10) { slam = clock(); hiss(.2, 160, { v: .4 }); tone(90, 45, .2, { v: .4 }); burst('puff', me.p, 12, { spread: 2.2, size: .5, up: .8 }); } fell = 0; } if (me.mode === 'under' && me.p.y < -2.2) deep = clock();
      if (!can()) { if (kind) end(); me.trick = me.twirl > 0 ? 5 : 0; me.zip = Math.max(0, me.zip - dt * 2); air = 0; return null; }
      if ((air += dt) > 7 && !S.tricks.told && X.ready() && !Object.keys(S.tricks).length) { S.tricks.told = 1; toast('Try this: hold Flap and drag it. A little sideways turns you, all the way is a roll, up is a loop, down a dive', 7000); touch(); }
      const down = pull === 'down' && !kind; me.trick = kind ? me.trick : down ? 4 : me.twirl > 0 ? 5 : 0; if (down) { const was = t; t += dt; me.zip = Math.min(1.4, me.zip + dt * .75); if (was < 1 && t >= 1) did('dive'); } else me.zip = Math.max(0, me.zip - dt * (me.flap ? .55 : .28));
      if (me.zip > .35 && (blow -= dt) < 0) { blow = .07; burst('puff', me.p, 1, { size: .16 + me.zip * .1, spread: .8, up: 0, life: .5 }); if (me.p.y < 1.6 && X.ground(me.p.x, me.p.z) < -.5) burst('drop', me.p, 3, { up: 2.5, fall: 7, spread: .8 }); }
      if (kind === 'roll') { t += dt / .65; const e = clamp(t, 0, 1); me.rolling = side * TAU * (e * e * (3 - 2 * e)); const s = Math.sin(e * Math.PI) * 13 * dt * side; me.p.x -= Math.cos(me.yaw) * s; me.p.z += Math.sin(me.yaw) * s; if (t >= 1) end(1); }
      if (kind === 'spin' || kind === 'bounce' || kind === 'leap') { t += dt / (kind === 'spin' ? .95 : .8); if (kind === 'spin') { me.whirl = (me.whirl + (spins || 1) * dt * 20 * (1.15 - t * .7)) % TAU; if ((blow -= dt) < 0) { blow = .06; burst('star', me.p, 1, { size: .3, spread: .9, up: 0, life: .6 }); } } else me.loop = -TAU * Math.min(1, t * t * (3 - 2 * t)); if (t >= 1) { const k = kind; end(1); me.zip = Math.max(me.zip, k === 'leap' ? .4 : .7); return null; } return 'hop'; }
      if (kind === 'loop') { const w = TAU / (1.05 + me.zip * .15); t += dt * w; if (t >= TAU) { me.v.set(Math.sin(me.yaw) * V, 1, Math.cos(me.yaw) * V); end(1); return null; } me.loop = t; me.v.set(Math.sin(me.yaw) * V * Math.cos(t), V * Math.sin(t), Math.cos(me.yaw) * V * Math.cos(t)); return 'loop'; }
      return down ? 'down' : kind === 'roll' ? 'roll' : (pull === 'left' || pull === 'right') ? 'carve' : null;
    },
    carve: () => pull === 'right' ? -bend : bend, // how hard to turn: a little drag is a little turn
    hit: () => { if (kind) end(); },
    // A friend's tricks, seen from here
    seen(f, k) { if (k && k !== f.trickN) { f.trickT = 0; f.trickK = k === 1 ? 'loop' : k === 4 ? 'dive' : k === 6 ? 'spin' : k === 5 ? 'twirl' : 'roll'; f.trickAt = clock(); } if (k || f.trickN !== 4) f.trickS = k || f.trickS; f.trickN = k; },
    look(f, dt) { if (f.trickN === 5) { f.whirl = ((f.whirl || 0) + dt * 15) % TAU; return { whirl: f.whirl }; } f.whirl = 0; if (f.trickT == null || f.trickS === 4 || f.trickS === 5) return {}; f.trickT += dt / (f.trickS === 1 ? 1.1 : f.trickS === 6 ? .95 : .65); if (f.trickS === 6 && f.trickT < 1) return { whirl: .01 + f.trickT * TAU * 2.5 }; if (f.trickT >= 1) { f.trickT = null; return {}; } return f.trickS === 1 ? { loop: f.trickT * TAU } : { rolling: (f.trickS === 2 ? 1 : -1) * TAU * f.trickT }; },
  };
}
