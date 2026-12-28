import { THREE, Mesher, G, SOFT, stick, lerp, damp } from './kit.js';
import { SPECIES } from './data.js';
import { wearOn } from './wear.js';
import { shoeOf, shoeInto, shoeLeg, bareToes, lamps } from './shoes.js';

const PI = Math.PI, sin = Math.sin;
const shade = (c, k) => '#' + new THREE.Color(c).lerp(new THREE.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();

function wingShape(span, chord, inner) { // drawn flat: x outwards, y towards the tail
  const s = new THREE.Shape(), a = inner ? 0 : span * .42, b = inner ? span * .56 : span;
  s.moveTo(a, -chord * .42);
  if (inner) { s.lineTo(b, -chord * .5); s.lineTo(b, chord * .55); const n = 4; for (let i = 0; i < n; i++) { const x0 = b - (b - a) * i / n, x1 = b - (b - a) * (i + 1) / n; s.quadraticCurveTo((x0 + x1) / 2, chord * .82, x1, chord * .55); } }
  else {
    s.quadraticCurveTo(span * .75, -chord * .66, span, -chord * .12);
    const n = 5; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, X = t => lerp(span, a, t), Y = t => lerp(-chord * .05, chord * .62, Math.sqrt(t)); s.quadraticCurveTo(X((t0 + t1) / 2) + .05, Y((t0 + t1) / 2) + chord * .2, X(t1), Y(t1)); }
  }
  s.closePath();
  return new THREE.ShapeGeometry(s, 4).rotateX(PI / 2);
}

function beak(m, [type, c, c2, L], y, z) {
  const cone = (len, w, h, o = {}) => m.add(G.cone, o.c || c, { at: [0, y + (o.y || 0), z + len / 2 + (o.z || 0)], rot: [PI / 2 + (o.tilt || 0), 0, 0], s: [w, len, h] });
  if (type === 'cone') cone(L, .075, .075);
  if (type === 'stub') { cone(L, .12, .13); }
  if (type === 'needle') cone(L, .03, .03);
  if (type === 'dagger') { cone(L, .065, .075); cone(L * .9, .055, .05, { c: '#d8492e', y: -.035 }); }
  if (type === 'hook') { m.add(G.ball, c, { at: [0, y + .01, z + L * .35], s: [L * .3, L * .36, L * .62] }); m.add(G.cone, c, { at: [0, y - L * .26, z + L * .74], rot: [PI - .35, 0, 0], s: [L * .19, L * .6, L * .2] }); if (c2) m.add(G.ball, c2, { at: [0, y - L * .28, z + L * .25], s: [L * .24, L * .24, L * .4] }); }
  if (type === 'duck') { m.add(G.ball, c, { at: [0, y - .03, z + L * .4], s: [.13, .055, L * .62] }); m.add(G.ball, c, { at: [0, y + .02, z + L * .1], s: [.1, .09, L * .35] }); }
  if (type === 'puffin') { m.add(G.ball, c2, { at: [0, y, z + .02], s: [.075, .2, .13] }); m.add(G.ball, '#f6d25a', { at: [0, y, z + .075], s: [.08, .19, .1] }); m.add(G.ball, c, { at: [0, y - .01, z + .13], s: [.078, .17, .19] }); }
  if (type === 'toucan') { m.add(G.ball, c, { at: [0, y + .02, z + L * .42], rot: [.12, 0, 0], s: [.13, .19, L * .52] }); m.add(G.ball, shade(c, .35), { at: [0, y + .11, z + L * .36], rot: [.14, 0, 0], s: [.09, .12, L * .4] }); m.add(G.ball, c2, { at: [0, y - .08, z + L * .86], rot: [.5, 0, 0], s: [.095, .12, L * .14] }); m.add(G.ball, c2, { at: [0, y, z + .02], s: [.14, .2, .06] }); }
  if (type === 'bent') { m.add(G.ball, c, { at: [0, y - .02, z + L * .28], rot: [.35, 0, 0], s: [.075, .09, L * .5] }); m.add(G.ball, c2, { at: [0, y - .17, z + L * .66], rot: [1.15, 0, 0], s: [.065, .075, L * .42] }); }
}

function crest(m, type, c, r, y, z) {
  const d = shade(c, -.18), f = (x, yy, zz, rx, rz, w, h, dd, col = c) => m.add(G.ball, col, { at: [x, y + yy, z + zz], rot: [rx, 0, rz], s: [w, h, dd] });
  if (type === 'spike') { m.add(G.cone, c, { at: [0, y + r * 1.15, z - r * .5], rot: [-.65, 0, 0], s: [r * .52, r * 1.5, r * .62] }); }
  if (type === 'plume') for (let i = 0; i < 4; i++) f(0, r * (1.45 - i * .1), r * (.2 - i * .34), -.25 - i * .3, 0, .035, r * .72, .06, i % 2 ? d : c);
  if (type === 'topknot') { stick(m, [0, y + r * .8, z + r * .3], [0, y + r * 1.6, z + r * .42], r * .075, c, G.tube); for (let i = 0; i < 5; i++) { const t = i / 4; m.add(G.ball, i % 2 ? shade(c, .12) : c, { at: [0, y + r * (1.62 + sin(.5 + t * 2.7) * .42 - t * .12), z + r * (.42 + t * 1)], s: [r * (.12 + t * .13), r * (.17 + t * .15), r * (.2 + t * .08)] }); } }
  if (type === 'mohawk') for (let i = 0; i < 7; i++) { const a = -.7 + i * .38; m.add(G.cone, i % 2 ? d : c, { at: [0, y + Math.cos(a) * r * 1.3, z - sin(a) * r * 1.3], rot: [-a, 0, 0], s: [.05, r * 1.05, .1] }); }
  if (type === 'swoop') for (let i = 0; i < 5; i++) f((i - 1) * .055, r * (1.02 + i * .03), r * (.5 - i * .16), .5 - i * .12, -.75, .06, r * .62, .1, i % 2 ? d : c);
  if (type === 'poof') { f(0, r * 1.25, -.02, 0, 0, r * .85, r * .62, r * .8); f(r * .5, r * 1.02, 0, 0, 0, r * .5, r * .45, r * .5, d); f(-r * .5, r * 1.02, 0, 0, 0, r * .5, r * .45, r * .5, d); f(0, r * 1.6, 0, 0, 0, r * .5, r * .35, r * .48, shade(c, .15)); }
  if (type === 'curls') for (let i = 0; i < 11; i++) { const a = i * 2.4, q = Math.sqrt(i / 11); m.add(G.ring, i % 2 ? d : c, { at: [Math.cos(a) * q * r * .95, y + r * (1.12 - q * q * .45), z + sin(a) * q * r * .9 - .03], rot: [1.2 + i, i, 0], s: .062 }); }
  if (type === 'fan') for (let i = -3; i <= 3; i++) { f(i * .1, r * (1.55 - Math.abs(i) * .1), -.05, -.15, -i * .27, .018, r * .62, .02, d); m.add(G.ball, c, { at: [i * .175, y + r * (2.12 - Math.abs(i) * .17), z - .1], s: .055 }); }
  if (type === 'fern') for (const [k, len] of [[0, 1.5], [-1, 1.15], [1, 1.15]]) for (let i = 0; i < 9; i++) { // three fronds that curl over backwards
    const t = i / 8, X = k * r * (.22 + t * .5), Y = y + r * (.86 + sin(t * 2.3) * .62 * len), Z = z + r * (.3 - t * len * 1.05), q = r * .4 * (1 - t * .66), C = shade(i % 2 ? c : shade(c, .16), -.05 + t * .22); m.add(G.small, '#a9683a', { at: [X, Y, Z], s: [r * .035, r * .06, r * .1] });
    for (const s of [1, -1]) m.add(G.small, C, { at: [X + s * q * .75, Y + r * .02, Z - q * .2], rot: [0, s * .5, s * .35], s: [q, r * .05, r * .1] });
  }
  if (type === 'streak') for (const k of [-1, 0, 1]) for (let i = 0; i < 6; i++) { const t = i / 5; m.add(G.small, i % 2 ? shade(c, .2) : c, { at: [k * r * (.3 + t * .4), y + r * (.82 + t * (k ? .22 : .5)), z + r * (.25 - t * (k ? 1.5 : 1.9))], rot: [k ? .12 : .26, k * -.2, 0], s: [r * .1 * (1.1 - t * .75), r * .08 * (1.1 - t * .7), r * .3] }); }
  if (type === 'hoop') for (let i = 0; i < 6; i++) { const a = -.75 + i * .36, q = r * (1.75 - Math.abs(i - 2) * .1); f(0, Math.cos(a) * q * .78, -sin(a) * q * .78, -a, 0, .035, r * .62, .085); m.add(G.small, '#1f1c22', { at: [0, y + Math.cos(a) * q * 1.12, z - sin(a) * q * 1.12], s: [.04, .075, .07] }); }
  if (type === 'tails') for (const x of [1, -1]) { m.add(G.ball, shade(c, .3), { at: [x * r * .85, y + r * .75, z - .02], s: .065 }); f(x * r * 1.35, r * .62, -.03, 0, x * 1, .09, r * .62, .1); f(x * r * 1.75, r * .16, -.03, 0, x * .25, .075, r * .42, .08, d); }
}

// A comet's tail: thin ribbons of light that fade out behind the bird. They wave in pose()
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }), RIBS = [[0, 2.7, .15], [-.13, 2.05, .09], [.13, 2.05, .09]], PARTS = 14;
function comet() {
  const p = [], c = [], ix = [], a = new THREE.Color('#fff3cf'), b = new THREE.Color('#f08a24'), k = new THREE.Color();
  for (const [x, len, w] of RIBS) for (const up of [0, 1]) { const at = p.length / 3; for (let i = 0; i <= PARTS; i++) { const t = i / PARTS, q = w * (.35 + Math.sin(Math.min(1, t * 2.2) * PI / 2) * .65) * (1 - t * .75); k.copy(a).lerp(b, Math.min(1, t * 1.25)); for (const s of [-1, 1]) { p.push(x * (1 + t) + (up ? 0 : s * q), up ? s * q * .7 : 0, -t * len); c.push(k.r, k.g, k.b, .95 * (1 - t) ** 1.3); } if (i) { const n = at + i * 2; ix.push(n - 2, n - 1, n, n - 1, n + 1, n); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(ix); const o = new THREE.Mesh(g, GLOW); o.frustumCulled = false; o.userData.rest = p.slice(); return o;
}

function hat(m, h, r, y, z) {
  if (h === 'daisy') { const X = r * .72, Y = y + r * .75; for (let i = 0; i < 8; i++) m.add(G.small, '#ffffff', { at: [X + Math.cos(i * PI / 4) * .085, Y + sin(i * PI / 4) * .085, z + .06], s: [.055, .055, .025] }); m.add(G.small, '#ffc629', { at: [X, Y, z + .08], s: [.05, .05, .035] }); }
  if (h === 'bow') { for (const x of [1, -1]) m.add(G.cone, '#ff4f86', { at: [x * .11, y + r * 1.02, z + .05], rot: [0, 0, x * PI / 2], s: [.11, .2, .06] }); m.add(G.small, '#c92a62', { at: [0, y + r * 1.02, z + .06], s: .055 }); }
  if (h === 'acorn') { m.add(G.ball, '#8a5a34', { at: [0, y + r * .72, z - .02], s: [r * 1.02, r * .55, r * 1.02], top: '#b07a48' }); m.add(G.tube, '#6b4526', { at: [.02, y + r * 1.38, z - .02], rot: [0, 0, -.2], s: [.028, .16, .028] }); }
  if (h === 'glasses') { for (const x of [1, -1]) { m.add(G.ball, '#1a1620', { at: [x * r * .55, y + r * .2, z + r * .82], rot: [0, x * .5, 0], s: [r * .4, r * .32, .05] }); m.add(G.box, '#ff4f86', { at: [x * r * .98, y + r * .24, z + r * .3], s: [.02, .035, r * 1.1] }); } m.add(G.box, '#ff4f86', { at: [0, y + r * .28, z + r * 1.02], s: [.13, .035, .035] }); }
  const Y = y + r * .8;
  if (h === 'santa') { m.add(G.ring, '#ffffff', { at: [0, y + r * .72, z - .02], rot: [1.57, 0, 0], s: [r * .82, r * .82, r * .9] }); m.add(G.cone, '#e5303c', { at: [.03, y + r * 1.45, z - .05], rot: [-.15, 0, -.2], s: [r * .78, r * 1.5, r * .78] }); m.add(G.small, '#ffffff', { at: [r * .55, y + r * 2.02, z - .12], s: r * .26 }); }
  if (h === 'party') { m.add(G.cone, '#5cc8ea', { at: [0, y + r * 1.6, z], s: [r * .55, r * 1.5, r * .55], top: '#ff7ed1' }); m.add(G.small, '#ffd93b', { at: [0, y + r * 2.4, z], s: r * .2 }); for (let i = 0; i < 5; i++) m.add(G.small, '#ffd93b', { at: [Math.cos(i * 2.2) * r * .38, y + r * (1.15 + i * .15), z + sin(i * 2.2) * r * .38], s: .03 }); }
  if (h === 'beanie') { m.add(G.ball, '#7a5fd0', { at: [0, y + r * .5, z - .02], s: [r * 1.06, r * .82, r * 1.06], top: '#a58af0' }); m.add(G.ring, '#ffffff', { at: [0, y + r * .52, z - .02], rot: [1.57, 0, 0], s: [r * .92, r * .92, r * .6] }); m.add(G.ball, '#ffffff', { at: [0, y + r * 1.42, z - .02], s: r * .28 }); }
  if (h === 'flowers') for (let i = 0; i < 10; i++) { const a = i * .628, c = ['#ff7fa8', '#ffffff', '#ffd84d', '#b48bff', '#ff9a5c'][i % 5]; for (let k = 0; k < 5; k++) m.add(G.small, c, { at: [Math.cos(a) * r * .8 + Math.cos(k * 1.26) * .045, y + r * .74 + sin(k * 1.26) * .045, z + sin(a) * r * .8], s: .038 }); m.add(G.small, '#ffb52e', { at: [Math.cos(a) * r * .88, y + r * .75, z + sin(a) * r * .88], s: .03 }); }
  if (h === 'cowboy') { m.add(G.disc, '#a9713f', { at: [0, Y, z - .02], s: [r * 1.35, .04, r * 1.5] }); for (const x of [1, -1]) m.add(G.ball, '#a9713f', { at: [x * r * 1.2, Y + .06, z - .02], rot: [0, 0, x * .7], s: [r * .35, .025, r * 1.1] }); m.add(G.taper, '#b98149', { at: [0, Y + r * .5, z - .02], s: [r * .72, r, r * .78] }); m.add(G.disc, '#5b3a22', { at: [0, Y + r * .12, z - .02], s: [r * .74, .06, r * .8] }); }
  if (h === 'phones') { m.add(new THREE.TorusGeometry(r * 1.06, .035, 6, 16, PI), '#2f2b36', { at: [0, y + .02, z] }); for (const x of [1, -1]) { m.add(G.disc, '#ff4f86', { at: [x * r * 1.03, y, z], rot: [0, 0, 1.57], s: [r * .42, .1, r * .42] }); m.add(G.disc, '#2f2b36', { at: [x * (r * 1.03 + .055), y, z], rot: [0, 0, 1.57], s: [r * .26, .04, r * .26] }); } }
  if (h === 'wizard') { m.add(G.disc, '#4a3fa8', { at: [0, Y, z - .02], s: [r * 1.4, .04, r * 1.4] }); m.add(G.cone, '#4a3fa8', { at: [0, Y + r * 1.05, z - .06], rot: [-.12, 0, .08], s: [r * .8, r * 2.1, r * .8], top: '#7a6af0' }); for (let i = 0; i < 6; i++) m.add(G.small, '#ffe27a', { at: [Math.cos(i * 1.8) * r * (.62 - i * .07), Y + r * (.35 + i * .22), z - .04 + sin(i * 1.8) * r * (.62 - i * .07)], s: .032 }); }
  if (h === 'pirate') { m.add(G.ball, '#26232e', { at: [0, Y + .04, z - .02], s: [r * 1.25, r * .7, r * .5] }); m.add(G.ball, '#26232e', { at: [0, Y - .02, z - .02], s: [r * .9, r * .4, r * .95] }); m.add(G.ball, '#ffffff', { at: [0, Y + r * .32, z + r * .42], s: [r * .22, r * .22, .04] }); m.add(G.box, '#ffcb2e', { at: [0, Y - .01, z + r * .5], s: [r * 1.9, .03, .03] }); }
  if (h === 'straw') { m.add(G.disc, '#e8c65a', { at: [0, Y, z - .02], s: [r * 1.55, .04, r * 1.55] }); m.add(G.ball, '#f0d47a', { at: [0, Y + .02, z - .02], s: [r * .8, r * .72, r * .8] }); m.add(G.tube, '#ff5470', { at: [0, Y + r * .16, z - .02], s: [r * .82, .07, r * .82] }); }
  if (h === 'leafy') for (let i = 0; i < 12; i++) { const a = i * .5236; m.add(G.small, i % 2 ? '#4fa34d' : '#8fd06a', { at: [Math.cos(a) * r * .85, y + r * .82, z + sin(a) * r * .85], rot: [0, -a, .9], s: [r * .4, .025, r * .2] }); if (i % 3 === 0) m.add(G.small, '#ff5470', { at: [Math.cos(a) * r * .92, y + r * .74, z + sin(a) * r * .92], s: .035 }); }
  if (h === 'chef') { m.add(G.tube, '#ffffff', { at: [0, Y + r * .3, z - .02], s: [r * .68, r * .7, r * .68] }); for (let i = 0; i < 6; i++) m.add(G.ball, '#ffffff', { at: [Math.cos(i * 1.05) * r * .5, Y + r * .85, z - .02 + sin(i * 1.05) * r * .5], s: r * .48 }); m.add(G.ball, '#fff8ee', { at: [0, Y + r * 1.05, z - .02], s: r * .5 }); }
  if (h === 'tophat') { m.add(G.disc, '#2b2733', { at: [0, Y, z - .02], s: [r * 1.2, .045, r * 1.2] }); m.add(G.tube, '#2b2733', { at: [0, Y + r * .6, z - .02], s: [r * .74, r * 1.2, r * .74] }); m.add(G.tube, '#3fae78', { at: [0, Y + r * .2, z - .02], s: [r * .76, .09, r * .76] }); m.add(G.small, '#ffd84d', { at: [r * .3, Y + r * .25, z + r * .7], s: .05 }); }
  if (h === 'feelers') for (const x of [1, -1]) { m.add(G.tube, '#2b2733', { at: [x * r * .5, y + r * 1.4, z], rot: [0, 0, -x * .35], s: [.018, r * 1.1, .018] }); m.add(G.small, '#ff5470', { at: [x * r * .7, y + r * 1.98, z], s: r * .22 }); }
  if (h === 'captain') { m.add(G.tube, '#ffffff', { at: [0, Y + r * .22, z - .02], s: [r * .8, r * .4, r * .8] }); m.add(G.disc, '#ffffff', { at: [0, Y + r * .5, z - .02], s: [r * 1.02, .1, r * 1.02] }); m.add(G.ball, '#26232e', { at: [0, Y + .01, z + r * .7], s: [r * .62, .03, r * .4] }); m.add(G.tube, '#2f5fa8', { at: [0, Y + r * .08, z - .02], s: [r * .83, .07, r * .83] }); m.add(G.small, '#ffc93c', { at: [0, Y + r * .3, z + r * .76], s: .06 }); }
  if (h === 'explorer') { m.add(G.disc, '#b98a52', { at: [0, Y, z - .02], s: [r * 1.45, .045, r * 1.5] }); m.add(G.ball, '#c99a60', { at: [0, Y + .02, z - .02], s: [r * .84, r * .74, r * .88] }); m.add(G.tube, '#5f8a4a', { at: [0, Y + r * .14, z - .02], s: [r * .86, .08, r * .89] }); m.add(G.cone5, '#ff8a5a', { at: [r * .72, Y + r * .55, z - .1], rot: [-.2, 0, -.4], s: [.05, r * 1.1, .03] }); }
  if (h === 'goggles') { m.add(G.tube, '#7a4a2e', { at: [0, y + r * .5, z], s: [r * 1.03, r * .2, r * 1.03] }); for (const k of [1, -1]) { m.add(G.ring, '#e0a02e', { at: [k * r * .4, y + r * .62, z + r * .92], rot: [-.35, k * .3, 0], s: [r * .36, r * .36, r * .5] }); m.add(G.ball, '#ff9a4a', { at: [k * r * .4, y + r * .62, z + r * .92], rot: [-.35, k * .3, 0], s: [r * .32, r * .32, r * .1], top: '#ffe0a0' }); } }
  if (h === 'cloudhat') { for (let i = 0; i < 6; i++) m.add(G.blob, '#e3ebff', { at: [Math.cos(i * 1.05) * r * .62, y + r * 1.75 + (i % 2) * r * .14, z + sin(i * 1.05) * r * .4], s: [r * .5, r * .36, r * .44], top: '#ffffff' }); m.add(G.blob, '#ffffff', { at: [0, y + r * 1.98, z], s: [r * .6, r * .45, r * .5] }); ['#ff5a6e', '#ffd93b', '#63c74d', '#3f8cff'].forEach((c, i) => m.add(new THREE.TorusGeometry(r * (.92 - i * .13), r * .07, 5, 12, PI), c, { at: [0, y + r * 1.95, z] })); }
  if (h === 'goalie') { m.add(G.ball, '#ff4f5e', { at: [0, r * .16, -r * .08], s: [r * 1.1, r * 1.06, r * 1.06], top: '#ff7a80' }); m.add(G.box, '#ffffff', { at: [0, r * 1.12, -r * .1], s: [r * .3, r * .2, r * 1.3] }); for (const k of [-1, 0, 1]) m.add(G.tube, '#e8ecf4', { at: [k * r * .5, r * .12, r * (1.12 - Math.abs(k) * .14)], s: [r * .05, r * 1.1, r * .05] }); m.add(G.tube, '#e8ecf4', { at: [0, r * .55, r * 1.1], rot: [0, 0, PI / 2], s: [r * .05, r * 1.4, r * .05] }); }
  if (h === 'mask') { m.add(G.ball, '#ff7a3c', { at: [0, r * .2, r * .52], s: [r * .96, r * .52, r * .56] }); m.add(G.ball, '#8fe6ff', { at: [0, r * .22, r * .66], s: [r * .8, r * .38, r * .46], top: '#e6fbff' }); m.add(G.tube, '#ff7a3c', { at: [r * 1.05, r * .75, 0], s: [r * .1, r * 1.7, r * .1] }); m.add(G.tube, '#ffc93c', { at: [r * 1.05, r * 1.65, 0], s: [r * .13, r * .24, r * .13] }); }
  if (h === 'coconut') { m.add(G.ball, '#7a4a2e', { at: [0, y + r * .74, z - .02], s: [r * .92, r * .62, r * .92], top: '#a9713f' }); m.add(G.ring, '#fff6e6', { at: [0, y + r * .62, z - .02], rot: [PI / 2, 0, 0], s: [r * .86, r * .86, r * .22] }); for (let i = 0; i < 3; i++) m.add(G.small, '#4a2c1a', { at: [Math.cos(i * 2.1 + .5) * r * .2, y + r * 1.27, z + sin(i * 2.1 + .5) * r * .2], s: r * .09 }); }
  if (h === 'icecrown') { m.add(G.tube, '#dff6ff', { at: [0, y + r * 1.0, z - .02], s: [r * .62, .09, r * .62] }); for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9 + PI / 2, t = i % 9 === 0 ? 1.7 : i % 2 ? .8 : 1.15; m.add(G.cone5, i % 2 ? '#8fd8f2' : '#d9c9ff', { at: [Math.cos(a) * r * .58, y + r * 1.0 + .13 * t, z - .02 + sin(a) * r * .58], s: [.06, .3 * t, .06], top: '#ffffff' }); } }
  if (h === 'shortboard') { for (const x of [1, -1]) { m.add(G.ball, '#1f2a44', { at: [x * r * .5, y + r * .24, z + r * .84], rot: [0, x * .5, 0], s: [r * .44, r * .27, .05], top: '#ff8a4a' }); m.add(G.box, '#ffffff', { at: [x * r * .98, y + r * .26, z + r * .3], s: [.022, .045, r * 1.1] }); } m.add(G.box, '#ffffff', { at: [0, y + r * .38, z + r * .98], s: [r * 1.3, .035, .04] }); m.add(G.ball, '#ffffff', { at: [0, y - r * .02, z + r * .98], s: [.05, .022, .03] }); }
  if (h === 'ilimahat') { m.add(G.disc, '#d9b878', { at: [0, Y, z - .02], s: [r * 1.55, .04, r * 1.55], top: '#ecd29a' }); m.add(G.tube, '#dfc084', { at: [0, Y + r * .36, z - .02], s: [r * .76, r * .72, r * .76], top: '#f0daa6' }); for (let i = 0; i < 14; i++) { const a = i * .449; m.add(G.small, i % 2 ? '#ffb52e' : '#ffcf4a', { at: [Math.cos(a) * r * .84, Y + r * .16, z - .02 + sin(a) * r * .84], s: r * .19 }); } }
  if (h === 'suncrown') { m.add(G.tube, '#ffb52e', { at: [0, y + r * .98, z - .02], s: [r * .62, .08, r * .62] }); m.add(G.disc, '#ffd84d', { at: [0, y + r * 1.5, z + r * .4], rot: [1.35, 0, 0], s: [r * .42, .06, r * .42] }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; m.add(G.cone5, i % 2 ? '#ff8a3c' : '#ffc93c', { at: [Math.cos(a) * r * .68, y + r * 1.5 + sin(a) * r * .68, z + r * .42 - sin(a) * r * .16], rot: [0, 0, a - PI / 2], s: [r * .11, r * .44, .03] }); } }
  if (h === 'lehuacrown') for (let i = 0; i < 9; i++) { const a = i * .698; for (let k = 0; k < 7; k++) stick(m, [Math.cos(a) * r * .74, y + r * .78, z + sin(a) * r * .74], [Math.cos(a) * r * (1.02 + (k % 2) * .16) + Math.cos(k * .9) * r * .22, y + r * (1.02 + (k % 3) * .14), z + sin(a) * r * (1.02 + (k % 2) * .16) + sin(k * .9) * r * .22], .012, k % 2 ? '#ff4a3c' : '#e8283c', G.tube); m.add(G.small, '#5f8f4a', { at: [Math.cos(a) * r * .8, y + r * .72, z + sin(a) * r * .8], rot: [0, -a, .5], s: [r * .26, .03, r * .16] }); }
  if (h === 'mokicrown') for (let i = 0; i < 16; i++) { const a = i * .3927; m.add(G.small, i % 2 ? '#4f9a4a' : '#8fd06a', { at: [Math.cos(a) * r * .88, y + r * (.84 + (i % 3) * .08), z + sin(a) * r * .88], rot: [0, -a, .7 + (i % 3) * .3], s: [r * .42, .022, r * .12] }); if (i % 2) for (let k = 0; k < 3; k++) m.add(G.small, '#7a55b0', { at: [Math.cos(a) * r * (.94 + k * .05), y + r * (.7 + k * .1), z + sin(a) * r * (.94 + k * .05)], s: .024 }); }
  if (h === 'thimble') { m.add(G.taper, '#e8b83a', { at: [0, Y + r * .42, z - .02], s: [r * .62, r * 1.05, r * .62], top: '#ffe08a' }); m.add(G.ring, '#ffd35c', { at: [0, Y - r * .06, z - .02], rot: [PI / 2, 0, 0], s: [r * .6, r * .6, r * .9] }); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const a = (i + j / 2) / 12 * PI * 2, q = r * (.585 - j * .055); m.add(G.small, '#b8862a', { at: [Math.cos(a) * q, Y + r * (.2 + j * .18), z - .02 + Math.sin(a) * q], s: r * .035 }); } }
  if (h === 'mirrorball') { m.add(G.disc, '#2f2b36', { at: [0, Y, z - .02], s: [r * .62, .05, r * .62] }); m.add(G.ball, '#8f97b8', { at: [0, Y + r * .72, z - .02], s: r * .66 }); for (let i = 0; i < 6; i++) { const v = -1.2 + i * .48, n = Math.max(4, Math.round(Math.cos(v) * 11)); for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + i, c = Math.cos(v) * r * .67; m.add(G.box, ['#ffffff', '#dfe6ff', '#b9c6ee', '#ffd9f2', '#cff5ff'][(i * 3 + k * 2) % 5], { at: [Math.cos(a) * c, Y + r * .72 + sin(v) * r * .67, z - .02 + sin(a) * c], rot: [0, -a, 0], s: [r * .06, r * .26, r * .28] }); } } }
  if (h === 'headset') { m.add(new THREE.TorusGeometry(r * 1.06, r * .1, 6, 16, PI), '#3a3f52', { at: [0, y + r * .1, z - .02] }); for (const q of [1, -1]) { m.add(G.ball, '#ff8a5a', { at: [q * r * 1.02, y + r * .06, z - .02], s: [r * .2, r * .36, r * .36] }); m.add(G.ball, '#3a3f52', { at: [q * r * .94, y + r * .06, z - .02], s: [r * .2, r * .3, r * .3] }); } stick(m, [r * 1.05, y - r * .1, z + r * .1], [r * .5, y - r * .56, z + r * .96], r * .06, '#3a3f52', G.tube); m.add(G.small, '#3a3f52', { at: [r * .46, y - r * .58, z + r * 1], s: r * .13 }); }
  if (h === 'nurse') { m.add(G.box, '#ffffff', { at: [0, Y + r * .24, z + r * .04], rot: [-.12, 0, 0], s: [r * 1.15, r * .5, r * .8] }); m.add(G.box, '#ffffff', { at: [0, Y + r * .3, z + r * .4], rot: [-.2, 0, 0], s: [r * 1.4, r * .62, r * .1] }); m.add(G.ball, '#4fb86a', { at: [-r * .1, Y + r * .34, z + r * .47], rot: [0, 0, .7], s: [r * .26, r * .14, .02] }); m.add(G.ball, '#7fd86a', { at: [r * .13, Y + r * .28, z + r * .47], rot: [0, 0, -.6], s: [r * .22, r * .12, .02] }); }
  if (h === 'camera') { m.add(G.box, '#3a3444', { at: [0, Y + r * .3, z + r * .1], s: [r * 1.1, r * .62, r * .5] }); m.add(G.box, '#cfc8d8', { at: [0, Y + r * .56, z + r * .1], s: [r * 1.12, r * .16, r * .52] }); m.add(G.box, '#3a3444', { at: [0, Y + r * .72, z + r * .1], s: [r * .4, r * .22, r * .36] }); m.add(G.tube, '#26222e', { at: [0, Y + r * .28, z + r * .46], rot: [PI / 2, 0, 0], s: [r * .28, r * .34, r * .28] }); m.add(G.ball, '#7fd0ff', { at: [0, Y + r * .28, z + r * .62], s: [r * .2, r * .2, r * .06], top: '#dff4ff' }); m.add(G.small, '#ff5470', { at: [r * .36, Y + r * .68, z + r * .1], s: r * .09 }); }
  if (h === 'propeller') { m.add(G.ball, '#ff5470', { at: [0, Y - r * .06, z - .02], s: [r * .96, r * .6, r * .96] }); for (let i = 0; i < 4; i++) m.add(G.ball, i % 2 ? '#3fa8ff' : '#ffd84d', { at: [Math.cos(i * 1.571 + .785) * r * .36, Y + r * .06, z - .02 + sin(i * 1.571 + .785) * r * .36], s: [r * .56, r * .5, r * .56] }); m.add(G.ball, '#ff5470', { at: [0, Y - r * .04, z + r * .8], s: [r * .6, .03, r * .42] }); m.add(G.tube, '#8f8799', { at: [0, Y + r * .66, z - .02], s: [r * .05, r * .3, r * .05] }); for (const q of [1, -1]) m.add(G.ball, q > 0 ? '#5dbb4c' : '#ffd84d', { at: [q * r * .42, Y + r * .82, z - .02], rot: [q * .4, .5, 0], s: [r * .42, .02, r * .13] }); m.add(G.small, '#ff5470', { at: [0, Y + r * .84, z - .02], s: r * .11 }); }
  if (h === 'halo') m.add(G.ring, '#ffe27a', { at: [0, y + r * 1.75, z], rot: [1.45, 0, 0], s: [r * .68, r * .68, r * .4] });
  if (h === 'crown') { m.add(G.tube, '#ffcb2e', { at: [0, y + r * 1.02, z - .02], s: [r * .55, .1, r * .55] }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; m.add(G.cone, '#ffcb2e', { at: [Math.cos(a) * r * .5, y + r * 1.02 + .11, z - .02 + sin(a) * r * .5], s: [.05, .14, .05] }); m.add(G.small, i % 2 ? '#ff4f6e' : '#3fb8ff', { at: [Math.cos(a) * r * .57, y + r * 1.02, z - .02 + sin(a) * r * .57], s: .03 }); } }
}

export class Bird {
  constructor(sp, style = {}, { chick = false } = {}) {
    this.sp = SPECIES[sp] ? sp : 'robin'; const L = this.L = SPECIES[this.sp].look, st = this.st = style || {};
    const own = c => c, bodyC = st.body || L.back, belly = L.belly, headC = st.body || L.head, wingC = st.wing || L.wing, tipC = st.wing ? shade(st.wing, -.25) : L.tip, tailC = st.tail || L.tailC;
    const fuzz = c => chick ? shade(own(c), .38) : c;
    const root = this.root = new THREE.Group(), rig = this.rig = new THREE.Group(); root.add(rig);
    this.scale = L.s * (chick ? .5 : 1); rig.scale.setScalar(this.scale);
    const shod = this.shod = shoeOf(st.feet) ? st.feet : ''; this.leg = shoeLeg(shod, L.leg * (chick ? .6 : 1), chick); const neck = this.neck = chick ? L.neck * .4 : L.neck; this.wingK = chick ? .5 : 1; // clothes need both
    const body = this.body = new THREE.Group(); body.position.y = this.leg + .34; rig.add(body);

    let m = new Mesher(); const W = L.slim && !chick && !st.top ? L.slim : 1; // clothes are cut for the usual width
    m.add(G.ball, fuzz(shade(bodyC, -.12)), { s: [.35 * W, .34 * W, .56], top: fuzz(bodyC) });
    m.add(G.ball, fuzz(belly), { at: [0, -.045 * W, .1], s: [.325 * W, .33 * W, .48], top: fuzz(shade(belly, .12)) });
    if (L.chest && !chick) m.add(G.ball, L.chest, { at: [0, .02, .3], s: [.31 * W, .31 * W, .33] });
    if (!chick) for (const [c, x, y, z, a, b, d] of L.marks || []) m.add(G.small, c, { at: [x, y, z], s: [a, b, d] });
    if (!chick) for (const x of [1, -1]) { // folded wings are their own mesh, but the shoulder stays
      m.add(G.ball, fuzz(wingC), { at: [x * .25 * W, .1, .16], s: [.14, .18 * W, .22] });
    }
    if (st.hat === 'shells') for (let i = 0; i < 9; i++) { const a = -1.5 + i * .375; m.add(G.small, ['#ffb0a0', '#fff1e4', '#8fe0d4'][i % 3], { at: [sin(a) * .27, .12 + neck * .3 - Math.cos(a) * .12, .36 + Math.cos(a) * .2], s: i === 4 ? .065 : .045 }); }
    if (st.hat === 'cape') { for (let r = 0; r < 4; r++) for (let i = -2; i < 3; i++) m.add(G.small, ['#c8303f', '#e5483e', '#ff7a4a', '#ffc93c'][r], { at: [i * (.1 + r * .012), .43 - r * .042 - i * i * .032, .2 - r * .19], rot: [-.15, 0, -i * .3], s: [.1, .035, .17] }); m.add(G.ring, '#ffc93c', { at: [0, .22 + neck * .3, .32], rot: [PI / 2 - .6, 0, 0], s: [.23, .23, .12] }); }
    if (st.hat === 'scarf') { m.add(G.ring, '#ff4f5e', { at: [0, .24 + neck * .3, .36], rot: [PI / 2 - .6, 0, 0], s: [.22, .22, .3] }); m.add(G.box, '#ff4f5e', { at: [.14, .02, .58], rot: [-.3, 0, .15], s: [.12, .34, .04] }); m.add(G.box, '#ffffff', { at: [.155, -.07, .612], rot: [-.3, 0, .15], s: [.122, .05, .042] }); }
    this.add(body, m);

    const hr = .27 * (L.headS || 1) * (chick ? 1.15 : 1), hy = .33 + neck, hz = .4 + neck * .12;
    if (neck > .1) { // long necks are an S of balls
      m = new Mesher(); const n = 7 + neck * 6 | 0; for (let i = 0; i <= n; i++) { const t = i / n; m.add(G.ball, fuzz(L.collar && t > .55 && t < .8 ? L.collar : t < .55 && L.chest ? L.chest : headC), { at: [0, lerp(.1, hy, t), lerp(.36, hz, t) + sin(t * PI * 2) * .1 * neck], s: lerp(neck > .5 ? .15 : .2, neck > .5 ? .095 : .19, Math.min(1, t * 1.4)) }); } this.add(body, m);
    } else if (L.collar) { m = new Mesher().add(G.ball, L.collar, { at: [0, .2, .33], s: [.25, .22, .25] }); this.add(body, m); }
    this.hr = hr; this.doze = this.spin = this.glee = 0; const head = this.head = new THREE.Group(); head.position.set(0, hy, hz); body.add(head);
    m = new Mesher(); m.add(G.ball, fuzz(shade(headC, -.08)), { s: [hr, hr * .97, hr], top: fuzz(headC) });
    if (!chick) for (const [c, x, y, z, a, b, d] of L.patch || []) m.add(G.ball, c, { at: [x, y, z], s: [a, b, d] });
    if (L.face && !chick) for (const x of [1, -1]) { m.add(G.ball, shade(L.face, -.3), { at: [x * hr * .36, .02, hr * .62], rot: [0, x * .35, x * -.3], s: [hr * .6, hr * .78, hr * .34] }); m.add(G.ball, L.face, { at: [x * hr * .35, .02, hr * .69], rot: [0, x * .35, x * -.3], s: [hr * .54, hr * .72, hr * .33] }); }
    const ex = L.face ? hr * .36 : L.eye ? hr * .85 : hr * .74, ez = L.face ? hr * .99 : L.eye ? hr * .1 : hr * .62, ey = hr * (L.eye ? .38 : .17), er = chick ? .062 : L.eye ? .078 : .056; // woodcocks have big eyes, far back
    for (const x of [1, -1]) {
      if (L.ring && !chick) m.add(G.small, L.ring, { at: [x * ex * .82, ey, ez * .86], s: er * 1.4 });
      m.add(G.ball, '#17121a', { at: [x * ex, ey, ez], s: er }); m.add(G.small, '#ffffff', { at: [x * (ex + er * .52), ey + er * .5, ez + er * .55], s: er * .34 });
      if (L.brow) m.add(G.box, L.brow, { at: [x * ex * .98, ey + .075, ez], rot: [.2, x * .75, x * -.25], s: [.05, .035, .17] });
      if (chick) m.add(G.small, '#ffb3a8', { at: [x * hr * .8, -hr * .2, hr * .5], s: [.03, .035, .05] });
    }
    if (L.lids && !chick) { const l = new Mesher(); for (const x of [1, -1]) { l.add(G.ball, L.lids, { at: [x * ex, ey, ez], s: er * 1.18 }); l.add(G.small, shade(L.lids, -.55), { at: [x * ex, ey - er * .35, ez + er * .98], s: [er * .8, er * .12, er * .3] }); } this.lids = this.add(head, l); this.lids.visible = false; }
    beak(m, chick ? ['cone', L.beak[1], 0, .14] : L.beak, L.beak[0] === 'needle' ? .02 : -.02, hr * .88 + (L.face ? .06 : 0));
    const cr = st.crest && st.crest !== 'own' ? [st.crest, st.crestC || L.crest?.[1] || headC] : L.crest ? [L.crest[0], st.crestC || L.crest[1]] : null;
    if (chick && (!st.hat || st.hat === 'none')) crest(m, 'plume', fuzz(headC), hr * .55, hr * .35, 0); else if (cr && !chick) crest(m, cr[0], cr[1], hr, 0, 0);
    hat(m, st.hat, hr * (chick ? .95 : 1), 0, 0);
    this.add(head, m);

    const [tl, ts] = L.tail, tail = this.tail = new THREE.Group(); tail.position.set(0, .06, -.44); body.add(tail); m = new Mesher();
    const len = chick ? .18 : tl; for (let i = -2; i <= 2; i++) { const a = i * .17 * (ts / .4); m.add(G.ball, i % 2 ? fuzz(shade(tailC, -.12)) : fuzz(tailC), { at: [sin(a) * len * .5, -Math.abs(i) * .008, -Math.cos(a) * len * .5], rot: [0, a, 0], s: [.05 + .06 * ts, .022, len * .6] }); }
    if (this.sp === 'macaw' && !chick) m.add(G.ball, '#2163c9', { at: [0, .02, -.15], s: [.12, .03, .3] });
    if (L.train && !chick) for (let i = -5; i <= 5; i++) for (const [q, y] of [[2.2, 0], [1.5, .05]]) { const a = i * .11 * (q > 2 ? 1 : 1.25), X = sin(a) * q, Z = -Math.cos(a) * q; m.add(G.small, '#2f9f6a', { at: [X * .5, y, Z * .5], rot: [0, a, 0], s: [.045, .015, q * .5] }); m.add(G.small, '#5fbf5a', { at: [X, y + .01, Z], rot: [0, a, 0], s: [.13, .02, .19] }); m.add(G.small, '#e0a23c', { at: [X, y + .025, Z], rot: [0, a, 0], s: [.085, .02, .12] }); m.add(G.small, '#1a3fc0', { at: [X, y + .04, Z + .02], rot: [0, a, 0], s: [.05, .02, .07] }); }
    this.add(tail, m); if (L.comet && !chick) { this.glow = comet(); this.glow.position.z = -.35; tail.add(this.glow); }

    const [span, chord] = L.wingS; this.wings = []; this.folds = [];
    for (const x of [1, -1]) {
      const w = new THREE.Group(); w.position.set(x * .2, .15, .1); w.scale.x = x; const t = new THREE.Group(); // hinged tip
      const k = chick ? .5 : 1, a = new Mesher().add(wingShape(span * k, chord * k, true), fuzz(wingC)); a.add(G.ball, fuzz(shade(wingC, .16)), { at: [span * .27 * k, .012, -chord * .26 * k], s: [span * .33 * k, .035, chord * .2 * k] });
      const h = span * .5 * k, b = new Mesher().add(wingShape(span * k, chord * k, false), fuzz(tipC), { at: [-h, .004, 0] });
      if (L.claw && !chick) for (let i = 0; i < 3; i++) a.add(G.cone5, '#f0e2c4', { at: [span * (.42 + i * .05), .02, .1 + i * .015], rot: [1.3, 0, (i - 1) * -.4], s: [.03, .15, .03] });
      if (this.sp === 'macaw') a.add(G.ball, '#e0282c', { at: [span * .26, .02, -chord * .32], s: [span * .3, .04, chord * .16] });
      t.position.x = h; this.add(w, a); this.add(t, b); w.add(t); body.add(w); this.wings.push({ w, t });
      const f = new THREE.Group(); f.position.set(x * .3 * W, .07, -.04); body.add(f); m = new Mesher();
      m.add(G.ball, fuzz(wingC), { rot: [-.12, x * .1, 0], s: [.075, .19, .42] }); m.add(G.ball, fuzz(shade(wingC, .22)), { at: [x * .012, .07, .12], rot: [-.12, x * .1, 0], s: [.076, .11, .24] }); if (!chick) m.add(G.ball, fuzz(tipC), { at: [0, -.06, -.3], rot: [-.1, x * .16, 0], s: [.055, .09, .32] });
      this.add(f, m); this.folds.push(f);
    }
    if (st.top || st.lei) wearOn(this, st);
    this.legs = [];
    for (const x of [1, -1]) {
      const g = new THREE.Group(); g.position.set(x * .13, this.leg + .1, 0); rig.add(g); m = new Mesher(); const y = this.leg + .1;
      const fit = chick ? .72 : 1, up = shod ? bareToes(shod) * fit : 0; m.add(G.tube, L.legC, { at: [0, (-y + (shod ? .03 : 0)) / 2, 0], s: [.028, y - (shod ? .03 : 0), .028] }); if (shod) { const lit = lamps(shod, fit); shoeInto(m, shod, { at: [0, -y, 0], s: fit, side: x, glow: lit ? 1 : 0 }); if (lit) { lit.o.position.y = -y; g.add(lit.o); (this.lit = this.lit || []).push(lit); } }
      if (shod && !up); else if (L.web) m.add(G.cone, L.legC, { at: [0, -y + .02 + up, .09], rot: [-PI / 2, 0, 0], s: [up ? .085 : .12, .24, .02] }); else for (const a of [-.45, 0, .45, PI]) m.add(G.box, L.legC, { at: [sin(a) * .08, -y + .015 + up, Math.cos(a) * .08], rot: [0, a, 0], s: [.032, .03, .17] });
      this.add(g, m); this.legs.push(g);
    }
    this.open = 0; this.ph = Math.random() * 6; this.height = (this.leg + .34 + hy + hr) * this.scale;
  }
  add(to, m) { const o = m.mesh(SOFT); to.add(o); return o; }
  // s: {mode, speed, vy, flap, bank, dance, sing}
  pose(s, t, dt) {
    const { rig, body, head, tail, legs } = this, air = s.mode === 'fly' || s.mode === 'under', b = damp(12, dt), hov = SPECIES[this.sp].hover;
    let y = 0, tilt = -.38, roll = 0, turn = 0, sx = 0, hx = .3, hy = 0, hz = 0, lift = 0, want = air ? 1 : 0, wa = 0, wt = 0, legSwing = 0, mz = 0, puff = 0, loop = s.loop || 0, wag = 0, cock = null, feet = null, splay = null, bag = 0;
    if (air) {
      this.ph += dt * (s.mode === 'under' ? 9 : hov ? 46 : s.flap ? 17 : s.speed > 4 ? 3 : 11) / Math.sqrt(this.scale);
      const amp = s.mode === 'under' ? .5 : hov ? .7 : s.flap ? .85 : s.speed > 4 ? .1 : .6;
      wa = sin(this.ph) * amp + .12; wt = sin(this.ph - .9) * amp * .7; tilt = Math.max(-.7, Math.min(1, -s.vy * .055)); roll = s.bank || 0; hy = roll * -.4; hx = -tilt * .6; y = -this.leg * .6 + sin(this.ph) * -.04;
      if (s.vy < -9) { want = .45; wa = .5; wt = .2; }
    } else if (s.mode === 'swim') { y = -this.leg - .2 + sin(t * 2 + this.ph) * .035; tilt = -.05; hx = 0; legSwing = sin(t * 9) * .4; }
    else if (s.speed > .3) { const p = t * Math.min(15, 7 + s.speed * 1.6); y = Math.abs(sin(p)) * .1; legSwing = sin(p) * .7; hz = sin(p * 2) * .06; }
    else { y = sin(t * 2.2 + this.ph) * .012; hy = Math.sin(t * .7 + this.ph) > .6 ? sin(t * 1.3 + this.ph) * .7 : 0; if (this.sp === 'flamingo' && !s.dance) lift = 1; }
    if (s.mode === 'sit') { y = -this.leg - .1; tilt = -.1; hx = .05; }
    if (s.lie) { want = 1; tilt = 0; wa = s.lie === 1 ? .05 : -.12; wt = s.lie === 1 ? .04 : -.1; hx = s.lie === 1 ? 1.05 : .2; hy = s.lie === 2 ? .5 : sin(t * .4 + this.ph) * .25; y = sin(t * 1.6 + this.ph) * .02 + (s.lie === 2 ? -this.leg - .1 : 0); legSwing = s.lie === 1 ? sin(t * .9) * .18 : 0; lift = 0; } // lying in the sun
    if (s.whirl) { turn = s.whirl; want = 1; wa = .35; wt = .15; if (!air) { tilt = -.5; hx = .1; hy = 0; } } // twirling, wings out
    if (s.lean) { roll = s.lean; hz = 0; hy = s.lean * -1.6; hx = .12; }
    if (s.skate) { const k = s.skate; turn = -.8; want = k.open; wa = .3 + k.wave; wt = .12; tilt = -.42 + k.duck * .3; hx = .16; hy = .72; lift = 0; y = -k.duck * Math.min(.13, this.leg * .45) - k.grab * .03; roll = k.wave * .25; feet = [.2 + k.duck * .5 - k.push * .9, -.25 - k.duck * .5]; } // on a skateboard: sideways, knees bent, looking where it goes
    if (s.roll) { // on roller skates: k.p is where the stride is, k.go how hard it pushes, k.fast from 0 to 1
      const k = s.roll, q = sin(k.p), A = Math.max(0, q), B = Math.max(0, -q); turn = 0; lift = 0; hx = .2; want = k.open; wa = .28 + k.wave; wt = .14; tilt = -.36 + k.fast * .3 + k.duck * .2; roll = q * .13 * k.go + k.wave * .45; hy = k.back ? .95 : 0;
      feet = [q * .5 * k.go + k.duck * .25, -q * .5 * k.go - k.duck * .25]; splay = [.07 + A * .32 * k.go, .07 + B * .32 * k.go];
      if (k.wob) { feet[0] += sin(t * 6) * .34 * k.wob; feet[1] -= sin(t * 6 + .7) * .34 * k.wob; tilt += sin(t * 4.3) * .13 * k.wob; }
      if (k.one) { feet = [0, -1.25]; splay = [0, .12]; tilt = .12; hx = -.2; want = 1; }
      if (k.star) { const e = sin(Math.min(1, k.star) * PI); splay = [1.15 * e, 1.15 * e]; want = 1; wa = .9 * e; wt = .3; tilt = -.6; }
      if (k.tuck) { feet = [.75, .55]; tilt = .1; want = .15; } if (k.grab) { feet = k.grab === 1 ? [.95, -.95] : k.grab === 2 ? [1.3, 1.3] : [.8, -1.1]; splay = [.25, .25]; }
      if (k.fell) { feet = [sin(t * 27) * .9, sin(t * 27 + 2.4) * .9]; splay = [.35, .35]; want = 1; wa = sin(t * 31) * .7; hx = -.2; }
      if (!k.air) y = -(this.leg + .1) * (1 - Math.cos(Math.min(...feet.map((v, i) => Math.hypot(v, splay[i])))));
    }
    if (s.sing > 0) { hx = -.35 + sin(t * 30) * .06; }
    if (s.dance > 0) {
      const p = t * PI * 2 * 1.9, beat = p / (PI * 2); let n = s.dance - 1; if (n === 19) n = Math.floor(beat / 4) % 19; hx = .3; hy = 0; lift = 0; // 114 beats a minute, in step on every phone
      if (n === 0) { y = Math.abs(sin(p / 2)) * -.1 + .05; hx = .3 + sin(p) * .4; tilt = -.38 + sin(p) * .12; }
      if (n === 1) { turn = t * 7 % (PI * 2); y = Math.abs(sin(p / 2)) * .4; want = 1; wa = .5; wt = .3; }
      if (n === 2) { sx = sin(p / 4) * .7; legSwing = sin(p) * .6; turn = PI / 2; tilt = -.2; }
      if (n === 3) { want = 1; wa = .75 + sin(p * 2) * .3; wt = .5; roll = sin(p) * .2; }
      if (n === 4) { hx = .2 + sin(p) * .85; y = Math.abs(sin(p)) * .06; roll = sin(p / 2) * .1; }
      if (n === 5) { const k = Math.max(0, sin(p / 2)); puff = k * .24; tilt = -.62 - k * .12; hx = .15 - k * .35; want = .32; wa = -.2; legSwing = sin(p / 2) * .6; mz = sin(p / 8) * .5; y = Math.abs(sin(p / 2)) * .05; cock = 1.1; } // sage-grouse
      if (n === 6) { mz = sin(p) * .17; hz = -mz; y = -.06 - Math.abs(sin(p)) * .05; tilt = -.15 + sin(p) * .1; hx = .15; legSwing = sin(p / 2) * .4; turn = PI / 2 * (sin(p / 16) > 0 ? 1 : -1); sx = -Math.cos(p / 16) * .6; } // woodcock: the head stays where it is
      if (n === 7) { const k = sin(p / 2); feet = [Math.max(0, k) * 1.35, Math.max(0, -k) * 1.35]; roll = k * .24; sx = k * -.12; hx = .75; hy = k * .45; want = .25; y = .03; } // blue-footed booby
      if (n === 8) { const k = beat % 8; if (k < 2) { const q = sin(k / 2 * PI); tilt = -.38 + q * .75; hx = .3 + q * .7; } else if (k < 4) { tilt = -.45; hx = .1; hy = sin(p * 3) * .5; } else if (k < 7) { const q = Math.min(1, (k - 4) * 2, (7 - k) * 2); tilt = -.38 - q * .75; hx = .3 - q * 1.05; want = q * .75; wa = .1 + q * .3; y = q * .1; } else { roll = sin(p) * .15; legSwing = sin(p) * .5; } } // albatross: bow, clap, point at the sky, sway
      if (n === 9) { want = 1; wa = -.5 + sin(p) * .07; wt = -.45; tilt = -.8; hx = .65; hy = sin(p) * .8; turn = t * 3 % (PI * 2); sx = sin(p / 8) * .4; y = .08 + Math.abs(sin(p)) * .05; legSwing = sin(p * 2) * .25; } // parotia
      if (n === 10) { tilt = -1.02; hx = .85; want = .55; wa = -.15; wt = -.2; legSwing = sin(p * 2) * .95; y = .1 + Math.abs(sin(p * 2)) * .06; turn = PI / 2 * (sin(p / 8) > 0 ? 1 : -1); sx = -Math.cos(p / 8) * .85; } // grebe
      if (n === 11) { const k = beat % 4, q = Math.min(1, Math.max(0, (k - 1.6) / 1.5)); if (k < 1.6) { y = -Math.abs(sin(k / 1.6 * PI)) * .13; tilt = -.2; } else { loop = PI * 2 * q * q * (3 - 2 * q); y = sin(q * PI) * 1.15; want = sin(q * PI); wa = .5; } } // roller pigeon
      if (n === 12) { tilt = -1.1; hx = -.2; want = 1; wa = sin(p * 2) * .6; wt = sin(p * 2 - .7) * .35; roll = sin(p / 2) * .09; y = Math.abs(sin(p)) * .05; } // penguin
      if (n === 13) { const k = Math.floor(beat), d = Math.floor(beat / 4) % 2 ? -1 : 1, q = beat / 4 % 1; hy = (k % 2 ? 1 : -1) * 1.05; hx = .1; tilt = -.72; turn = d * .9; sx = d * (q - .5) * 1.5; legSwing = sin(p) * .75; y = Math.abs(sin(p)) * .07; } // flamingo
      if (n === 14) { const k = beat % 8 < 6; tilt = k ? -.95 : -.1; hx = k ? .55 : .9; hy = k ? sin(p) * .8 : 0; sx = sin(p / 4) * .3; roll = sin(p / 4) * .14; y = k ? .08 : -.08; want = k ? .15 : .8; wa = .35; } // great crested grebe
      if (n === 15) { const k = sin(p) > .2 ? 1 : 0; want = .3 + k * .7; wa = .95; wt = .55; tilt = -.6; hx = .35; y = Math.abs(sin(p / 2)) * .36; turn = sin(p / 8) * 1.1; sx = sin(p / 8) * .75; puff = k * .08; cock = .9; } // bird-of-paradise
      if (n === 16) { bag = .5 - .5 * Math.cos(p / 8); tilt = -.75; hx = -.25; hy = sin(p / 2) * .3; want = 1; wa = .3 + sin(p * 4) * .1 * bag; wt = .3; roll = sin(p / 2) * .12; y = .03; } // frigatebird
      if (n === 17) { const k = Math.abs(sin(p / 2)); y = k ** .8 * 1.05; tilt = -.75; hx = .05; want = k * .7; wa = .5 + sin(p * 3) * .3; legSwing = sin(p * 2) * .8 * k; cock = 1.2; turn = Math.floor(beat) % 8 > 3 ? .5 : -.5; } // widowbird
      if (n === 18) { wag = sin(p * 2) * .75; tilt = .2; turn = PI + sin(p / 8) * .6; roll = sin(p * 2) * .13; hx = -.15; hy = sin(p / 8) * -1.2; y = -.05; cock = .75; legSwing = sin(p) * .25; } // mallard
    }
    if (bag > .01 && !this.bag) { const m = new Mesher(); m.add(G.ball, '#d8202c', { s: [.27, .3, .25], top: '#ff4a4a' }); this.bag = this.add(body, m); } if (this.bag) { this.bag.visible = bag > .03; this.bag.scale.setScalar(Math.max(.01, bag)); this.bag.position.set(0, .12 + this.L.neck * .15 - bag * .1, .42 + bag * .2); }
    body.scale.setScalar(1 + puff);
    this.open = lerp(this.open, want, damp(14, dt));
    const o = Math.max(.001, this.open);
    this.wings.forEach(({ w, t: tip }, i) => { w.visible = o > .06; w.scale.set((i ? -1 : 1) * o, 1, .4 + o * .6); w.rotation.set(0, (i ? 1 : -1) * (1 - o) * 1.2, (i ? -1 : 1) * wa); tip.rotation.z = wt; });
    this.folds.forEach(f => { f.visible = o < .7; f.scale.setScalar(1 - o * .5); });
    rig.position.y = this.low = lerp(this.low || 0, y * this.scale, s.dance ? 1 : b); rig.position.x = sx; if (s.flip) { rig.position.y += sin(s.flip * PI) * (s.flip2 ? 3.4 : 2); rig.rotation.x = -PI * 2 * s.flip * (s.flip2 ? 2 : 1); } else rig.rotation.x = 0; rig.rotation.y = turn; rig.rotation.z = lerp(rig.rotation.z, roll, s.dance ? 1 : b);
    { const a = loop, r = s.rolling || 0, H = (this.leg + .34) * this.scale; rig.position.z = mz * this.scale; if (a) { rig.rotation.x = -a; rig.position.y += H * (1 - Math.cos(a)); rig.position.z = H * sin(a); } if (r) { rig.rotation.z = r; rig.position.y += H * (1 - Math.cos(r)); rig.position.x += H * sin(r); } else if (this.rolled) rig.rotation.z = roll; this.rolled = !!r;
      if (s.lie || this.flat > .01) { const k = this.flat = lerp(this.flat || 0, s.lie === 1 ? 1 : 0, damp(7, dt)); rig.rotation.z = PI * k; rig.position.y += (this.leg + .58) * this.scale * k + sin(k * PI) * .25; rig.rotation.x = s.dip || 0; } if (s.lie && s.sun && !this.shades && this.st.hat !== 'glasses') { const m = new Mesher(); hat(m, 'glasses', this.hr, 0, 0); this.shades = this.add(head, m); } if (this.shades) this.shades.visible = !!(s.lie && s.sun); } // tricks turn around the middle of the bird
    body.rotation.x = lerp(body.rotation.x, tilt, s.dance ? 1 : b); head.rotation.x = lerp(head.rotation.x, hx, s.dance || s.sing ? 1 : b); head.rotation.y = lerp(head.rotation.y, hy, damp(s.dance > 5 ? 22 : 8, dt)); head.position.z = .4 + this.L.neck * .12 + hz;
    if (this.L.bob && !air && s.mode !== 'swim' && !s.dance && !s.loop && !s.rolling) { const k = sin(t * 6.5) * (s.speed > .3 ? .11 : sin(t * .35 + this.ph) > .3 ? .07 : 0); rig.position.z = k * this.scale; rig.position.y -= Math.abs(k) * .12; head.position.z -= k; } // the body rocks, the head stays where it is
    tail.rotation.x = lerp(tail.rotation.x, cock ?? (air ? 0 : .15), b); tail.rotation.y = wag;
    if (this.doze > .01) { const k = this.doze, n = sin(t * 1.5 + this.ph); head.rotation.x = lerp(head.rotation.x, .42 + n * .07, k); head.rotation.y *= 1 - k; head.rotation.z = .16 * k; rig.position.y += n * .012 * k; } else head.rotation.z = 0; // nodding off
    if (this.lids) this.lids.visible = !this.spin && (this.doze > .5 || !s.sing && (t + this.ph) % 4.3 < .13);
    if (this.spin) { const q = this.spin, e = v => v * v * (3 - 2 * v); head.rotation.y = PI * 1.5 * (q < .4 ? e(q / .4) : q < .6 ? 1 : e((1 - q) / .4)); head.rotation.x = -.08; } // a real owl can turn its head three quarters of the way round, and then has to turn it back
    if (this.glow) { const g = this.glee; this.glow.scale.set(1 + g * .9, 1 + g * .6, 1 + g * .3); if (g && !s.dance) head.rotation.z = sin(t * 21) * .13 * g; }
    if (this.glow) { const P = this.glow.geometry.attributes.position, R = this.glow.userData.rest, k = air ? .1 : .16; for (let i = 0; i < P.count; i++) { const z = R[i * 3 + 2]; P.setXYZ(i, R[i * 3] + sin(t * 3.1 + z * 2.1) * k * -z * .5, R[i * 3 + 1] + sin(t * 2.3 + z * 1.7) * k * -z * .5 + (air ? 0 : z * z * .07), z); } P.needsUpdate = true; }
    legs.forEach((l, i) => { const fast = s.mode === 'fly' && s.speed > 2; l.visible = !(fast && !this.shod) && s.mode !== 'sit' && s.lie !== 2; l.rotation.x = feet ? -feet[i] : fast ? 1.15 + sin(t * 3 + i * 1.7) * .08 : (i ? -1 : 1) * legSwing + (lift && i ? 1.3 : 0); l.rotation.z = splay ? (i ? -1 : 1) * splay[i] : 0; if (this.skates && !this.skates.own) this.skates.l[i][2].rotation.x = s.roll?.air ? 0 : -l.rotation.x * .8; // shoes trail behind in the air, for everybody to see
      this.lit?.[i].set((i ? -1 : 1) * legSwing > .12 || fast && t * 2 % 2 < 1 === !i); });
  }
  dispose() { this.root.removeFromParent(); this.root.traverse(o => o.isMesh && o.geometry.dispose()); }
}
