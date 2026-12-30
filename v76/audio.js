import { SPECIES, REAL } from './data.js';
let ac, out, clues, to, still = false, music = 0, step = 0; export let muted = false;
export function wakeAudio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); if (!out) { to = out = ac.createGain(); out.connect(ac.destination); clues = ac.createGain(); clues.connect(ac.destination); level(); ambience(); } } catch { } }
export function mute(v) { muted = v; level(); }
const level = () => { if (out) { out.gain.value = muted || still ? 0 : .5; clues.gain.value = muted ? 0 : .9; } };
// Prop hunt: the whole world goes quiet, music too, and only what is played inside clue() is heard. side: -1 is left, 1 is right
export function hush(v) { still = !!v; level(); }
export function clue(play, side = 0) { if (!ready() || !out) return; const p = ac.createStereoPanner?.(); if (p) { p.pan.value = side; p.connect(clues); } to = p || clues; try { return play(); } finally { to = out; } }
const ready = () => ac && ac.state === 'running' && !muted; export const bus = () => ready() && out ? { ac, out } : null; // for djmix.js, which plays whole records
export function tone(f0, f1, d, { t = 0, v = .3, type = 'sine', a = .008 } = {}) { if (!ready()) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(to); o.start(s); o.stop(s + d + .02); }
let nb; export function hiss(d, f, { v = .2, t = 0, q = 1 } = {}) { if (!ready()) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), w = ac.currentTime + t; s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, w); g.gain.exponentialRampToValueAtTime(.001, w + d); s.connect(b).connect(g).connect(to); s.start(w); s.stop(w + d); }
export function call(sp, v = 1) { let t = 0; for (const [a, b, d, k] of (SPECIES[sp] || SPECIES.robin).call) { tone(a, b, d, { t, v: .22 * v, type: k === 'q' ? 'sawtooth' : k === 's' ? 'triangle' : 'sine' }); if (k === 's') hiss(d, a * 1.5, { t, v: .12 * v, q: 2 }); t += d + .05; } return t; }
export const sfx = {
  flap: v => hiss(.13, 480, { v: .16 * v }), splash: () => { hiss(.5, 900, { v: .4, q: .6 }); hiss(.3, 2600, { v: .2, t: .06 }); }, pick: () => { tone(620, 940, .09); tone(940, 1400, .12, { t: .07 }); }, tug: () => tone(210, 330, .12, { type: 'triangle' }), eat: () => { for (const t of [0, .1, .2]) hiss(.06, 1700, { t, v: .28, q: 3 }); },
  good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .26, { t: i * .09, v: .2, type: 'triangle' })), tap: () => tone(700, 760, .05, { v: .12 }), land: () => hiss(.1, 260, { v: .25 }), love: () => { tone(784, 880, .16, { v: .2 }); tone(1046, 1174, .24, { t: .13, v: .2 }); }, ring: () => { tone(880, 1320, .2, { v: .22 }); tone(1320, 1760, .24, { t: .08, v: .16 }); }, crack: () => { for (const t of [0, .16, .3]) hiss(.05, 3200, { t, v: .4, q: 2 }); },
};
function ambience() { setInterval(() => { if (!ready() || document.hidden || Math.random() > .35) return; const k = REAL.filter(s => !/duck|mallard|puffin|flamingo|macaw|toucan|barnowl|eagle/.test(s)); call(k[Math.random() * k.length | 0], .1 + Math.random() * .12); }, 1700); }
// A little band that plays while anyone near you dances. It follows the shared clock, so phones side by side stay in time.
const B = [0, 0, 7, 0, 5, 5, 3, 5], M = [12, 0, 15, 17, 0, 19, 17, 15, 12, 0, 10, 12, 0, 15, 0, 0];
export function dance(on) {
  if (!ready() || !on) { music = 0; return; } const S = 60 / 114 / 2, now = Date.now() / 1000; if (!music) { music = 1; step = Math.ceil(now / S); }
  while (step * S < now + .15) { const t = Math.max(0, step * S - now), i = step % 16, f = n => 196 * 2 ** (n / 12); if (i % 4 === 0) tone(130, 45, .16, { t, v: .5 }); if (i % 4 === 2) hiss(.09, 1900, { t, v: .22 }); if (i % 2) hiss(.03, 7000, { t, v: .1 }); if (i % 2 === 0) tone(f(B[i / 2]) / 2, f(B[i / 2]) / 2, .2, { t, v: .22, type: 'triangle' }); if (M[i]) tone(f(M[i]), f(M[i]), .17, { t, v: .1, type: 'square' }); step++; }
}
