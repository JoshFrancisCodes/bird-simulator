// What the newer jobs draw with: a canvas that fits the phone, one finger at a time, and photographs of the real 3D birds.
import { THREE } from './kit.js';
import { h } from './ui.js';
import { Bird } from './bird.js';

export const R = Math.random, rnd = n => R() * n | 0, pick = l => l[rnd(l.length)], D = Math.hypot, PI = Math.PI, INK = '#3b1f3f';

// ---------- drawing ----------
export function board(W, H, room = 250) { // a canvas that also fits when the phone lies on its side
  const c = h('canvas.play'); c.width = W * 2; c.height = H * 2; c.style.aspectRatio = `${W}/${H}`; c.style.width = `min(100%, max(${W * .5}px, calc((100dvh - var(--rm, ${room}px)) * ${W / H})))`; const x = c.getContext('2d'); x.scale(2, 2);
  const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  return [c, x, at];
}
// One finger at a time on a canvas. Losing the finger always counts as letting go.
export function finger(c, at, down, move, up) {
  let on = null; c.addEventListener('pointerdown', e => { e.preventDefault(); if (on != null) return; on = e.pointerId; try { c.setPointerCapture(on); } catch { } down(...at(e)); });
  c.addEventListener('pointermove', e => { if (e.pointerId === on) move?.(...at(e)); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(k, e => { if (e.pointerId === on) { on = null; up?.(...at(e)); } });
}
export const disc = (x, a, b, r, c, ry = r, rot = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, r, ry, rot, 0, 7); x.fill(); };
export const box = (x, a, b, w, ht, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, ht, r); x.fill(); };
export const line = (x, l, c, w = 2, dash) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; if (dash) x.setLineDash(dash); x.beginPath(); l.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); if (dash) x.setLineDash([]); };
export const text = (x, t, a, b, size = 14, c = INK, align = 'center', edge) => { x.font = `600 ${size}px Fredoka, "Arial Rounded MT Bold", system-ui, sans-serif`; x.textAlign = align; x.textBaseline = 'middle'; if (edge) { x.strokeStyle = edge; x.lineWidth = size * .28; x.lineJoin = 'round'; x.strokeText(t, a, b); } x.fillStyle = c; x.fillText(t, a, b); };

// Photographs of the real 3D birds on a clear background, to draw with. They are taken once and kept.
let shop = null, idle = 0; const kept = new Map();
export function snap(sp, o = {}) {
  const { view = 'side', size = 128, pose = { mode: 'walk', speed: 0, vy: 0 }, ph = 0, chick, style, wide = 1, keep = 1 } = o, key = JSON.stringify([sp, view, size, pose, ph, chick, style, wide]); if (kept.has(key)) return kept.get(key);
  if (!shop) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, canvas: document.createElement('canvas') }), s = new THREE.Scene(), l = new THREE.DirectionalLight('#fff', 1.8); l.position.set(2, 4, 3); s.add(new THREE.HemisphereLight('#fff', '#d8c8e0', 2.3), l); shop = { r, s, c: new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 40), l }; }
  clearTimeout(idle); idle = setTimeout(() => { shop?.r.dispose(); shop?.r.forceContextLoss(); shop = null; }, 20000);
  const { r, s, c, l } = shop, b = new Bird(sp, style, { chick }); b.ph = ph; for (let i = 0; i < 2; i++) b.pose(pose, 0, 1); b.ph = ph; b.pose(pose, 0, 1e-6); s.add(b.root); b.root.updateMatrixWorld(true);
  const k = b.scale, top = view === 'top', bx = new THREE.Box3().setFromObject(b.root, true), m = bx.getCenter(new THREE.Vector3()), q = bx.getSize(new THREE.Vector3()), half = wide * .53 * (top ? Math.max(q.x, q.z) : view === 'side' ? Math.max(q.y, q.z) : Math.max(q.x, q.y, q.z));
  c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix(); c.up.set(0, top ? 0 : 1, top ? 1 : 0); const f = { top: [0, 12, 0], side: [12, 2, 1.5], front: [2.5, 2, 12], three: [8, 3, 9] }[view]; c.position.set(m.x + f[0], m.y + f[1], m.z + f[2]); c.lookAt(m); l.position.set(top ? 3 : 6, 9, top ? -3 : 5);
  r.setSize(size, size, false); r.render(s, c); const out = document.createElement('canvas'); out.width = out.height = size; out.getContext('2d').drawImage(r.domElement, 0, 0); out.half = half; out.k = k;
  // where a spot on the bird is in the picture, from 0 to 1: used to draw a bandage or a thorn on the right place
  out.find = (part, x = 0, y = 0, z = 0) => { const v = part.localToWorld(new THREE.Vector3(x, y, z)).project(c); return [(v.x + 1) / 2, (1 - v.y) / 2]; }; if (o.spots) out.spots = o.spots(b, out.find); b.dispose(); if (keep) kept.set(key, out); return out;
}
export const forget = () => { for (const [k, c] of kept) if (c.width > 200) kept.delete(k); };

// ---------- showing how it works ----------
// A hand that does it for you until you touch the picture yourself. Its fingertip is at a, b. down: 0 is in the air, 1 touches
export function ghost(x, a, b, down, see = 1) {
  if (see <= 0) return; x.save(); x.globalAlpha = see * .95; if (down > .05) { x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.beginPath(); x.arc(a, b, 8 + down * 11, 0, 7); x.stroke(); x.strokeStyle = '#ff5f8a'; x.lineWidth = 3; x.stroke(); }
  x.translate(a + (1 - down) * 5, b + (1 - down) * 9); x.rotate(-.32); const l = [[-6, -2, 12, 34, 6], [5, 17, 11, 22, 5.5], [15, 20, 10, 20, 5], [-18, 24, 13, 20, 6], [-13, 22, 38, 27, 12]];
  for (const [p, q, w, t, r] of l) { x.beginPath(); x.roundRect(p, q, w, t, r); x.strokeStyle = INK; x.lineWidth = 4.4; x.stroke(); } for (const [p, q, w, t, r] of l) box(x, p, q, w, t, '#ffffff', r); for (const p of [5.5, 15.5]) line(x, [[p, 24], [p, 32]], 'rgba(60,30,70,.35)', 1.6); x.restore();
}
export function caption(x, t, a, b, see = 1) { if (see <= 0) return; x.save(); x.globalAlpha = see; x.font = '600 16px Fredoka, "Arial Rounded MT Bold", system-ui, sans-serif'; const w = x.measureText(t).width + 28; box(x, a - w / 2, b - 16, w, 32, INK, 16); text(x, t, a, b + 1, 16, '#ffffff'); x.restore(); }
export const glide = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }; // 0 before a, 1 after b
