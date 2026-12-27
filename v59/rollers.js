// Roller skates, four fat wheels on each foot. They go over the bird's feet while it skates, so whatever shoes it was wearing are
// still there afterwards. Clip-ons are only the wheels, under your own shoes. The riding is in skate.js.
import { THREE, G, Mesher, SOFT } from './kit.js';
import { shoeInto } from './shoes.js';

const PI = Math.PI, GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
export const LIFT = .15; // how far the soles are off the ground
// [id, name, price, boot (a design from the shoe bench, or '' for clip-ons), wheels, frame, toe stop, what it changes, words, glow]. New ones go at the end
export const ROLLERS = [
  ['berry', 'Strawberry Milk', 0, 'mine.2404150', '#ffffff', '#d8dce6', '#ff4fa0', {}, 'The first pair. A little wobbly, like everybody in them.'],
  ['clip', 'Clip-on Wheels', 40, '', '#ffc93c', '#e8384f', '#2f62c4', { fast: 1.05 }, 'They go under the shoes you already wear. Yes, even rubber slippers.'],
  ['mango', 'Mango Sunset', 90, 'mine.2763107', '#e8384f', '#ffe9b8', '#e8384f', { fast: 1.12, calm: 1.2 }, 'For long, slow evenings that somehow go very fast.'],
  ['mint', 'Mint Bubble', 150, 'mine.2a01c00', '#ff8fa0', '#ffffff', '#2fa8b8', { pop: 1.18 }, 'So bouncy that the wheels had to be told to stay on.'],
  ['taro', 'Taro Twirl', 200, 'mine.2ef01e3', '#ffd84d', '#ffffff', '#ff8fa0', { spin: 1.3 }, 'Made for turning around, and around, and around.'],
  ['moo', 'Moo Mover', 260, 'mine.2021245', '#ff8fa0', '#2b2733', '#ff8fa0', { calm: 1.7 }, 'Very steady. Smells a little of grass.'],
  ['rink', 'Midnight Rink', 420, 'mine.2f5d585', '#7affd9', '#17132e', '#ff7ae0', { star: 1.25 }, 'Wheels that glow in the dark. Every trick counts for a quarter more.', 1],
  ['gold', 'The Golden Whirl', -1, 'mine.2770003', '#ffffff', '#ffc93c', '#ffffff', { fast: 1.1, pop: 1.12, spin: 1.15, calm: 1.4, star: 1.1 }, 'For birds who finished the whole roller skating list.'],
];
// One skate, with its sole at height 0 and its wheels below it
function build(look, s, side) {
  const m = new Mesher(), w = new Mesher(), [, , , boot, wheel, frame, stop] = look; if (boot) shoeInto(m, boot, { s, side }); const a = Math.max(.8, s);
  m.add(G.box, frame, { at: [0, -.018 * a, .06 * a], s: [.12 * a, .03 * a, .36 * a] }); m.add(G.ball, stop, { at: [0, -.055, .27 * a], s: [.045 * a, .05 * a, .045 * a] });
  for (const z of [-.05, .17]) { m.add(G.box, frame, { at: [0, -.055, z * a], s: [.17 * a, .035, .035] }); for (const x of [1, -1]) { w.add(G.disc, wheel, { at: [x * .088 * a, .066 - LIFT, z * a], rot: [0, 0, PI / 2], s: [.066, .062, .066] }); m.add(G.disc, frame, { at: [x * .12 * a, .066 - LIFT, z * a], rot: [0, 0, PI / 2], s: [.026, .01, .026] }); } }
  const g = new THREE.Group(); g.add(m.mesh(SOFT), w.mesh(look[9] ? GLOW : SOFT)); return g;
}
// Puts pair number n on a bird (from 1), or takes them off (0). Cheap to call every frame
export function wear(b, n) {
  if ((b.skates?.n || 0) === n) return; if (b.skates) { for (const [hid, add] of b.skates.l) { hid.forEach(o => { o.visible = true; }); add.forEach(o => { o.removeFromParent(); o.traverse(q => q.isMesh && q.geometry.dispose()); }); } b.skates = null; } if (!n) return;
  const look = ROLLERS[n - 1], y = b.leg + .1, chick = b.wingK < 1, l = b.legs.map((leg, i) => {
    const hid = look[3] ? [...leg.children] : [], add = [], s = chick ? .74 : Math.min(1.16, Math.max(.8, (y + .05) / .262)); hid.forEach(o => { o.visible = false; });
    if (look[3]) { const m = new Mesher(); m.add(G.tube, b.L.legC, { at: [0, -y / 2 + .03, 0], s: [.028, y - .06, .028] }); add.push(m.mesh(SOFT)); } const o = build(look, s, i ? -1 : 1); o.position.y = -y; add.push(o); leg.add(...add); return [hid, add, o];
  }); b.skates = { n, l, own: !look[3] };
}
export const lifted = b => LIFT * b.rig.scale.y;
