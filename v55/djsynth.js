// The records of the DJ stage, played by the phone itself: there are no sound files. Each record is written down in
// djdata.js as chords, a bass line, a melody and a drum pattern, and this turns it into sound. No page is needed, so it
// can be tried in Node. All of the music was made up for this game.
export const RATE = 32000, BEATS = 32; // every record is eight bars long and then goes round again
const TAU = Math.PI * 2, exp = Math.exp, sin = Math.sin, hz = m => 440 * 2 ** ((m - 69) / 12);
let seed = 7; const noise = () => { seed = Math.imul(seed, 1664525) + 1013904223 | 0; return seed / 2147483648; };
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10] };
const QUALITY = { '': [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10] }, NAMES = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
export const chordOf = s => { const [, r, q] = /^([A-G][#b]?)(.*)$/.exec(s); return [NAMES[r], QUALITY[q]]; };
export const degree = (rec, d) => { const s = SCALES[rec.scale], i = d - 1; return rec.key + s[(i % 7 + 7) % 7] + 12 * Math.floor(i / 7); };
// 'x', '.' and '-' (hold), one bar at a time. Gives [step, what, how many steps long]
export function read(bar) { const l = bar.includes(' ') ? bar.trim().split(/\s+/) : [...bar], out = []; l.forEach((c, i) => { if (c === '.' || c === '-') return; let n = 1; while (l[i + n] === '-') n++; out.push([i / l.length * 16, c, n / l.length * 16]); }); return out; }

// a saw wave without the harsh edge
const blep = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0, saw = (p, d) => 2 * p - 1 - blep(p, d), pulse = (p, d, w) => saw(p, d) - saw((p + 1 - w) % 1, d);

// Each voice adds itself to b from sample i on, and goes round at the end so that the loop has no seam
const VOICE = {
  keys(put, f, T, v) { const n = (T + .5) * RATE, w = TAU * f / RATE; for (let j = 0; j < n; j++) { const t = j / RATE, e = exp(-t * 2.4) * Math.min(1, j / 90) * (t > T ? exp(-(t - T) * 14) : 1); put(j, v * e * sin(w * j + 1.1 * exp(-t * 5) * sin(w * j) + .22 * exp(-t * 16) * sin(w * 14 * j))); } },
  marimba(put, f, T, v) { const n = .55 * RATE, w = TAU * f / RATE; for (let j = 0; j < n; j++) { const t = j / RATE; put(j, v * Math.min(1, j / 40) * (sin(w * j) * exp(-t * 8) + .34 * sin(w * 3.98 * j) * exp(-t * 26) + .1 * sin(w * 9.2 * j) * exp(-t * 60))); } },
  steel(put, f, T, v) { const n = (T + .5) * RATE, w = TAU * f / RATE; for (let j = 0; j < n; j++) { const t = j / RATE, e = exp(-t * 3.6) * Math.min(1, j / 60) * (t > T ? exp(-(t - T) * 9) : 1); put(j, v * e * (sin(w * j) + .5 * sin(w * 2.004 * j) * (.7 + .3 * sin(t * 36)) + .26 * sin(w * 3.01 * j) * exp(-t * 5) + .12 * sin(w * 4.17 * j) * exp(-t * 12))); } },
  uke(put, f, T, v) { // a plucked string: a short ring of noise that goes round and gets softer. Read a little faster or slower, so that it is in tune
    const N = Math.max(2, Math.floor(RATE / f)), l = new Float32Array(N), go = (N - .5) * f / RATE; let y = 0, k = 0, a = 0, b = 0, at = 1; for (let i = 0; i < N; i++) l[i] = y = y * .45 + noise() * .55;
    const n = (T + .25) * RATE; for (let j = 0; j < n; j++) { at += go; while (at >= 1) { at--; a = b; b = l[k]; const m = (k + 1) % N; l[k] = (b + l[m]) * .4975; k = m; } put(j, v * 1.7 * (a + (b - a) * at) * (j / RATE > T ? exp(-(j / RATE - T) * 16) : 1)); }
  },
  organ(put, f, T, v) { const n = (T + .03) * RATE, w = TAU * f / RATE; for (let j = 0; j < n; j++) { const e = Math.min(1, j / 120, (n - j) / 700); put(j, v * .55 * e * (sin(w * j) + .6 * sin(w * 2 * j) + .35 * sin(w * 3 * j) + .16 * sin(w * 6 * j))); } },
  pad(put, f, T, v) { const n = (T + .3) * RATE, d = f / RATE, a = .16 * RATE; let p = .1, q = .5, r = .8, y = 0, z = 0; for (let j = 0; j < n; j++) { p = (p + d) % 1; q = (q + d * 1.006) % 1; r = (r + d * .994) % 1; const s = (saw(p, d) + saw(q, d) + saw(r, d)) / 3; y += (s - y) * .16; z += (y - z) * .16; put(j, v * z * Math.min(1, j / a, (n - j) / (.3 * RATE))); } },
  stab(put, f, T, v) { const n = (T + .12) * RATE, d = f / RATE; let p = 0, q = .4, y = 0, z = 0; for (let j = 0; j < n; j++) { const t = j / RATE; p = (p + d) % 1; q = (q + d * 1.008) % 1; const c = .1 + .42 * exp(-t * 9); y += ((saw(p, d) + saw(q, d)) / 2 - y) * c; z += (y - z) * c; put(j, v * z * Math.min(1, j / 50) * exp(-t * 3) * (t > T ? exp(-(t - T) * 30) : 1)); } },
  lead(put, f, T, v) { const n = (T + .08) * RATE; let p = 0, y = 0; for (let j = 0; j < n; j++) { const t = j / RATE, d = f / RATE * (1 + .006 * sin(t * 34) * Math.min(1, Math.max(0, t - .16) * 5)); p = (p + d) % 1; y += (pulse(p, d, .34) * .7 - y) * .3; put(j, v * y * Math.min(1, j / 160) * (.55 + .45 * exp(-t * 5)) * (t > T ? exp(-(t - T) * 40) : 1)); } },
  whistle(put, f, T, v) { const n = (T + .14) * RATE; let p = 0, y = 0; for (let j = 0; j < n; j++) { const t = j / RATE; p += TAU * f / RATE * (1 + .008 * sin(t * 33) * Math.min(1, t * 3) - .03 * exp(-t * 40)); y += (noise() - y) * .3; put(j, v * (sin(p) + .13 * sin(p * 2) + .035 * y) * Math.min(1, j / 700) * (t > T ? exp(-(t - T) * 24) : 1)); } },
  clav(put, f, T, v) { const n = (T + .06) * RATE, d = f / RATE; let p = 0, y = 0, z = 0; for (let j = 0; j < n; j++) { const t = j / RATE; p = (p + d) % 1; const s = pulse(p, d, .14) * 1.3; y += (s - y) * (.16 + .5 * exp(-t * 22)); z += (y - z) * .02; put(j, v * (y - z) * exp(-t * 6) * (t > T ? exp(-(t - T) * 60) : 1)); } },
  // the basses have plenty of overtones, or a phone would not play them at all
  round(put, f, T, v) { const n = (T + .05) * RATE, w = TAU * f / RATE; for (let j = 0; j < n; j++) { const t = j / RATE, e = Math.min(1, j / 130) * (.6 + .4 * exp(-t * 6)) * (t > T ? exp(-(t - T) * 60) : 1); put(j, v * e * (sin(w * j) + .5 * sin(2 * w * j) + .3 * sin(3 * w * j) * exp(-t * 4) + .16 * sin(5 * w * j) * exp(-t * 9))); } },
  growl(put, f, T, v) { const n = (T + .04) * RATE, d = f / RATE; let p = 0, q = .3, y = 0, z = 0; for (let j = 0; j < n; j++) { const t = j / RATE, c = .05 + .3 * exp(-t * 11); p = (p + d) % 1; q = (q + d * 1.005) % 1; y += ((saw(p, d) + saw(q, d)) * .6 - y) * c; z += (y - z) * c; put(j, v * 1.25 * z * Math.min(1, j / 60) * (t > T ? exp(-(t - T) * 60) : 1)); } },
  slap(put, f, T, v) { const n = (T + .04) * RATE, d = f / RATE; let p = 0, y = 0; for (let j = 0; j < n; j++) { const t = j / RATE; p = (p + d) % 1; y += (saw(p, d) - y) * (.07 + .6 * exp(-t * 30)); put(j, v * 1.1 * y * Math.min(1, j / 40) * exp(-t * 2.2) * (t > T ? exp(-(t - T) * 60) : 1)); } },
};
const DRUM = {
  kick(put, v) { let p = 0; for (let j = 0; j < .34 * RATE; j++) { const t = j / RATE; p += TAU * (48 + 130 * exp(-t * 32)) / RATE; put(j, v * (sin(p) * exp(-t * 8.5) + .3 * noise() * exp(-t * 260))); } },
  thud(put, v) { let p = 0; for (let j = 0; j < .4 * RATE; j++) { const t = j / RATE; p += TAU * (62 + 90 * exp(-t * 24)) / RATE; put(j, v * Math.tanh(1.5 * sin(p) * exp(-t * 7))); } },
  snare(put, v) { let y = 0; for (let j = 0; j < .22 * RATE; j++) { const t = j / RATE, w = noise(); y += (w - y) * .25; put(j, v * ((w - y) * .7 * exp(-t * 19) + .55 * sin(TAU * 196 * t) * exp(-t * 26))); } },
  clap(put, v) { let y = 0, z = 0; for (let j = 0; j < .26 * RATE; j++) { const t = j / RATE, w = noise(), e = t < .03 ? exp(-(t % .01) * 260) : exp(-(t - .03) * 21); y += (w - y) * .42; z += (y - z) * .13; put(j, v * 1.5 * (y - z) * e); } },
  rim(put, v) { for (let j = 0; j < .06 * RATE; j++) { const t = j / RATE; put(j, v * (sin(TAU * 1720 * t) * .7 + sin(TAU * 820 * t) * .6) * exp(-t * 85)); } },
  hat(put, v, d = 70) { let y = 0; for (let j = 0; j < 5 / d * RATE; j++) { const w = noise(); y += (w - y) * .62; put(j, v * (w - y) * exp(-j / RATE * d)); } },
  open(put, v) { DRUM.hat(put, v, 15); },
  shake(put, v) { let y = 0; for (let j = 0; j < .09 * RATE; j++) { const w = noise(); y += (w - y) * .5; put(j, v * .8 * (w - y) * sin(Math.PI * j / (.09 * RATE))); } },
  crash(put, v) { let y = 0; for (let j = 0; j < 1.3 * RATE; j++) { const w = noise(); y += (w - y) * .5; put(j, v * (w - y) * exp(-j / RATE * 3.4)); } },
  tom(put, v, f = 110) { let p = 0; for (let j = 0; j < .36 * RATE; j++) { const t = j / RATE; p += TAU * f * (1 + .5 * exp(-t * 26)) / RATE; put(j, v * (sin(p) + .25 * sin(p * 1.6) * exp(-t * 30)) * exp(-t * 9)); } },
  conga(put, v, f = 230) { let p = 0; for (let j = 0; j < .2 * RATE; j++) { const t = j / RATE; p += TAU * f * (1 + .12 * exp(-t * 60)) / RATE; put(j, v * (sin(p) + .3 * sin(p * 2.3) * exp(-t * 50)) * exp(-t * 17)); } },
};
const KIT = { k: ['kick', .95], K: ['thud', .9], s: ['snare', .62], c: ['clap', .55], r: ['rim', .4], h: ['hat', .26], o: ['open', .24], z: ['shake', .3], t: ['tom', .6, 98], T: ['tom', .6, 147], m: ['tom', .55, 196], g: ['conga', .42, 220], G: ['conga', .42, 330], X: ['crash', .26] };

// Works in small steps, so that the game can keep drawing in between: call next() until it is done
export function* press(rec) {
  const spb = RATE * 60 / rec.bpm, L = Math.round(BEATS * spb), beat = new Float32Array(L), tune = new Float32Array(L), step = L / (BEATS * 4), sec = step / RATE; seed = 7;
  const when = s => (s + (Math.round(s) % 2 ? rec.swing || 0 : 0)) * step, into = (b, s) => { const i = Math.round(when(s)); return (j, v) => { b[(i + j) % L] += v; }; };
  for (let bar = 0; bar < 8; bar++) {
    const kit = bar % 4 === 3 && rec.fill && (bar === 7 || rec.fills) ? { ...rec.drums, ...rec.fill } : rec.drums;
    for (const [k, line] of Object.entries(kit)) for (const [s, ch] of read(line)) { const [name, v, x] = KIT[k]; DRUM[name](into(beat, bar * 16 + s), v * (ch === 'o' ? .5 : 1) * (.96 + noise() * .04), x); }
    if (!bar) DRUM.crash(into(beat, 0), .22); yield;
    const [root, q] = chordOf(rec.chords[bar]), bass = rec.bass.length > 1 ? rec.bass[bar % rec.bass.length] : rec.bass[0], low = 36 + (root + 12 - (rec.low || 0)) % 12 + (rec.low || 0);
    for (const [s, c, n] of read(bass)) VOICE[rec.bassOn](into(tune, bar * 16 + s), hz(low + ({ 0: 0, 3: q[1], 5: 7, 7: 10, 8: 12, 2: 2, 6: 9 })[c]), n * sec * .92, .34 * (rec.bassV || 1)); yield;
    for (const [voice, pattern, base, v, arp] of rec.comp) { const top = q.map(i => { let m = base + (root - base % 12 + 24) % 12 + i; while (m > base + 13) m -= 12; return m; }).sort((a, b) => a - b); let i = 0; for (const [s, , n] of read(pattern)) if (arp) { const l = [...top, top[0] + 12]; VOICE[voice](into(tune, bar * 16 + s), hz(l[[0, 1, 2, 3, 2, 1][i++ % 6] % l.length]), n * sec * .9, v); } else top.forEach((m, k) => VOICE[voice](into(tune, bar * 16 + s + k * (voice === 'uke' ? .16 : 0)), hz(m), n * sec * .9, v / Math.sqrt(top.length))); yield; }
    for (const [s, c, n] of read(rec.song[bar])) VOICE[rec.sings](into(tune, bar * 16 + s), hz(degree(rec, +c)), n * sec * .95, rec.loud || .3); yield;
  }
  if (rec.pump) for (let i = 0; i < L; i++) tune[i] *= 1 - rec.pump * exp(-(i % spb) / spb * 5.5); // the music makes room for the drum
  yield; for (const [b, goal] of [[beat, .13], [tune, .15]]) { let s = 0; for (let i = 0; i < L; i++) s += b[i] * b[i]; const g = goal / Math.sqrt(s / L); for (let i = 0; i < L; i++) b[i] = Math.tanh(b[i] * g * 1.1) / 1.1; }
  return { beat, tune, L };
}
