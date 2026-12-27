// The sound of the DJ stage: two record decks, one filter and one volume. A deck only knows which record it has, where the
// needle is and how fast it turns, so a friend's phone can play exactly the same thing from a few numbers.
import { bus } from './audio.js';
import { press, RATE, BEATS } from './djsynth.js';
import { RECORDS } from './djdata.js';

const mod = (a, n) => (a % n + n) % n, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const wrap = b => mod(b + BEATS / 2, BEATS) - BEATS / 2; // the shorter way round a record

export function makeMix() {
  // ---------- pressing the records, a little on every frame ----------
  const ready = new Map(), line = []; let job = null, used = 0;
  function want(i) { const q = ready.get(i); if (q) { q.used = ++used; return q; } if (job?.i !== i && !line.includes(i)) line.push(i); return null; }
  function work(ac, ms) {
    const end = performance.now() + ms; do {
      if (!job) { if (!line.length) return; const i = line.shift(); job = { i, it: press(RECORDS[i]) }; } const r = job.it.next(); if (!r.done) continue;
      const { beat, tune, L } = r.value, make = a => { const b = ac.createBuffer(1, L, RATE); b.getChannelData(0).set(a); return b; }, all = new Float32Array(L), back = new Float32Array(L); for (let k = 0; k < L; k++) back[L - 1 - k] = all[k] = beat[k] + tune[k] * .7;
      ready.set(job.i, { beat: make(beat), tune: make(tune), all: make(all), back: make(back), used: ++used }); job = null; // keep few: each one is about nine megabytes
      while (ready.size > 4) { let old = null; for (const [k, q] of ready) if (!decks.some(d => d.rec === k) && (old == null || q.used < ready.get(old).used)) old = k; if (old == null) break; ready.delete(old); }
    } while (performance.now() < end);
  }
  // ---------- the wires ----------
  let W = null, last = 0, lastWall = 0, volume = 0, muffle = 0;
  function wires(b) {
    if (W?.ac === b.ac) return W; const { ac, out } = b, low = ac.createBiquadFilter(), vol = ac.createGain(), squeeze = ac.createDynamicsCompressor(), cue = ac.createGain(); low.type = 'lowpass'; low.frequency.value = 15000; vol.gain.value = 0; squeeze.threshold.value = -9; squeeze.ratio.value = 6; squeeze.attack.value = .004; squeeze.release.value = .12; low.connect(vol).connect(squeeze).connect(out); cue.connect(vol); return W = { ac, low, vol, cue };
  }
  class Deck {
    constructor() { this.rec = -1; this.pos = 0; this.rate = 1; this.v = 0; this.tune = 1; this.held = 0; this.src = null; }
    get bpm() { return this.rec < 0 ? 0 : RECORDS[this.rec].bpm * this.rate; }
    put(rec, pos, rate) { if (rec !== this.rec || this.src && Math.abs(wrap(pos - this.pos)) * 60 / RECORDS[rec].bpm > .05) this.stop(); this.rec = rec; this.pos = pos; if (rate) this.rate = rate; }
    stop() { const s = this.src; this.src = null; if (!s || !W) return; const t = W.ac.currentTime; s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, .008); for (const q of s.l) try { q.stop(t + .06); } catch { } }
    clear() { this.stop(); this.rec = -1; this.v = 0; }
    begin(q) {
      const { ac, low } = W, t = ac.currentTime + .012, spb = 60 / RECORDS[this.rec].bpm, g = ac.createGain(), l = []; g.gain.value = 0; g.connect(low); const parts = [q.beat, q.tune].map(b => { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = this.rate; v.gain.value = b === q.tune ? this.tune : 1; s.connect(v).connect(g); s.start(t, mod(this.pos * spb + .012 * this.rate, b.duration)); l.push(s); return v; }); this.src = { g, l, tune: parts[1] };
    }
    tick(d) {
      if (this.rec < 0) return; this.pos += d * RECORDS[this.rec].bpm / 60 * this.rate; if (!W?.on) { if (this.src) this.stop(); return; } const q = want(this.rec); if (!q) return; if (!this.src) this.begin(q);
      const t = W.ac.currentTime, s = this.src; for (const p of s.l) if (Math.abs(p.playbackRate.value - this.rate) > 1e-5) p.playbackRate.value = this.rate; s.g.gain.setTargetAtTime(this.held ? 0 : this.v, t, .018); s.tune.gain.setTargetAtTime(this.tune, t, .03);
    }
  }
  const decks = [new Deck(), new Deck()];
  // Moving the record by hand: tiny pieces of it, forward or backward, at the speed of the finger
  const grain = { at: 0, t: 0 };
  function scratch(d, speed, dt) {
    const q = ready.get(d.rec); if (!W?.on || !q) return; grain.t -= dt; const len = q.all.duration; grain.at = mod(grain.at + speed * dt, len); const v = Math.abs(speed); if (v < .15 || grain.t > 0) return; grain.t = .032;
    const { ac, low } = W, t = ac.currentTime + .004, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = speed > 0 ? q.all : q.back; s.loop = true; s.playbackRate.value = clamp(v, .25, 3.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.95, t + .012); g.gain.setValueAtTime(.95, t + .034); g.gain.linearRampToValueAtTime(0, t + .056); s.connect(g).connect(low); s.start(t, speed > 0 ? grain.at : mod(len - grain.at, len)); s.stop(t + .06);
  }
  return {
    decks, want, scratch, hold(d) { d.held = 1; grain.at = mod(d.pos * 60 / RECORDS[d.rec].bpm, ready.get(d.rec)?.all.duration || 1); grain.t = 0; }, letGo(d) { d.held = 0; }, isReady: i => ready.has(i) || !W?.on,
    // Seconds since the last call, by the clock that the sound runs on. Everything else follows this
    step(vol, filter) {
      const b = bus(), wall = performance.now() / 1000, dw = lastWall ? wall - lastWall : 0; lastWall = wall; let d = dw; if (b) { const w = wires(b), t = b.ac.currentTime; if (w.on) d = Math.max(0, t - last); last = t; w.on = 1; } else if (W) W.on = 0;
      if (W?.on) { const t = W.ac.currentTime; if (Math.abs(vol - volume) > .004) W.vol.gain.setTargetAtTime(volume = vol, t, .05); if (Math.abs(filter - muffle) > .004) { muffle = filter; W.low.frequency.setTargetAtTime(15000 * (260 / 15000) ** filter, t, .015); W.low.Q.setTargetAtTime(.7 + filter * 5, t, .03); } work(W.ac, line.length > 1 || decks.some(q => q.rec >= 0 && !ready.has(q.rec)) ? 7 : 4); }
      for (const q of decks) q.tick(d); return d;
    },
    quiet() { for (const q of decks) q.clear(); }, get on() { return !!W?.on; }, get at() { return { ready: [...ready.keys()], line: line.length }; },
  };
}
