// What the neighbors know about the world: where they can go, and what they can do there.
// Places: id: [name, x, z, how far around it they spread out, what else can be done there, a few words]. The numbers match the game.
// room: the id of a room in the game; x and z are then where its door is, and inside is where to stand, from the middle of the room.
const HX = 1500, maui = (x, z) => [HX + 322 + x, 24 + z], big = (x, z) => [HX + 290 + x, 352 + z], kauai = (x, z) => [HX - 318 + x, -150 + z], molo = (x, z) => [HX + 214 + x, -104 + z], oahu = (x, z) => [HX + x, z];
const P = (name, [x, z], r, acts, note, more = {}) => ({ name, x, z, r, acts, note, ...more });
export const PLACES = {
  oak: P('the Grand Oak', [12, -3], 6, ['skate'], 'the middle of town on the home island, with the dance ring and the market close by'),
  pond: P('Lily Pond', [40, 1], 3, ['swim', 'fish'], 'warm, quiet, full of lilies'),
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
  oasis: P('the Palm Oasis', [356, -1], 3, ['swim'], 'the only shade on Sunstone Mesa, in the desert'),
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
  // Sights, and things to do there
  slide: P('the Great Slide', [-25, -371.5], 3, [], 'it starts at the very top of the Frost Spire on Frostfeather and runs all the way down to the Mirror Ice. Stand at the top and slide down, catch stars on the way. A chairlift by Captain Waddles goes up'),
  palace: P('the Winter Palace', [34, -309], 4, [], 'a palace of ice on Frostfeather, Lady Freya lives there'),
  spring: P('the Hot Spring', [-46, -329], 3, [], 'warm water in the snow on Frostfeather, for soaking after the slide'),
  hollow: P('the Frozen Hollow', [-56, -372], 3, [], 'an ice cave on Frostfeather with lights that can be woken'),
  fort: P('the Snowball Fort', [-12, -288], 3, [], 'snowball throwing at ice bottles, on Frostfeather'),
  rink: P('the Ice Hockey Rink', [54, -338], 3, [], 'ice hockey with Coach Honk. The rink is out on the sea ice, a short flight southeast from this shore of Frostfeather'),
  zipline: P('the zip line', [-371, 5], 3, [], 'off the mesa in Tanglewing Jungle, with glow berries to catch on the way'),
  falls: P('the Hidden Falls', [-364, 2], 4, [], 'a waterfall deep in Tanglewing Jungle'),
  village: P('the Treetop Village', [-404, 27], 4, [], 'houses and rope bridges high in the trees of Tanglewing Jungle'),
  paco: P('Paco\'s dance floor', [-306, -37], 4, [], 'Paco dances there every morning, in Tanglewing Jungle'),
  bazaar: P('the Bazaar', [368, -36], 4, [], 'market tents on Sunstone Mesa where Madam Saffron swaps things'),
  dig: P('Digby\'s Dig', [296, -84], 4, [], 'digging for old bones on Sunstone Mesa'),
  fire: P('the Story Fire', [303, 21], 3, [], 'Old Tamar tells old stories by the fire on Sunstone Mesa'),
  casino: P('the Lucky Duck', [365, 13], 3, [], 'a little casino in the dunes of Sunstone Mesa, only for seeds'),
  band: P('the bandstand', [-40, 84], 3, [], 'a stage in the meadow by the Sunflower Field'),
  rocket: P('the firework tower', [78, 62], 3, [], 'on the hill southeast of town'),
  nursery: P('Little Wings', [-61, 58], 3, [], 'the chick nursery past the Blossom Grove, Auntie Topknot runs it'),
  balloon: P('the photo balloon', [65, -14], 3, [], 'Flash takes birds up in a balloon basket to take pictures, on the east meadow of the home island'),
  marina: P('Marina\'s Rock', [118, -93], 3, ['fish'], 'a lonely rock in the sea northeast of town, where Marina lives'),
  wheel: P('the Ferris wheel', [56, 368], 3, [], 'on the east side of Old Harbor'),
  light: P('the lighthouse', [64, 325], 3, [], 'Keeper Wick keeps the light in Old Harbor'),
  mill: P('the windmill', [-28, 360], 3, [], 'on the west side of Old Harbor'),
  pier: P('the Long Pier', [15, 412], 2, ['fish'], 'the south end of Old Harbor, good fishing'),
  runway: P('Mōlī\'s runway', oahu(-46, 95), 3, [], 'the albatross flights between Oʻahu and the home island'),
  manoa: P('Mānoa Valley', oahu(28, 40), 4, ['garden'], 'rainy and green, with Uncle Kimo\'s Rain House for tea and kōnane, and the falls further up, on Oʻahu'),
  maze: P('the Pineapple Maze', oahu(-46, 16), 3, [], 'getting lost between pineapples in the middle of Oʻahu'),
  bigwave: P('Big Wave Beach', oahu(-52, -100), 4, ['sunbathe'], 'the north shore of Oʻahu, with Kolohe\'s shave ice stand'),
  kaneohe: P('Kāneʻohe', oahu(58, -55), 3, [], 'the windy side of Oʻahu, with the Hungry Nēnē, where you can cook, and Hohonu Studio'),
  haleakala: P('Haleakalā', maui(28, 20), 4, [], 'a sleeping volcano above the clouds on Maui, the place to see the sun rise'),
  whales: P('Whale Harbor', maui(-60, 27), 3, [], 'Captain Pōhaku takes birds out to watch whales, and Dr. Kilo studies them, on Maui'),
  sunset: P('Sunset Sound', big(-74, -20), 3, [], 'DJ Shimmy\'s stage on the sunset side of the Big Island. Birds can play records there'),
  coffee: P('the Kona coffee farm', big(-80, 8), 3, ['garden'], 'Old Kalani picks coffee above Kona on the Big Island'),
  sled: P('the sled run', big(20, 46), 3, [], 'a sled ride down the lava slope with Loea, on the Big Island'),
  rainbow: P('Rainbow Falls', big(74, -28), 3, [], 'a waterfall with a rainbow near Hilo'),
  swamp: P('the Cloud Swamp', kauai(-6, -11), 3, [], 'mud, mist and old songs on top of Kauaʻi, where Leo sings'),
  clinic: P('Dr. Opal\'s Feather Clinic', kauai(-52, 46), 3, ['work'], 'she mends birds on the quiet side of Kauaʻi'),
};
export const inHawaii = x => x > 750;
// Not everything can be stood on. Where these are, they know
const FARTHER = 'Up in the clouds southeast of town are the Cloud Garden, where Iris lives, and Queen Lumi\'s Cloud Castle. The wreck of the Sunken Star lies under the sea east of town. Small islets lie all around the home sea: Bottle Island, Sandcastle Island, Sleepy Seal Island, Coconut Island, Crab Island, Hammock Island, X Island. Every big island has a cannon that shoots birds to another one. There is surfing with Nalu at Waikīkī, a lei stand with Tūtū Rose, tower homes in Waikīkī, the shoe store Fresh Feet in Hilo, and in Old Harbor also a museum, a tackle shop, a greenhouse, a toy shop and a music room.';
const OTHERS = 'In town: Rio (the dance ring), Mayor Hazel, Poppy (looks and feathers), Bertie (jobs), Jasper (the market), Rosa (Lily Pond), Grandpa Moss (in Oak Hall). Elsewhere on the home island: Kip (Lily Pond), Dot (the Blossom Grove), Atlas (Home Peak), Inky (Tumbledown Tower), Cog (the Lost Picnic), Fern (the Sunflower Field), Marina (Marina\'s Rock), Flash (photos), Auntie Topknot (the nursery), Captain Mōlī (flights to Hawaiʻi, on the south beach). Frostfeather: Captain Waddles, Percy, Pebbles, Sofia, Nilak, Lady Freya, Yuki, Coach Honk. Tanglewing Jungle: Quinn, Tango, Hugo, Paco, Zara, Lulu. Sunstone Mesa: Dusty, Zuri, Digby, Nandi, Old Tamar, Madam Saffron, Ace. Old Harbor: Captain Coo, Miko, Jet, Crumb (bakery), Paige (library), Dr. Quill (museum), Finn (tackle), Willow (weaving), Jojo (toys), Melody (music), Basil (greenhouse), Nana Pearl, Keeper Wick. Oʻahu: Captain Kaulana, Auntie Momi, Margaux, Kit and Bo (Plumaria), Nalu, Tūtū Rose, Lani, Kai, Lilikoʻi, Uncle Kimo, Aunty Mele and Pua (Hohonu), Aunty Kēhau, Kolohe, Kiʻi (photos), Terry (the runway tower). Maui: Ollie and Zip (the skatepark), Noelani, Captain Pōhaku, Dr. Kilo, Hāna. Big Island: Loea, Lehua, Koa, Old Kalani, Aunty Hau, Lacey, DJ Shimmy. Kauaʻi: Big Red, ʻUla, Leo, Tita, Dr. Opal. Molokaʻi: Uncle Ola, Tilda (the sewing studio), Tansy (close to the studio).';

// What can be done anywhere, and what only where a place says so
export const ACTS = { stroll: 'wander about', sit: 'sit and rest', dance: 'dance', sing: 'sing', nap: 'take a nap', read: 'read a book', write: 'write in a notebook', watch: 'look at the sky or the view', chat: 'stand and talk with somebody who is here',
  skate: 'ride a skateboard or roller skates', swim: 'paddle in the water', fish: 'fish', garden: 'look after the plants', sunbathe: 'lie in the sun', work: 'help out at the shop' };
export const LOCAL = ['skate', 'swim', 'fish', 'garden', 'sunbathe', 'work'];
export const canDo = (p, act) => !!ACTS[act] && (!LOCAL.includes(act) || !!p?.acts.includes(act)) && !(act === 'sing' && p?.room === 'library');

const DAY = 600; // one day in the game is ten real minutes
export const dayPart = now => (now / 1000 / DAY + .12) % 1;
export const timeWords = now => { const p = dayPart(now); return p < .08 ? 'sunrise' : p < .3 ? 'morning' : p < .5 ? 'the middle of the day' : p < .64 ? 'afternoon' : p < .74 ? 'sunset' : p < .95 ? 'night' : 'just before sunrise'; };
export const nearestPlace = (x, z, max = 45) => { let b = null, d0 = max; for (const [id, p] of Object.entries(PLACES)) { if (p.room) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < d0) { d0 = d; b = id; } } return b; };
// What is close to a spot, and which way
const WAY = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export const closeBy = (x, z, r = 95, n = 7) => Object.entries(PLACES).map(([id, p]) => [Math.hypot(p.x - x, p.z - z), id, p]).filter(q => q[0] < r).sort((a, b) => a[0] - b[0]).slice(0, n).map(([d, id, p]) => `${p.name} (${id}, ${d < 12 ? 'right here' : `${Math.round(d / 5) * 5} m ${WAY[Math.round(Math.atan2(p.x - x, z - p.z) / Math.PI * 4 + 8) % 8]}`})`).join(', ');

export const WORLD = `Featherwick is a world of small islands where everybody is a bird. There are two seas. The home sea has the home island in the middle, Old Harbor to the south, icy Frostfeather to the north, Tanglewing Jungle to the west and Sunstone Mesa to the east. The other sea is Hawaiʻi, a flight on an albatross away: Oʻahu, Maui, the Big Island, Kauaʻi and Molokaʻi. A day here is ten minutes long. Money is sunflower seeds.

Places you can go:
${Object.entries(PLACES).map(([id, p]) => `${id}: ${p.name}, ${p.note}.${p.acts.length ? ` Also here: ${p.acts.join(', ')}.` : ''}`).join('\n')}

${FARTHER}

Where everybody usually is. Some have begun to go out and about, and where those are now you are told later: ${OTHERS}

Things you can do anywhere: ${Object.entries(ACTS).filter(([k]) => !LOCAL.includes(k)).map(([k, t]) => `${k} (${t})`).join(', ')}.
Things that need the right place, where the list above says so: ${LOCAL.map(k => `${k} (${ACTS[k]})`).join(', ')}.`;
