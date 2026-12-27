// Bird cannons: one on each main island. The one at home is a town project (projects.js), the others are always there.
import { THREE, Mesher, G } from './kit.js';
import { height } from './world.js';

const SPOTS = { snow: [-4.1, -307.2, '#5f8fd0', '#ffffff'], jungle: [-324.9, .5, '#3f8f5b', '#ffc93c'], desert: [313.7, -94.5, '#c4643e', '#ffe08a'], harbor: [20.4, 288.2, '#8a5fc0', '#ffc93c'],
  oahu: [1464, 82, '#2f8f9a', '#ffd23f'], maui: [1766, 68, '#e0709a', '#ffe08a'], bigisle: [1716, 388, '#b5303a', '#ffb52e'], kauai: [1200, -80, '#7a5ac0', '#c9f08a'] };

export function cannon(m, g, w, id, [x, z, body, trim]) {
  const y = height(x, z), b = new THREE.Group(), q = new Mesher(); m.add(G.disc, '#8d5c33', { at: [x, y + .25, z], s: [2, .5, 2] });
  for (const k of [1, -1]) { m.add(G.disc, '#a9733f', { at: [x + k * 1.05, y + 1.1, z], rot: [0, 0, 1.57], s: [1, .24, 1] }); m.add(G.disc, trim, { at: [x + k * 1.2, y + 1.1, z], rot: [0, 0, 1.57], s: [.3, .1, .3] }); }
  q.add(new THREE.CylinderGeometry(.75, .95, 3.2, 14, 1, true), body, { at: [0, .9, 0] }); q.add(G.ball, body, { at: [0, -.7, 0], s: .95 }); q.add(G.ring, trim, { at: [0, 2.5, 0], rot: [1.57, 0, 0], s: [.82, .82, .5] });
  q.add(G.ring, '#ff5470', { at: [0, .4, 0], rot: [1.57, 0, 0], s: [.9, .9, .4] }); q.add(G.disc, '#1f2436', { at: [0, 2.2, 0], s: [.72, .05, .72] });
  b.add(q.mesh()); b.position.set(x, y + 1.6, z); b.rotation.set(.7, Math.atan2(-x, -z), 0, 'YXZ'); g.add(b); (w.cannons ??= []).push({ id, x, z, y, b });
}
export const islandCannon = (m, g, w, id) => SPOTS[id] && cannon(m, g, w, id, SPOTS[id]);
export const cannonSpots = far => Object.entries(SPOTS).filter(([, q]) => q[0] > 750 === !!far).map(([id, [x, z]]) => ({ id, x, z }));
