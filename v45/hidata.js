// Hawaiʻi, the lists: birds, neighbors, places, fish, critters, shells, rooms and things to win. The land itself is in hiland.js.
import { HX, hiHeight } from './hiland.js';

const at = (x, z) => [HX + x, z], M = [322, 24], B = [290, 352], K = [-318, -150], O = [214, -104]; // the middle of Maui, the Big Island, Kauaʻi and Molokaʻi, measured from the middle of Oʻahu
const maui = (x, z) => at(M[0] + x, M[1] + z), big = (x, z) => at(B[0] + x, B[1] + z), kauai = (x, z) => at(K[0] + x, K[1] + z), molo = (x, z) => at(O[0] + x, O[1] + z);
export const spotOf = { oahu: at, maui, bigisle: big, kauai, molokai: molo };

// Real birds you can meet in Hawaiʻi today, and a few that only live on in songs and drawings
export const HI_SPECIES = {
  nene: { name: 'Nēnē', latin: 'Branta sandvicensis', cost: 70, hi: 1, likes: ['berry', 'seed'], eggs: ['#f6f1e4', 4], nest: 'A bowl in the ground under a bush, lined with its own down', fact: 'The state bird of Hawaiʻi. In 1952 about thirty were left. Now there are thousands.',
    fly: 14, dive: 1, breath: 14, run: 6.2, call: [[420, 380, .16], [300, 280, .2], [420, 360, .16]],
    look: { s: 1.3, neck: .34, leg: .36, back: '#8a7358', belly: '#d9c8a8', head: '#1f1c20', wing: '#7a654c', tip: '#3f342a', tail: [.4, .42], tailC: '#26221f', beak: ['duck', '#1b191d', 0, .2], legC: '#2b272b', web: 1, headS: .8, collar: '#e0bf88', patch: [['#e8c98f', .13, -.05, -.03, .1, .13, .13], ['#e8c98f', -.13, -.05, -.03, .1, .13, .13]], wingS: [1.3, .56] } },
  iiwi: { name: 'ʻIʻiwi', latin: 'Drepanis coccinea', cost: 60, hi: 1, likes: ['nectar', 'bug'], eggs: ['#f3e9dc', 2], nest: 'A small cup high in an ʻōhiʻa tree', fact: 'Its curved bill fits long curved flowers like a key fits a lock.',
    fly: 15, dive: 1, breath: 12, call: [[1500, 2100, .16], [2100, 1600, .1], [900, 700, .18]],
    look: { s: .78, neck: 0, leg: .2, back: '#e8361f', belly: '#ff4a2a', head: '#ee3a22', wing: '#1f1c22', tip: '#111014', tail: [.45, .3], tailC: '#1f1c22', beak: ['bent', '#ff9a7a', '#ff8a66', .5], legC: '#ff8a5a', patch: [['#ffffff', 0, -.3, -.3, .01, .01, .01]], wingS: [.95, .44] } },
  apapane: { name: 'ʻApapane', latin: 'Himatione sanguinea', cost: 45, hi: 1, likes: ['nectar', 'bug'], eggs: ['#f7efe6', 3], nest: 'A cup of twigs and moss among the ʻōhiʻa leaves', fact: 'It has a song for nearly every valley, and its wings whir loudly when it flies.',
    fly: 15, dive: 1, breath: 12, call: [[2300, 3100, .1], [2600, 1900, .12], [3000, 2400, .1], [1500, 1500, .08]],
    look: { s: .74, neck: 0, leg: .2, back: '#a8202a', belly: '#b92a32', head: '#c22630', wing: '#2b2226', tip: '#17131a', tail: [.45, .32], tailC: '#1f1a1f', beak: ['needle', '#26242c', 0, .34], legC: '#2b272d', marks: [['#ffffff', 0, -.2, -.42, .17, .1, .16]], wingS: [.95, .44] } },
  elepaio: { name: 'ʻElepaio', latin: 'Chasiempis ibidis', cost: 40, hi: 1, likes: ['bug'], eggs: ['#fbf5ea', 2], nest: 'A tidy little cup, held together with spider silk', fact: 'It was the first bird to sing at dawn. Canoe makers trusted it to say if a tree was sound.',
    fly: 13, dive: 1, breath: 12, call: [[1900, 2900, .14], [2900, 1700, .16], [1900, 2700, .12]],
    look: { s: .7, neck: 0, leg: .26, back: '#8a5a38', belly: '#fbf4e8', head: '#9a6440', wing: '#5b4030', tip: '#ffffff', tail: [.62, .22], tailC: '#3a2a24', beak: ['cone', '#2b272d', 0, .15], legC: '#4a4048', brow: '#ffffff', patch: [['#2b2226', 0, -.13, .1, .15, .1, .15]], wingS: [.85, .44] } },
  amakihi: { name: 'Oʻahu ʻAmakihi', latin: 'Chlorodrepanis flava', cost: 35, hi: 1, likes: ['nectar', 'bug'], eggs: ['#f7f2e2', 3], nest: 'A cup of grass and rootlets', fact: 'One of the only forest birds of Oʻahu that is learning to live in the lowlands again.',
    fly: 14, dive: 1, breath: 12, call: [[3000, 3000, .06], [3000, 3000, .06], [3000, 3000, .06], [3000, 3000, .06]],
    look: { s: .68, neck: 0, leg: .2, back: '#8fae3a', belly: '#f0e04a', head: '#b9c93f', wing: '#7a9434', tip: '#4a5a2a', tail: [.42, .28], tailC: '#6a7f30', beak: ['needle', '#3a3a34', 0, .24], legC: '#4a4a44', patch: [['#3a3a2a', 0, 0, .1, .2, .05, .16]], wingS: [.85, .42] } },
  pueo: { name: 'Pueo', latin: 'Asio flammeus sandwichensis', cost: 65, hi: 1, likes: ['bug', 'worm'], eggs: ['#ffffff', 4], nest: 'A hollow in the grass, on the ground', fact: 'A Hawaiian owl that hunts by day. Many families call it an ʻaumakua, a guardian.',
    fly: 15, dive: 1.1, breath: 13, call: [[300, 260, .2], [300, 260, .2], [420, 300, .3]],
    look: { s: 1.2, neck: 0, leg: .28, back: '#a9814f', belly: '#f3e0ba', head: '#b28a58', wing: '#94703f', tip: '#5b4228', tail: [.45, .42], tailC: '#a07a48', beak: ['hook', '#2f2b33', 0, .13], legC: '#efe0c4', headS: 1.25, face: '#f0dfb8', ring: '#ffd22f', wingS: [1.5, .5] } },
  io: { name: 'ʻIo', latin: 'Buteo solitarius', npc: 1, hi: 1, likes: ['bug'], eggs: ['#cfe0e8', 1], nest: 'A big platform of sticks in a native tree', fact: 'The Hawaiian hawk. It breeds only on the Big Island.',
    fly: 16, dive: 1, breath: 13, call: [[2200, 1500, .3], [2200, 1500, .3]],
    look: { s: 1.45, neck: .04, leg: .3, back: '#5a4030', belly: '#f0e2c8', head: '#6a4a36', wing: '#4a3428', tip: '#2f211b', tail: [.6, .5], tailC: '#6b5140', beak: ['hook', '#3a3a46', 0, .2], legC: '#f0c04a', brow: '#3a2a22', wingS: [1.45, .6] } },
  alala: { name: 'ʻAlalā', latin: 'Corvus hawaiiensis', npc: 1, hi: 1, likes: ['berry', 'bug'], eggs: ['#8fc4c0', 3], nest: 'A bowl of sticks in the tallest ʻōhiʻa', fact: 'The Hawaiian crow makes tools and has a big vocabulary. People are raising it by hand to bring it back to the forest.',
    fly: 14, dive: 1, breath: 13, call: [[500, 800, .2], [900, 500, .24], [400, 380, .2]],
    look: { s: 1.3, neck: .04, leg: .34, back: '#2b2526', belly: '#3a3030', head: '#241f21', wing: '#33292a', tip: '#1b1718', tail: [.65, .45], tailC: '#231e20', beak: ['cone', '#17151a', 0, .36], legC: '#17151a', wingS: [1.3, .56] } },
  whitetern: { name: 'Manu-o-Kū', latin: 'Gygis alba', cost: 55, hi: 1, likes: ['fish'], eggs: ['#efe3cf', 1], nest: 'None at all. The egg sits on a bare branch', fact: 'The white tern is the official bird of Honolulu. Sailors watched where it flew at dusk to find land.',
    fly: 16, dive: 2, breath: 15, call: [[1500, 1300, .06], [1500, 1300, .06], [1700, 1300, .1]],
    look: { s: .84, neck: 0, leg: .12, back: '#ffffff', belly: '#ffffff', head: '#ffffff', wing: '#fbfdff', tip: '#eef4fb', tail: [.55, .24], tailC: '#ffffff', beak: ['cone', '#22304a', 0, .3], legC: '#4a6a9a', ring: '#1b1a22', headS: 1.04, wingS: [1.3, .42] } },
  iwa: { name: 'ʻIwa', latin: 'Fregata minor palmerstoni', cost: 75, hi: 1, likes: ['fish'], eggs: ['#ffffff', 1], nest: 'A shaky platform of stolen sticks', fact: 'ʻIwa means thief. It snatches fish from other birds, and can stay in the air for two months.',
    fly: 18, dive: 1, breath: 11, hang: 1, call: [[260, 240, .08], [260, 240, .08], [260, 240, .08], [320, 240, .14]],
    look: { s: 1.4, neck: .08, leg: .1, back: '#1f1d26', belly: '#26232e', head: '#1f1d26', wing: '#1b1922', tip: '#121116', tail: [1.15, .3], tailC: '#17151c', beak: ['cone', '#8a94a6', 0, .5], legC: '#5a3a3a', patch: [['#e5303c', 0, -.24, .1, .17, .2, .16]], wingS: [1.9, .46] } },
  moli: { name: 'Mōlī', latin: 'Phoebastria immutabilis', cost: 70, hi: 1, likes: ['fish'], eggs: ['#f7f0e2', 1], nest: 'A shallow cup scraped in the sand', fact: 'The Laysan albatross. One named Wisdom was banded in 1956 and has raised chicks past the age of seventy.',
    fly: 17, dive: 1.5, breath: 16, call: [[700, 1100, .2], [300, 300, .06], [300, 300, .06], [300, 300, .06]],
    look: { s: 1.55, neck: .14, leg: .2, back: '#4a4650', belly: '#ffffff', head: '#ffffff', wing: '#3f3b46', tip: '#26232c', tail: [.4, .4], tailC: '#26232c', beak: ['cone', '#f0b8a0', 0, .42], legC: '#e8a8a0', web: 1, chest: '#ffffff', patch: [['#4a4650', .15, .05, .16, .1, .07, .09], ['#4a4650', -.15, .05, .16, .1, .07, .09]], wingS: [2, .42] } },
  kolea: { name: 'Kōlea', latin: 'Pluvialis fulva', cost: 45, hi: 1, likes: ['bug', 'worm'], eggs: ['#e0cfae', 4], nest: 'A lichen-lined dip in the Alaskan tundra', fact: 'Flies about 3,000 miles from Alaska in three or four days, without one stop, and comes back to the same lawn every year.',
    fly: 17, dive: 1, breath: 13, run: 6.4, call: [[1900, 2500, .14], [2500, 2300, .12]],
    look: { s: .9, neck: .06, leg: .46, back: '#c9a24a', belly: '#26232b', head: '#b8923f', wing: '#b08a3c', tip: '#5b4a2c', tail: [.36, .34], tailC: '#7a6336', beak: ['cone', '#22202a', 0, .22], legC: '#4a4a54', ring: '#ffffff', brow: '#ffffff', chest: '#2b2731', patch: [['#26232b', 0, -.08, .1, .2, .14, .18]], wingS: [1.1, .44] } },
  aeo: { name: 'Aeʻo', latin: 'Himantopus mexicanus knudseni', cost: 50, hi: 1, likes: ['bug', 'fish'], eggs: ['#d9cba0', 4], nest: 'A scrape in the mud beside a fishpond', fact: 'The Hawaiian stilt. Its name also means a pair of stilts, the kind you walk on.',
    fly: 13, dive: 1, breath: 14, run: 6, call: [[1700, 1500, .08], [1700, 1500, .08], [1700, 1500, .08]],
    look: { s: 1, neck: .4, leg: 1.15, back: '#1f1d26', belly: '#ffffff', head: '#1f1d26', wing: '#1f1d26', tip: '#15131a', tail: [.36, .3], tailC: '#d9d9e0', beak: ['needle', '#1f1d26', 0, .5], legC: '#ff8fa8', headS: .82, chest: '#ffffff', patch: [['#ffffff', 0, -.09, .09, .17, .12, .16]], wingS: [1.15, .42] } },
  alae: { name: 'ʻAlae ʻula', latin: 'Gallinula galeata sandvicensis', cost: 45, hi: 1, likes: ['seed', 'bug'], eggs: ['#d9c29a', 6], nest: 'Folded reeds and taro leaves over shallow water', fact: 'The story goes that it brought fire to people, and its forehead has been red ever since.',
    fly: 12, dive: 2, breath: 18, run: 5.8, call: [[900, 500, .14], [700, 400, .1], [600, 400, .1]],
    look: { s: 1.05, neck: .08, leg: .36, back: '#3f3a44', belly: '#54505c', head: '#26232c', wing: '#3a3540', tip: '#26222b', tail: [.36, .4], tailC: '#ffffff', beak: ['stub', '#ffcf3a', 0, .2], legC: '#c9c84a', patch: [['#e5282c', 0, .09, .13, .13, .15, .16]], wingS: [.95, .46] } },
  moa: { name: 'Moa', latin: 'Gallus gallus', cost: 30, hi: 1, likes: ['seed', 'worm'], eggs: ['#efd6b4', 6], nest: 'A scrape under somebody\'s car, usually', fact: 'The first Hawaiians brought red junglefowl in their canoes. On Kauaʻi there is a chicken for every parking space.',
    fly: 11, dive: 1, breath: 13, run: 6.6, call: [[600, 900, .14], [900, 1000, .1], [1000, 1250, .3], [1150, 700, .3]],
    look: { s: 1.2, neck: .2, leg: .42, back: '#c4621f', belly: '#2b2a33', head: '#f0a02e', wing: '#a8321f', tip: '#1f4f4a', tail: [1, .5], tailC: '#17504a', beak: ['stub', '#e8c06a', 0, .16], legC: '#e8b84a', collar: '#ffb52e', crest: ['mohawk', '#e5282c'], patch: [['#e5282c', 0, -.27, .12, .07, .13, .07], ['#ff5a4a', 0, .02, .1, .24, .13, .16]], wingS: [.95, .5] } },
  zebradove: { name: 'Zebra dove', latin: 'Geopelia striata', cost: 20, hi: 1, likes: ['seed'], eggs: ['#ffffff', 2], nest: 'Five twigs and a lot of trust', fact: 'It walks right between your feet and never seems to worry.',
    fly: 13, dive: 1, breath: 13, call: [[1000, 900, .1], [1000, 900, .06], [1000, 900, .06], [1000, 850, .06], [950, 800, .14]],
    look: { s: .82, neck: 0, leg: .18, back: '#a08a74', belly: '#e8bfa8', head: '#a9b4c4', wing: '#8d7864', tip: '#5b4a40', tail: [.68, .26], tailC: '#6a5848', beak: ['cone', '#9aa6b8', 0, .16], legC: '#c98a8a', ring: '#9fd0ea', headS: .86, marks: [[-1, .13], [-1, .02], [1, .13], [1, .02]].map(([k, y]) => ['#4a3a34', k * .3, y, .26, .03, .02, .13]), wingS: [.95, .46] } },
  myna: { name: 'Common myna', latin: 'Acridotheres tristis', cost: 25, hi: 1, likes: ['bug', 'berry'], eggs: ['#9fd8dc', 5], nest: 'Any hole, stuffed with straw, feathers and wrappers', fact: 'Mynas hold loud meetings at sunset, and nobody has ever seen the minutes.',
    fly: 14, dive: 1, breath: 12, run: 6, call: [[800, 1400, .1], [1600, 700, .12], [2200, 2100, .06], [600, 900, .14]],
    look: { s: .98, neck: 0, leg: .34, back: '#7a4f34', belly: '#a06a48', head: '#1f1c22', wing: '#5e3c28', tip: '#ffffff', tail: [.45, .36], tailC: '#1f1c22', beak: ['cone', '#ffcf2e', 0, .22], legC: '#ffc92e', collar: '#26222a', patch: [['#ffcf2e', .16, .03, .06, .08, .06, .12], ['#ffcf2e', -.16, .03, .06, .08, .06, .12]], wingS: [1.05, .48] } },
  redcrest: { name: 'Red-crested cardinal', latin: 'Paroaria coronata', cost: 35, hi: 1, likes: ['seed', 'berry'], eggs: ['#dfe6cf', 3], nest: 'A light cup of roots and grass', fact: 'It came to Oʻahu from South America around 1928. It is really a tanager, dressed as a cardinal.',
    fly: 14, dive: 1, breath: 12, call: [[2200, 2600, .12], [2600, 2000, .14], [2200, 2500, .12]],
    look: { s: .92, neck: 0, leg: .28, back: '#8d95a2', belly: '#ffffff', head: '#e8282c', wing: '#6d7583', tip: '#3a3f4a', tail: [.6, .32], tailC: '#3f4450', beak: ['stub', '#e8d9c4', 0, .18], legC: '#3a3a44', crest: ['spike', '#f0302c'], collar: '#ffffff', wingS: [1, .48] } },
  javasparrow: { name: 'Java sparrow', latin: 'Padda oryzivora', cost: 35, hi: 1, likes: ['seed'], eggs: ['#ffffff', 5], nest: 'A ball of grass under the eaves', fact: 'Always looks freshly ironed.',
    fly: 13, dive: 1, breath: 12, call: [[2700, 2700, .06], [2300, 2300, .06], [3100, 3100, .08]],
    look: { s: .82, neck: 0, leg: .22, back: '#97a3b8', belly: '#d9b0b0', head: '#17151b', wing: '#8793a9', tip: '#3a3f4e', tail: [.42, .3], tailC: '#1b1a20', beak: ['stub', '#ff5f7a', 0, .24], legC: '#ff9aa8', ring: '#ff5f7a', patch: [['#ffffff', .13, -.05, .05, .14, .13, .15], ['#ffffff', -.13, -.05, .05, .14, .13, .15]], wingS: [.9, .46] } },
  waxbill: { name: 'Common waxbill', latin: 'Estrilda astrild', npc: 1, hi: 1, likes: ['seed'], eggs: ['#ffffff', 5], nest: 'A ball of grass with a little false nest on top', fact: 'Travels in crowds of a hundred that all turn at once.',
    fly: 14, dive: 1, breath: 11, call: [[3600, 3000, .05], [3600, 3000, .05], [3200, 3700, .09]],
    look: { s: .58, neck: 0, leg: .2, back: '#a08872', belly: '#e8c8b4', head: '#97836f', wing: '#8a7360', tip: '#5b4a3e', tail: [.6, .22], tailC: '#4a3a32', beak: ['stub', '#f0322c', 0, .17], legC: '#2b272d', patch: [['#f0322c', 0, .03, .06, .25, .06, .2]], wingS: [.8, .42] } },
  auku: { name: 'ʻAukuʻu', latin: 'Nycticorax nycticorax', npc: 1, hi: 1, likes: ['fish'], eggs: ['#a9d0c4', 3], nest: 'A platform of sticks above a pond', fact: 'The black-crowned night heron. It stands so still that you think it is a statue, and so do the fish.',
    fly: 13, dive: 1, breath: 13, call: [[340, 260, .24]],
    look: { s: 1.35, neck: .1, leg: .5, back: '#2f3a52', belly: '#e9edf2', head: '#26304a', wing: '#9aa6b8', tip: '#7f8ba0', tail: [.3, .34], tailC: '#9aa6b8', beak: ['cone', '#1f1d26', 0, .42], legC: '#e8c84a', ring: '#e5303c', headS: 1.05, patch: [['#e9edf2', 0, -.09, .08, .22, .16, .2]], wingS: [1.25, .56] } },
  kalij: { name: 'Kalij pheasant', latin: 'Lophura leucomelanos', npc: 1, hi: 1, likes: ['berry', 'seed'], eggs: ['#e8d4b4', 8], nest: 'Leaves pushed into a pile under a log', fact: 'Strolls through Big Island coffee farms as if it owned them.',
    fly: 11, dive: 1, breath: 12, call: [[500, 600, .1], [500, 600, .1], [700, 500, .16]],
    look: { s: 1.25, neck: .12, leg: .38, back: '#26263a', belly: '#d9dce4', head: '#1f1f30', wing: '#2b2c46', tip: '#17172a', tail: [1.05, .34], tailC: '#22223a', beak: ['stub', '#d9d4b8', 0, .15], legC: '#8a8f9c', crest: ['plume', '#26263a'], patch: [['#e5303c', .15, .02, .07, .1, .11, .12], ['#e5303c', -.15, .02, .07, .1, .11, .12]], wingS: [1, .5] } },
  uau: { name: 'ʻUaʻu', latin: 'Pterodroma sandwichensis', npc: 1, hi: 1, likes: ['fish'], eggs: ['#ffffff', 1], nest: 'A long burrow high on Haleakalā', fact: 'The Hawaiian petrel comes home only in the dark, and calls out its own name.',
    fly: 17, dive: 1, breath: 14, call: [[300, 420, .3], [420, 300, .36]],
    look: { s: 1.05, neck: 0, leg: .14, back: '#3a3a44', belly: '#ffffff', head: '#2f2f3a', wing: '#33333e', tip: '#1f1f28', tail: [.45, .3], tailC: '#2f2f3a', beak: ['hook', '#1b1a22', 0, .15], legC: '#e8b8c0', web: 1, patch: [['#ffffff', 0, -.06, .13, .2, .15, .17]], wingS: [1.6, .4] } },
  booby: { name: 'ʻĀ', latin: 'Sula leucogaster', npc: 1, hi: 1, likes: ['fish'], eggs: ['#e3ece8', 2], nest: 'A few sticks on a sea cliff', fact: 'The brown booby. It dives like an arrow and surfs the wind in front of boats.',
    fly: 16, dive: 3, breath: 22, call: [[260, 240, .16], [220, 200, .2]],
    look: { s: 1.3, neck: .12, leg: .2, back: '#5b4236', belly: '#ffffff', head: '#5b4236', wing: '#4f382d', tip: '#33241e', tail: [.65, .24], tailC: '#4a342a', beak: ['dagger', '#9fd0c8', 0, .42], legC: '#c9d86a', web: 1, chest: '#5b4236', ring: '#f0e27a', wingS: [1.7, .44] } },
  oo: { name: 'Kauaʻi ʻŌʻō', latin: 'Moho braccatus', cost: 1, story: 1, saga: 1, hi: 1, likes: ['nectar', 'bug'], eggs: ['#f3e2d6', 2], nest: 'Hidden in the hollow of an old ʻōhiʻa', fact: 'The last one was heard in 1987, singing his half of a song and waiting for the other half. Here, somebody answers.',
    fly: 16, dive: 1, breath: 14, call: [[900, 1300, .22], [1300, 1300, .2], [1750, 1300, .24], [980, 980, .3]],
    look: { s: .92, neck: .02, leg: .26, back: '#2b272d', belly: '#4a3a36', head: '#17151a', wing: '#231f26', tip: '#15131a', tail: [1.05, .2], tailC: '#1b1820', beak: ['needle', '#1b1a20', 0, .38], legC: '#ffcf2e', ring: '#fff0b0', chest: '#2f2a30', patch: [['#d9d4d0', 0, -.16, .1, .12, .07, .13]], marks: [['#ffd22e', .16, -.26, .02, .07, .1, .1], ['#ffd22e', -.16, -.26, .02, .07, .1, .1]], wingS: [1.05, .48] } },
};

// Neighbors. Talking to them goes through the same page as everybody else; hi marks them as islanders.
const P = (id, name, sp, [x, z], likes, style, lines, o) => ({ id, name, sp, at: [x, z, ...(o?.y != null ? [o.y] : [])], far: 1, hi: 1, likes, style, lines, ...o });
export const HI_FOLK = [
  P('molihome', 'Captain Mōlī', 'moli', [-6, 111], 'fish', { hat: 'captain' }, ['Flight to Hawaiʻi, leaving whenever you are ready!', 'I have flown further than the moon and back. Slowly. With snacks. My sister takes you home again.', 'In the air I am a poem. On landing I am a sack of potatoes.'], { hi: 0 }),
  P('moli', 'Captain Kaulana', 'moli', at(-44, 92), 'fish', { hat: 'captain' }, ['Aloha, and welcome to Oʻahu! Please check that you have both wings.', 'The big shopping center is just east of here, along the water. Past it is Waikīkī.', 'Fly over the mountains to the windy side and you are in Kāneʻohe.', 'Four big islands and a small one. I land badly on all of them.']),
  // The towers of Waikīkī, each at the desk downstairs
  P('nani', 'Aunty Nani', 'redcrest', at(41.8, 72.1), 'berry', { lei: 'plumeria' }, ['Little Palm! The smallest tower in Waikīkī, and the only one with vegetables on it.', 'I water the roof garden at six. If it rains on your balcony, that was me.', 'Everybody starts with a small nest, love.'], { y: 3.6 }),
  P('mahina', 'Mahina', 'auku', at(55.8, 72.1), 'fish', {}, ['I do the night shift. I also do the day shift. I just stand here.', 'People think I am a statue. One of them hung a coat on me.', 'Every evening the whole house turns orange. Then we all say nothing for ten minutes.'], { y: 3 }),
  P('keoni', 'Keoni', 'javasparrow', at(32.8, 85.1), 'seed', { hat: 'captain' }, ['Welcome to the Sand Dollar. Please shake off your feet. Both of them.', 'I iron my own feathers. It shows, I hope.', 'The laundry on the roof belongs to the seventh floor. We do not have a seventh floor.'], { y: 3 }),
  P('ikaika', 'Ikaika', 'kolea', at(69.8, 72.1), 'bug', {}, ['Kiʻekiʻe means tall. We thought about it for a long time.', 'In summer I live in Alaska. Three days of flying, no stops, and then nobody there has an elevator.', 'The pool is on the roof. Please do not dive into it from the clouds. That is what I have to say. I did not say it loudly.'], { y: 3.5 }),
  // Kāneʻohe
  P('kai', 'Kai', 'aeo', at(30, -76), 'bug', {}, ['A fishpond is a wall, a door and a lot of patience.', 'Fresh water from the stream, salt water from the bay. Mix them and the limu grows. The fish come for the limu.', 'Small fish swim in through the gate. They eat, they get big, and then they do not fit out again. Clever, right? People here worked that out hundreds of years ago.', 'This wall is more than a mile long in real life. Rock by rock, hand to hand.']),
  P('mele', 'Aunty Mele', 'iiwi', at(0, 0), 'nectar', { lei: 'maile' }, ['Hohonu means deep. Deep water, deep story. Same thing.', 'I do not print a story until I have heard it from somebody who grew up with it.', 'If you wear a story, somebody will ask you about it. Then you have to know the answer. That is the whole idea.', 'Many hands, many teachers. Not all knowledge comes from one school.'], { in: 'hohonu', spot: [0, -4] }),
  P('pua', 'Pua', 'elepaio', at(0, 0), 'bug', { hat: 'glasses' }, ['I cut the stamps. Bamboo only has one good side. Like me, in photos.', 'Aunty says one crooked line is fine. Forty crooked lines is a style.', 'We dye on sunny days and fold on rainy days. Mostly we fold.'], { in: 'hohonu', spot: [5.2, -2.4] }),
  P('loe', 'Little Loʻe', 'whitetern', at(80, -99), 'fish', {}, ['This little island is Moku o Loʻe. I am named after it. Or it is named after me. I forget.', 'Four of them grew up here: three brothers and a sister. Everybody around the bay knows that story.', 'The sandbar over there is only wet up to your knees. At least to my knees.']),
  // Mānoa
  P('kimo', 'Uncle Kimo', 'pueo', at(0, 0), 'bug', { hat: 'glasses' }, ['It is not raining. It is Mānoa.', 'Sit. Drink something hot. The rain will stop, and then it will start again.', 'There are so many names for rain here. The one in this valley is called Tuahine.', 'Kōnane is simple. You jump until you cannot jump. So is life.'], { in: 'rainhouse', spot: [0, -3.6] }),
  P('liliko', 'Lilikoʻi', 'amakihi', at(20, 34), 'nectar', { hat: 'straw' }, ['Everything grows here. I dropped a spoon once and now I have a spoon tree. That is a joke.', 'The falls are at the end of the valley. Take the path, or do not, you have wings.', 'My grandmother lived high up on the ridge. I like it down here with the ginger.']),
  // Waikīkī and Ala Manu
  P('lani', 'Lani', 'whitetern', at(70, 88), 'fish', {}, ['I laid my egg on this branch. No nest. It is fine. It is always fine.', 'In 1961 people counted one pair of us in the whole city. Now there are thousands. We like it here.', 'Sailors used to watch us at dusk. We always fly home to land.']),
  P('nalu', 'Nalu', 'booby', at(66, 110), 'fish', { hat: 'glasses' }, ['Lean back on the way out, lean in on the way down. That is the whole lesson.', 'The best surfer is the one having the most fun. Also me.', 'Waikīkī was where the chiefs surfed. Same waves! Well. New water.'], {}),
  P('kolohe', 'Kolohe', 'myna', at(42, 106), 'berry', { hat: 'straw' }, ['Snowcap Shave Ice! The line is long because it is good. Also because I am slow.', 'It is shave ice, not shaved ice. If you say shaved, I charge you double.', 'I have a meeting at sunset. I cannot tell you what about.']),
  P('rose', 'Tūtū Rose', 'zebradove', at(80, 104), 'petal', { lei: 'plumeria' }, ['One flower at a time, love. That is how you make a lei, and also how you make a friend.', 'You never throw a lei in the bin. You give it back to the earth, or hang it on a tree.', 'Each island has its own lei. Oʻahu is ʻilima, as gold as the sun.']),
  P('margaux', 'Margaux', 'javasparrow', at(0, 0), 'petal', { top: 'edit.4' }, ['Welcome to Plumaria. We have it in Oat, Fog, Bone and Oatier.', 'It is not beige. It is Warm Pebble.', 'Hangers face right. Always right. I will know.', 'Pants? Nobody has ever asked for pants. You are a bird.'], { in: 'plumaria', spot: [-7.6, 2.4], hi: 1 }),
  P('kit', 'Kit', 'redcrest', at(0, 0), 'seed', { top: 'aloha.0' }, ['First week? Smile, breathe, and never say "it is not my section".', 'I once folded one shirt forty times in a day. The same shirt.', 'If they say "just looking", they are lying. Everybody wants something.'], { in: 'plumaria', spot: [7.6, -1.4] }),
  P('bo', 'Bo', 'waxbill', at(0, 0), 'seed', { hat: 'beanie' }, ['I live in the stockroom. Not officially.', 'Cuts on the left, coats on the right, mystery box in the middle. Nobody opens the mystery box.', 'Four hundred sweaters came in today. It is thirty degrees outside.'], { in: 'plumaria', spot: [-8.4, -8.6] }),
  P('momi', 'Auntie Momi', 'zebradove', at(4, 100), 'seed', { hat: 'glasses' }, ['Information desk, how can I help? The bathrooms are where they always were.', 'Plumaria is upstairs on the left if you are fancy. Food court is on the right if you are honest.', 'This all used to be ponds. Ten fishponds, my grandmother said. That is why the koi feel at home.']),
  P('heron', 'Officer ʻAukuʻu', 'auku', at(16, 90), 'fish', { hat: 'captain' }, ['No fishing in the koi pond. I am only looking at them. For safety.', 'I have not moved since Tuesday.', 'Somebody has been running on the escalator. I will find them. Slowly.']),
  P('hula', 'Kaʻena', 'moli', at(-112, -50), 'fish', {}, ['We dance here every winter. Bow, clap, point at the sky, moo.', 'It takes us years to learn the whole dance. Then we dance it with one partner, forever.', 'My mother is older than most grandmothers and she still lands on her face.']),
  P('pali', 'Makani', 'kolea', at(26, -33), 'bug', { hat: 'scarf' }, ['I flew here from Alaska. Three days, no stopping, no snacks. Then I found this lawn.', 'Feel that wind? It hits the cliff and has nowhere to go but up. So lean out, and go up with it.', 'I am very black and gold right now. In winter I am mostly beige. Do not tell Plumaria.']),
  // Maui
  P('noelani', 'Noelani', 'nene', maui(26, 24), 'berry', {}, ['Shh. The sun is asleep in there. Well, that is what I tell the little ones.', 'We nearly ran out of nēnē once. Thirty of us in the whole world. Look at us now!', 'Silverswords take fifty years to bloom, and they only do it once. Do not step on one.']),
  P('kohola', 'Captain Pōhaku', 'kolea', maui(-64, 32), 'fish', { hat: 'captain' }, ['Whales! Every winter they come all the way from Alaska, like me. They take longer. They have luggage.', 'We count them, so that we know how they are doing. Good ears, good eyes, no guessing.', 'The mothers do not eat here at all. They just sing, and wait.']),
  P('hana', 'Hāna', 'apapane', maui(76, 26), 'nectar', {}, ['Everybody rushes to Hāna. The road IS Hāna.', 'Seven little waterfalls on the way. Some people see two, because they are looking at a map.', 'There is good coconut fiber lying on my beach. It makes strong rope.']),
  P('uau', 'Ka Pō', 'uau', maui(44, -2), 'fish', {}, ['ʻUaʻu! ʻUaʻu! Sorry. I just say my name sometimes.', 'I come home only when it is dark. I find my burrow by smell. It is not a good smell.']),
  // The Big Island
  P('loea', 'Loea', 'alala', big(20, 48), 'berry', {}, ['Two sisters-in-law, in a way. Fire over here. Snow over there. They have been arguing for a long time, and that is why the island is so interesting.', 'My kind lived only in this forest. Then only in cages, with kind people. Now we are learning the forest again. My teacher was a speaker in a tree.', 'New land does not ask you if you are ready.']),
  P('lehua', 'Lehua', 'apapane', big(62, 14), 'nectar', { lei: 'lehua' }, ['Please do not pick that flower. It will rain on both of us.', 'ʻŌhiʻa is the first tree to grow on new lava. Out of a crack! With nothing!', 'He is the tree, and she is the flower. They wanted to stay together.']),
  P('koa', 'Koa', 'io', big(-52, -66), 'fish', {}, ['From up here I see everything. Your left shoe is untied. You have no shoes. Hm.', 'There is a sea cave below this cliff. Sharks sleep in it. A clever boy called Punia knew that.']),
  P('joe', 'Old Kalani', 'kalij', big(-80, 4), 'berry', { hat: 'straw' }, ['Red ones only. Green ones are liars.', 'Coffee grows best on the side of a volcano, with a bit of cloud after lunch. So do I.', 'First crack sounds like popcorn. Second crack sounds like money burning.']),
  P('hilo', 'Aunty Hau', 'zebradove', big(84, -4), 'seed', { hat: 'flowers' }, ['Hilo side is the wet side. That is why everything is so green, and why everything is a little bit moldy.', 'Fresh from the market! Well, I am from the market. The fruit is from the garden.']),
  // Kauaʻi
  P('red', 'Big Red', 'moa', kauai(30, 62), 'seed', {}, ['COCK-A-DOODLE. Sorry. Reflex. It is four in the afternoon.', 'Do you know how many chickens are on this island? Neither do we. Nobody can hold still.', 'We do not cross the road. We ARE the road.']),
  P('ula', 'ʻUla', 'alae', kauai(14, -58), 'seed', { hat: 'straw' }, ['Kalo is family. Really! In the old story the first kalo plant is the big brother of all people. So you do not argue in front of it.', 'Mud up to the knees. Best feeling in the world.', 'My forehead? Long story. It has fire in it.']),
  P('leo', 'Leo', 'oo', kauai(-6, -14), 'nectar', {}, ['You came all the way up here? In this mud?', 'I sing my part, and I wait. Then I sing it again. It is a good song. It is just that it has two parts.', 'The fog here is so thick you can lean on it.'], { shyUntil: 'kapa6' }),
  P('nounou', 'Tita', 'myna', kauai(60, 2), 'bug', { hat: 'cowboy' }, ['See that ridge? That is a giant. He ate too much at his own party and lay down for a nap.', 'I sit on his nose. He has never complained.']),
  P('molokai', 'Uncle Ola', 'kolea', molo(4, 10), 'berry', { lei: 'kukui' }, ['No traffic lights on this island. There is nothing to stop for. So people stop anyway, and talk.', 'Those are the tallest sea cliffs in the world behind me. I just call it the wall.']),
];

// [id, name, x, z, y]
export const HI_PLACES = [
  ['runway', 'Mōlī\'s Runway', ...at(-52, 98)], ['alamanu', 'Ala Manu Center', ...at(6, 96)], ['waikiki', 'Waikīkī Beach', ...at(60, 110)], ['stones4', 'The Four Healers\' Stones', ...at(48, 103)], ['leahi', 'Lēʻahi', ...at(104, 82)], ['pinkhotel', 'The Pink Hotel', ...at(56, 92)],
  ['manoa', 'Mānoa Valley', ...at(30, 46)], ['manoafalls', 'Mānoa Falls', ...at(35, 5)], ['pali', 'The Windy Lookout', ...at(30, -30)], ['kaneohe', 'Kāneʻohe', ...at(62, -52)], ['heeia', 'Heʻeia Fishpond', ...at(47, -88)], ['sandbar', 'The Sandbar', ...at(104, -74)], ['coconut', 'Moku o Loʻe', ...at(84, -98)], ['temple8', 'The Red Temple', ...at(82, -24)],
  ['mokolii', 'Mokoliʻi', ...at(16, -160)], ['mokulua', 'Nā Mokulua', ...at(146, -46)], ['kaena', 'Albatross Point', ...at(-112, -50)], ['maze', 'Pineapple Maze', ...at(-46, 2)], ['northshore', 'Big Wave Beach', ...at(-50, -118)], ['peninsula', 'The Little Peninsula', ...at(30, 131)],
  ['haleakala', 'Haleakalā', ...maui(34, 12)], ['iao', 'The ʻĪao Needle', ...maui(-31, -4)], ['harborm', 'Whale Harbor', ...maui(-62, 28)], ['hanatown', 'Hāna', ...maui(78, 26)], ['molokini', 'Molokini', ...at(262, 132)], ['bamboo', 'The Bamboo Forest', ...maui(60, 34)],
  ['kilauea', 'Kīlauea', ...big(42, 36)], ['maunakea', 'Maunakea', ...big(2, -40)], ['kona', 'Kona Coffee Farm', ...big(-84, 8)], ['hilotown', 'Hilo', ...big(88, -10)], ['rainbowf', 'Rainbow Falls', ...big(78, -34)], ['blacksand', 'Black Sand Beach', ...big(66, 86)], ['kohala', 'The Shark Cave', ...big(-62, -92)], ['lavatube', 'The Lava Tube', ...big(62, 26)],
  ['hanalei', 'Hanalei Bay', ...kauai(14, -72)], ['napali', 'Nā Pali Cliffs', ...kauai(-52, -46)], ['waimea', 'Waimea Canyon', ...kauai(-33, 34)], ['swamp', 'The Cloud Swamp', ...kauai(-4, -8)], ['giant', 'The Sleeping Giant', ...kauai(64, -13)], ['alekoko', 'ʻAlekoko', ...kauai(58, 40)], ['kukui', 'Kukui Grove, Molokaʻi', ...molo(0, 6)], ['kieki', 'Kiʻekiʻe Tower', ...at(77, 78), 32.3],
];
// [x, z, height above the ground (or the height itself, with 1)]
export const HI_GOLD = [
  [...at(104, 66), 2], [...at(35, 1), 6], [...at(16, -160), 2], [...at(104, -74), -1.6], [...at(-46, 2), 1], [...at(8, -30), 3], [...at(-104, -20), 3], [...at(56, 92), 21], [...at(30, 134), 1], [...at(84, -102), 2], [...at(58, 128), 4, 1], [...at(-30, 120), 1], [...at(146, -46), 2],
  [...maui(34, 12), 2], [...maui(-31, -4), 3], [...at(262, 132), 2], [...maui(60, 34), 9], [...maui(10, -60), 2], [...big(2, -40), 4], [...big(-16, 26), 2], [...big(42, 36), 14], [...big(66, 86), 1.4], [...big(-62, -74), 3], [...big(-100, 30), 2],
  [...kauai(-4, -8), 2], [...kauai(-30, 50), 2], [...kauai(-50, -44), 3], [...kauai(64, -13), 2.4], [...kauai(14, -82), -2, 1], [...molo(0, -14), 3],
];
export const HI_CHESTS = [at(118, 90), at(-60, -96), at(14, -116), at(-50, 6), maui(41, 18), maui(-20, -66), big(-30, 66), big(46, 30), kauai(-28, 62), kauai(70, 14), molo(-12, 12)];

export const HI_FISH = [
  ['humu', 'Humuhumunukunukuāpuaʻa', 'oahu', 3, 'd', 15, 30, 14, '#e8c98a', '#26232c', 'The state fish. Its name is nearly as long as it is.'],
  ['moi', 'Moi', 'oahu', 2, '', 20, 45, 8, '#c9d0d8', '#f2f4f6', 'Once only chiefs were allowed to eat it.'],
  ['amaama', 'ʻAmaʻama', 'oahu', 1, '', 15, 50, 5, '#9aa8b0', '#e9eef0', 'Mullet. The fish of the fishponds.'],
  ['manini', 'Manini', 'oahu', 1, 'd', 10, 20, 4, '#dfe6b0', '#5a5a44', 'Wears stripes, like a tiny convict.'],
  ['uhu', 'Uhu', 'maui', 3, 'd', 30, 70, 14, '#2fc0b0', '#ff8fb0', 'Parrotfish. It chews coral and makes beach sand.'],
  ['akule', 'Akule', 'maui', 1, 'n', 15, 30, 5, '#8fb0c4', '#f0e8a0', 'Big eyes, big schools.'],
  ['ono', 'Ono', 'maui', 4, 'd', 90, 200, 24, '#4f86c4', '#dfe8f0', 'Ono also means delicious. That is not lucky for the ono.'],
  ['kumu', 'Kūmū', 'bigisle', 3, '', 20, 40, 14, '#e8505a', '#ffd0c8', 'Kumu with a short u means teacher.'],
  ['ahi', 'ʻAhi', 'bigisle', 4, '', 80, 200, 26, '#2f4f8a', '#ffd84d', 'The word also means fire, for the smoke off the fishing lines.'],
  ['opihi', 'ʻOpihi', 'bigisle', 3, '', 3, 8, 15, '#6a5a54', '#d9c8a8', 'Not a fish. It holds on to the rock harder than you can pull.'],
  ['oopu', 'ʻOʻopu', 'kauai', 3, '', 8, 30, 16, '#6a5a3a', '#c9b88a', 'Climbs up waterfalls with a sucker on its belly.'],
  ['ulua', 'Ulua', 'kauai', 5, 'n', 80, 170, 38, '#9fa8b0', '#e8ecee', 'It pulls back.'],
  ['coela', 'Hāpuʻu', 'kauai', 2, 'd', 30, 90, 9, '#8a5a44', '#e8d0b8', 'A sea bass with the same name as a tree fern.'],
  ['mano', 'Tiny lost shark', 'hisea', 5, 'n', 60, 110, 40, '#7a8a9c', '#f2f5f7', 'You said sorry and put it back. It waved.'],
  ['opelu', 'ʻŌpelu', 'hisea', 1, '', 20, 40, 5, '#4f7fa8', '#e8f0f4', 'Fishers in Kona still feed whole schools by hand.'],
].map(([id, name, at, rare, when, lo, hi, v, c, d, note]) => ({ id, name, at, rare, when, lo, hi, v, c, d, note, isle: 1 }));
export const HI_BUGS = [
  ['kameha', 'Kamehameha butterfly', 'oahu', 3, 'd', 1, 14, '#ff6a3a', '#2b2226', 'The state insect. Its caterpillars eat māmaki leaves.'],
  ['bluehi', 'Hawaiian blue', 'oahu', 2, 'd', 1, 8, '#7fb0f0', '#6fae5a', 'Blue on top, green underneath, and very small.'],
  ['jumpy', 'Happy-face spider', 'maui', 4, '', 0, 20, '#ffe04a', '#e5303c', 'It really does have a smile on its back.'],
  ['bignose', 'Yellow-faced bee', 'maui', 3, 'd', 1, 13, '#2b2733', '#ffd84d', 'The only bee that was here before people.'],
  ['wekiu', 'Wēkiu bug', 'bigisle', 5, '', 0, 30, '#3a2f2b', '#7a5a44', 'Lives on the snowy top of Maunakea. It has antifreeze in its blood.'],
  ['lavacricket', 'Lava cricket', 'bigisle', 3, 'n', 0, 15, '#2b2628', '#5a4e52', 'First to move in after an eruption. Before the plants, even.'],
  ['damsel', 'Pinao ʻula', 'kauai', 3, 'd', 1, 13, '#e5405a', '#2b2733', 'A damselfly with babies that live in wet leaves.'],
  ['wolfie', 'Blind cave spider', 'kauai', 5, 'n', 0, 32, '#c98a5a', '#e8c8a0', 'A big-eyed spider family. This one has no eyes at all.'],
  ['gecko', 'Moʻo', '', 1, '', 0, 4, '#9fd06a', '#e8f0a0', 'A gecko. A moʻo in the old stories is much, much bigger.'],
].map(([id, name, at, rare, when, fly, v, c, d, note]) => ({ id, name, at, rare, when, fly, v, c, d, note, isle: 1 }));
export const HI_SHELLS = [
  ['puka', 'Puka shell', 1, '#fbf4e6', 'Puka means hole. The sea makes them, not people.'], ['kupee', 'Kūpeʻe', 2, '#3f3a40', 'Comes out at night. Good for bracelets.'], ['sunrise', 'Sunrise shell', 5, '#ffb45a', 'Only found here. Keep it, or give it to somebody you love.'], ['niihau', 'Niʻihau shell', 4, '#e8a0b0', 'As small as a grain of rice. One lei takes months.'],
].map(([id, name, rare, c, note]) => ({ id, name, rare, c, note, isle: 1 }));

// Rooms. at is where the room floats: right above its island, so that you stay in the same sea.
const R = (i, o) => ({ ...o, at: [HX - 200 + i * 60, 0], hi: 1 });
export const HI_ROOMS = [
  R(0, { id: 'plumaria', name: 'Plumaria', door: [...at(-3, 91.2), 0, 1], w: 11, d: 11, h: 6.8, fine: 1, wall: '#fffdf9', wall2: '#ffffff', floor: '#f7ebe0', spots: [['till', 'Pay for your clothes', 6.4, 5.6], ['shift', 'Work a shift', -7.4, 4.4]] }),
  R(1, { id: 'hohonu', name: 'Hohonu Studio', door: [...at(56, -46.4), 0, -1], w: 7.4, d: 7, h: 6, wall: '#2f5a5f', wall2: '#1f3f44', floor: '#b98a5c', spots: [['hoshop', 'Look at the story prints', -4.6, .6], ['stampbench', 'The stamping table', 2.4, -.2]] }),
  R(2, { id: 'rainhouse', name: 'The Rain House', door: [...at(38, 44), -1, 0], w: 6.6, d: 6.6, h: 5.6, wall: '#c9d8c0', wall2: '#5f7f5a', floor: '#a9784a', spots: [['konane', 'Play kōnane', -2.6, .4], ['raintea', 'Drink māmaki tea', 3.4, -.6]] }),
  R(3, { id: 'pinklobby', name: 'The Pink Hotel', door: [...at(56, 97.6), 0, 1], w: 8, d: 7, h: 7.4, wall: '#ffc2cc', wall2: '#f08fa6', floor: '#f4e6dc', spots: [['uke', 'Play the ʻukulele', -4, -1.8], ['bellhop', 'The bell desk', 3.8, -2.6]] }),
  R(4, { id: 'foodhall', name: 'Ala Manu Food Court', door: [...at(17, 91.2), 0, 1], w: 9, d: 7.4, h: 6, wall: '#fff2d9', wall2: '#ff9f6a', floor: '#cfe0dc', spots: [['eats', 'Order something', 0, -3.4]] }),
  R(5, { id: 'tube', name: 'The Lava Tube', door: [...big(62, 24), 0, 1], round: 0, w: 5.4, d: 12, h: 5.6, wall: '#4a3f46', wall2: '#2f282e', floor: '#3a3238', dark: 1, spots: [['tubeend', 'Look at the far wall', 0, -10]] }),
  R(6, { id: 'coffee', name: 'The Coffee Mill', door: [...big(-76, 0), -1, 0], w: 7, d: 6.4, h: 5.8, wall: '#e0c8a4', wall2: '#7a5236', floor: '#8d6242', spots: [['roast', 'Roast coffee', 0, -2.6]] }),
  R(7, { id: 'seacave', name: 'The Wet Cave', door: [...kauai(-10, -78), 0, -1], round: 1, w: 7.6, d: 7.6, h: 6.4, wall: '#4f7a78', wall2: '#2f5458', floor: '#7f9a90', dark: 1, spots: [['cavepool', 'Look in the pool', 0, -1.4]] }),
];
export const HI_HATS = [['shortboard', 'Surfer shades', 0], ['ilimahat', 'Lauhala hat', 0], ['suncrown', 'Sun crown', 0], ['lehuacrown', 'Lehua crown', 0], ['mokicrown', 'Fern crown', 0]];
export const HI_RECIPES = [['longboard', 'Longboard'], ['whaletub', 'Whale bath'], ['lavalamp', 'Lava lamp'], ['kaloplant', 'Kalo in a pot'], ['ukulele', 'ʻUkulele stand'], ['suitcase', 'The well-traveled suitcase'], ['naupakav', 'Naupaka in a vase'], ['sharkrug', 'Shark rug'], ['firepot', 'Kahoe\'s cooking pot'], ['mannequin', 'Your own mannequin'], ['lowsofa', 'Low sofa', 120], ['swingchair', 'Hanging wicker chair', 90], ['monstera', 'Giant monstera', 45], ['cushions', 'Pile of cushions', 40], ['barcart', 'Juice cart', 70], ['neon', 'Neon aloha sign', 110], ['record', 'Record player', 85], ['daybed', 'Balcony daybed', 130], ['discoball', 'Disco ball', 160], ['waverug', 'Wave rug', 50]].map(([id, name, buy]) => ({ id, kind: 'home', name, in: {}, prize: 1, hi: 1, ...(buy ? { buy } : {}) }));
export const HI_PERKS = { kolohe: 'Your tips at Snowcap are doubled', rose: 'Your lei always sell for half as much again', margaux: 'Everything at Plumaria costs a fifth less', kai: 'The fishpond pays half as much again', joe: 'Your coffee sells for half as much again', nalu: 'You keep your balance much better on a wave' };
export const hiGround = (x, z) => Math.max(0, hiHeight(x, z));
