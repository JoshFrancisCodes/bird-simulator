// The runway tower. Birds come in from every side, and you draw the way down for each of them: big ones need the runway,
// songbirds want a branch, water birds want the pond. Nobody may bump.
import { clamp, angle } from './kit.js';
import { h, toast } from './ui.js';
import { sfx, tone, hiss, call } from './audio.js';
import { kit, pling } from './games.js';
import { SPECIES } from './data.js';
import { JOBS } from './hijobs.js';
import { board, finger, disc, box, line, text, snap, R, rnd, pick, D, PI, INK } from './jobkit.js';

JOBS.tower = ['Runway tower', 'terry', ['Wing waver', 'Lookout', 'Runway guide', 'Tower bird', 'Sky captain'], 'By the runway on Oʻahu', ['Birds who want to take off, and pairs', 'The headset, and wind that turns the runway', 'Tired birds, who must land first', 'Morning fog']];

const W = 320, H = 400, ENDS = [[52, 318], [268, 262]], POND = [78, 112, 46, 32], TREE = [246, 104, 34], HUE = { run: '#ff9a3c', tree: '#ff6fa8', pond: '#3fa8ff' };
// species, where it lands, how fast it flies, how big it is drawn
const KIND = [['moli', 'run', 21, 56], ['nene', 'run', 23, 47], ['booby', 'run', 25, 50], ['uau', 'run', 26, 47], ['zebradove', 'tree', 25, 36], ['whitetern', 'tree', 27, 38], ['redcrest', 'tree', 25, 36], ['javasparrow', 'tree', 25, 35], ['iiwi', 'tree', 40, 31], ['alae', 'pond', 23, 40], ['mallard', 'pond', 25, 43], ['aeo', 'pond', 24, 40]];

export function makeRunway(A) {
  const { X, by } = A;
  function play() {
    const lv = A.lv('tower'), N = 13 + lv * 3, [c, x, at] = board(W, H, 210), say = h('p.order', 'Draw a path from each bird to the ring of its own color.'), mate = A.along('tower');
    const ground = document.createElement('canvas'); ground.width = W * 2; ground.height = H * 2; const air = [], fx = []; let end = lv > 1 ? rnd(2) : 0, came = 0, landed = 0, pts = 0, lost = 0, bumps = 0, wait = .4, held = null, over = 0, chain = 0, chainT = 0, best = 0, windT = 26, out = null, outT = 9, lift = null, slow = 0;
    const start = () => ENDS[end], stop = () => ENDS[1 - end], runDir = () => Math.atan2(stop()[1] - start()[1], stop()[0] - start()[0]);
    const spots = { run: () => [...start(), 21], tree: () => TREE, pond: () => [POND[0], POND[1], 30] };
    function paint() { // everything that stands still is drawn once
      const g = ground.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#93d06c'; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) disc(g, i * 97 % W, i * 61 % H, 14 + i % 9, i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(60,140,60,.09)', 9);
      g.fillStyle = '#f6dfae'; g.beginPath(); g.moveTo(0, 372); g.bezierCurveTo(90, 352, 190, 392, W, 340); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.fillStyle = '#5fcbe6'; g.beginPath(); g.moveTo(0, 388); g.bezierCurveTo(90, 368, 190, 408, W, 358); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      g.save(); g.translate(160, 290); g.rotate(Math.atan2(ENDS[1][1] - ENDS[0][1], ENDS[1][0] - ENDS[0][0])); box(g, -138, -20, 276, 40, '#7d7788', 9); box(g, -138, -17, 276, 34, '#8f899a', 7); for (let i = -4; i < 5; i++) box(g, i * 25 - 7, -1.5, 14, 3, '#fff', 1); g.restore();
      disc(g, POND[0], POND[1], POND[2] + 6, '#f0dca6', POND[3] + 6); disc(g, POND[0], POND[1], POND[2], '#4fb8e6', POND[3]); disc(g, POND[0] - 8, POND[1] - 7, POND[2] * .66, '#79d0f0', POND[3] * .5); for (const [a, b] of [[-30, 14], [26, -15], [30, 10]]) { disc(g, POND[0] + a, POND[1] + b, 6, '#5fae4f', 4.5); disc(g, POND[0] + a + 2, POND[1] + b - 1, 2.2, '#ffb0cc'); }
      disc(g, TREE[0] + 5, TREE[1] + 8, 42, 'rgba(40,90,50,.28)', 38); for (let i = 0; i < 9; i++) disc(g, TREE[0] + Math.cos(i * .7) * 24, TREE[1] + Math.sin(i * .7) * 21, 19, i % 2 ? '#4fa553' : '#5cb75c'); disc(g, TREE[0], TREE[1], 24, '#74c968'); for (let i = 0; i < 9; i++) disc(g, TREE[0] + Math.cos(i * 2.4) * (10 + i * 2.6), TREE[1] + Math.sin(i * 2.4) * (9 + i * 2.4), 2.6, '#ff8fb8');
      box(g, 146, 196, 46, 26, '#fff4e0', 6); box(g, 146, 196, 46, 10, '#ff8a5a', 5); disc(g, 208, 208, 12, '#ffffff'); disc(g, 208, 208, 8, '#a9d9e6'); disc(g, 208, 208, 3, '#ff5470'); for (const [a, b] of [[24, 200], [300, 190], [14, 262], [292, 320], [150, 30], [180, 60]]) { disc(g, a + 2, b + 3, 10, 'rgba(40,90,50,.25)'); disc(g, a, b, 9, '#5cb75c'); disc(g, a - 2, b - 2, 5, '#7fd06a'); }
    }
    const nose = b => [b.x, b.y];
    function arrive() {
      const wish = KIND.filter(k => k[0] !== 'iiwi' || lv > 1), k = pick(wish), two = lv > 0 && k[0] === 'nene', hurt = lv > 2 && came > 3 && came % 6 === 4 && !air.some(b => b.tired); let q, i = 0;
      do { const s = rnd(4), u = R(); q = s === 0 ? [-16, 40 + u * 260] : s === 1 ? [W + 16, 40 + u * 250] : s === 2 ? [30 + u * 260, -16] : [30 + u * 260, H + 16]; } while (air.some(b => D(b.x - q[0], b.y - q[1]) < 92) && i++ < 20);
      const [sp, to, v, size] = k, a = Math.atan2(130 + R() * 130 - q[1], 90 + R() * 140 - q[0]); air.push({ sp, to, v: v * (1 + lv * .05), size, x: q[0], y: q[1], a, path: [], n: two ? 2 : 1, tail: [], ph: R() * 6, t: 0, in: 0, tired: hurt ? 17 : 0 }); came += 1; tone(700, 900, .08, { v: .08 }); if (hurt) { say.textContent = `A tired ${SPECIES[sp].name}! Bring it down first.`; call(sp, .5); }
    }
    const ring = (b, r = 24) => { const s = spots[b.to](); return D(b.x - s[0], b.y - s[1]) < r; };
    function down(b) { b.down = .001; b.path = []; landed++; const n = b.n * (b.tired ? 2 : 1); chain = chainT > 0 ? chain + 1 : 1; chainT = 5; best = Math.max(best, chain); pts += n + (chain > 2 ? 1 : 0); mate.set(pts); pling(Math.min(7, chain - 1), .32); fx.push({ x: b.x, y: b.y - 16, t: 0, s: b.tired ? 'Safe! +2' : chain > 2 ? `${chain} in a row!` : `+${n}` }); if (b.to === 'pond') { sfx.splash(); } if (held === b) held = null; if (chain === 5) say.textContent = pick(['“Five in a row! I am writing that down.”', '“Smooth as a feather!”']); }
    function bump(b, d) { bumps++; lost++; chain = 0; for (const q of [b, d]) { q.gone = 1; for (let i = 0; i < 7; i++) fx.push({ x: q.x, y: q.y, t: 0, f: i * .9 + R(), c: SPECIES[q.sp].look.back }); } held = null; sfx.tug(); hiss(.3, 700, { v: .3 }); slow = .5; say.textContent = lost > 2 ? '“All right, everybody down! We take a break.”' : pick(['“Ouch! They are fine. They are not speaking to each other.”', '“Bonk! Two sorry birds, one lost feather.”']); if (lost > 2) finish(); }
    finger(c, at, (a, b) => { if (over) return; if (out && D(a - out.x, b - out.y) < 28) { lift = { ...out, t: 0, a: runDir() }; out = null; outT = 13 - lv; sfx.flap(1); return; } let bd = 34; held = null; for (const q of air) { if (q.down || q.gone) continue; const l = D(q.x - a, q.y - b); if (l < bd) { bd = l; held = q; } } if (held) { held.path = []; held.ok = 0; tone(520, 640, .06, { v: .12 }); } },
      (a, b) => { const q = held; if (!q || q.ok || q.gone) return; a = clamp(a, 4, W - 4); b = clamp(b, 4, H - 4); const [lx, ly] = q.path.at(-1) || nose(q), l = D(a - lx, b - ly); if (l < 5) return; q.path.push([a, b]); const s = spots[q.to](); if (D(a - s[0], b - s[1]) < s[2]) {
        if (q.to === 'run' && Math.abs(angle(Math.atan2(b - ly, a - lx) - runDir())) > 2) { q.no = 1; return; } q.path.push([s[0], s[1]]); q.ok = 1; pling(5, .14); held = null; } }, () => { if (held?.no && !held.ok) say.textContent = 'From the arrow end, please! Birds land into the wind.'; if (held) held.no = 0; held = null; });
    const id = kit.open('Runway tower', [h('div.duo', c, h('div', say, mate.el))], () => { if (!over) { over = 1; mate.quit(); toast('Terry takes over. You left some birds in a very big circle', 3200); } });
    function finish() { if (over) return; over = 1; kit.later(id, 1500, () => { const team = mate.end(), s = clamp(landed / N, 0, 1) * (1 - lost * .1); kit.end(); A.paid2('tower', { score: s, pay: (6 + pts * (1.1 + lv * .04)) * team, best: pts, words: lost > 2 ? '“We lost some feathers, not our friends. Go again?”' : bumps ? '“A little bump is just a hug at speed. Good shift.”' : landed >= N - 1 ? '“Not one bump! They will tell their chicks about you.”' : '“Calm voice, steady wing. I like how you work.”', rows: [['Birds down safely', landed], ['Longest row', best], ['Bumps', bumps], ...(team > 1 ? [['Two towers, one sky', 'a quarter more']] : [])] }); A.prize('tower', 'headset'); }); }
    const wing = b => snap(b.sp, { view: 'top', size: 120, pose: { mode: 'fly', speed: 8, vy: 0 }, ph: [0, .9, 0, -1][(b.ph * 1.2 | 0) % 4] || .01 });
    const bird = (b, px, py, a, s, al = 1) => { x.save(); x.globalAlpha = al * .22; x.translate(px + 5, py + 9); x.rotate(a + PI / 2); disc(x, 0, 0, s * .34, '#1f3a2a', s * .26); x.restore(); x.save(); x.globalAlpha = al; x.translate(px, py); x.rotate(a + PI / 2); x.drawImage(wing(b), -s / 2, -s / 2, s, s); x.restore(); };
    function step(dt) {
      if ((wait -= dt) < 0 && came < N && air.filter(b => !b.down).length < 4 + lv) { arrive(); wait = clamp(5.4 - lv * .45 - came * .1, 2.1, 6) * (.75 + R() * .5); }
      if (lv > 1 && (windT -= dt) < 0 && !air.some(b => b.to === 'run' && (b.ok || b.down)) && !lift) { windT = 24 + R() * 10; end = 1 - end; hiss(1.1, 500, { v: .25 }); say.textContent = 'The wind turned! The big birds land from the other end now.'; }
      if (lv > 0 && !out && !lift && (outT -= dt) < 0 && came < N) { const s = start(), a = runDir() + PI / 2; out = { sp: pick(['kolea', 'moli', 'nene']), x: s[0] + Math.cos(a) * 34, y: s[1] + Math.sin(a) * 34, t: 0, size: 38 }; if (lv < 2 && outT > -1) say.textContent = 'Somebody wants to leave. Tap it when the runway is free.'; }
      if (out && (out.t += dt) > 20) { chain = 0; fx.push({ x: out.x, y: out.y - 14, t: 0, s: 'Hmpf!' }); out = null; outT = 14; say.textContent = '“I will walk, then.”'; }
      if (lift) { const l = lift; l.t += dt; const u = l.t / 3.4, s = start(), e = stop(), k = u * u * 1.9; l.x = s[0] + (e[0] - s[0]) * k; l.y = s[1] + (e[1] - s[1]) * k; l.up = k > .75; if (k > 1.6) { lift = null; pts += 2; mate.set(pts); fx.push({ x: clamp(l.x, 40, W - 40), y: clamp(l.y, 40, H - 40), t: 0, s: 'Bye! +2' }); pling(6, .2); } }
      chainT -= dt;
      for (const b of air) {
        b.t += dt; b.ph += dt * (b.sp === 'iiwi' ? 9 : 4.5);
        if (b.down) { b.down += dt; if (b.to === 'run') { const e = stop(), s = start(), k = clamp(b.down / 2.6, 0, 1), u = 1 - (1 - k) ** 2; b.x = s[0] + (e[0] - s[0]) * u * .78; b.y = s[1] + (e[1] - s[1]) * u * .78; b.a = runDir(); if (lift && !lift.up && D(b.x - lift.x, b.y - lift.y) < 22) { bump(b, lift); lift = null; } } if (b.down > (b.to === 'run' ? 3.2 : 1.6)) b.gone = 1; continue; }
        if (b.tired && (b.tired -= dt) <= 0) { b.gone = 1; lost++; chain = 0; if (held === b) held = null; fx.push({ x: b.x, y: b.y, t: 0, s: 'Plop!' }); sfx.splash(); say.textContent = '“It is resting in the grass. Next time, the tired ones first.”'; if (lost > 2) return finish(); continue; }
        let left = b.v * dt * (b.tired ? .85 : 1); if (b.path.length) { const [tx, ty] = b.path[0]; b.a += clamp(angle(Math.atan2(ty - b.y, tx - b.x) - b.a), -9 * dt, 9 * dt); while (left > 0 && b.path.length) { const [px, py] = b.path[0], l = D(px - b.x, py - b.y); if (l <= left) { b.x = px; b.y = py; left -= l; b.path.shift(); if (!b.path.length && b.ok) { down(b); break; } } else { b.x += (px - b.x) / l * left; b.y += (py - b.y) / l * left; left = 0; } } if (b.down) continue; }
        else { b.x += Math.cos(b.a) * left; b.y += Math.sin(b.a) * left; if (b.x > 24 && b.x < W - 24 && b.y > 24 && b.y < H - 24) b.in = 1; if (b.in && (b.x < 16 || b.x > W - 16 || b.y < 16 || b.y > H - 16)) { const w = Math.atan2(H / 2 - b.y, W / 2 - b.x); b.a += clamp(angle(w - b.a), -2.6 * dt, 2.6 * dt); } }
        if (b.n > 1 && (!b.tail.length || D(b.x - b.tail[0][0], b.y - b.tail[0][1]) > 3)) { b.tail.unshift([b.x, b.y, b.a]); if (b.tail.length > 11) b.tail.pop(); }
      }
      for (let i = 0; i < air.length; i++) { const b = air[i]; b.near = 0; if (b.down || b.gone || b.t < 1) continue; for (let j = 0; j < air.length; j++) { const d = air[j]; if (i === j || d.down || d.gone || d.t < 1) continue; const l = D(b.x - d.x, b.y - d.y); if (l < 46) b.near = 1; if (i < j && l < (b.size + d.size) * .235) { bump(b, d); break; } } }
      for (let i = air.length; i--;) if (air[i].gone) air.splice(i, 1); if (came >= N && !air.length && !lift) finish();
    }
    function draw(t) {
      x.drawImage(ground, 0, 0, W, H); const s = start(), dir = runDir();
      for (const [k, q] of [['run', [...s, 21]], ['tree', TREE], ['pond', [POND[0], POND[1], 30]]]) { const hot = held?.to === k; x.strokeStyle = HUE[k]; x.lineWidth = hot ? 5 : 3; x.globalAlpha = hot ? 1 : .8; x.beginPath(); x.arc(q[0], q[1], q[2] * (k === 'tree' ? .82 : 1) + (hot ? Math.sin(t * 8) * 2.5 : 0), 0, 7); x.stroke(); x.globalAlpha = 1; }
      x.save(); x.translate(s[0], s[1]); x.rotate(dir); for (let i = 0; i < 3; i++) { x.globalAlpha = .35 + .65 * Math.max(0, Math.sin(t * 5 - i)); line(x, [[-8 + i * 10, -7], [-1 + i * 10, 0], [-8 + i * 10, 7]], '#fff', 3.4); } x.restore(); x.globalAlpha = 1;
      for (const b of air) if (b.path.length) line(x, [[b.x, b.y], ...b.path], b.ok ? HUE[b.to] : 'rgba(255,255,255,.85)', b.ok ? 3.4 : 3, [2, 7]);
      if (out) { const k = Math.sin(t * 6) * 2; bird({ ...out, ph: 0 }, out.x, out.y, dir, out.size); disc(x, out.x + 14, out.y - 20 + k, 10, '#fff'); text(x, '!', out.x + 14, out.y - 19 + k, 15, '#ff5470'); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.arc(out.x, out.y, 20, -PI / 2, -PI / 2 + 6.283 * (1 - out.t / 20)); x.stroke(); }
      for (const b of air) {
        if (b.down) { const k = b.to === 'run' ? 1 - b.down * .04 : clamp(1 - b.down * .35, .4, 1); bird({ ...b, ph: 0 }, b.x, b.y, b.a, b.size * k, clamp((b.to === 'run' ? 3.2 : 1.6) - b.down, 0, 1)); if (b.to === 'pond') { x.strokeStyle = `rgba(255,255,255,${clamp(1 - b.down, 0, 1)})`; x.lineWidth = 2; x.beginPath(); x.ellipse(b.x, b.y, 8 + b.down * 22, 5 + b.down * 15, 0, 0, 7); x.stroke(); } continue; }
        const r = b.size * .46, warn = b.near && Math.sin(t * 16) > 0; x.globalAlpha = .28; disc(x, b.x, b.y, r, warn ? '#ff2a4a' : HUE[b.to]); x.globalAlpha = 1; x.strokeStyle = warn ? '#ff2a4a' : HUE[b.to]; x.lineWidth = b === held ? 4 : 2.6; x.beginPath(); x.arc(b.x, b.y, r, 0, 7); x.stroke();
        if (b.n > 1 && b.tail.length > 6) { const q = b.tail.at(-1); bird({ ...b, ph: b.ph + 1 }, q[0] + Math.cos(q[2] + 1.6) * 8, q[1] + Math.sin(q[2] + 1.6) * 8, q[2], b.size * .8); } bird(b, b.x, b.y, b.a, b.size);
        if (b.tired) { x.strokeStyle = '#ffe14a'; x.lineWidth = 4; x.beginPath(); x.arc(b.x, b.y, r + 5, -PI / 2, -PI / 2 + 6.283 * b.tired / 17); x.stroke(); text(x, 'zz', b.x + r, b.y - r, 13, '#fff', 'center', INK); }
      }
      if (lift) bird({ ...lift, ph: t * 9 }, lift.x, lift.y, lift.a, lift.size * (1 + Math.min(.4, lift.t * .1)));
      if (lv > 3) for (let i = 0; i < 4; i++) { const a = (i * 113 + t * 9) % (W + 160) - 80, b = 60 + i * 88 + Math.sin(t * .4 + i) * 16; for (let k = 0; k < 4; k++) disc(x, a + k * 26 - 40, b + (k % 2) * 9, 30, 'rgba(255,255,255,.34)', 20); }
      for (const f of fx) { f.t += 1 / 60; if (f.s) text(x, f.s, f.x, f.y - f.t * 26, 15, '#fff', 'center', INK); else { x.save(); x.globalAlpha = clamp(1.4 - f.t, 0, 1); x.translate(f.x + Math.cos(f.f) * f.t * 34, f.y + Math.sin(f.f) * f.t * 34 + f.t * f.t * 14); x.rotate(f.f + f.t * 4); disc(x, 0, 0, 6, f.c, 2.2); x.restore(); } } for (let i = fx.length; i--;) if (fx[i].t > 1.4) fx.splice(i, 1);
      box(x, 8, 8, 92, 25, 'rgba(59,31,63,.82)', 12); text(x, `${landed} of ${N}`, 54, 21, 14, '#fff'); for (let i = 0; i < 3; i++) { x.save(); x.translate(W - 20 - i * 20, 21); x.rotate(.6); disc(x, 0, 0, 5, i < 3 - lost ? '#fff' : 'rgba(255,255,255,.28)', 11); line(x, [[0, -8], [0, 14]], i < 3 - lost ? '#ff8a5a' : 'rgba(255,255,255,.3)', 1.6); x.restore(); }
    }
    paint(); (A.test = A.test || {}).tower = { air, spots, get held() { return held; }, state: () => ({ landed, lost, came, pts, over, end, lift: !!lift, out }), step };
    kit.run(id, (t, dt) => { if (!over) { slow = Math.max(0, slow - dt); step(dt * (slow ? .35 : 1)); } draw(t); });
  }
  const start = () => A.office('tower', ['Birds come in from all sides. Drag a line from a bird to the ring of its own color.', 'Orange is the runway, for the big ones. They must land at the end with the arrows.', 'Pink is the tree, blue is the pond. If two birds bump, you lose a feather. You have three.'], play);
  return { offers: f => f.id === 'terry' && [h('button.btn.small.gold', { onclick: () => { X.shut(); start(); } }, 'Guide some birds')], acts(add) { if (by('terry', 4)) add('Work in the tower', start, .4); }, play };
}
