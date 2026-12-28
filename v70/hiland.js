// The lie of the land around Hawaiʻi: which sea you are in, and how high the ground is. Nothing in here draws anything.
import { noise, lerp, smooth, clamp } from './kit.js';

// The game has two seas, far apart. Each has its own edge and its own map: x, z, r is the circle you can fly in, map is half the width of the map.
export const SEAS = [{ id: 'home', name: 'Home Islands', x: 0, z: 0, r: 490, map: 470 }, { id: 'hawaii', name: 'Hawaiʻi', x: 1560, z: 80, r: 600, map: 530 }];
export const HX = 1500, HZ = 0, FAR_X = 2300, LIM = 760; // the middle of Oʻahu, and the widest coordinates anything may have
export const inHawaii = x => x > 750, seaOf = x => SEAS[inHawaii(x) ? 1 : 0], keepX = v => clamp(+v || 0, -560, FAR_X), keepZ = v => clamp(+v || 0, -LIM, LIM);
// Stops p at the edge of its sea. Gives true when it did.
export function fence(p, off = 0) { const s = seaOf(p.x), dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), m = s.r - off; if (d <= m) return false; p.x = s.x + dx * m / d; p.z = s.z + dz * m / d; return true; }
export const insideSea = (x, z) => { const s = seaOf(x); return Math.hypot(x - s.x, z - s.z) <= s.r + 70; };

const near = (x, z, a, b) => Math.hypot(x - a, z - b), bump = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * r * r));
// How far x, z is from a chain of points, how far along it is (0 to 1), and the way there from the chain
export function chain(pts, x, z) {
  let best = 1e9, along = 0, ax = 0, az = 0; const n = pts.length - 1; for (let i = 0; i < n; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], ux = c - a, uz = d - b, t = clamp(((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz), 0, 1), q = near(x, z, a + ux * t, b + uz * t); if (q < best) { best = q; along = (i + t) / n; ax = x - a - ux * t; az = z - b - uz * t; } }
  return [best, along, ax, az];
}
export const POND = [47, -92, 19, 14]; // Heʻeia fishpond on Oʻahu: middle, half width, half depth
export const inPond = (x, z) => ((x - POND[0]) / POND[2]) ** 2 + ((z - POND[1]) / POND[3]) ** 2;
export const ALEKOKO = [58, 40, 12]; // the fishpond on Kauaʻi
export const PARK = { x0: -44.5, x1: -17, z0: 33.5, z1: 72, y: 3.12 }; // Turnstone Skatepark: its edges, and the height of the slab (park.js). It was drawn on Oʻahu, where a meadow is left,
export const PARK_BY = [348, -86]; // and it stands this far away from there, on the north shore of Maui
const KOOLAU = [[-72, -70], [-34, -50], [8, -30], [48, -10], [88, 18], [116, 44]], WAIANAE = [[-108, -46], [-102, 0], [-86, 42]], MANOA = [[35, 6], [31, 34], [30, 62]];

function oahu(x, z) {
  let h = 3.2 + noise(x / 26, z / 26) * 1.1 + noise(x / 9, z / 9) * .25;
  { const [d, t, ax, az] = chain(KOOLAU, x, z), windward = smooth(-7, 5, ax * .518 - az * .855), flute = Math.abs(noise(t * 60, 3)) * 5, top = 40 + noise(t * 14, 9) * 9 - 26 * Math.abs(t - .5) ** 1.6 * 1.6; h += top * Math.exp(-(((d + flute * windward * smooth(0, 6, d)) / lerp(21, 9.5, windward)) ** 2)); } // steep and folded on the windward side, long and gentle on the other
  { const [d, t] = chain(WAIANAE, x, z); h += (32 + noise(t * 12, 4) * 7) * Math.exp(-((d / 14) ** 2)); }
  for (const [p, top] of [[[[10, -22], [5, 12], [8, 40]], 21], [[[60, 0], [56, 28], [52, 54]], 23]]) { const [d, t] = chain(p, x, z); h = Math.max(h, 3 + top * (1 - t * .72) * Math.exp(-((d / 10) ** 2))); }
  { const [d, t] = chain(MANOA, x, z), w = 12 + t * 5; h = lerp(h, 5.2 - t * 1.8 + noise(x / 15, z / 15) * .5, smooth(w + 6, w - 3, d)); h -= 7 * bump(x, z, 35, 4, 3.2); } // Mānoa valley, with the pool under the falls
  { const d = near(x, z, 104, 82); h = lerp(h, 3.4, smooth(26, 20, d)); h += 17 * Math.exp(-(((d - 16) / 4.6) ** 2)) * (.8 + .35 * smooth(-14, 12, z - 82 + (x - 104) * -.3)); } // Lēʻahi: a ring with a hollow middle, highest on the sea side
  h = lerp(h, 2.5, smooth(30, 22, near(x, z, 58, 94))); h = lerp(h, 2.6, smooth(34, 27, near(x, z, 6, 98))); h = lerp(h, 2.9, smooth(25, 18, near(x, z, 62, -52))); h = lerp(h, 2.2, smooth(24, 18, near(x, z, -52, 98))); // level ground for Waikīkī, Ala Moana, Kāneʻohe and the runway
  const a = Math.atan2(z, x), R = 141 + Math.sin(a * 2 + .6) * 6 + Math.sin(a * 5 + 2) * 4 + Math.sin(a * 9) * 2, d = Math.hypot(x, z); h = lerp(h, -11, smooth(R - 14, R + 20, d));
  h = Math.max(h, lerp(2.2, -11, smooth(9, 16, near(x, z, 30, 131)))); // the little peninsula by Ala Moana
  h = lerp(h, -4.6 + noise(x / 12, z / 12) * .8, smooth(37, 25, near(x, z, 90, -86))); // Kāneʻohe Bay
  h = Math.max(h, .1 - 3.4 * smooth(5, 13, near(x, z, 104, -74)) - 8 * smooth(13, 24, near(x, z, 104, -74))); // the sandbar: ankle deep
  h = Math.max(h, 3 * bump(x, z, 84, -98, 6.5) - 11 + 11.4 * smooth(17, 8, near(x, z, 84, -98))); // Moku o Loʻe
  { const d = Math.max(PARK.x0 - x, x - PARK.x1, PARK.z0 - z, z - PARK.z1); if (d < 9) h = lerp(h, 2.95, smooth(9, 2, d)); } // a level meadow, where the skatepark used to be
  { const e = inPond(x, z); h = lerp(h, 1.7, smooth(1.75, 1.45, e)); h = lerp(h, -1.7, smooth(1.02, .8, e)); }
  return h;
}
const maui = (x, z) => { const a = x + 322 - PARK_BY[0], b = z + 24 - PARK_BY[1], d = Math.max(PARK.x0 - a, a - PARK.x1, PARK.z0 - b, b - PARK.z1), h = mauiWild(x, z); return d < 9 ? lerp(h, 2.95, smooth(9, 2, d)) : h; }; // level ground for the skatepark
function mauiWild(x, z) {
  let h = 3 + noise(x / 20, z / 20) * 1.2, d = near(x, z, 34, 12); h += 58 * Math.exp(-((d / 31) ** 2)); h = lerp(h, 38 + noise(x / 5, z / 5) * 1.4 + 5 * bump(x, z, 30, 8, 2.6) + 4 * bump(x, z, 41, 15, 2.2), smooth(14, 8, d)); // Haleakalā and its crater
  h += (30 + Math.abs(noise(x / 6, z / 6)) * 9) * bump(x, z, -44, -14, 13); h += 17 * bump(x, z, -31, -4, 3); // the West Maui mountains and the needle
  return lerp(h, 2.4, smooth(17, 11, near(x, z, -60, 26)));
}
function bigIsle(x, z) {
  let h = 3.2 + noise(x / 24, z / 24) * 1.3; h += 66 * Math.exp(-((near(x, z, 2, -40) / 27) ** 2)); h += 44 * Math.exp(-((near(x, z, -16, 26) / 34) ** 2)); h += 14 * bump(x, z, -62, -74, 13); { const d = near(x, z, -16, 26); h = lerp(h, 39, smooth(7, 4, d)); }
  h = lerp(h, 13, smooth(24, 19, near(x, z, 42, 36)) * .9); h = lerp(h, 7.5, smooth(14, 11.5, near(x, z, 42, 36))); h = lerp(h, 3, smooth(7, 5, near(x, z, 42, 36))); // Kīlauea: a wide hollow with a deeper pit
  h = lerp(h, 3, smooth(18, 12, near(x, z, -86, 12))); h -= 6 * bump(x, z, 78, -34, 4); return lerp(h, 2.6, smooth(16, 11, near(x, z, 88, -10)));
}
function kauai(x, z) {
  let h = 3 + noise(x / 18, z / 18) * 1.1; h += 46 * Math.exp(-((near(x, z, -4, -6) / 31) ** 2)); h = lerp(h, 33 + noise(x / 7, z / 7) * .9, smooth(17, 12, near(x, z, -4, -8))); // the wet plateau in the clouds
  const a = Math.atan2(z, x), d = Math.hypot(x, z); h += 24 * Math.max(0, Math.cos(a + 2.45)) ** 3 * Math.exp(-(((d - 66) / 12) ** 2)) * (.55 + .75 * Math.abs(Math.sin(a * 21))); // the folded cliffs of Nā Pali
  { const [q, t] = chain([[-26, 0], [-36, 22], [-30, 50], [-34, 74]], x, z); h = lerp(h, 2.4 + (1 - t) * 6, smooth(8, 3.4, q) * smooth(0, .1, t + .05)); } // Waimea Canyon
  { const [q, t] = chain([[62, -26], [66, 0]], x, z); h += (9 + Math.sin(t * 9) * 2.5) * Math.exp(-((q / 5) ** 2)); } // Nounou, the sleeping giant
  h = lerp(h, -3.6, smooth(17, 10, near(x, z, 14, -82))); h = lerp(h, 1.8, smooth(ALEKOKO[2] + 7, ALEKOKO[2] + 3, near(x, z, ALEKOKO[0], ALEKOKO[1]))); return lerp(h, -1.5, smooth(ALEKOKO[2], ALEKOKO[2] - 3, near(x, z, ALEKOKO[0], ALEKOKO[1])));
}
const molokai = (x, z) => 3 + noise(x / 12, z / 12) + 17 * Math.exp(-(((z + 14) / 8) ** 2)) * smooth(30, 14, Math.abs(x));

const paintOahu = (y, ny, v, x, z) => { const e = inPond(x, z); if (y < 1) return '#f6e3b4'; if (e < 1.55) return '#8a7f74'; if (near(x, z, 104, 82) < 27 && y > 5) return ny < .75 ? '#a58a63' : v > .5 ? '#b9a26a' : '#c9b478'; if (y > 7 && ny < .6) return v > .5 ? '#3f7a45' : '#4c8a4c'; if (z > 107 + (v - .5) * 5 && y < 2.9 && x > 34 && x < 88) return '#f6e3b4'; if (near(x, z, -52, 98) < 22 && Math.abs(z - 98) < 4) return '#6f6b78'; if (y > 16) return v > .5 ? '#4b9447' : '#3f8544'; return x < -20 && z > -40 && z < 70 && v > .62 ? '#c98f5e' : v > .6 ? '#8fd062' : v > .35 ? '#6fbc52' : '#5dae4c'; };
const paintMaui = (y, ny, v, x, z) => { const d = near(x, z, 34, 12); if (y < 1) return '#f3dba0'; if (d < 24 && y > 32) return ['#a8553c', '#c1704a', '#7d4a44', '#d69a5c'][(v * 3.99) | 0]; if (y > 30) return v > .5 ? '#a08a6a' : '#8d8a62'; if (ny < .6) return '#4a8a4c'; return v > .6 ? '#a5d15c' : v > .35 ? '#79bf55' : '#5fae4d'; };
const paintBig = (y, ny, v, x, z) => { const d = near(x, z, 42, 36), e = (v - .5) * 26, lava = d < 33 || x > 26 + e && z > 50 + e || near(x, z, -16, 26) < 26 && y > 24; if (y < 1) return z > 60 && x > 10 ? '#3b3640' : z > 55 ? '#8a9a55' : '#efd79c'; if (near(x, z, 2, -40) < 34 && y > 47) return v > .3 ? '#ffffff' : '#dfe9f5'; if (lava) return v > .6 ? '#4a4350' : v > .3 ? '#39333f' : '#5a4e52'; if (y > 26) return v > .5 ? '#8f7a68' : '#a08a72'; return x + e < -40 ? v > .5 ? '#b9b866' : '#9fc35a' : v > .5 ? '#5cae4d' : '#479a45'; };
const paintKauai = (y, ny, v, x, z) => { const [q] = chain([[-26, 0], [-36, 22], [-30, 50], [-34, 74]], x, z); if (y < 1) return '#f3dba0'; if (q < 11 && x < -18 && (ny < .8 || y < 9)) return ['#b5523a', '#cf6f45', '#a8433a'][(y / 2.4 | 0) % 3]; if (ny < .62) return v > .5 ? '#3f8048' : '#57935a'; return y > 30 ? v > .5 ? '#5f8f4a' : '#4f7f48' : v > .6 ? '#86cf5f' : v > .3 ? '#5fb54f' : '#4da24a'; };

// x and z are measured from the middle of Oʻahu
export const HISLES = [
  { id: 'oahu', name: 'Oʻahu', x: 0, z: 0, r: 150, wide: 178, fine: 132, stone: 12, h: oahu, own: 1, paint: paintOahu, color: '#ffd23f', lei: 'ʻilima' },
  { id: 'maui', name: 'Maui', x: 322, z: 24, r: 98, fine: 88, stone: 13, h: maui, paint: paintMaui, color: '#ff8fb8', lei: 'lokelani' },
  { id: 'bigisle', name: 'Hawaiʻi, the Big Island', x: 290, z: 352, r: 122, fine: 104, stone: 9, h: bigIsle, paint: paintBig, color: '#e8384f', lei: 'lehua' },
  { id: 'kauai', name: 'Kauaʻi', x: -318, z: -150, r: 94, fine: 88, stone: 10, h: kauai, paint: paintKauai, color: '#9b6fd8', lei: 'mokihana' },
  { id: 'molokai', name: 'Molokaʻi', x: 214, z: -104, r: 34, fine: 36, stone: 11, h: molokai, paint: (y, ny, v) => y < 1 ? '#f0d8a0' : ny < .62 ? '#4f8a50' : v > .5 ? '#7cc058' : '#62ad4d', color: '#5fae4d', lei: 'kukui' },
].map(I => ({ ...I, x: I.x + HX, z: I.z + HZ, hi: 1 }));
// Small rocks in the sea: x, z, width, height
export const HROCKS = [[16, -160, 7, 13], [146, -46, 7, 9], [156, -60, 5, 7], [262, 132, 6, -5.5]];
export const wildMaui = (X, Z) => { const M = HISLES[1]; return hiHeight(X, Z, { ...M, h: mauiWild }); }; // as it was before the skatepark, so that every tree keeps its place
export function hiHeight(X, Z, as) {
  let h = -11; const x = X - HX, z = Z - HZ;
  for (let I of HISLES) { if (as?.id === I.id) I = as; const dx = X - I.x, dz = Z - I.z, d = Math.hypot(dx, dz); if (d > (I.wide || I.r + 34)) continue; if (I.own) { h = Math.max(h, I.h(dx, dz)); continue; } const a = Math.atan2(dz, dx), w = Math.sin(a * 3 + I.r) * 5 + Math.sin(a * 7) * 2.5; h = Math.max(h, lerp(I.h(dx, dz), -11, smooth(I.r - 18, I.r + 16, d + w))); }
  for (const [a, b, r, H] of HROCKS) { const d = near(x, z, a, b); if (d < r * 3) h = Math.max(h, (H + 11) * Math.exp(-((d / (r * 1.25)) ** 3)) - 11); } return h;
}
export const hiAt = (x, z) => inHawaii(x) ? HISLES.find(I => near(x, z, I.x, I.z) < I.r + 22) : undefined;
