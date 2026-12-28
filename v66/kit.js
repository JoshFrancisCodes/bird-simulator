import * as THREE from '../vendor/three.module.min.js';
import { dressUp } from './look.js';
export { THREE };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const damp = (k, dt) => 1 - Math.exp(-k * dt);
export const angle = a => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; };
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hash = (...n) => rng(n.reduce((h, v) => Math.imul(h ^ (v | 0), 16777619) + 101 | 0, 2166136261))();
export function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return lerp(lerp(hash(xi, zi), hash(xi + 1, zi), u), lerp(hash(xi, zi + 1), hash(xi + 1, zi + 1), u), v) * 2 - 1;
}

const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), V = (a = [0, 0, 0]) => new THREE.Vector3(...a);
// Collects many coloured shapes into one mesh, so that phones draw them in a single call
export class Mesher {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, col, { at, rot, s = 1, top, m } = {}) {
    m = m || m4.compose(V(at), q.setFromEuler(e.set(...(rot || [0, 0, 0]))), typeof s === 'number' ? V([s, s, s]) : V(s));
    let g = geo.clone().applyMatrix4(m); if (g.index) g = g.toNonIndexed();
    const P = g.attributes.position, N = g.attributes.normal, a = new THREE.Color(col), b = new THREE.Color(top || col), c = new THREE.Color();
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = g.boundingBox.max.y - y0 || 1;
    for (let i = 0; i < P.count; i++) {
      this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i));
      c.copy(a); if (top) c.lerp(b, (P.getY(i) - y0) / h); this.c.push(c.r, c.g, c.b);
    }
    g.dispose(); return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry(), f = a => new THREE.Float32BufferAttribute(a, 3);
    g.setAttribute('position', f(this.p)); g.setAttribute('normal', f(this.n)); g.setAttribute('color', f(this.c)); return g;
  }
  mesh(mat = SOFT) { const o = new THREE.Mesh(this.geometry(), mat); o.castShadow = true; return o; }
}
export const SOFT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); SOFT.onBeforeCompile = s => dressUp(s);
export const FLAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

// Leaves and branches between the camera and your bird turn into a see-through screen
export const cut = { value: 5 }, feet = { value: new THREE.Vector4() }; // feet: where your bird is, and 1 when there is a roof under it
const BETWEEN = `
// Only what comes between the camera and the bird may open up. A roof or floor you stand on or fly over never does
bool solidHere() { if (cameraPosition.y < uFeet.y) return false; if (vW.y < uFeet.y + .06) return true; vec3 n = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), b = (viewMatrix * vec4(uFeet.x, uFeet.y + .3, uFeet.z, 1.)).xyz + vViewPosition; return abs(dot(n, viewMatrix[1].xyz)) > .35 && (uFeet.w > .5 && vW.y < min(cameraPosition.y, uFeet.y + 2.6) || dot(n, vViewPosition) * dot(n, b) > 0.); }
`;
const seeThrough = (o, sway, floors) => { const m = new THREE.MeshLambertMaterial(o); m.onBeforeCompile = s => { dressUp(s, sway); s.uniforms.uCut = cut; s.uniforms.uFeet = feet; s.fragmentShader = 'uniform float uCut;uniform vec4 uFeet;\n' + s.fragmentShader.replace('void main() {', BETWEEN + 'void main() {').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (vViewPosition.z < uCut - .9${sway ? '' : ' && !solidHere()'}${floors ? ' && !(vW.y < cameraPosition.y && dot(normalize(vNormal), (viewMatrix * vec4(0., 1., 0., 0.)).xyz) > .8)' : ''}) { float k = length(vViewPosition.xy) / (.9 + vViewPosition.z * .22); if (k < 1. || vViewPosition.z < 1.2) { vec2 g = mod(floor(gl_FragCoord.xy), 4.); if (k < .72 || mod(g.x + g.y * 2., 4.) > 0.) discard; } }`); }; m.customProgramCacheKey = () => 'see' + (sway ? 1 : 0) + (floors ? 'f' : ''); return m; };
export const TREE = seeThrough({ vertexColors: true, flatShading: true }, 1), PROP = seeThrough({ vertexColors: true, side: THREE.DoubleSide }), FLOORS = seeThrough({ vertexColors: true, side: THREE.DoubleSide }, 0, 1); // FLOORS: what you stand on stays

// Shapes used again and again
const flat = g => { g = g.toNonIndexed(); g.computeVertexNormals(); return g; };
export const G = {
  ball: new THREE.SphereGeometry(1, 16, 12), small: new THREE.SphereGeometry(1, 8, 6),
  blob: flat(new THREE.IcosahedronGeometry(1, 1)), rock: flat(new THREE.DodecahedronGeometry(1, 0)),
  cone: new THREE.ConeGeometry(1, 1, 10), cone5: flat(new THREE.ConeGeometry(1, 1, 6)),
  tube: new THREE.CylinderGeometry(1, 1, 1, 8), taper: new THREE.CylinderGeometry(.62, 1, 1, 8),
  box: new THREE.BoxGeometry(1, 1, 1), ring: new THREE.TorusGeometry(1, .28, 6, 14), disc: new THREE.CylinderGeometry(1, 1, 1, 20),
};
const up = new THREE.Vector3(0, 1, 0);
// A tube from a to b
export function stick(ms, a, b, r, col, geo = G.taper, top) {
  const A = V(a), B = V(b), d = B.clone().sub(A), L = d.length();
  ms.add(geo, col, { top, m: new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), V([r, L, r])) });
}
const tagP = new THREE.Vector3();
export function label(text, { size = 44, color = '#3b1f3f', bg = 'rgba(255,255,255,.92)' } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = `600 ${size}px Fredoka, "Arial Rounded MT Bold", system-ui, sans-serif`;
  x.font = font; const w = Math.ceil(x.measureText(text).width) + size, h = size * 1.6; c.width = w; c.height = h;
  x.font = font; x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, h / 2); x.fill();
  x.fillStyle = color; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true, fog: false }));
  const k = .62 / h; s.scale.set(w * k, h * k, 1); s.renderOrder = 5; let full; s.onBeforeRender = (_, __, cam) => { full = full || s.scale.clone(); const d = tagP.setFromMatrixPosition(s.matrixWorld).distanceTo(cam.position); s.scale.copy(full).multiplyScalar(Math.min(1, d / 11)); s.updateMatrixWorld(); }; return s; // never fills the screen when you stand close
}
export function drop(o) { o.removeFromParent(); o.traverse(m => { if (m.isSprite) { m.material.map?.dispose(); m.material.dispose(); } else if (m.isMesh && !m.userData.shared) { m.geometry.dispose(); if (m.userData.own) { m.material.map?.dispose(); m.material.dispose(); } } }); }
