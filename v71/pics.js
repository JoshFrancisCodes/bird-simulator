// Little pictures for lists. Each one is taken of the real model, once, with the game's own renderer.
import { THREE, Mesher, G, SOFT, stick, cut, drop } from './kit.js';
import { Bird } from './bird.js';
import { drawNest } from './nestart.js';
import { h } from './ui.js';
import { LIE } from './cozy.js';
import { garment, leiInto } from './wear.js';
import { pairInto } from './shoes.js';
import { COOK_PICS } from './cooklook.js';

const SIZE = 144, V3 = (x, y, z) => new THREE.Vector3(x, y, z), ball = (m, c, x, y, z, s, top) => m.add(G.ball, c, { at: [x, y, z], s, top });
// Things you hold or sell, which never stand in the world
export const SMALL = {
  'toy:ball'(m) { ball(m, '#79b74f', 0, 0, 0, .5, '#b5e07a'); for (let i = 0; i < 26; i++) { const y = 1 - i / 12.5, s = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; m.add(G.small, i % 3 ? '#5f9643' : '#a5dc62', { at: [Math.cos(a) * s * .48, y * .48, Math.sin(a) * s * .48], s: .1 }); } },
  'toy:rattle'(m) { stick(m, [0, -.8, 0], [0, 0, 0], .07, '#b98347', G.tube); ball(m, '#c9794f', 0, .25, 0, [.36, .32, .36], '#eab08a'); m.add(G.disc, '#ffd84d', { at: [0, .25, 0], s: [.375, .08, .375] }); for (let i = 0; i < 5; i++) m.add(G.small, '#f1d9a0', { at: [Math.cos(i * 1.26) * .28, .44, Math.sin(i * 1.26) * .28], s: .05 }); },
  'toy:kite'(m) { m.add(G.box, '#ff8fb8', { at: [0, .1, 0], rot: [0, 0, .785], s: [.85, .85, .04] }); m.add(G.box, '#ffc3da', { at: [0, .1, .02], rot: [0, 0, .785], s: [.5, .5, .04] }); stick(m, [0, -.5, .04], [0, .7, .04], .025, '#8d5c33', G.tube); stick(m, [-.6, .1, .04], [.6, .1, .04], .025, '#8d5c33', G.tube); for (let i = 0; i < 4; i++) m.add(G.small, i % 2 ? '#ffd84d' : '#ff5470', { at: [Math.sin(i * 1.4) * .16, -.62 - i * .16, 0], s: [.1, .05, .03] }); },
  'tool:line2'(m) { stick(m, [-.6, -.6, 0], [.45, .7, 0], .05, '#b98347', G.tube); stick(m, [.45, .7, 0], [.55, -.35, 0], .012, '#ffffff', G.tube); ball(m, '#ff5470', .55, -.4, 0, .1, '#ffffff'); m.add(G.disc, '#5cc8ea', { at: [-.38, -.36, .08], rot: [1.57, 0, 0], s: [.16, .08, .16] }); },
  'tool:net'(m) { stick(m, [-.6, -.75, 0], [.1, .15, 0], .05, '#b98347', G.tube); m.add(G.ring, '#c9a46a', { at: [.32, .42, 0], s: [.36, .36, .12] }); for (let i = 0; i < 5; i++) { stick(m, [.02 + i * .15, .2, 0], [.02 + i * .15, .66, -.1], .012, '#ffffff', G.tube); stick(m, [.02, .2 + i * .11, -.05], [.62, .2 + i * .11, -.05], .012, '#ffffff', G.tube); } },
  'tool:can'(m) { m.add(G.taper, '#c9794f', { at: [0, 0, 0], s: [.42, .75, .42], top: '#eab08a' }); stick(m, [.25, -.12, 0], [.8, .4, 0], .08, '#c9794f', G.tube); m.add(G.ring, '#a85f3a', { at: [-.42, .02, 0], s: [.22, .28, .1] }); for (let i = 0; i < 3; i++) m.add(G.small, '#7ad0f0', { at: [.92, .28 - i * .2, (i - 1) * .08], s: [.05, .08, .05] }); },
  'tool:pack'(m) { m.add(G.box, '#d9c65a', { at: [0, 0, 0], s: [.85, .95, .42] }); m.add(G.box, '#b99a45', { at: [0, .34, .06], s: [.9, .34, .46] }); m.add(G.box, '#79b74f', { at: [0, -.18, .24], s: [.5, .36, .1] }); m.add(G.small, '#ffc93c', { at: [0, .2, .31], s: .07 }); for (const k of [-.28, .28]) m.add(G.box, '#8d5c33', { at: [k, 0, .23], s: [.07, .96, .03] }); },
  'sell:mat'(m) { for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) m.add(G.box, (i + j) % 2 ? '#d9c65a' : '#b9cf5a', { at: [(i - 4) * .17, 0, (j - 3) * .17], s: [.165, .05, .165] }); },
  'sell:brace'(m) { for (let i = 0; i < 16; i++) { const a = i * .3927; m.add(G.ball, ['#ff8fb8', '#dff0ff', '#ffd84d', '#8fd06a'][i % 4], { at: [Math.cos(a) * .5, 0, Math.sin(a) * .5], s: .12 }); } },
  'sell:pot'(m) { ball(m, '#c9794f', 0, -.05, 0, [.46, .42, .46], '#eab08a'); m.add(G.tube, '#b8683f', { at: [0, .38, 0], s: [.24, .22, .24] }); m.add(G.disc, '#dc946a', { at: [0, .5, 0], s: [.32, .08, .32] }); m.add(G.disc, '#fff1dc', { at: [0, 0, 0], s: [.475, .07, .475] }); },
  'sell:blanket'(m) { for (let i = 0; i < 3; i++) m.add(G.box, ['#a9dcff', '#ffffff', '#c9e8ff'][i], { at: [0, i * .17, 0], s: [1.1 - i * .03, .16, .8 - i * .03] }); for (let i = 0; i < 7; i++) ball(m, '#ffffff', (i - 3) * .16, .45, .1 + (i % 2) * .12, .13); },
};

Object.assign(SMALL, COOK_PICS);

export function makePics(X) {
  const { gl, out, S } = X, done = new Map(), wait = new Map(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .05, 100), cv = document.createElement('canvas'), ctx = cv.getContext('2d'); cv.width = cv.height = SIZE;
  scene.background = new THREE.Color('#f4eef8'); scene.add(new THREE.HemisphereLight('#ffffff', '#d8c8e0', 2.3)); const sun = new THREE.DirectionalLight('#ffffff', 1.7); sun.position.set(2, 4, 3); scene.add(sun);
  const keyOf = k => /^(hat|top):/.test(k) ? `${k}:${S.sp}` : k;

  // What to look at, the box to fit in, and where to look from
  function subject(k) {
    const g = new THREE.Group(), box = new THREE.Box3(), [kind, id] = k.split(':'); let from = V3(.62, .5, 1), end = () => drop(g);
    if (SMALL[k]) { const m = new Mesher(); SMALL[k](m); g.add(m.mesh(SOFT)); box.setFromObject(g); }
    else if (kind === 'hat') { const b = new Bird(S.sp, { ...S.style, hat: id }); b.pose({ mode: 'walk', speed: 0, vy: 0 }, 0, 1); g.add(b.root); g.updateMatrixWorld(true); const p = b.head.getWorldPosition(V3()), s = b.scale, low = /cape|shells|scarf/.test(id) ? .75 : .38; box.setFromCenterAndSize(V3(p.x, p.y + (low > .5 ? -.12 : .16) * s, p.z), V3(low * 1.5 * s, low * 1.7 * s, low * 1.5 * s)); from = id === 'cape' ? V3(1.2, .5, -.7) : V3(.75, .2, 1); end = () => b.dispose(); }
    else if (kind === 'top') { const b = new Bird(S.sp, { ...S.style, hat: '', lei: '', top: k.slice(4) }); b.pose({ mode: 'walk', speed: 0, vy: 0 }, 0, 1); g.add(b.root); g.updateMatrixWorld(true); const p = b.body.getWorldPosition(V3()), s = b.scale; box.setFromCenterAndSize(V3(p.x, p.y + .04 * s, p.z), V3(.8 * s, .8 * s, .95 * s)); from = V3(1, .35, .8); end = () => b.dispose(); }
    else if (kind === 'feet') { const m = new Mesher(); pairInto(m, id); g.add(m.mesh(SOFT)); box.setFromObject(g); from = V3(.8, .62, 1); }
    else if (kind === 'lei') { const m = new Mesher(); leiInto(m, id); g.add(m.mesh(SOFT)); box.setFromObject(g); from = V3(.2, .9, 1); }
    else if (kind === 'deco' || kind === 'line') { const n = { twig: 14, moss: 8, fluff: kind === 'line' ? 0 : 2, lin: kind === 'line' ? id : 'moss', deco: [] }, count = o => { let c = 0; o.traverse(q => { if (q.isMesh) c = Math.max(c, q.geometry.attributes.position.count); }); return c; };
      if (kind === 'line') { drawNest(g, n, 'robin', 0); box.setFromObject(g); from = V3(.3, 1.5, 1); }
      else { const bare = new THREE.Group(); drawNest(bare, n, 'robin', 0); const c0 = count(bare); drop(bare); for (const f of drawNest(g, { ...n, deco: [id] }, 'robin', 0)) f(1, 0); g.traverse(o => { if (o.isPoints) o.visible = false; }); g.updateMatrixWorld(true); // fit to what the decoration adds, not to the nest
        for (const o of g.children) if (o.isMesh && o.geometry.attributes.position.count >= c0) { const P = o.geometry.attributes.position, v = V3(); for (let i = c0; i < P.count; i++) box.expandByPoint(v.fromBufferAttribute(P, i)); } else if (!o.isPoints) box.expandByObject(o);
        const c = box.getCenter(V3()); if (Math.hypot(c.x, c.z) > .3) from = V3(c.x, .45 * Math.hypot(c.x, c.z), c.z).normalize().add(V3(.25, 0, .1)); if (id === 'pillow') from = V3(.5, 1.6, 1); box.expandByScalar(id === 'pillow' ? .3 : .12); } }
    else { const q = out.build(k); for (const f of q.moves) f(1, 0); g.add(q.g); if (id === 'glowy') from = V3(1, .3, .35); if (LIE[id] || id === 'rug' || id === 'cloth' || /^towel/.test(id)) from = V3(.4, 1, 1); g.traverse(o => { if (o.isPoints) o.visible = false; }); g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh) box.expandByObject(o); }); }
    return { g, box, from: from.normalize(), end };
  }
  function shoot(k) {
    const s = subject(k), c = s.box.getCenter(V3()), r = s.box.getSize(V3()).length() / 2, d = r / Math.sin(12 * Math.PI / 180) * (SMALL[k] ? 1 : .88); cam.position.copy(c).addScaledVector(s.from, d); cam.near = Math.max(.02, d - r * 4); cam.far = d + r * 6; cam.lookAt(c); cam.updateProjectionMatrix(); scene.add(s.g);
    const el = gl.domElement, pr = gl.getPixelRatio(), w = Math.min(SIZE, el.width, el.height), was = cut.value; cut.value = 0; gl.setScissorTest(true); gl.setViewport(0, 0, w / pr, w / pr); gl.setScissor(0, 0, w / pr, w / pr); gl.render(scene, cam);
    ctx.drawImage(el, 0, el.height - w, w, w, 0, 0, SIZE, SIZE); gl.setScissorTest(false); gl.setViewport(0, 0, el.width / pr, el.height / pr); cut.value = was; scene.remove(s.g); s.end(); return cv.toDataURL('image/png');
  }
  return {
    // An <img> that fills in by itself
    img(k, cls = '') { const K = keyOf(k), i = h('img.thing' + cls, { alt: '' }); if (done.has(K)) i.src = done.get(K); else { if (!wait.has(K)) wait.set(K, [k, []]); wait.get(K)[1].push(i); } return i; },
    // Just before the game draws a frame, so nobody sees it happen
    tick() { const t0 = performance.now(); for (const [K, [k, l]] of wait) { wait.delete(K); let url = ''; try { url = shoot(k); } catch (e) { console.error(e); } if (url) { done.set(K, url); for (const i of l) i.src = url; } if (performance.now() - t0 > 7) break; } },
    get left() { return wait.size; },
  };
}
