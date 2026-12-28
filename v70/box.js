// The box that wished-for things run in. Their little programs are written by Claude while people play, so they get a room without
// doors: a worker inside a frame that has no address of its own, no storage and no network. All they can do is send notes, which made.js reads.
const WORKER = `
const post = postMessage.bind(self), F = Function; let L = null;
for (const k of ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebTransport', 'EventSource', 'importScripts', 'indexedDB', 'caches', 'Worker', 'SharedWorker', 'BroadcastChannel', 'setTimeout', 'setInterval', 'postMessage', 'close', 'Notification', 'WebAssembly']) { try { self[k] = undefined; } catch {} try { Object.defineProperty(self, k, { value: undefined, configurable: false, writable: false }); } catch {} }
const num = (v, d = 0) => Number.isFinite(+v) ? +v : d, txt = (s, n) => String(s ?? '').slice(0, n), KEYS = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'sx', 'sy', 'sz', 'visible'];
self.onmessage = e => { const m = e.data; try { on[m.i]?.(m); } catch (err) { post({ o: 'err', msg: txt(err && err.message || err, 300) }); } };
const on = {
  init(m) {
    const parts = {}, last = {}, ticks = [], saves = [], buttons = [], out = []; let seeds = m.seeds, t0 = 0, clock = m.clock, birds = [], shared = new Map(m.saved), own = new Map(m.mine), made = 0;
    const fx = (...a) => { if (out.length < 40) out.push(a); }, plain = v => JSON.parse(JSON.stringify(v ?? null));
    for (const g of m.groups) parts[g] = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, sx: 1, sy: 1, sz: 1, visible: true };
    const api = {
      part: g => { if (!parts[g]) throw new Error('there is no group called ' + g); return parts[g]; }, onTick: f => { ticks.push(f); }, clock: () => clock,
      button: (label, f, reach = 4, x = 0, z = 0) => { const b = { label: txt(label, 22), hidden: false }; if (typeof f !== 'function') throw new Error('button needs a function'); if (buttons.length < 5) buttons.push({ b, f, reach: num(reach, 4), x: num(x), z: num(z) }); return b; },
      birds: (r = 20) => birds.filter(b => Math.hypot(b.x, b.z) <= r).map(b => ({ ...b })), say: t => fx('say', txt(t, 120)), tell: t => fx('tell', txt(t, 140)), sign: (i, t) => fx('sign', num(i) | 0, txt(t, 60)),
      sound: n => fx('sound', txt(n, 12)), tone: (hz, s = .3, v = .5) => fx('tone', num(hz, 440), num(s, .3), num(v, .5)), burst: (k, x = 0, y = 1, z = 0, n = 6) => fx('burst', txt(k, 10), num(x), num(y, 1), num(z), num(n, 6)),
      push: (x, y, z) => fx('push', num(x), num(y), num(z)), move: (x, y, z) => fx('move', num(x), num(y), num(z)), boost: (k, s = 30) => fx('boost', txt(k, 8), num(s, 30)), give: n => { n = Math.max(0, Math.round(num(n))); seeds += n; fx('give', n); },
      pay: n => { n = Math.max(0, Math.round(num(n))); if (seeds < n) return false; seeds -= n; fx('pay', n); return true; },
      saved: (k, d = null) => shared.has(k) ? plain(shared.get(k)) : d, save: (k, v) => { v = plain(v); shared.set(txt(k, 40), v); fx('save', txt(k, 40), v); }, onSaved: f => { saves.push(f); }, mine: (k, d = null) => own.has(k) ? plain(own.get(k)) : d, keep: (k, v) => { v = plain(v); own.set(txt(k, 40), v); fx('keep', txt(k, 40), v); },
    };
    new F(...Object.keys(api), 'self', 'globalThis', 'window', 'document', '"use strict";\\n' + m.code)(...Object.values(api));
    const frame = () => {
      const p = []; for (const g in parts) { const v = parts[g], a = KEYS.map(k => k === 'visible' ? v.visible ? 1 : 0 : num(v[k], k[0] === 's' ? 1 : 0)), s = a.join(); if (s !== last[g]) { last[g] = s; p.push([g, ...a]); } }
      post({ o: 'frame', p, b: buttons.map(({ b, reach, x, z }) => [txt(b.label, 22), b.hidden ? 1 : 0, reach, x, z]), fx: out.splice(0) });
    };
    L = { tick(m) { clock = m.clock; birds = m.birds; seeds = m.seeds; t0 += m.dt; for (const f of ticks) f(m.dt, t0); frame(); }, press(m) { birds = m.birds; seeds = m.seeds; const b = buttons[m.n]; if (b) b.f(birds.find(q => q.me) || { id: 'me', name: '', x: 0, y: 0, z: 0, me: true, npc: false }); frame(); }, saved(m) { shared.set(m.k, m.v); for (const f of saves) f(m.k, plain(m.v)); frame(); } };
    frame();
  },
  tick: m => L?.tick(m), press: m => L?.press(m), saved: m => L?.saved(m),
};`;
const PAGE = `<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:"><script>
const u = URL.createObjectURL(new Blob([${JSON.stringify(WORKER)}], { type: 'text/javascript' }));
onmessage = e => { const p = e.ports[0]; if (!p) return; let w; try { w = new Worker(u); } catch (err) { p.postMessage({ o: 'none' }); return; } w.onmessage = m => p.postMessage(m.data); w.onerror = m => p.postMessage({ o: 'err', msg: String(m.message || 'the code does not run').slice(0, 300) }); p.onmessage = m => { if (m.data.i === 'end') { w.terminate(); p.close(); } else w.postMessage(m.data); }; };
try { const t = new Worker(u); t.onmessage = () => { t.terminate(); parent.postMessage('featherwick-box', '*'); }; t.postMessage({ i: 'init', code: '', groups: [], saved: [], mine: [], seeds: 0, clock: 0 }); } catch {}<\/script>`;

let frame = null, ready = null, own = null;
function open() { return ready ||= new Promise(done => { frame = document.createElement('iframe'); frame.setAttribute('sandbox', 'allow-scripts'); frame.style.display = 'none'; frame.srcdoc = PAGE; const t = setTimeout(() => done(false), 5000); addEventListener('message', function f(e) { if (e.source !== frame.contentWindow || e.data !== 'featherwick-box') return; removeEventListener('message', f); clearTimeout(t); done(true); }); document.body.append(frame); }); }
// Some browsers may not allow a worker inside such a frame. There it runs in a plain worker, which has lost its way to the network and may not load anything
function plain(hear) { own ||= URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })); const k = new Worker(own); k.onmessage = e => hear(e.data); k.onerror = e => hear({ o: 'err', msg: String(e.message || 'the code does not run').slice(0, 300) }); return { postMessage(m) { if (m.i === 'end') k.terminate(); else if (m.i === 'init' && /\bimport\b/.test(m.code)) hear({ o: 'err', msg: 'import is not allowed' }); else k.postMessage(m); }, close() { } }; }
// Starts a program. hear gets every note it sends: {o: 'frame' | 'err' | 'none'}. Returns {send, end}
export function run(hear) {
  let port = null, over = false; const wait = [], get = m => { if (!over) hear(m); };
  open().then(ok => { if (over) return; if (ok) { const c = new MessageChannel(); port = c.port1; port.onmessage = e => get(e.data); frame.contentWindow.postMessage(0, '*', [c.port2]); } else try { port = plain(get); } catch { return hear({ o: 'none' }); } for (const m of wait.splice(0)) port.postMessage(m); });
  return { send(m) { if (over) return; if (port) port.postMessage(m); else wait.push(m); }, end() { if (over) return; over = true; if (port) { port.postMessage({ i: 'end' }); setTimeout(() => port.close(), 200); } } };
}
