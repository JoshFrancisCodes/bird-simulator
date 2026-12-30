// Where the fun things stand. They are spread out on purpose, one or two to a place with quiet country in between, so that
// no town is crowded: look here (and at the README) before you add another one. Plain numbers, no imports but the land.
import { spotOf } from './hidata.js';
import { PARK, PARK_BY, HX } from './hiland.js';

// Town projects that are not in the middle of town
export const CASINO = [372, 20], WHEEL = [63, 376], BAND = [-44, 90], ROCKET = [82, 66];
// Hawaiʻi: the middle of the shoe store, and the shave ice stand
export const KICKS = spotOf.bigisle(84, 11.5), ICE = spotOf.oahu(-56, -104);

// What used to stand somewhere else before version 63: [old middle, half width, half depth, new middle]
const O = spotOf.oahu, MID = [(PARK.x0 + PARK.x1) / 2, (PARK.z0 + PARK.z1) / 2];
const MOVED = (YARD, CLINIC, STAGE) => [[[23.7, -41.8], 6, 6, CASINO], [[-2, -57], 9, 3, WHEEL], [[9, -51], 5, 5, BAND], [[-21, -31], 2.6, 2.6, ROCKET], [[52, -34], 8.5, 8.5, YARD],
  [O(33, -60), 6, 4, CLINIC], [O(5, 121.2), 6.5, 8.5, STAGE], [O(37, 101), 3, 2.6, ICE], [O(...MID), 15, 21, [HX + MID[0] + PARK_BY[0], MID[1] + PARK_BY[1]]]];
// Nests and things on the ground go along with the place they were part of. Whatever was in the way of a place that
// moved in steps aside. Run once for each save. l: anything with x, y, z
export function moveAlong(l, ground, YARD, CLINIC, STAGE) {
  const moved = MOVED(YARD, CLINIC, STAGE), away = [[...KICKS, 6, 6.5], ...moved.map(([, a, b, to]) => [...to, a, b])], g = (x, z) => Math.max(0, ground(x, z));
  for (const q of l) {
    if (!q || ![q.x, q.y, q.z].every(Number.isFinite) || q.y > 131) continue; const inside = (c, a, b) => Math.abs(q.x - c[0]) < a && Math.abs(q.z - c[1]) < b, m = moved.find(([c, a, b]) => inside(c, a, b));
    if (m) { const [c, , , to] = m, up = q.y - (m === moved.at(-1) ? PARK.y : g(q.x, q.z)); q.x += to[0] - c[0]; q.z += to[1] - c[1]; q.y = Math.max(g(q.x, q.z), up + (m === moved.at(-1) ? PARK.y : g(q.x, q.z))); }
    else { const w = away.find(([x, z, a, b]) => inside([x, z], a, b)); if (w) { q.x = w[0] + (q.x < w[0] ? -1 : 1) * (w[2] + 1); q.y = g(q.x, q.z); } }
    for (const k of ['x', 'y', 'z']) q[k] = +q[k].toFixed(2);
  }
}
