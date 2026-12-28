// Clothes for birds: what there is, how the cloth is printed and how it sits on you. Leaf file: it only knows kit.js and shoes.js.
import { THREE, Mesher, G, SOFT, stick, hash } from './kit.js';
import { cleanShoe } from './shoes.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos;
// [id, name, cut, print, price, shop, colors [name, cloth, ink, ink 2], { lvl: chapter or rank needed, story }]
const W = (id, name, cut, print, price, shop, cols, o = {}) => ({ id, name, cut, print, price, shop, cols, ...o });
export const WEAR = [
  // Plumaria
  W('edit', 'The Everyday Tee', 'tee', 'plain', 40, 'plumaria', [['Oat', '#eadfc9'], ['Fog', '#cfd3d8'], ['Bone', '#f6f1e6'], ['Oatier', '#d9c6a3'], ['Warm Pebble', '#b7a48f'], ['Midnight', '#2f3350'], ['Blush', '#f2b8b8'], ['Sage', '#a3b899']]),
  W('contour', 'Second Feather Tank', 'tank', 'plain', 45, 'plumaria', [['Bone', '#f6f1e6'], ['Ink', '#26232e'], ['Guava', '#ff8f8a'], ['Lagoon', '#4fb3bf'], ['Butter', '#ffe08a']]),
  W('picnic', 'Picnic Button-up', 'shirt', 'gingham', 85, 'plumaria', [['Cherry', '#ffffff', '#e5566a'], ['Sky', '#ffffff', '#6fb4e0'], ['Fern', '#ffffff', '#6fae6a'], ['Lemon', '#ffffff', '#f2c33c']]),
  W('boat', 'Boat Day Stripe', 'tee', 'stripe', 55, 'plumaria', [['Navy', '#ffffff', '#33487f'], ['Coral', '#fff6ee', '#ff7a6a'], ['Kelp', '#f4f1e2', '#4f8f6a']]),
  W('cloud', 'Cloud Knit Sweater', 'knit', 'knit', 95, 'plumaria', [['Cream', '#f7efdf', '#e2d5bc'], ['Lilac', '#d9c9f2', '#bfa9e4'], ['Moss', '#8fa678', '#748c5e'], ['Rust', '#c9714a', '#ad5b38']]),
  W('nana', 'Borrowed-from-Nana Cardigan', 'cardi', 'dots', 105, 'plumaria', [['Rose', '#e8909c', '#fff1e4'], ['Pine', '#4f7f66', '#f6e3b0'], ['Plum', '#7a4f86', '#f2c9e0']]),
  W('nestday', 'Nest Day Hoodie', 'hoodie', 'plain', 110, 'plumaria', [['Marshmallow', '#f6f0ea'], ['Storm', '#6f7a8c'], ['Taro', '#a88bc4'], ['Papaya', '#ff9a5c'], ['Forest', '#3f6a50']]),
  W('twirl', 'Pleated Twirl Skirt', 'skirt', 'pleat', 90, 'plumaria', [['Sand', '#e2cfa9', '#cbb488'], ['Hibiscus', '#e8506a', '#c93a55'], ['Night', '#3a3f66', '#2b2f50']]),
  W('slip', 'Moonlight Slip Dress', 'dress', 'satin', 130, 'plumaria', [['Moon', '#dfe3f2', '#ffffff'], ['Champagne', '#f0d9b0', '#fff4de'], ['Orchid', '#c98fd0', '#ecc6f0'], ['Emerald', '#3f8f72', '#7fc4a6']]),
  W('golden', 'Golden Hour Wrap Dress', 'dress', 'plumeria', 150, 'plumaria', [['Sunset', '#ff9a6a', '#ffffff', '#ffd23f'], ['Lagoon', '#3fa7b5', '#ffffff', '#ffd23f'], ['Dusk', '#6a5aa8', '#ffd9ec', '#ffd23f']]),
  W('perch', 'Power Perch Blazer', 'blazer', 'plain', 160, 'plumaria', [['Charcoal', '#4a4a58', '#33333f'], ['Camel', '#c99a62', '#ab7d48'], ['Hot Guava', '#ff6f8a', '#e2506c'], ['Ivory', '#f4eede', '#ddd3bb']]),
  W('trench', 'Rain or Shine Trench', 'coat', 'plain', 190, 'plumaria', [['Khaki', '#d2b98c', '#a98c5c'], ['Slate', '#7c8796', '#5c6675'], ['Berry', '#a84a68', '#85354f']]),
  W('fluff', 'The Big Fluff', 'puffer', 'plain', 240, 'plumaria', [['Snowball', '#f6f7fb', '#dfe4ee'], ['Cobalt', '#3f62d0', '#2f4cab'], ['Bubblegum', '#ff94bd', '#ea74a2'], ['Tar', '#34313d', '#24222b']]),
  W('aloha', 'Local Love Aloha Shirt', 'aloha', 'hibiscus', 95, 'plumaria', [['Reef', '#2f8f9a', '#ffd9d0', '#ff7a6a'], ['Mango', '#ffb347', '#ffffff', '#e8506a'], ['Night Garden', '#2f3350', '#ff8fb0', '#ffd23f'], ['Rainforest', '#3f7f56', '#ffe9a8', '#ff8f5c']]),
  // Hohonu: every print is a story. lvl is the chapter you must have finished
  W('pond', 'The Fishpond Tee', 'tee', 'pond', 90, 'hohonu', [['Limu', '#2f5f58', '#a8d8b0'], ['Shell', '#f0e4cc', '#3f6f68']], { lvl: 1, story: 'Rows of stones, and small fish slipping through the gate. The hau leaf has gone yellow, which means that somebody is home.' }),
  W('tuahine', 'The Tuahine Shirt', 'aloha', 'rain', 130, 'hohonu', [['Mist', '#8fb3ad', '#eef7f2', '#ffd98a'], ['Valley', '#2f5f4a', '#bfe0cc', '#ffb0a0']], { lvl: 2, story: 'Fine slanting rain, a rainbow, and one owl who never gave up. It is for Kahalaopuna of Mānoa, whose parents are the wind and the rain.' }),
  W('breath', 'The Four Stones Dress', 'dress', 'breath', 160, 'hohonu', [['Dawn', '#f2c4a8', '#8a5a78', '#ffffff'], ['Tide', '#3f7f9a', '#e2f2f2', '#ffd98a']], { lvl: 3, story: 'Four circles and long breaths of wind, for four healers who came from far away, who were loved here, and who left their care behind in stone.' }),
  W('snare', 'The Long Day Tee', 'tee', 'sunrope', 95, 'hohonu', [['Summit', '#7a3a3a', '#ffc34a'], ['Morning', '#ffe2b0', '#d9683a']], { lvl: 4, story: 'Sixteen legs of the sun, and a rope of coconut fiber. Māui did it so that his mother could dry her kapa.' }),
  W('sled', 'The Sled Race Hoodie', 'hoodie', 'firesnow', 190, 'hohonu', [['Lava', '#33262c', '#ff6a2e', '#ffffff'], ['Snow', '#e9f1f7', '#d9482e', '#7fa8d0']], { lvl: 5, story: 'Red points running down, white points running up. Pele and Poliʻahu raced their sleds, and neither of them has ever said sorry.' }),
  W('duetshirt', 'The Two-Part Song', 'aloha', 'feathers', 170, 'hohonu', [['Forest', '#26352e', '#ffd23f', '#5a7566'], ['Fog', '#dfe5e0', '#33312c', '#e0a91c']], { lvl: 6, story: 'Black feathers with a little gold at the knee. Half of every row is empty on purpose. That is where the answer goes.' }),
  // Aunty Hau's table in Hilo
  W('pinelove', 'Pineapple Party Shirt', 'aloha', 'pineapple', 70, 'hilo', [['Lime', '#a8d86a', '#ffc93c', '#3f8f4a'], ['Pink', '#ff9ab8', '#ffd84d', '#3f8f4a'], ['Sky', '#7fcdf0', '#ffc93c', '#3f8f4a']]),
  W('uncle', 'Somebody\'s Uncle\'s Shirt', 'aloha', 'palms', 60, 'hilo', [['1974', '#c9713a', '#5a2f26', '#ffd98a'], ['1982', '#ff7fa8', '#3f3a7a', '#5ce0d8'], ['1991', '#4a6fd0', '#1f2f66', '#ffb84d']]),
  W('muu', 'Aunty Hau\'s Muʻumuʻu', 'muu', 'monstera', 90, 'hilo', [['Garden', '#ffffff', '#4f9a5a', '#a8dc8a'], ['Plum', '#6a3a7a', '#d99ae0', '#ffd23f'], ['Guava', '#ff9a8a', '#c93a55', '#fff1c4']]),
  // Nalu's rail in Waikīkī
  W('rash', 'Rash Guard', 'rash', 'waves', 65, 'surf', [['Deep', '#1f3f66', '#4fc4e0', '#ffffff'], ['Sunset', '#ff7a5a', '#ffd23f', '#ffffff'], ['Seafoam', '#7fdcc4', '#ffffff', '#2f8f9a']]),
  // Never for sale: you earn these
  W('crew', 'Plumaria Staff Tee', 'tee', 'crew', 0, 'prize', [['Trainee', '#2b2733', '#f6f1e6'], ['Manager', '#f6f1e6', '#c9a24a']], { how: 'Finish a shift at Plumaria' }),
  W('snowapron', 'Snowcap Apron', 'apron', 'dots', 0, 'prize', [['Cherry', '#ff6f8a', '#ffffff']], { how: 'Get good at shave ice' }),
  W('cookapron', 'Hungry Nēnē Apron', 'apron', 'hibiscus', 0, 'prize', [['Hibiscus', '#ff5f7a', '#ffffff', '#ffd23f'], ['Golden', '#f4b53a', '#fff6d8', '#e8506a']], { how: 'Cook at the Hungry Nēnē' }),
  W('keeper', 'Pond Keeper\'s Vest', 'vest', 'pond', 0, 'prize', [['Mud', '#7a6a4a', '#d9e0b0']], { how: 'Look after the fishpond' }),
  W('crewjacket', 'Whale Crew Jacket', 'coat', 'plain', 0, 'prize', [['Deep', '#2f4f86', '#ffd23f']], { how: 'Count the whales' }),
  W('tagteam', 'Tag Team Rash Guard', 'rash', 'waves', 0, 'prize', [['Research orange', '#ff8a3c', '#ffffff', '#2f4f86']], { how: 'Tag whales and dolphins' }),
  W('kihei', 'The Finished Kīhei', 'kihei', 'kapa', 0, 'prize', [['Kapa', '#ecd8b0', '#5b2f26', '#c98a3a']], { how: 'Finish The Blank Kapa' }),
];
export const wearOf = k => { const [id, c] = String(k || '').split('.'), w = WEAR.find(x => x.id === id); return w && { w, c: Math.min(w.cols.length - 1, Math.max(0, c | 0)), col: w.cols[Math.min(w.cols.length - 1, Math.max(0, c | 0))] }; };
export const wearName = k => { if (/^mine/.test(k || '')) return 'Your own kapa'; const o = wearOf(k); return o ? `${o.w.name}${o.w.cols.length > 1 ? ` in ${o.col[0]}` : ''}` : ''; };
export const LEIS = [['ilima', 'ʻIlima lei', ['#ffb52e', '#ffc93c']], ['plumeria', 'Plumeria lei', ['#ffffff', '#ffe27a']], ['orchid', 'Orchid lei', ['#b765d6', '#ead0ff']], ['ginger', 'White ginger lei', ['#ffffff', '#e8f4d0']], ['lokelani', 'Lokelani lei', ['#ff7fa8', '#ffa9c4']], ['lehua', 'Lehua lei', ['#e8283c', '#ff5a4a']], ['mokihana', 'Mokihana lei', ['#6a4a9a', '#4f8f5a']], ['kukui', 'Kukui nut lei', ['#3a2a24', '#5b4034']], ['maile', 'Maile lei', ['#3f7f46', '#6fae5a']], ['pikake', 'Pīkake lei', ['#fffaf0', '#f4ecd8']]];
// Somebody else's phone may send anything, so only known things get through
export function cleanWear(s, o) { const f = cleanShoe(s.feet); if (f) o.feet = f; if (typeof s.top === 'string') { if (/^mine\.[0-9a-z]{25}$/.test(s.top)) o.top = s.top; else if (/^[a-z]+\.\d$/.test(s.top) && wearOf(s.top)) o.top = s.top; } if (LEIS.some(l => l[0] === s.lei)) o.lei = s.lei; return o; }

// ---- prints. Each is drawn once on a small cloth that repeats ----
export const DYES8 = [['Undyed', '#ecd8b0'], ['Noni yellow', '#e0b13a'], ['Noni red', '#b8433a'], ['Kukui brown', '#6b3a2a'], ['ʻUkiʻuki blue', '#4f7f9a'], ['ʻŌhelo pink', '#d98a86'], ['ʻAlaea red earth', '#a8553a'], ['Charcoal black', '#2f2724']];
const poly = (x, p, c) => { x.fillStyle = c; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
const dot = (x, a, b, r, c, ry = r, rot = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, r, ry, rot, 0, 7); x.fill(); };
const line = (x, p, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
// The stamps for your own kapa. Each fills a square from 0,0 to s,s. The first four you always have, the others you find
export const STAMPS = [
  ['Points', 0, (x, s, c) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) poly(x, [[i * s / 3 + 1, (j + 1) * s / 3 - 2], [(i + .5) * s / 3, j * s / 3 + 2], [(i + 1) * s / 3 - 1, (j + 1) * s / 3 - 2]], c); }],
  ['Lines', 0, (x, s, c) => { for (let i = 0; i < 5; i++) line(x, [[s * .06, s * (.1 + i * .2)], [s * .94, s * (.1 + i * .2)]], s * .07, c); }],
  ['Diamonds', 0, (x, s, c) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const a = (i + .5) * s / 2, b = (j + .5) * s / 2, r = s * .21; poly(x, [[a, b - r], [a + r, b], [a, b + r], [a - r, b]], c); } }],
  ['Bird feet', 0, (x, s, c) => { for (const [a, b] of [[.3, .32], [.7, .74]]) for (const q of [-.6, 0, .6]) line(x, [[a * s, b * s + s * .14], [a * s + sin(q) * s * .24, b * s + s * .14 - cos(q) * s * .28]], s * .06, c); }],
  ['Fish gate', 1, (x, s, c) => { for (let i = 0; i < 4; i++) line(x, [[s * (.14 + i * .24), s * .06], [s * (.14 + i * .24), s * .94]], s * .06, c); for (const j of [.3, .7]) { dot(x, s * .5, s * j, s * .22, c, s * .09); poly(x, [[s * .7, s * j], [s * .88, s * (j - .1)], [s * .88, s * (j + .1)]], c); } }],
  ['Slanting rain', 2, (x, s, c) => { for (let i = 0; i < 9; i++) { const a = (i % 3 + .5) / 3 * s + (i / 3 | 0) * s * .06, b = ((i / 3 | 0) + .5) / 3 * s; line(x, [[a - s * .06, b + s * .1], [a + s * .06, b - s * .1]], s * .055, c); } }],
  ['Four breaths', 3, (x, s, c) => { for (const [a, b] of [[.28, .28], [.72, .28], [.28, .72], [.72, .72]]) { x.strokeStyle = c; x.lineWidth = s * .06; x.beginPath(); x.arc(a * s, b * s, s * .15, 0, 7); x.stroke(); dot(x, a * s, b * s, s * .045, c); } }],
  ['Roped sun', 4, (x, s, c) => { dot(x, s / 2, s / 2, s * .17, c); for (let i = 0; i < 16; i++) { const a = i * PI / 8; line(x, [[s / 2 + cos(a) * s * .25, s / 2 + sin(a) * s * .25], [s / 2 + cos(a) * s * (i % 2 ? .36 : .45), s / 2 + sin(a) * s * (i % 2 ? .36 : .45)]], s * .045, c); } }],
  ['Fire and snow', 5, (x, s, c) => { for (let i = 0; i < 3; i++) { poly(x, [[i * s / 3 + 2, 2], [(i + 1) * s / 3 - 2, 2], [(i + .5) * s / 3, s * .46]], c); line(x, [[i * s / 3 + 4, s - 3], [(i + .5) * s / 3, s * .56], [(i + 1) * s / 3 - 4, s - 3]], s * .05, c); } }],
  ['Half a song', 6, (x, s, c) => { for (let i = 0; i < 3; i++) { dot(x, s * .25, s * (.2 + i * .3), s * .2, c, s * .07, -.4); x.strokeStyle = c; x.lineWidth = s * .035; x.beginPath(); x.ellipse(s * .75, s * (.2 + i * .3), s * .18, s * .06, .4, 0, 7); x.stroke(); } }],
];
const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
export const mineCode = d => 'mine.' + B36[d.bg % 8] + d.cells.map(([s, c]) => s < 0 ? 'z0' : B36[s] + B36[c]).join('');
export const mineOf = code => { const q = code.slice(5), n = c => B36.indexOf(c); return { bg: n(q[0]) % 8, cells: Array.from({ length: 12 }, (_, i) => { const s = n(q[1 + i * 2]); return [s < STAMPS.length ? s : -1, n(q[2 + i * 2]) % 8]; }) }; };
export function drawMine(x, code, w = 256, h = 192) { const d = mineOf(code), s = w / 4; x.fillStyle = DYES8[d.bg][1]; x.fillRect(0, 0, w, h); d.cells.forEach(([k, c], i) => { if (k < 0) return; x.save(); x.translate((i % 4) * s, (i / 4 | 0) * s); STAMPS[k][2](x, s, DYES8[c][1]); x.restore(); }); }
const PR = {
  plain(x, a) { x.globalAlpha = .05; for (let i = 0; i < 64; i++) { x.fillStyle = i % 2 ? '#000' : '#fff'; x.fillRect(0, i * 4, 256, 2); } x.globalAlpha = 1; },
  satin(x, a, b) { const g = x.createLinearGradient(0, 0, 256, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? b : a); x.globalAlpha = .55; x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.globalAlpha = 1; },
  stripe(x, a, b) { x.fillStyle = b; for (let i = 0; i < 8; i++) x.fillRect(0, i * 32 + 6, 256, 13); },
  pleat(x, a, b) { for (let i = 0; i < 16; i++) { x.fillStyle = b; x.globalAlpha = .7; x.fillRect(i * 16, 0, 6, 256); } x.globalAlpha = 1; },
  gingham(x, a, b) { x.fillStyle = b; x.globalAlpha = .5; for (let i = 0; i < 8; i++) { x.fillRect(i * 32, 0, 16, 256); x.fillRect(0, i * 32, 256, 16); } x.globalAlpha = 1; },
  knit(x, a, b) { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const X = i * 16, Y = j * 16; line(x, [[X + 2, Y + 3], [X + 8, Y + 13], [X + 14, Y + 3]], 3.4, b); } },
  dots(x, a, b) { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) dot(x, i * 32 + (j % 2 ? 24 : 8), j * 32 + 16, 5.5, b); },
  crew(x, a, b) { for (const [X, Y] of [[64, 78], [192, 78], [64, 200], [192, 200]]) for (let i = 0; i < 5; i++) dot(x, X + cos(i * 1.257 - 1.57) * 13, Y + sin(i * 1.257 - 1.57) * 13, 11, b, 7, i * 1.257 - 1.57); },
  hibiscus(x, a, b, c) { for (const [X, Y, s] of [[56, 60, 1], [188, 40, .8], [120, 150, 1.05], [226, 176, .9], [30, 208, .8]]) { for (let i = 0; i < 3; i++) dot(x, X + cos(i * 2.1 + X) * 44 * s, Y + sin(i * 2.1 + X) * 44 * s, 20 * s, c, 7 * s, i * 2.1 + X); for (let i = 0; i < 5; i++) dot(x, X + cos(i * 1.257) * 17 * s, Y + sin(i * 1.257) * 17 * s, 17 * s, b, 12 * s, i * 1.257); dot(x, X, Y, 6 * s, c); line(x, [[X, Y], [X + 20 * s, Y - 16 * s]], 4 * s, '#ffd84d'); } },
  plumeria(x, a, b, c) { for (const [X, Y, s] of [[50, 50, 1], [170, 36, .8], [116, 128, 1], [222, 134, .9], [40, 194, .85], [178, 216, 1]]) { for (let i = 0; i < 5; i++) dot(x, X + cos(i * 1.257) * 16 * s, Y + sin(i * 1.257) * 16 * s, 16 * s, b, 9 * s, i * 1.257 + .3); for (let i = 0; i < 5; i++) dot(x, X + cos(i * 1.257) * 6 * s, Y + sin(i * 1.257) * 6 * s, 6 * s, c); } },
  monstera(x, a, b, c) { for (const [X, Y, r, k] of [[62, 66, .4, b], [190, 56, 2.2, c], [120, 172, 1.2, b], [230, 190, 3.6, b], [16, 180, 5, c]]) { x.save(); x.translate(X, Y); x.rotate(r); dot(x, 0, 0, 42, k, 32); for (let i = 0; i < 4; i++) for (const q of [1, -1]) line(x, [[-14 + i * 14, q * 12], [-4 + i * 14, q * 36]], 5, a); line(x, [[-46, 0], [36, 0]], 3, a); x.restore(); } },
  palms(x, a, b, c) { for (let i = 0; i < 6; i++) { x.fillStyle = c; x.globalAlpha = .5 - i * .05; x.fillRect(0, 150 + i * 18, 256, 9); } x.globalAlpha = 1; dot(x, 190, 92, 34, c); for (const [X, Y, s] of [[60, 210, 1], [150, 236, .8], [226, 216, .9]]) { line(x, [[X, Y], [X + 9 * s, Y - 60 * s], [X + 22 * s, Y - 104 * s]], 8 * s, b); for (let i = 0; i < 7; i++) { const q = i * .55 - .1, e = [X + 22 * s - cos(q) * 46 * s, Y - 104 * s - sin(q) * 22 * s + 14 * s]; x.strokeStyle = b; x.lineWidth = 9 * s; x.beginPath(); x.moveTo(X + 22 * s, Y - 104 * s); x.quadraticCurveTo((X + 22 * s + e[0]) / 2, Y - 134 * s - sin(q) * 12 * s, e[0], e[1]); x.stroke(); } } },
  pineapple(x, a, b, c) { for (const [X, Y, r] of [[52, 70, -.3], [180, 56, .3], [116, 178, .15], [232, 190, -.2]]) { x.save(); x.translate(X, Y); x.rotate(r); for (let i = -2; i < 3; i++) poly(x, [[i * 5 - 5, -24], [i * 13, -58 + Math.abs(i) * 9], [i * 5 + 5, -24]], c); dot(x, 0, 4, 23, b, 31); for (let i = -2; i < 3; i++) { line(x, [[-18, i * 12 - 8], [18, i * 12 + 14]], 2, c); line(x, [[18, i * 12 - 8], [-18, i * 12 + 14]], 2, c); } x.restore(); } },
  waves(x, a, b, c) { for (let j = 0; j < 5; j++) { x.strokeStyle = j % 2 ? c : b; x.lineWidth = j % 2 ? 5 : 12; x.beginPath(); for (let i = 0; i <= 64; i++) { const X = i * 4, Y = 40 + j * 46 + sin(X / 256 * PI * 4 + j) * 12; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); } },
  pond(x, a, b) { for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) dot(x, i * 32 + (j % 2) * 16, 14 + j * 18, 14, j % 2 ? b : 'rgba(255,255,255,.16)', 8); for (let i = 0; i < 6; i++) { const X = 24 + i * 42, Y = 110 + (i % 3) * 38; dot(x, X, Y, 13, b, 6); poly(x, [[X - 11, Y], [X - 21, Y - 7], [X - 21, Y + 7]], b); } dot(x, 206, 214, 17, '#f0cc3a', 13, .6); line(x, [[196, 208], [216, 220]], 2, a); },
  rain(x, a, b, c) { for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) line(x, [[i * 28 + (j % 2) * 14, j * 38 + 24], [i * 28 + (j % 2) * 14 + 9, j * 38 + 4]], 3, b); for (let i = 0; i < 3; i++) { x.strokeStyle = i % 2 ? b : c; x.lineWidth = 6; x.beginPath(); x.arc(92, 196, 60 - i * 9, PI, 0); x.stroke(); } dot(x, 204, 96, 21, c, 26); for (const k of [-8, 8]) { dot(x, 204 + k, 88, 8, a); dot(x, 204 + k, 88, 3.4, c); } },
  breath(x, a, b, c) { for (let i = 0; i < 4; i++) { const X = 32 + i * 64; for (let r = 0; r < 3; r++) { x.strokeStyle = r % 2 ? c : b; x.lineWidth = 5; x.beginPath(); x.arc(X, 76, 11 + r * 9, 0, 7); x.stroke(); } } for (let j = 0; j < 4; j++) { x.strokeStyle = j % 2 ? b : c; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 64; i++) { const X = i * 4, Y = 146 + j * 28 + sin(X / 256 * PI * 2 + j * .8) * 14; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); } },
  sunrope(x, a, b) { for (const X of [64, 192]) { dot(x, X, 88, 24, b); for (let i = 0; i < 16; i++) { const q = i * PI / 8; line(x, [[X + cos(q) * 31, 88 + sin(q) * 31], [X + cos(q) * 54, 88 + sin(q) * 54]], 5, b); } } for (let i = 0; i < 16; i++) { line(x, [[i * 16, 184], [i * 16 + 13, 198]], 6, b); line(x, [[i * 16, 206], [i * 16 + 13, 192]], 3, a); } },
  firesnow(x, a, b, c) { for (let i = 0; i < 8; i++) { poly(x, [[i * 32 + 2, 30], [i * 32 + 30, 30], [i * 32 + 16, 112 + (i % 2) * 22]], b); poly(x, [[i * 32 + 18, 226], [i * 32 + 46, 226], [i * 32 + 32, 150 - (i % 2) * 22]], c); } line(x, [[0, 20], [256, 20]], 5, b); line(x, [[0, 238], [256, 238]], 5, c); },
  feathers(x, a, b, c) { for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const X = i * 32 + (j % 2) * 16, Y = 32 + j * 62; if (i % 2) { x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); x.ellipse(X, Y, 9, 25, .3, 0, 7); x.stroke(); } else { dot(x, X, Y, 9, c, 25, .3); dot(x, X - 6, Y + 20, 6, b, 8, .3); } } },
  kapa(x, a, b, c) { x.fillStyle = c; x.fillRect(0, 0, 256, 20); x.fillRect(0, 236, 256, 20); const L = [0, 4, 2, 5, 7, 8, 9, 6]; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { x.save(); x.translate(i * 64 + 4, j * 70 + 28); STAMPS[L[(i + j * 3) % 8]][2](x, 56, (i + j) % 3 ? b : c); x.restore(); } },
};
const cloths = new Map();
export function weave(key) { // the picture of a cloth
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  if (/^mine/.test(key)) { x.save(); x.scale(1, 256 / 192); drawMine(x, key); x.restore(); } else { const o = wearOf(key), [, a, b, d] = o.col; x.fillStyle = a; x.fillRect(0, 0, 256, 256); PR[o.w.print](x, a, b, d); } return c;
}
export function cloth(key) { // a material, kept for the next bird in the same thing
  let m = cloths.get(key); if (m) return m; const c = weave(key);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); t.anisotropy = 4; m = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); m.canvas = c; if (cloths.size > 60) { const [k, old] = cloths.entries().next().value; old.map.dispose(); old.dispose(); cloths.delete(k); } cloths.set(key, m); return m;
}
const shade = (c, k) => '#' + new THREE.Color(c).lerp(new THREE.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();
// A tube of cloth around the body: from the neck (small a) to the hem (big b). k makes it wider, flare opens the hem, wave folds it
function shell(a, b, { k = 1, flare = 0, wave = 0, n = 0, from = 0, to = PI * 2, puff = 0, tuck = 0 } = {}) {
  const P = [], U = [], I = [], cu = 40, cv = 14; for (let j = 0; j <= cv; j++) for (let i = 0; i <= cu; i++) { const t = j / cv, th = a + (b - a) * t, ph = from + (to - from) * i / cu, open = flare * t * t, r = sin(Math.min(th, 1.75)) * .385 * k + open + wave * t * sin(ph * n) + puff * Math.abs(sin(t * PI * 4)); let y = -cos(ph) * r - .02, z = .03 + .6 * cos(th) - open * .35; if (tuck && y < 0) y *= 1 - tuck * t; P.push(sin(ph) * r, y, z); U.push(i / cu * (to - from) / (PI * 2), 1 - t); if (i < cu && j < cv) { const p = j * (cu + 1) + i, q = p + cu + 1; I.push(p, q, p + 1, p + 1, q, q + 1); } }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const CUT = { // neck, hem, sleeve length 0 to 1, and the rest
  tee: { a: .66, b: 1.95, sl: .42 }, tank: { a: .82, b: 1.9, sl: 0 }, shirt: { a: .6, b: 2, sl: .9, collar: 1, buttons: 1 }, aloha: { a: .64, b: 2.02, sl: .5, collar: 1, buttons: 1, k: 1.03, flare: .02 }, knit: { a: .54, b: 2.02, sl: 1, k: 1.05, turtle: 1 }, cardi: { a: .7, b: 2.05, sl: 1, k: 1.04, open: .3, buttons: 1 }, hoodie: { a: .58, b: 2, sl: 1, k: 1.05, hood: 1, pocket: 1 },
  skirt: { a: 1.5, b: 2.15, sl: 0, k: 1.02, flare: .16, wave: .018, n: 16, belt: 1 }, dress: { a: .78, b: 2.25, sl: 0, flare: .15, wave: .014, n: 10, belt: .5, straps: 1 }, muu: { a: .6, b: 2.35, sl: .6, k: 1.06, flare: .2, wave: .016, n: 9, frill: 1 }, blazer: { a: .64, b: 2.08, sl: 1, k: 1.05, open: .34, lapel: 1, buttons: 1 }, coat: { a: .56, b: 2.3, sl: 1, k: 1.06, flare: .07, open: .14, lapel: 1, buttons: 1, belt: 1 }, puffer: { a: .54, b: 2.02, sl: 1, k: 1.16, puff: .035, turtle: 1.25, buttons: 1 },
  vest: { a: .68, b: 1.98, sl: 0, k: 1.03, open: .3, pocket: 1 }, rash: { a: .5, b: 1.95, sl: 1, k: .99 }, apron: { a: .8, b: 2.1, sl: 0, k: 1.05, apron: 1 }, kihei: { a: .62, b: 2.3, sl: 0, k: 1.08, flare: .07, kihei: 1 },
};
const mineCut = CUT.kihei;
const lookOf = key => { if (/^mine/.test(key)) { const d = mineOf(key); return { cut: mineCut, c: DYES8[d.bg][1], c2: DYES8[3][1] }; } const o = wearOf(key); return o && { cut: CUT[o.w.cut], c: o.col[1], c2: o.col[2] || shade(o.col[1], -.22) }; };
// Everything around the body, in body measures. neck is how long the neck is
export function garment(key, neck = .08) {
  const L = lookOf(key), g = new THREE.Group(); if (!L) return g; const { cut: q, c, c2 } = L, mat = cloth(key), add = geo => { const o = new THREE.Mesh(geo, mat); o.castShadow = true; g.add(o); return o; }, m = new Mesher(), dk = shade(c, -.16);
  const at = (th, ph, k = 1.01) => { const r = sin(Math.min(th, 1.75)) * .385 * (q.k || 1) * k; return [sin(ph) * r, -cos(ph) * r - .02, .03 + .6 * cos(th)]; }; // ph 0 is the belly, PI the back
  if (q.apron) { add(shell(q.a, q.b, { ...q, from: -1.5, to: 1.5 })); for (const k of [1, -1]) stick(m, at(q.a, k * 1.4), [k * .16, .3, .3], .02, c2, G.tube); stick(m, at(1.4, 1.5), at(1.4, PI, 1.02), .02, c2, G.tube); stick(m, at(1.4, -1.5), at(1.4, -PI, 1.02), .02, c2, G.tube); }
  else if (q.kihei) { add(shell(q.a, q.b, { ...q, from: .5, to: PI * 1.72 })); m.add(G.ball, dk, { at: at(q.a + .22, .62, 1.12), s: [.07, .06, .07] }); m.add(G.ball, c, { at: [at(q.a + .3, .62, 1.12)[0] + .05, at(q.a + .3, .62)[1] - .09, at(q.a + .3, .62)[2]], rot: [0, 0, .5], s: [.035, .1, .06] }); }
  else add(shell(q.a, q.b, { ...q, from: q.open || 0, to: PI * 2 - (q.open || 0) }));
  const ring = (th, r, w, col, k = 1) => m.add(G.ring, col, { at: [0, -.02, .03 + .6 * cos(th)], s: [sin(Math.min(th, 1.75)) * .385 * k + r, sin(Math.min(th, 1.75)) * .385 * k + r, w] });
  if (!q.apron && !q.kihei && !q.belt && !q.open) ring(q.b, (q.flare || 0), .035, dk, (q.k || 1) * .985);
  if (q.turtle) m.add(G.ring, dk, { at: [0, .2 + neck * .3, .33], rot: [PI / 2 - .6, 0, 0], s: [.2 * q.turtle, .2 * q.turtle, .34] });
  if (q.belt) { const th = q.belt === .5 ? 1.42 : q.a; if (!q.open) ring(th, .006, .06, q.belt === .5 ? shade(c, .3) : dk, q.k || 1); else { ring(1.5, .01, .07, c2, q.k); m.add(G.box, '#ffd84d', { at: at(1.5, 0, 1.06), s: [.09, .09, .06] }); } }
  if (q.straps) for (const k of [1, -1]) stick(m, at(q.a, k * 1.9), [k * .13, .3, .22], .018, dk, G.tube);
  if (q.collar) for (const k of [1, -1]) m.add(G.box, shade(c, .12), { at: [k * .13, .06 + neck * .2, .5], rot: [-.5, k * .5, k * .55], s: [.17, .03, .12] });
  if (q.lapel) for (const k of [1, -1]) m.add(G.box, c2, { at: [k * .17, -.02, .5], rot: [.3, k * .75, k * .5], s: [.09, .34, .03] });
  if (q.open) for (const k of [1, -1]) for (let i = 0; i < 5; i++) stick(m, at(q.a + (q.b - q.a) * i / 5, k * q.open), at(q.a + (q.b - q.a) * (i + 1) / 5, k * q.open), .017, dk, G.tube);
  if (q.buttons) for (let i = 0; i < 4; i++) m.add(G.small, q.lapel ? '#ffd84d' : '#ffffff', { at: at(1.08 + i * .24, q.open ? q.open + .13 : 0, 1.03), s: .026 });
  if (q.pocket) m.add(G.box, dk, { at: [0, -.35 * (q.k || 1), .24], rot: [-.28, 0, 0], s: [.3, .05, .19] });
  if (q.hood) { m.add(G.ball, c, { at: [0, .27 + neck * .3, .08], s: [.24, .12, .2], top: shade(c, .1) }); for (const k of [1, -1]) { stick(m, [k * .09, .02, .57], [k * .1, -.16, .57], .013, '#ffffff', G.tube); m.add(G.small, '#ffffff', { at: [k * .1, -.18, .57], s: .022 }); } }
  if (q.frill) for (let i = 0; i < 16; i++) { const a = i * PI / 8; m.add(G.small, shade(c, .3), { at: [sin(a) * .25, -cos(a) * .25 - .02, .5], s: [.06, .06, .04] }); }
  if (/^crew/.test(key)) m.add(G.box, '#ffffff', { at: [.2, .06, .53], rot: [-.4, .5, 0], s: [.13, .06, .02] });
  if (m.p.length) { const o = m.mesh(SOFT); g.add(o); } return g;
}
export const leiInto = (m, id, neck = .08) => { const l = LEIS.find(q => q[0] === id); if (!l) return; const y = .2 + neck * .3, n = id === 'kukui' ? 13 : 18; for (let i = 0; i < n; i++) { const a = i * PI * 2 / n, X = sin(a) * .3, d = -cos(a), c = l[2][i % 2], at = [X, y + d * .13 * (d < 0 ? 1.6 : .8), .36 - d * .19 + (d < 0 ? .06 : 0)]; if (id === 'maile') { for (const q of [-.5, .5]) m.add(G.small, c, { at, rot: [q, a, q + a], s: [.09, .02, .035] }); } else if (id === 'kukui' || id === 'mokihana') m.add(G.small, c, { at, s: id === 'kukui' ? .055 : .042 }); else { for (let k = 0; k < 4; k++) m.add(G.small, c, { at: [at[0] + cos(k * 1.57 + i) * .035, at[1] + sin(k * 1.57 + i) * .035, at[2]], s: .04 }); m.add(G.small, l[2][1], { at: [at[0], at[1], at[2] + .03], s: .026 }); } } };
// Puts it on. b is the Bird while it is being made
export function wearOn(b, st) {
  const L = st.top && lookOf(st.top), neck = b.neck; if (L) { b.body.add(garment(st.top, neck)); const q = L.cut, mat = cloth(st.top), ball = (to, at, s, rot) => { const o = new THREE.Mesh(G.ball.clone().scale(...s), mat); if (rot) o.geometry.rotateX(rot); o.geometry.translate(...at); o.castShadow = true; to.add(o); };
    if (q.sl) { const [span, chord] = b.L.wingS.map(v => v * b.wingK); for (const i of [0, 1]) { const x = i ? -1 : 1; ball(b.body, [x * .25, .1, .15], [.155 * (q.k || 1), .195, .24]); const l = .16 + q.sl * .2; ball(b.folds[i], [x * .006, -.005, .4 - l], [.092 * (q.k || 1), .205, l], -.12); ball(b.wings[i].w, [span * .22 * q.sl + .03, .004, -chord * .02], [span * .25 * q.sl + .08, .055, chord * .42]); } } }
  if (st.lei) { const m = new Mesher(); leiInto(m, st.lei, neck); if (m.p.length) b.add(b.body, m); }
}
