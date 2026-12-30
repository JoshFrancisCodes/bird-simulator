// Prop hunt: looks at what stands in the world and makes a copy of it, so that a bird can pass for a bench, a pine tree or the mayor.
// The world is a few big meshes with thousands of small shapes in each. A thing is the shape somebody tapped with everything
// that touches it. Only where it stands and its size are sent; every phone then copies it from its own world.
import { THREE, Mesher, G, SOFT, TREE, PROP, FLOORS, clamp, label, drop } from './kit.js';
import { LAND, SEABED, dressUp } from './look.js';
import { Bird } from './bird.js';
import { nameOfThing } from './placed.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), WIN = 15, LIMIT = 24, HUGE = 10, r2 = v => Math.round(v * 100) / 100, fin = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : 0;
// Things from the lists of the game, for when nothing around is good enough
export const SHAPES = ['t:cake', 'c:pumpkin', 'c:corn', 'h:bench', 'h:fire', 'h:parasol', 'h:throne', 'h:tub', 'h:tank', 'h:bean', 'h:plant', 'h:lampy', 'h:books', 'h:toybox', 'h:oven', 'h:mirror', 'h:totem', 'h:dino', 'h:eggchair', 'h:globe', 't:pie', 't:tea', 'f:berry', 'm:twig'];
// On your own bird nothing may turn see-through because it is close to the camera
const plain = o => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...o }); m.onBeforeCompile = s => dressUp(s); return m; }, LEAFY = plain({ flatShading: true }), OWN = new Map([[TREE, LEAFY], [PROP, SOFT], [FLOORS, SOFT]]);

export function cleanSpec(s, folk) {
  if (!s || typeof s !== 'object') return null; if (s.t === 'k') return typeof s.i === 'string' && nameOfThing(s.i) && s.i[0] !== 'p' ? { t: 'k', i: s.i } : null; if (s.t === 'b') return folk.some(f => f.id === s.i) ? { t: 'b', i: s.i } : null;
  if (s.t !== 'w' || ![s.c, s.s, s.a].every(l => Array.isArray(l) && l.length === 3)) return null; return { t: 'w', c: s.c.map(v => fin(v, -800, 2400)), s: s.s.map(v => fin(v, 0, 40)), a: s.a.map(v => fin(v, -800, 2400)), k: fin(s.k, .05, 1) || 1, r: fin(s.r, -99, 99) };
}

export function makeProps({ scene, me, friends, folk, ground, cam, build, skip }) {
  const ray = new THREE.Raycaster(), m4 = new THREE.Matrix4(), v = V3(), box = new THREE.Box3(), size = V3();
  const loose = m => m.userData.loose || !m.geometry?.attributes.position || m.material.isShaderMaterial || Array.isArray(m.material) || m.material.transparent && m.material.opacity < .5, land = m => m.material === LAND || m.material === SEABED;
  function meshes(all) { const out = [], no = new Set(skip()); for (const f of folk) no.add(f.b.root); for (const o of [me, ...friends.values()]) { no.add(o.bird?.root); o.kids?.forEach(k => no.add(k.b.root)); } const walk = o => { if (!o.visible || no.has(o)) return; if (o.isMesh && !loose(o) && (all || !land(o))) out.push(o); for (const c of o.children) walk(c); }; walk(scene); return out; }

  // ---------- taking the world apart ----------
  // Every shape near a spot: [mesh, its triangles or which copy, its box, its corners]
  function pieces(x, y, z, W) {
    const out = [], near = b => b.max.x > x - W && b.min.x < x + W && b.max.z > z - W && b.min.z < z + W && b.max.y > y - 30 && b.min.y < y + 30;
    for (const o of meshes()) {
      o.updateWorldMatrix(true, false); const g = o.geometry, P = g.attributes.position; if (!g.boundingBox) g.computeBoundingBox();
      if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); if (Math.abs(m4.elements[12] - x) > W || Math.abs(m4.elements[14] - z) > W) continue; const b = g.boundingBox.clone().applyMatrix4(m4); if (near(b)) out.push({ o, i, b }); } continue; }
      if (!near(box.copy(g.boundingBox).applyMatrix4(o.matrixWorld))) continue;
      const E = o.matrixWorld.elements, I = g.index, n = (I ? I.count : P.count) / 3, at = new Map(), pts = [], up = [], tris = [], find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, id = [0, 0, 0], A = P.array, raw = !P.isInterleavedBufferAttribute && !P.normalized, s = P.itemSize;
      for (let t = 0; t < n; t++) {
        { const j = I ? I.getX(t * 3) : t * 3, a = raw ? A[j * s] : P.getX(j), b = raw ? A[j * s + 1] : P.getY(j), c = raw ? A[j * s + 2] : P.getZ(j); if (Math.abs(E[0] * a + E[4] * b + E[8] * c + E[12] - x) > W + 12 || Math.abs(E[2] * a + E[6] * b + E[10] * c + E[14] - z) > W + 12) continue; } // most of the island is far away
        const q = [0, 1, 2].map(k => { const j = I ? I.getX(t * 3 + k) : t * 3 + k, a = raw ? A[j * s] : P.getX(j), b = raw ? A[j * s + 1] : P.getY(j), c = raw ? A[j * s + 2] : P.getZ(j); return [E[0] * a + E[4] * b + E[8] * c + E[12], E[1] * a + E[5] * b + E[9] * c + E[13], E[2] * a + E[6] * b + E[10] * c + E[14]]; });
        if (Math.abs((q[0][0] + q[1][0] + q[2][0]) / 3 - x) > W || Math.abs((q[0][2] + q[1][2] + q[2][2]) / 3 - z) > W || Math.abs(q[0][1] - y) > 45) continue;
        for (let k = 0; k < 3; k++) { const p = q[k], key = (Math.round((p[0] - x + 60) * 500) * 131071 + Math.round((p[1] - y + 60) * 500)) * 131071 + Math.round((p[2] - z + 60) * 500); let i = at.get(key); if (i === undefined) { at.set(key, i = pts.length); pts.push(p); up.push(i); } id[k] = i; }
        const a = find(id[0]); up[find(id[1])] = a; up[find(id[2])] = a; tris.push(t, id[0]);
      }
      const by = new Map(), get = i => { const r = find(i); let p = by.get(r); if (!p) { by.set(r, p = { o, l: [], b: new THREE.Box3(), pts: [] }); out.push(p); } return p; };
      for (let i = 0; i < pts.length; i++) { const p = get(i); p.pts.push(pts[i]); p.b.expandByPoint(v.set(...pts[i])); } for (let i = 0; i < tris.length; i += 2) get(tris[i + 1]).l.push(tris[i]);
    }
    return out;
  }
  // Floors, walls and paths are not things: they only hold them
  const floor = (b, inside) => { b.getSize(size); const [a, c, d] = [size.x, size.y, size.z].sort((p, q) => p - q); return Math.max(size.x, size.z) > (inside ? 6 : LIMIT) || inside && size.y > 4.5 || size.x > 2.5 && size.z > 2.5 && size.y < .45 || a < .7 && c > 5 && d > 5; };
  const touch = (A, B) => { if (!A.b.intersectsBox(B.b)) return false; const has = (l, b) => l.some(p => p[0] > b.min.x - .02 && p[0] < b.max.x + .02 && p[1] > b.min.y - .02 && p[1] < b.max.y + .02 && p[2] > b.min.z - .02 && p[2] < b.max.z + .02); return has(A.pts, B.b) || has(B.pts, A.b); };
  function thing(seed, all) { // the shape and everything that touches it
    const inside = seed.b.min.y > 131, most = inside ? 5 : LIMIT, b = seed.b.clone(), got = [seed]; if (seed.l) { let rest = all.filter(p => p !== seed && p.l && !floor(p.b, inside)); for (let i = 0; i < got.length && i < 900; i++) rest = rest.filter(p => { if (!touch(got[i], p)) return true; box.copy(b).union(p.b).getSize(size); if (Math.max(size.x, size.z) > most || size.y > 34) return true; b.copy(box); got.push(p); return false; }); }
    return { got, b };
  }
  // What to tell the others about it: enough to find the same shape, where its feet are, and how much smaller it gets
  function describe(seed, all) {
    const T = thing(seed, all), s = T.b.getSize(V3()), wide = Math.max(s.x, s.z), c = T.b.getCenter(V3()), q = seed.b.getCenter(V3()), z = seed.b.getSize(V3()), g = ground(c.x, c.z), y0 = T.b.min.y, y = y0 > 131 ? y0 : g < 0 && y0 < 0 && T.b.max.y > 0 ? 0 : g > y0 && g < T.b.max.y - .1 ? g : y0, k = Math.min(1, HUGE / wide, 20 / s.y); if (s.length() < .12) return null;
    return { t: 'w', c: q.toArray().map(r2), s: z.toArray().map(r2), a: [c.x, y, c.z].map(r2), k: r2(k) };
  }

  // ---------- picking something ----------
  const aimed = (x, y, more = []) => { ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, cam); ray.near = Math.max(.1, cam.position.distanceTo(me.p) * .55); ray.far = 90; return ray.intersectObjects([...meshes(true), ...folk.filter(f => f.b.root.visible).map(f => f.b.root)], false).concat(ray.intersectObjects([...more, ...folk.filter(f => f.b.root.visible).map(f => f.b.root)], true)).sort((a, b) => a.distance - b.distance)[0]; };
  const under = (o, root) => { while (o) { if (o === root) return true; o = o.parent; } return false; };
  function tapped(x, y) { // a spec, or null
    const hit = aimed(x, y); if (!hit) return null; const f = folk.find(f => under(hit.object, f.b.root)); if (f) return { t: 'b', i: f.id }; const p = hit.point, inside = p.y > 131, all = pieces(p.x, p.y, p.z, WIN); let seed = land(hit.object) ? null : all.find(q => q.o === hit.object && (q.i !== undefined ? q.i === hit.instanceId : q.l.includes(hit.faceIndex))); if (seed && floor(seed.b, inside)) seed = null;
    if (!seed) { let d0 = 1.1; for (const q of all) { q.b.getSize(size); if (Math.max(size.x, size.y, size.z) > 3 || floor(q.b, inside)) continue; const d = q.b.distanceToPoint(p); if (d < d0) { d0 = d; seed = q; } } } return seed && describe(seed, all);
  }
  function surprise() { // something that stands around here anyway
    const all = pieces(me.p.x, me.p.y, me.p.z, WIN), l = all.filter(q => { q.b.getSize(size); const m = Math.max(size.x, size.y, size.z); return m > .35 && m < 6 && !floor(q.b, me.p.y > 131); }); for (let i = 0; i < 12 && l.length; i++) { const s = describe(l[Math.random() * l.length | 0], all); if (s && s.k === 1) return s; } return { t: 'k', i: SHAPES[Math.random() * SHAPES.length | 0] };
  }

  // ---------- making the copy ----------
  function copy(s, mine) {
    const all = pieces(s.c[0], s.c[1], s.c[2], WIN), c = V3(...s.c), z = V3(...s.s); let seed = null, d0 = 1; for (const p of all) { const d = p.b.getCenter(v).distanceTo(c) + p.b.getSize(size).distanceTo(z) * .7; if (d < d0) { d0 = d; seed = p; } } if (!seed) return null;
    const g = new THREE.Group(), by = new Map(), mat = m => mine && OWN.get(m) || m, back = new THREE.Matrix4().makeTranslation(-s.a[0], -s.a[1], -s.a[2]);
    for (const p of thing(seed, all).got) if (p.i !== undefined) { const o = new THREE.InstancedMesh(p.o.geometry, mat(p.o.material), 1); p.o.getMatrixAt(p.i, m4); o.setMatrixAt(0, m4.premultiply(p.o.matrixWorld).premultiply(back)); if (p.o.instanceColor) { const k = new THREE.Color(); p.o.getColorAt(p.i, k); o.setColorAt(0, k); } o.userData.shared = 1; o.frustumCulled = false; o.castShadow = p.o.castShadow; o.receiveShadow = p.o.receiveShadow; g.add(o); } else { if (!by.has(p.o)) by.set(p.o, []); by.get(p.o).push(...p.l); }
    for (const [o, l] of by) {
      const from = o.geometry, geo = new THREE.BufferGeometry(), I = from.index; l.sort((a, b) => a - b);
      for (const [k, a] of Object.entries(from.attributes)) { const n = a.itemSize, A = new Float32Array(l.length * 3 * n); let w = 0; for (const t of l) for (let j = 0; j < 3; j++) { const i = I ? I.getX(t * 3 + j) : t * 3 + j; for (let q = 0; q < n; q++) A[w++] = a.getComponent(i, q); } geo.setAttribute(k, new THREE.BufferAttribute(A, n)); }
      geo.applyMatrix4(m4.multiplyMatrices(back, o.matrixWorld)); const n = new THREE.Mesh(geo, mat(o.material)); n.castShadow = o.castShadow; n.receiveShadow = o.receiveShadow; g.add(n);
    }
    g.scale.setScalar(s.k); return g;
  }
  // g: what to show. h and w: how tall and wide it is
  function make(s, mine, last) {
    const root = new THREE.Group(), q = { g: root, s }; let inner;
    if (s.t === 'b') { const f = folk.find(f => f.id === s.i), b = q.bird = new Bird(f.sp, f.style); inner = b.root; b.pose({ mode: 'walk', speed: 0, vy: 0 }, 0, 1); q.tag = label(f.name, { size: 38 }); q.tag.visible = false; scene.add(q.tag); }
    else if (s.t === 'k') { const o = build(s.i); inner = o.g; q.moves = o.moves; } else inner = copy(s, mine); if (!inner && !last) return null;
    if (!inner) { const m = new Mesher(), [a, b, c] = s.s.map(v => clamp(v, .4, 5)); m.add(G.blob, '#2f8a4a', { top: '#58b85a', at: [0, b * .45, 0], s: [a / 2, b / 2, c / 2] }); inner = m.mesh(SOFT); }
    root.add(inner); root.updateMatrixWorld(true); box.setFromObject(root).getSize(size); q.h = clamp(size.y, .2, 40); q.w = clamp(Math.max(size.x, size.z), .2, 40); scene.add(root); return q;
  }
  function clear(q) { if (!q) return; if (q.tag) drop(q.tag); if (q.bird) q.bird.dispose(); drop(q.g); }
  // Ground, floors and walls do not count as a guess
  function solid(hit) { const p = hit.point; if (land(hit.object)) return false; if (hit.object.isInstancedMesh || folk.some(f => under(hit.object, f.b.root))) return true; const q = pieces(p.x, p.y, p.z, 9).find(q => q.o === hit.object && q.l?.includes(hit.faceIndex)); return !!q && !floor(q.b, p.y > 131); }
  return { tapped, surprise, make, clear, aimed, under, solid };
}
