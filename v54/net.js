// Multiplayer without accounts. Phones find each other through free public message relays, using a
// channel name and an encryption key that both come from the flock code. When the phones can reach each
// other directly they switch to a direct WebRTC link, which is faster; the relay stays as the backup.
const RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const enc = new TextEncoder(), dec = new TextDecoder();
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => ALPHABET[b % 32]).join('');
export const cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

// Just enough MQTT 3.1.1 to publish and subscribe
class Relay {
  constructor(url, topic, onData, onState) { Object.assign(this, { url, topic, onData, onState, tries: 0, up: false, dead: false }); this.open(); }
  open() {
    if (this.dead) return; let ws; this.buf = new Uint8Array(0);
    try { ws = this.ws = new WebSocket(this.url, 'mqtt'); } catch { return this.retry(); } ws.binaryType = 'arraybuffer';
    this.at = Date.now(); ws.onopen = () => ws.send(this.packet(0x10, [...str('MQTT'), 4, 2, 0, 45, ...str('bird' + Math.random().toString(36).slice(2, 14))]));
    ws.onmessage = e => { this.at = Date.now(); const a = new Uint8Array(e.data), b = new Uint8Array(this.buf.length + a.length); b.set(this.buf); b.set(a, this.buf.length); this.buf = b; this.read(); };
    ws.onclose = () => { if (this.ws !== ws) return; clearInterval(this.ping); this.set(false); this.retry(); };
    clearTimeout(this.wait); this.wait = setTimeout(() => !this.up && ws.close(), 9000);
  }
  retry() { clearTimeout(this.again); if (!this.dead) this.again = setTimeout(() => this.open(), Math.min(15000, 800 * 2 ** this.tries++)); }
  renew() { const old = this.ws; this.ws = null; clearInterval(this.ping); clearTimeout(this.again); try { old?.close(); } catch { } this.set(false); this.tries = 0; this.open(); } // a phone can keep a dead line open for minutes, so do not wait for it to notice
  set(v) { if (this.up !== v) { this.up = v; this.onState(); } }
  packet(type, body) { const len = []; let n = body.length; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; len.push(b); } while (n); const out = new Uint8Array(1 + len.length + body.length); out[0] = type; out.set(len, 1); out.set(body, 1 + len.length); return out; }
  read() {
    for (;;) {
      const b = this.buf; let n = 0, m = 1, i = 1, x; if (b.length < 2) return;
      do { if (i >= b.length) return; x = b[i++]; n += (x & 127) * m; m *= 128; } while (x & 128 && i < 5);
      if (b.length < i + n) return; const body = b.subarray(i, i + n), type = b[0] >> 4; this.buf = b.slice(i + n);
      if (type === 2) { if (body[1]) { this.ws.close(); return; } this.ws.send(this.packet(0x82, [0, 1, ...str(this.topic), 0])); clearInterval(this.ping); this.ping = setInterval(() => { if (Date.now() - this.at > 24000) return this.renew(); if (this.ws.readyState === 1) this.ws.send(new Uint8Array([0xC0, 0])); }, 8000); }
      if (type === 9) { this.tries = 0; this.set(true); }
      if (type === 3) { const t = body[0] << 8 | body[1]; this.onData(body.slice(2 + t + (b[0] & 6 ? 2 : 0))); }
    }
  }
  send(data) { if (this.up && this.ws?.readyState === 1 && this.ws.bufferedAmount < 60000) { const t = str(this.topic), b = new Uint8Array(t.length + data.length); b.set(t); b.set(data, t.length); this.ws.send(this.packet(0x30, b)); } }
  close() { this.dead = true; clearTimeout(this.again); clearTimeout(this.wait); clearInterval(this.ping); this.ws?.close(); this.up = false; }
}
const live = p => p.dc?.readyState === 'open' && Date.now() - p.dcAt < 3500;
const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };

export class Net {
  // on: {msg(id, message), join(id), leave(id, said goodbye), state(), quiet(yes)}
  constructor(on, relays) { this.on = on; this.urls = relays || RELAYS; this.id = Math.random().toString(36).slice(2, 12); this.peers = new Map(); this.n = 0; this.relays = []; this.code = ''; setInterval(() => this.tick(), 1000); }
  async join(code) {
    this.leave(); this.code = code; const at = this.epoch = {};
    const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('featherwick-v1'), iterations: 120000 }, base, 512));
    const key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    if (this.epoch !== at) return; this.key = key;
    const topic = 'featherwick/1/' + [...bits.slice(32, 50)].map(b => b.toString(16).padStart(2, '0')).join('');
    this.relays = this.urls.map(u => new Relay(u, topic, d => this.fromRelay(d), () => { this.on.state(); this.send({ k: 'hello' }); }));
  }
  leave() { if (this.code) this.send({ k: 'bye' }); const old = this.relays; setTimeout(() => old.forEach(r => r.close()), 150); for (const id of [...this.peers.keys()]) this.lose(id); this.relays = []; this.code = ''; this.epoch = null; this.on.state(); }
  get online() { return this.relays.some(r => r.up); }
  async fromRelay(d) {
    const key = this.key; let m; try { m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, key, d.slice(12)))); } catch { return; }
    if (key === this.key && this.code) this.take(m);
  }
  take(m) {
    if (!m || typeof m !== 'object' || typeof m.f !== 'string' || m.f.length > 16 || m.f === this.id || m.to && m.to !== this.id) return;
    let p = this.peers.get(m.f);
    if (m.k === 'bye') return p && this.lose(m.f, true);
    if (!p) { if (this.peers.size >= 11) return; p = { seen: new Set(), last: 0, made: Date.now() }; this.peers.set(m.f, p); this.on.join(m.f); if (m.k !== 'hello') this.send({ k: 'hello' }); this.link(m.f, p); }
    if (p.seen.has(m.n)) return; p.seen.add(m.n); if (p.seen.size > 400) p.seen = new Set([...p.seen].slice(-200)); p.last = Date.now(); if (this.hush) { this.hush = 0; this.on.quiet?.(false); }
    if (m.k === 'rtc') return this.signal(m.f, p, m.d);
    if (m.k === 'hello') this.on.join(m.f, true); else this.on.msg(m.f, m);
  }
  // sure: repeat it, for things that must arrive even if a packet is lost
  send(m, { sure } = {}) {
    if (!this.code) return; m = { ...m, f: this.id, n: ++this.n }; this.post(m, sure); if (sure) for (const t of [500, 1600]) setTimeout(() => this.post(m, sure), t);
  }
  // Straight to every phone we can reach. The relay helps out for any phone that has not answered on its direct line lately
  post(m, sure) {
    if (!this.code) return; const s = JSON.stringify(m), one = m.to && this.peers.get(m.to), l = one ? [one] : [...this.peers.values()]; let all = l.length > 0;
    for (const p of l) { if (p.dc?.readyState === 'open' && m.k !== 'rtc') { try { if (sure || p.dc.bufferedAmount < 24000) p.dc.send(s); } catch { all = false; } if (!live(p)) all = false; } else all = false; }
    if (!all || m.k === 'hello' || m.k === 'bye') this.relay(s);
  }
  async relay(s) { const iv = crypto.getRandomValues(new Uint8Array(12)), rs = this.relays, c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, enc.encode(s))), d = new Uint8Array(12 + c.length); d.set(iv); d.set(c, 12); rs.forEach(r => r.send(d)); }
  get direct() { return this.peers.size > 0 && [...this.peers.values()].every(live); }
  ago(id) { const p = this.peers.get(id); return p ? Date.now() - Math.max(p.last, p.made) : 1e9; } // how long since we heard from this phone
  link(id, p) {
    if (typeof RTCPeerConnection === 'undefined') return; try { p.pc?.close(); } catch { } p.dc = null; p.ice = [];
    const pc = p.pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }), say = d => this.send({ k: 'rtc', to: id, d }, { sure: true });
    const wire = dc => { dc.onopen = () => { p.dc = dc; p.dcAt = Date.now(); this.on.state(); }; dc.onclose = () => { if (p.dc === dc) p.dc = null; this.on.state(); }; dc.onmessage = e => { p.dcAt = Date.now(); if (!p.dc) p.dc = dc; try { this.take(JSON.parse(e.data)); } catch { } }; };
    pc.onicecandidate = e => e.candidate && say({ c: e.candidate.toJSON() }); pc.ondatachannel = e => wire(e.channel);
    pc.onconnectionstatechange = () => { if (p.pc !== pc) return; if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') p.dc = null; if (pc.connectionState === 'failed' && this.id < id && (p.redo = (p.redo || 0) + 1) < 4) setTimeout(() => this.peers.get(id) === p && this.link(id, p), 4000 * p.redo); };
    if (this.id < id) { wire(pc.createDataChannel('birds')); pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => say({ s: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } })).catch(() => { }); }
  }
  async signal(id, p, d) {
    if (!d || typeof RTCPeerConnection === 'undefined') return;
    try {
      if (d.s?.type === 'offer') { if (p.pc?.remoteDescription) this.link(id, p); await p.pc.setRemoteDescription(d.s); await p.pc.setLocalDescription(await p.pc.createAnswer()); this.send({ k: 'rtc', to: id, d: { s: { type: 'answer', sdp: p.pc.localDescription.sdp } } }, { sure: true }); }
      else if (d.s?.type === 'answer') { if (p.pc?.signalingState === 'have-local-offer') await p.pc.setRemoteDescription(d.s); }
      else if (d.c) { if (p.pc?.remoteDescription) await p.pc.addIceCandidate(d.c); else p.ice?.push(d.c); return; }
      for (const c of (p.ice || []).splice(0)) await p.pc.addIceCandidate(c);
    } catch { /* the relay keeps working */ }
  }
  tick() {
    const t = Date.now(), slept = t - (this.tock || t) > 4000; this.tock = t; if (!this.code) return; if (slept) for (const p of this.peers.values()) p.last = t; // our own phone was away, so give the others a moment
    if (!this.peers.size) { if ((this.call = (this.call || 0) + 1) % 8 === 0) this.send({ k: 'hello' }); return; }
    if (Math.min(...[...this.peers.keys()].map(id => this.ago(id))) > 7000 && t - (this.fresh || 0) > 12000) { this.fresh = t; if (!this.hush) { this.hush = 1; this.on.quiet?.(true); } for (const r of this.relays) if (t - r.at > 9000) r.renew(); this.send({ k: 'hello' }); }
    for (const id of [...this.peers.keys()]) if (this.ago(id) > 25000) this.lose(id);
  }
  lose(id, bye) { const p = this.peers.get(id); if (!p) return; this.peers.delete(id); try { p.pc?.close(); } catch { } this.on.leave(id, bye); }
  wake() { for (const r of this.relays) if (!r.up) { r.tries = 0; clearTimeout(r.again); try { r.ws?.close(); } catch { } r.open(); } this.send({ k: 'hello' }); }
}
