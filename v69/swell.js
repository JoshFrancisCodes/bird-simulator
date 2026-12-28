// The wave itself: a curl you can ride inside, foam, spray and the trail behind a board. surf.js decides what happens on it.
// A place on a wave is s (along it, forward), a (up the face, 0 at the bottom and 1 at the lip).
import { THREE, Mesher, G, SOFT, clamp, lerp, smooth } from './kit.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos, TH = 1.62, NA = 13, NL = 9, NB = 7, NF = 4, ROW = NF + NA + NL + NB; // front, face, lip (inside), then lip and back (outside)
const COLS = []; for (let g = -30; g < 104;) { COLS.push(g); g += g < -14 ? 2 : g < 22 ? .85 : lerp(1, 5, smooth(22, 90, g)); } const NX = COLS.length;
const time = { value: 0 }, dark = { value: 0 }, bird = { value: new THREE.Vector4(0, 0, 0, 0) }; let foamTex = null;

function streaks() { // white lines that the water draws while it is pulled up the face
  const c = document.createElement('canvas'), n = c.width = c.height = 256, x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647; x.lineCap = 'round';
  for (let i = 0; i < 90; i++) { const X = r() * n, Y = r() * n, L = 20 + r() * 90, w = 1 + r() * 5, b = (r() - .5) * 26; x.strokeStyle = `rgba(255,255,255,${.12 + r() * .4})`; x.lineWidth = w; for (const a of [-n, 0, n]) for (const d of [-n, 0, n]) { x.beginPath(); x.moveTo(X + a, Y + d); x.quadraticCurveTo(X + a + b, Y + d + L / 2, X + a + b * .4, Y + d + L); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function water() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true }); foamTex = foamTex || streaks();
  m.onBeforeCompile = s => { s.uniforms.uF = { value: foamTex }; s.uniforms.uT = time; s.uniforms.uD = dark; s.uniforms.uB = bird; s.vertexShader = 'attribute vec4 how; attribute float lid; varying float vL; varying vec4 vO; varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vO = how; vP = position; vL = lid;');
    s.fragmentShader = 'uniform sampler2D uF; uniform float uT, uD; varying vec4 vO; varying vec3 vP; varying float vL; uniform vec4 uB; float fo;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (uB.w > 0. && vL > .5) { vec3 d = uB.xyz - cameraPosition, e = vP - cameraPosition; float t = dot(e, d) / dot(d, d), r = length(e - d * t) / (.35 + 1.75 * t); if (t < .9 && r < 1.) { vec2 g = mod(floor(gl_FragCoord.xy), 2.); if (r < .8 || g.x + g.y > .5) discard; } } // water never hides the bird`).replace('#include <color_fragment>', `#include <color_fragment>
  { float a = texture2D(uF, vO.xy * vec2(.085, .3) - vec2(0., uT * .11)).r, b = texture2D(uF, vO.xy * vec2(.19, .62) - vec2(.02 * uT, uT * .2)).r; float line = smoothstep(.3, .75, a * .75 + b * .45);
    fo = clamp(vO.z * 1.7 - .35 + (a + b - .7) * 1.1 * smoothstep(.08, .4, vO.z), 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .95, .93), line * .42 * clamp(vO.w + .25, 0., 1.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), fo); fo = max(fo, line * .5 * vO.w); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * (vO.w * .34 + fo * .16) * (1. - uD * .75) + vec3(.05, .75, .95) * fo * uD * .6;'); }; return m;
}
let MAT = null, WHITE = null; const PUFF = new THREE.IcosahedronGeometry(1, 1), o3 = new THREE.Object3D();

// What the wave is like at s: how high, how hollow, how far the lip has come over, how much of it is white water.
// w: {cx, H, k, T, kick} with cx the place where it breaks, T 0 to 1 for a barrel, kick for a steep lip to jump from
export function at(w, s) {
  const g = s - w.cx, T = w.T || 0, e = -7 * T, ww = smooth(e + .4, e - 4.6, g), H = w.H * (w.k ?? 1) * lerp(1, .5, smooth(12, 62, g)) * lerp(1, .52, ww) * smooth(96, 70, g) * smooth(-30, -20, g);
  const c = Math.max(smooth(15, 1.5, g) * .8, T * smooth(19, 10, g), (w.kick || 0) * .75 * smooth(30, 12, g)) * (1 - ww * .8), L = Math.max(smooth(6.5, 0, g) * .8, T * smooth(15, 9.5, g)) * (1 - ww * .3);
  return { g, H, c, L, ww, W: 2.6 + w.H * .75 };
}
export const E0 = w => w.cx - 7 * (w.T || 0); // where the white water begins
export function face(q, a) { const t = a * TH, s = a * a * (3 - 2 * a); return [q.H * lerp(s, (1 - cos(t)) / (1 - cos(TH)), q.c), lerp(-q.W * 1.2 * (1 - a), -q.W + q.W * sin(t), q.c)]; } // [up, out to sea]
export function lean(q, a) { const A = face(q, clamp(a - .03, 0, .97)), B = face(q, clamp(a + .03, .03, 1)); return Math.atan2(B[0] - A[0], B[1] - A[1]); }
const lip = (q, t) => { t *= q.L; return [q.H * (1 + .34 * t - 1.36 * t * t), -q.W * .92 * t]; };

export function makeWave(scene, puffs = 80) {
  if (!MAT) { MAT = water(); WHITE = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#9fd8e6', emissiveIntensity: .3 }); }
  const N = NX * ROW, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3), col = new Float32Array(N * 4), how = new Float32Array(N * 4), lid = new Float32Array(N), idx = []; for (const [n, a, k] of [['position', pos, 3], ['normal', new Float32Array(N * 3), 3], ['color', col, 4], ['how', how, 4], ['lid', lid, 1]]) geo.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
  for (let i = 0; i < NX - 1; i++) for (let j = 0; j < ROW - 1; j++) { const a = i * ROW + j, b = a + ROW; idx.push(a, a + 1, b, b, a + 1, b + 1); } geo.setIndex(idx);
  const o = new THREE.Mesh(geo, MAT); o.frustumCulled = false; const foam = new THREE.InstancedMesh(PUFF, WHITE, puffs); foam.frustumCulled = false; const all = new THREE.Group(); all.add(o, foam); all.visible = false; scene.add(all);
  const DEEP = new THREE.Color('#0b5f8c'), MID = new THREE.Color('#0fa3b8'), LIT = new THREE.Color('#6ff0d6'), BACK = new THREE.Color('#1b86a8'), C = new THREE.Color(), P = Array.from({ length: puffs }, (_, i) => [((i * .618) % 1), ((i * .414) % 1), ((i * .732) % 1)]);
  // ox, oz: where s = 0 and the line of the lip are in the world. here: the s that the eye is on
  function draw(w, ox, oz, here, t, cam) {
    all.visible = true; time.value = t; const x0 = Math.round(here / 2) * 2;
    for (let i = 0; i < NX; i++) {
      const s = x0 + COLS[i], q = at(w, s), { g, H, W, ww } = q, end = smooth(103, 80, COLS[i]) * smooth(-30, -24, COLS[i]); let k = i * ROW;
      const put = (y, z, v, f, gl, al, c) => { const r = ww * f; if (r > 0) { const b = sin(s * 1.9 + t * 8 + v * 5) * .2 + sin(s * .8 - t * 6 + v * 9) * .24; y += b * r; z += b * r; } pos[k * 3] = ox + s; pos[k * 3 + 1] = y + .05; pos[k * 3 + 2] = oz + z; col[k * 4] = c.r; col[k * 4 + 1] = c.g; col[k * 4 + 2] = c.b; col[k * 4 + 3] = al * end; how[k * 4] = s; how[k * 4 + 1] = v; how[k * 4 + 2] = f; how[k * 4 + 3] = gl; lid[k] = over; k++; }; let over = 0;
      const z0 = face(q, 0)[1], hit = smooth(.55, 1, q.L) * (1 - ww); for (let j = 0; j < NF; j++) put(0, z0 - [15, 8, 3.4, 1][j], -1 - (3 - j) * .8, j ? ww * .9 + (j > 1 ? hit * .75 : 0) : 0, 0, j ? j > 1 ? 1 : .75 : 0, DEEP);
      over = ww > .25 ? 1 : 0; for (let j = 0; j < NA; j++) { const a = j / (NA - 1), [y, z] = face(q, a); C.lerpColors(DEEP, MID, smooth(0, .55, a)); if (a > .4) C.lerp(LIT, smooth(.4, 1, a) * .85); put(y, z, a * H * .8, .04 + ww + smooth(.5, 0, a) * hit * .7 * (a < .3 ? 1 : 0) + smooth(20, 2, g) * smooth(.86, 1, a) * (1 - q.L) * .7, smooth(.25, 1, a) * smooth(.3, 1, H / 2), 1, C); }
      over = 1; for (let j = 0; j < NL; j++) { const u = (j + 1) / NL, [y, z] = lip(q, u); C.lerpColors(LIT, MID, u * .4); put(Math.max(.02, y - .05), z + .04, H * .8 + u * 2, .1 + ww + smooth(.55, 1, u) * smooth(.05, .3, q.L), .9, 1, C); }
      for (let j = 0; j < NB; j++) { const u = 1 - (j + .3) / (NB - 2.6), b = -u; let y, z, f; over = u > -.2 || ww > .25 ? 1 : 0; if (u > 0) { [y, z] = lip(q, u); y += .14; f = .1 + ww + smooth(.5, 1, u) * smooth(.05, .3, q.L); C.lerpColors(MID, LIT, u * .7); } else { z = b * b * 7 + b * 4.5; y = H * (1 - smooth(0, 1.25, b)) + .1 * (b < 1 ? 1 : 0); f = .05 + ww * (1 - b * .7) + smooth(9, 1, g) * smooth(.8, 0, b) * .5; C.lerpColors(MID, BACK, smooth(0, .8, b)); } put(y, z, H + 2 + b * 6, Math.max(0, f), u > 0 ? .55 : .15, j === NB - 1 ? 0 : 1, C); }
    }
    for (const n in geo.attributes) if (n !== 'normal') geo.attributes[n].needsUpdate = true; geo.computeVertexNormals();
    // foam: a tumbling front, the splash where the lip lands, and the ball at the back of a barrel
    const e = E0(w), n = foam.count, k = w.k ?? 1; for (let i = 0; i < n; i++) {
      const [a, b, c] = P[i], L = (t * (.55 + b * .5) + a * 7) % 1, kind = i % 5; let x, y, z, r; if (kind < 3) { x = e - 1.2 - a * 13; const q = at(w, x), th = (c + t * .32 * (1 + b)) % 1; [y, z] = th < .6 ? face(q, th / .6) : [q.H * (1 - (th - .6) * 1.1), (th - .6) * 6 - .4]; y += .1 + sin(t * 7 + i) * .12; r = (.42 + b * .6) * lerp(.6, 1, k) * smooth(0, 2.4, e - x + 1); }
      else { x = e + 1 + a * (3.5 + 13 * (w.T || 0)); const q = at(w, x), land = smooth(.6, .95, q.L); z = -q.W * .95 - .5 + c * 1.1 - L * 1.4; y = sin(L * PI) * (1 + b * 1.3) * land; r = (.14 + b * .3) * land * (1 - L * .5); }
      x += ox; z += oz; if (cam) { const d = Math.hypot(x - cam.x, y - cam.y, z - cam.z); r *= smooth(1.6 + r, 4.2 + r, d); } o3.position.set(x, y, z); o3.rotation.set(t * 2 + i, i, t); o3.scale.setScalar(Math.max(.0001, r * k)); o3.updateMatrix(); foam.setMatrixAt(i, o3.matrix);
    } foam.instanceMatrix.needsUpdate = true;
  }
  return { draw, hide() { all.visible = false; }, get on() { return all.visible; } };
}
// The bird that must stay in sight, or nothing
export const watch = p => { if (p) bird.value.set(p.x, p.y + .5, p.z, 1); else bird.value.w = 0; };
export const night = v => { dark.value = v; if (WHITE) { WHITE.emissive.set(v > .5 ? '#1fb8e0' : '#9fd8e6'); WHITE.emissiveIntensity = .3 + v * .25; } };

// The white line a board draws on the water
export function makeTrail(scene) {
  const N = 26, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 9), col = new Float32Array(N * 12), idx = []; geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); for (let i = 0; i < N - 1; i++) for (const e of [0, 1]) { const a = i * 3 + e; idx.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); } geo.setIndex(idx);
  const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false })); o.frustumCulled = false; o.visible = false; o.renderOrder = 2; scene.add(o); let l = [], last = 0;
  return { clear() { l = []; o.visible = false; }, tick(w, ox, oz, s, a, on, t) {
    if (t - last > .04 || t < last) { last = t; l.unshift([s, a, on]); if (l.length > N + 4) l.pop(); } o.visible = l.length > 6; for (let i = 0; i < N; i++) { const p = l[Math.min(i + 3, l.length - 1)] || [s, a, 0], q = at(w, p[0]), wd = (.07 + i * .012) / Math.max(1.5, w.H), k = p[2] * (1 - i / (N - 1)) * smooth(0, 3, i) * .75; for (const e of [0, 1, 2]) { const [y, z] = face(q, clamp(p[1] + (e - 1) * wd, 0, 1)), n = i * 3 + e; pos[n * 3] = ox + p[0]; pos[n * 3 + 1] = y + .1; pos[n * 3 + 2] = oz + z - .05; col[n * 4] = col[n * 4 + 1] = col[n * 4 + 2] = 1; col[n * 4 + 3] = e === 1 ? k : 0; } }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; } };
}

// Boards. look: [shape, body, stripe, tail]; shape is long, short, fish, foam or wood
export function boardMesh([kind, a, b, c]) {
  const m = new Mesher(), [w, l, th] = { long: [.45, 1.9, .07], short: [.38, 1.35, .06], fish: [.47, 1.25, .065], foam: [.5, 1.7, .1], wood: [.4, 1.75, .045] }[kind]; m.add(G.ball, a, { s: [w, th, l], top: c }); m.add(G.ball, b, { at: [0, th * .35, 0], s: [w * .16, th * .8, l * .95] });
  if (kind === 'fish') for (const k of [1, -1]) m.add(G.cone5, b, { at: [k * w * .5, 0, -l * .98], rot: [-PI / 2, 0, 0], s: [w * .42, .5, th * .7] }); if (kind === 'short') { m.add(G.cone, a, { at: [0, .02, l * .98], rot: [PI / 2 - .12, 0, 0], s: [w * .42, .5, th * .8] }); for (const k of [1, -1]) m.add(G.ball, b, { at: [k * w * .45, th * .35, l * .35], rot: [0, k * .25, 0], s: [w * .12, th * .75, l * .4] }); }
  if (kind === 'long') for (const z of [.75, -.75]) m.add(G.ball, b, { at: [0, th * .4, z * l], s: [w * .5, th * .75, .13] }); if (kind === 'foam') for (let i = 0; i < 4; i++) m.add(G.disc, b, { at: [(i % 2 ? 1 : -1) * w * .42, th * .85, -l * .6 + i * l * .38], s: [.1, .03, .1] }); if (kind === 'wood') for (const k of [-.5, .5]) m.add(G.ball, b, { at: [k * w, th * .4, 0], s: [w * .05, th * .7, l * .8] });
  for (const k of kind === 'long' ? [0] : [-1, 0, 1]) m.add(G.cone5, b, { at: [k * w * .5, -th - .12, -l * .72 + (k ? .16 : 0)], rot: [PI, 0, 0], s: [.035, .28, .15] }); return m.mesh(SOFT);
}
