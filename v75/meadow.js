// Grass and small flowers around you in Hawaiʻi. Only the lawn near your bird exists; it is always the same blades in the same places.
import * as THREE from '../vendor/three.module.min.js';
import { LOOK } from './look.js';
import { HISLES, HX, HZ, PARK_BY, hiHeight, inPond } from './hiland.js';
import { SOLIDS } from './isles.js';

const STEP = 1, R = 34, MAX = 2600, FMAX = 420, near = (x, z, a, b) => Math.hypot(x - a, z - b);
// Paving, stages, paths and fields on Oʻahu, as boxes: middle x, z, half width, half depth
const BARE = [[6, 92, 21, 9.5], [6, 104, 13, 4], [6, 109, 6.5, 6], [58, 101, 28, 1.7], [-52, 98, 24, 5], [48, 103, 4.4, 4.4], [-30.75 + PARK_BY[0], 52.75 + PARK_BY[1], 15, 20.5], [-42.6 + PARK_BY[0], 76.2 + PARK_BY[1], 3, 1.8], [-18.5, 107.4, 5, 2.4]];
const rnd = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

export function makeMeadow(scene) {
  const c = new THREE.Color(), cells = new Map(); let grass = null, bloom = null, cx = 1e9, cz = 0, built = 0;
  const mat = () => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uT = LOOK.uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 at=instanceMatrix[3].xyz,transformed=position*smoothstep(${R - 1}.,${R - 12}.,distance(at.xz,cameraPosition.xz)-3.);
    float k=uT*1.9+at.x*.4+at.z*.3;transformed.xz+=vec2(sin(k),cos(k*.8))*.3*position.y*position.y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'); }; return m; };
  function build() {
    let P = [], C = []; const v = (p, k) => { P.push(...p); C.push(k[0], k[1], k[2]); };
    for (let i = 0; i < 6; i++) { const a = i * 2.4, r = .05 + i * .035, w = .05, h = .25 + (i % 3) * .08, x = Math.cos(a) * r, z = Math.sin(a) * r, l = .13 + i * .03; v([x - Math.sin(a) * w, -.05, z + Math.cos(a) * w], [.86, .9, .8]); v([x + Math.sin(a) * w, -.05, z - Math.cos(a) * w], [.86, .9, .8]); v([x + Math.cos(a) * l, h, z + Math.sin(a) * l], [1.5, 1.3, 1]); }
    const make = (P, C, n) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); const o = new THREE.InstancedMesh(g, mat(), n); o.frustumCulled = false; o.receiveShadow = true; o.userData.loose = 1; o.setColorAt(0, c); scene.add(o); return o; };
    grass = make(P, C, MAX); P = []; C = []; const stem = [.12, .35, .08], mid = [1, .72, .1];
    v([-.02, 0, 0], stem); v([.02, 0, 0], stem); v([0, .42, 0], stem); for (let i = 0; i < 5; i++) { const a = i * 1.257, b = a + .5, d = a - .5; v([0, .4, 0], mid); v([Math.cos(b) * .17, .47, Math.sin(b) * .17], [1, 1, 1]); v([Math.cos(d) * .17, .47, Math.sin(d) * .17], [1, 1, 1]); } bloom = make(P, C, FMAX);
  }
  // What grows in one square: null, or [x, y, z, size, turn, color, flower]
  function grow(i, j) {
    const x = (i + rnd(i, j, 1)) * STEP, z = (j + rnd(i, j, 2)) * STEP, lx = x - HX, lz = z - HZ, I = HISLES.find(I => near(lx, lz, I.x - HX, I.z - HZ) < (I.wide || I.r)); if (!I) return null;
    const lush = Math.sin(x * .13 + Math.sin(z * .09) * 2) + Math.cos(z * .15 + x * .04); if (rnd(i, j, 3) > .62 + lush * .22) return null;
    if (BARE.some(([a, b, w, d]) => Math.abs(lx - a) < w && Math.abs(lz - b) < d) || I.own && (inPond(lx, lz) < 1.8 || lz > 10 && lz < 76 && Math.abs(lx - (33 - (lz - 12) / 62 * 3 + Math.sin((lz - 12) / 62 * 9) * 1.6)) < 1.5)) return null;
    const y = hiHeight(x, z); if (y < 1.35 || y > 40) return null; const ny = 1 / Math.hypot(1, hiHeight(x + .7, z) - y, hiHeight(x, z + .7) - y); if (ny < .8) return null;
    c.set(I.paint(y, ny, .5, x - I.x, z - I.z)); if (c.g < c.r * 1.25) return null; if (SOLIDS.some(s => Math.abs(x - s[0]) < s[2] + .3 && Math.abs(z - s[1]) < s[3] + .3 && s[4] < y + 1)) return null;
    const patch = Math.sin(x * .21 + 3) + Math.sin(z * .19 + x * .07), f = patch > .75 && rnd(i, j, 4) < .42; if (f) c.set(['#ffffff', '#ffd84d', '#ff8fb8', '#ffffff', '#ff7a5c'][Math.floor(rnd(Math.round(x / 14), Math.round(z / 14), 5) * 5)]); else c.multiplyScalar(.95 + rnd(i, j, 6) * .35);
    return [x, y, z, f ? .8 + rnd(i, j, 7) * .6 : .6 + rnd(i, j, 7) * .75, rnd(i, j, 8) * 6.3, c.getHex(), f];
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    tick(me, on) {
      if (grass) grass.visible = bloom.visible = on; if (!on || near(me.x, me.z, cx, cz) < 4 && built === SOLIDS.length) return; if (built !== SOLIDS.length) { built = SOLIDS.length; cells.clear(); } if (!grass) build(); cx = me.x; cz = me.z; let a = 0, b = 0; const n = Math.ceil(R / STEP), I = Math.round(cx / STEP), J = Math.round(cz / STEP); if (cells.size > 9000) cells.clear();
      for (let i = I - n; i <= I + n; i++) for (let j = J - n; j <= J + n; j++) {
        if ((i - I) ** 2 + (j - J) ** 2 > n * n) continue; const k = i * 8192 + j; let o = cells.get(k); if (o === undefined) cells.set(k, o = grow(i, j)); if (!o) continue; const to = o[6] ? bloom : grass, at = o[6] ? b : a; if (at >= (o[6] ? FMAX : MAX)) continue;
        to.setMatrixAt(at, m.compose(p.set(o[0], o[1], o[2]), q.setFromAxisAngle(up, o[4]), s.setScalar(o[3]))); to.setColorAt(at, c.setHex(o[5])); if (o[6]) b++; else a++;
      }
      grass.count = a; bloom.count = b; for (const o of [grass, bloom]) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; }
    },
  };
}
