// What the neighbors know about the world: where they can go, and what they can do there.
// Places: id: [name, x, z, how far around it they spread out, what else can be done there, a few words]. The numbers match the game.
// room: the id of a room in the game; x and z are then where its door is, and inside is where to stand, from the middle of the room.
const HX = 1500, maui = (x, z) => [HX + 322 + x, 24 + z], big = (x, z) => [HX + 290 + x, 352 + z], kauai = (x, z) => [HX - 318 + x, -150 + z], molo = (x, z) => [HX + 214 + x, -104 + z], oahu = (x, z) => [HX + x, z];
const P = (name, [x, z], r, acts, note, more = {}) => ({ name, x, z, r, acts, note, ...more });
export const PLACES = {
  oak: P('the Grand Oak', [12, -3], 6, ['skate'], 'the middle of town on the home island, with the dance ring and the market close by'),
  pond: P('Lily Pond', [43, 12], 4, ['swim', 'fish'], 'warm, quiet, full of lilies'),
  cherry: P('the Blossom Grove', [-40, 34], 5, ['garden'], 'pink trees, very cozy'),
  sun: P('the Sunflower Field', [-14, 92], 5, ['garden'], 'sunflowers and a scarecrow'),
  circle: P('the Whispering Stones', [38, 72], 4, [], 'old standing stones that hum a little'),
  peak: P('Home Peak', [-80, -72], 4, [], 'the top of the home island, windy, with a view of everything'),
  tower: P('Tumbledown Tower', [-98, 54], 4, [], 'an old ruin full of stories'),
  picnic: P('the Lost Picnic', [62, -92], 4, [], 'somebody left a blanket and a camera'),
  beach: P('the south beach', [-2, 114], 5, ['swim', 'sunbathe', 'fish'], 'sand, and the albatross flights to Hawaiʻi'),
  harbor: P('Harbor Square', [15, 350], 6, ['skate'], 'Old Harbor, the biggest town, with a clock tower'),
  bakery: P('Crumb\'s Bakery', [1, 327.1], 2.4, ['work'], 'warm and smells of pie, in Old Harbor', { room: 'bakery', inside: [0, .6] }),
  library: P('the Library', [-9, 326.6], 2.4, ['work'], 'books about every bird, in Old Harbor', { room: 'library', inside: [0, 2] }),
  ice: P('the Mirror Ice', [30, -322], 8, ['skate'], 'a frozen lake on Frostfeather, in the cold north'),
  oasis: P('the Palm Oasis', [330, -6], 4, ['swim'], 'the only shade on Sunstone Mesa, in the desert'),
  temple: P('the Temple of Wings', [-298, 48], 5, [], 'a mossy ruin in Tanglewing Jungle'),
  skatepark: P('Turnstone Skatepark', [HX + 317, -27], 5, ['skate'], 'bowl, ramps and rails, on Maui in Hawaiʻi'),
  waikiki: P('Waikīkī Beach', oahu(62, 106), 5, ['swim', 'sunbathe'], 'the famous beach on Oʻahu in Hawaiʻi'),
  plumaria: P('Plumaria', oahu(-3, 91.2), 3, ['work'], 'the clothes store in the Ala Manu shopping center on Oʻahu', { room: 'plumaria', inside: [0, 5] }),
  pondh: P('Heʻeia Fishpond', oahu(27, -79), 3, ['fish', 'garden'], 'an old Hawaiian fishpond on Oʻahu'),
  hana: P('Hāna', maui(74, 28), 4, ['sunbathe'], 'the slow, green end of Maui'),
  hilo: P('Hilo', big(80, -2), 4, ['skate'], 'a rainy, friendly town on the Big Island'),
  crater: P('Kīlauea', big(24, 34), 4, [], 'the volcano on the Big Island, glowing at night'),
  hanalei: P('Hanalei Bay', kauai(8, -58), 4, ['swim', 'garden'], 'green mountains around a round bay, on Kauaʻi'),
  studio: P('Thread & Feather', molo(16, 11.6), 2.6, ['work'], 'the sewing studio on Molokaʻi', { room: 'atelier', inside: [0, 3] }),
};
export const inHawaii = x => x > 750;

// What can be done anywhere, and what only where a place says so
export const ACTS = { stroll: 'wander about', sit: 'sit and rest', dance: 'dance', sing: 'sing', nap: 'take a nap', read: 'read a book', write: 'write in a notebook', watch: 'look at the sky or the view', chat: 'stand and talk with somebody who is here',
  skate: 'ride a skateboard or roller skates', swim: 'paddle in the water', fish: 'fish', garden: 'look after the plants', sunbathe: 'lie in the sun', work: 'help out at the shop' };
export const LOCAL = ['skate', 'swim', 'fish', 'garden', 'sunbathe', 'work'];
export const canDo = (place, act) => !!ACTS[act] && (!LOCAL.includes(act) || PLACES[place]?.acts.includes(act)) && !(PLACES[place]?.room && act === 'sing' && place === 'library');

const DAY = 600; // one day in the game is ten real minutes
export const dayPart = now => (now / 1000 / DAY + .12) % 1;
export const timeWords = now => { const p = dayPart(now); return p < .08 ? 'sunrise' : p < .3 ? 'morning' : p < .5 ? 'the middle of the day' : p < .64 ? 'afternoon' : p < .74 ? 'sunset' : p < .95 ? 'night' : 'just before sunrise'; };
export const nearestPlace = (x, z, max = 45) => { let b = null, d0 = max; for (const [id, p] of Object.entries(PLACES)) { if (p.room) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < d0) { d0 = d; b = id; } } return b; };

export const WORLD = `Featherwick is a world of small islands where everybody is a bird. There are two seas. The home sea has the home island in the middle, Old Harbor to the south, icy Frostfeather to the north, Tanglewing Jungle to the west and Sunstone Mesa to the east. The other sea is Hawaiʻi, a flight on an albatross away: Oʻahu, Maui, the Big Island, Kauaʻi and Molokaʻi. A day here is ten minutes long. Money is sunflower seeds.

Places you can go:
${Object.entries(PLACES).map(([id, p]) => `${id}: ${p.name}, ${p.note}.${p.acts.length ? ` Also here: ${p.acts.join(', ')}.` : ''}`).join('\n')}

Things you can do anywhere: ${Object.entries(ACTS).filter(([k]) => !LOCAL.includes(k)).map(([k, t]) => `${k} (${t})`).join(', ')}.
Things that need the right place, where the list above says so: ${LOCAL.map(k => `${k} (${ACTS[k]})`).join(', ')}.`;
