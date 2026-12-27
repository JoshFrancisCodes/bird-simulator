// Flying tricks and speed, for whoever wants them. A tap on Flap, or just holding it, works as it always has. Hold it and drag:
// it becomes a joystick. The middle flies level, up climbs, down dives, sideways turns, and how far you drag is how hard it does it.
// Far out at the side is a barrel roll and a really high pull a loop. Letting go is gliding again.
// Speed (me.zip) comes from diving, from bouncing at the right moment and from tight gaps. It carries over the ground, along the water,
// under it and out again. Beginners rarely have any, and then nothing here changes how the bird moves.
import { angle, clamp, damp, lerp } from './kit.js';
import { h, toast } from './ui.js';
import { hiss, tone, sfx } from './audio.js';

const START = 20, WIDE = 84, HIGH = 112, MOST = 2.2, TAU = Math.PI * 2, NAMES = { loop: 'Loop the loop', roll: 'Barrel roll', dive: 'Power dive', big: 'Rocket loop', twirl: 'Twirl', spin: 'Spin jump', bounce: 'Dive bounce', leap: 'Dolphin leap', skip: 'Water bounce', skim: 'Skim', swift: 'Speed swim', gap: 'Tight gap', stop: 'Quick stop' };
export const MOVES = [['stop', 'Going too fast? Turn sharply, or pull the left stick back. Letting go of everything brakes too'], ['dive', 'Hold Flap and drag it down. Diving builds up speed'], ['bounce', 'Dive at the ground, and pull back up just as you hit it (or tap Flap). The better the timing, the bigger the speed boost'], ['skip', 'The same on water: pull up just before you hit it'], ['skim', 'Come out of a dive just above the water, and slide along it'], ['swift', 'Keep diving into the water to shoot along below it'], ['leap', 'Dive into the water, then pull up. You swoop down, around and out again'], ['gap', 'Fly or swim fast through a tight gap'], ['roll', 'Hold Flap and drag it far to the side'], ['loop', 'Hold Flap and drag it up, really high'], ['big', 'Do a power dive, then a loop'], ['twirl', 'Spin the stick around and around'], ['spin', 'Tap Flap while you twirl']].map(([k, t]) => [k, NAMES[k], t]);

export function makeTricks(X) {
  const { S, me, friends, burst, earn, touch, btn } = X; let from = null, pull = null, armed = true, t = 0, kind = null, side = 0, V = 0, last = 0, air = 0, lastAt = -9, chain = 0, blow = 0;
  let arc = 0, was = null, sent = 0, fell = 0, slam = -9, deep = -9, hold = 0, slamOn = '', bounced = 'bounce', skimT = 0, swift = 0, gust = 0, low = 0, pulled = -9, up = 0, spins = 0; me.twirl = 0; me.whirl = 0; // twirling: how far the stick has gone around lately, and how long the twirl lasts
  me.zip = 0; me.trick = 0; me.loop = 0; me.rolling = 0; // zip: speed saved up in a dive
  const can = () => me.mode === 'fly' && !me.room && !me.rail && !me.shot && !me.goal, clock = () => X.clock;
  function did(k) { const now = clock(); chain = now - lastAt < 3.5 ? chain + 1 : 1; lastAt = now; last = k === 'big' ? 'loop' : k; X.did('trick.' + k); X.chain(chain); [523, 659, 784, 988, 1175].slice(0, Math.min(5, chain + 1)).forEach((f, i) => tone(f, f, .12, { t: i * .06, v: .14 })); if (chain > 1) burst('star', me.p, 4 + chain * 2, { spread: 1.5 });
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
  function hop(k, power) { kind = k; t = 0; up = me.room ? Math.min(power, 7) : power; me.mode = 'fly'; me.perch = me.goal = null; me.dance = 0; me.twirl = 0; arc = 0; me.noPerch = clock() + 1.2; me.v.y = up; me.trick = k === 'spin' ? 6 : 0; tone(k === 'spin' ? 320 : 190, 1100, .45, { v: .25 }); hiss(.4, 900, { v: .25 }); burst('puff', me.p, 10, { spread: 1.4, size: .5 }); return true; }
  // A word in the middle of the screen, for half a second
  const word = h('div'); word.id = 'pop'; document.body.append(word); let wordT = 0;
  function pop(text, hot) { word.textContent = text; word.className = ''; void word.offsetWidth; word.className = hot ? 'on hot' : 'on'; clearTimeout(wordT); wordT = setTimeout(() => { word.className = ''; }, 750); }
  // Losing speed: a sharp turn, the left stick pulled back or no thumb on the screen all brake. Wide curves cost nothing extra.
  let face = 0, spun = 0, free = 0, cut = 0; function brake(dt, sx, sy) {
    const d = angle(me.yaw - face); face = me.yaw; spun = lerp(spun, Math.abs(d) > .7 ? 0 : clamp(d / Math.max(dt, .001), -9, 9), damp(5, dt)); // left and right cancel out, so small corrections are free
    free = Math.hypot(sx, sy) < .15 && !pull && !me.flap && !me.dive ? free + dt : 0; if (kind || me.zip <= 0) { cut = 0; return; }
    const turn = Math.max(0, Math.abs(spun) - 1.7) * (X.racing() ? .3 : .8), back = pull && sy < -.4 ? 1.3 : 0, idle = free > .3 ? .9 + me.zip * .5 : 0, was = me.zip; me.zip = Math.max(0, me.zip - dt * (Math.max(turn, back) + idle));
    if (turn + back > .5 && was > .25) { cut += was - me.zip; if ((blow -= dt * 2) < 0) { blow = .1; hiss(.12, 420, { v: .1 }); burst('puff', me.p, 2, { size: .3, spread: 1.4, up: .3, life: .5 }); } if (cut > .6 && !S.tricks.stop) did('stop'); } else cut = Math.max(0, cut - dt);
  }
  const go = () => { const s = 14 + me.zip * 9; me.v.x = Math.sin(me.yaw) * s; me.v.z = Math.cos(me.yaw) * s; };
  function boost(n, text, hot) { me.zip = Math.min(MOST, me.zip + n); hiss(.5, 1300, { v: .25 }); burst('star', me.p, hot ? 14 : 6, { spread: 1.6, up: 2 }); if (text) pop(text, hot); }
  // You hit the ground or the water at speed. For a moment, a tap on Flap bounces you off it
  function contact(on) { const now = clock(); if (now - slam < .6 || X.still()) return; slam = now; hold = me.zip; slamOn = on; }
  function bounce(late) { const best = late < .17, water = slamOn === 'water'; me.zip = Math.max(me.zip, hold); boost(best ? .5 : late < .35 ? .22 : 0, best ? 'Perfect!' : late < .35 ? 'Nice!' : '', best); slam = -9; if (me.mode === 'under') me.p.y = .1; if (water) { sfx.splash(); burst('drop', me.p, 16, { up: 5, fall: 9, spread: 1.4 }); } go(); bounced = water ? 'skip' : 'bounce'; if (best) tone(784, 1568, .25, { v: .18 }); return hop('bounce', 9.5 + me.zip * 3.4); }
  // Flap was tapped, or pulled up out of a dive: does a twirl or a hard landing turn that into something bigger?
  function leap(soon) {
      if (X.still() || me.room) return false; if (kind && kind !== 'bounce') return false; if (me.twirl > 0) return hop('spin', 14); const late = clock() - slam;
      if (late < .5 && (me.mode !== 'under' || soon || late < .1)) return bounce(soon ? 0 : late); // once you are under water it is too late: your speed carries you down
      if (me.mode === 'fly' && !me.goal && me.v.y < -9) { const g = X.ground(me.p.x, me.p.z), h = me.p.y - Math.max(0, g); if (h < -me.v.y * .13) { contact(g < -.12 ? 'water' : 'land'); me.p.y -= h * .8; return bounce(0); } } // a touch early counts too
      return false;
    }
  // The joystick that Flap turns into: a little is a little, all the way is all the way
  const pad = { x: 0, y: 0 }, ring = h('div'); ring.id = 'ring'; btn.before(ring); const ease = (v, dead, full) => Math.sign(v) * clamp((Math.abs(v) - dead) / (full - dead), 0, 1) ** 1.35;
  function aim(dx, dy) { // where the thumb has dragged the button to
    // Pulling back up out of a dive, right when you hit something, bounces you off it
    low = Math.max(low, dy); if (low > 40 && dy < 16) { low = dy; if (me.mode !== 'under') { pulled = clock(); if (leap()) pulled = -9; } }
    if (pull && dy > 62) { from.y += dy - 62; low -= dy - 62; dy = 62; } // the middle comes along when you drag past the edge, so that pulling back works at once
    const d = Math.hypot(dx, dy), wide = Math.min(WIDE, Math.max(44, (dx > 0 ? innerWidth - from.x : from.x) - 7)), wet = me.mode === 'under'; // near the edge of the screen there is less room to drag
    if (!pull && d < START) return; if (!pull) { pull = true; pad.x = pad.y = 0; } if (Math.abs(dx) < wide * .7 && dy > -HIGH * .7) armed = true;
    pad.x = ease(dx, 7, Math.min(50, wide * .8)); pad.y = -ease(dy, 8, dy > 0 ? 58 : 66);
    const k = Math.min(1, 34 / (d || 1)); btn.style.transform = `translate(${dx * k}px,${dy * k}px)`; btn.classList.toggle('trick', wet || me.mode === 'fly'); ring.classList.toggle('on', wet || me.mode === 'fly');
    me.flap = !can() && !wet || pad.y > .15; if (armed && can() && !kind) { if (Math.abs(dx) >= wide && Math.abs(dy) < Math.abs(dx) * .8) { armed = false; begin('roll', dx > 0 ? 1 : -1); } else if (dy <= -HIGH && -dy > Math.abs(dx)) { armed = false; begin('loop'); } }
  }
  btn.addEventListener('pointerdown', e => { from = { id: e.pointerId, x: e.clientX, y: e.clientY }; low = 0; armed = true; }); btn.addEventListener('pointermove', e => { if (from?.id === e.pointerId) aim(e.clientX - from.x, e.clientY - from.y); });
  const drop = e => { if (e && from?.id !== e.pointerId) return; from = pull = null; pad.x = pad.y = 0; ring.classList.remove('on'); btn.style.transform = ''; btn.classList.remove('trick'); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(n, drop);
  return {
    drop: id => drop(id === undefined ? null : { pointerId: id }), rise: () => up * (1 - t * .85), // how fast a hop is going up right now
    leap,
    contact, boost, pop, did,
    // Out of the water: the faster you come up, the higher and faster you fly on
    breach() { if (X.still() || clock() - deep > 1.6 && me.zip < .3) return; sfx.splash(); burst('drop', me.p, 18, { up: 6, fall: 9, spread: 1.4 }); if (me.zip > .3) { boost(.3, 'Whoosh!'); go(); } hop('leap', 9.5 + me.zip * 3.6); },
    skim(dt, idle) { if ((skimT += dt) > .7 && skimT - dt <= .7) did('skim'); me.zip = Math.max(0, me.zip - dt * (idle ? .4 : .1)); if ((gust -= dt) < 0) { gust = .05; burst('drop', me.p, 2, { up: 2.6, fall: 8, spread: .7 }); } },
    get kind() { return kind; }, get pull() { return pull; }, stop() { kind = null; me.loop = me.rolling = me.trick = 0; me.zip = 0; },
    // Runs before normal flying. 'loop' means the whole movement is taken care of here.
    step(dt, sx = 0, sy = 0) {
      whirl(dt, sx, sy); brake(dt, sx, sy); if (me.mode === 'fly') fell = me.v.y; else { if (me.mode === 'walk' && fell < -10) { contact('land'); hiss(.2, 160, { v: .4 }); tone(90, 45, .2, { v: .4 }); burst('puff', me.p, 12, { spread: 2.2, size: .5, up: .8 }); } fell = 0; } if (me.mode === 'under' && me.p.y < -2.2) deep = clock();
      if (slam - pulled < .25 && slam >= pulled && clock() - slam < .2 && from) { pulled = -9; leap(1); }
      if (me.mode !== 'fly' || me.p.y > .3) skimT = 0;
      if (me.mode === 'under' && !me.rail && !X.still()) { // speed lasts under water too
        if (kind) end(); me.trick = 0; air = 0; me.zip = Math.max(0, me.zip - dt * (Math.hypot(sx, sy) < .15 && !pull && !me.flap ? .4 : X.racing() ? .13 : .2) * (.6 + me.zip * .6)); if (me.zip > .3) { if ((swift += dt) > 1 && swift - dt <= 1) did('swift'); if ((blow -= dt) < 0) { blow = .06; burst('drop', me.p, 1, { size: .16, spread: .7, up: .4, life: .9 }); } } else swift = 0; return pull ? 'stick' : null;
      } swift = 0;
      if (!can()) { if (kind) end(); me.trick = me.twirl > 0 ? 5 : 0; me.zip = Math.max(0, me.zip - dt * 2); air = 0; return null; }
      if ((air += dt) > 7 && !S.tricks.told && X.ready() && !Object.keys(S.tricks).length) { S.tricks.told = 1; toast('Try this: hold Flap and drag it. It turns into a joystick for flying: down dives, up climbs, sideways turns. Your journal has all the moves', 7000); touch(); }
      const down = pull && pad.y < -.55 && !kind; if (!down && !kind) t = 0; else if (down && !t) hiss(.5, 1100, { v: .2 }); me.trick = kind ? me.trick : down ? 4 : me.twirl > 0 ? 5 : 0; if (down) { const was = t; t += dt; me.zip = Math.max(me.zip, Math.min(1.5, me.zip + dt * .9 * -pad.y)); if (was < 1 && t >= 1) did('dive'); } else if (me.dive && me.v.y < -11) me.zip = Math.max(me.zip, Math.min(1, me.zip + dt * .5)); else me.zip = Math.max(0, me.zip - dt * (kind === 'bounce' || kind === 'leap' ? 0 : X.racing() && pull && pad.y < .3 ? .15 : me.flap ? .4 : .22) * (.6 + me.zip * .6));
      if (me.zip > .35 && (blow -= dt) < 0) { blow = .07; burst('puff', me.p, 1, { size: .16 + me.zip * .1, spread: .8, up: 0, life: .5 }); if (me.p.y < 1.6 && X.ground(me.p.x, me.p.z) < -.5) burst('drop', me.p, 3, { up: 2.5, fall: 7, spread: .8 }); }
      if (kind === 'roll') { t += dt / .65; const e = clamp(t, 0, 1); me.rolling = side * TAU * (e * e * (3 - 2 * e)); const s = Math.sin(e * Math.PI) * 13 * dt * side; me.p.x -= Math.cos(me.yaw) * s; me.p.z += Math.sin(me.yaw) * s; if (t >= 1) end(1); }
      if (kind === 'spin' || kind === 'bounce' || kind === 'leap') { t += dt / (kind === 'spin' ? .95 : .6); if (kind === 'spin') { me.whirl = (me.whirl + (spins || 1) * dt * 20 * (1.15 - t * .7)) % TAU; if ((blow -= dt) < 0) { blow = .06; burst('star', me.p, 1, { size: .3, spread: .9, up: 0, life: .6 }); } } if (t >= 1) { const k = kind; if (k === 'bounce') { end(); did(bounced); } else end(1); if (k === 'spin') me.zip = Math.max(me.zip, .7); return null; } return 'hop'; }
      if (kind === 'loop') { const w = TAU / (1.05 + me.zip * .15); t += dt * w; if (t >= TAU) { me.v.set(Math.sin(me.yaw) * V, 1, Math.cos(me.yaw) * V); end(1); return null; } me.loop = t; me.v.set(Math.sin(me.yaw) * V * Math.cos(t), V * Math.sin(t), Math.cos(me.yaw) * V * Math.cos(t)); return 'loop'; }
      return kind === 'roll' ? 'roll' : pull ? 'stick' : null;
    },
pad,
    hit: () => { if (kind) end(); },
    // A friend's tricks, seen from here
    seen(f, k) { if (k && k !== f.trickN) { f.trickT = 0; f.trickK = k === 1 ? 'loop' : k === 4 ? 'dive' : k === 6 ? 'spin' : k === 5 ? 'twirl' : 'roll'; f.trickAt = clock(); } if (k || f.trickN !== 4) f.trickS = k || f.trickS; f.trickN = k; },
    look(f, dt) { if (f.trickN === 5) { f.whirl = ((f.whirl || 0) + dt * 15) % TAU; return { whirl: f.whirl }; } f.whirl = 0; if (f.trickT == null || f.trickS === 4 || f.trickS === 5) return {}; f.trickT += dt / (f.trickS === 1 ? 1.1 : f.trickS === 6 ? .95 : .65); if (f.trickS === 6 && f.trickT < 1) return { whirl: .01 + f.trickT * TAU * 2.5 }; if (f.trickT >= 1) { f.trickT = null; return {}; } return f.trickS === 1 ? { loop: f.trickT * TAU } : { rolling: (f.trickS === 2 ? 1 : -1) * TAU * f.trickT }; },
  };
}
