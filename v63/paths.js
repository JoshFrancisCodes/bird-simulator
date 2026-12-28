// Winding paths through the air, for slides, ropes and rails
import { THREE, clamp, lerp } from './kit.js';

export function mkPath(pts, n = 160) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), P = c.getSpacedPoints(n), L = c.getLength(), T = P.map((_, i) => P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize());
  return { P, T, n, L, at(s) { const k = clamp(s / L, 0, 1) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i; return { p: P[i].clone().lerp(P[i + 1], f), t: T[i].clone().lerp(T[i + 1], f).normalize() }; } };
}
// The direction to the right of somebody moving along t
export const rightOf = t => { const l = Math.hypot(t.x, t.z) || 1; return new THREE.Vector3(-t.z / l, 0, t.x / l); };
// Pulls a flat outline [[sideways, up], …] along the path. Each part of the outline can have its own color.
export function sweep(m, path, cross, cols, from = 0, to = path.n) {
  for (let j = 0; j + 1 < cross.length; j++) { const a = []; for (let i = from; i < to; i++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]].map(([k, l]) => { const r = rightOf(path.T[k]), p = path.P[k]; return [p.x + r.x * cross[l][0], p.y + cross[l][1], p.z + r.z * cross[l][0]]; }); a.push(...q.flat()); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); m.add(g, cols[j % cols.length], { m: new THREE.Matrix4() }); }
}
// Bobbing things to collect along a ride: [along the path, sideways, up]
export const alongPath = (path, n, wide, seed = 1) => Array.from({ length: n }, (_, i) => ({ s: lerp(.09, .95, i / (n - 1)) * path.L, o: Math.sin(i * 2.3 + seed) * wide }));
