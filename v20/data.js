import { INDOOR_FOLK, NEW_PROJECTS, ROOMS, ROOM_Y } from './more.js';
// Everything you might want to tweak: birds, food, stones, jobs, styles, townsfolk.

// look: s size, neck, leg, beak [type, colour, second colour, length], crest [type, colour],
//       tail [length, spread], wing [span, chord], patch: ellipsoids painted on the head [colour, x,y,z, sx,sy,sz]
export const SPECIES = {
  robin: { name: 'American robin', latin: 'Turdus migratorius', likes: ['worm', 'berry'], eggs: ['#73cbd6', 4],
    nest: 'A neat cup of grass and twigs, plastered inside with mud', fact: 'Its eggs are so famously blue that a color is named after them.',
    fly: 14, dive: 1, breath: 14, call: [[2300, 2900, .12], [2700, 2100, .14], [2300, 3000, .12], [2600, 2000, .16]],
    look: { s: 1, neck: 0, leg: .3, back: '#5d5a5c', belly: '#e0662b', head: '#38353a', wing: '#55525a', tip: '#3a383f', tail: [.62, .5], tailC: '#38353b', beak: ['cone', '#f2b632', 0, .24], legC: '#8a5a3a', ring: '#ffffff', wingS: [1.05, .5] } },
  cardinal: { name: 'Northern cardinal', latin: 'Cardinalis cardinalis', likes: ['seed', 'berry'], eggs: ['#dfe5dc', 3],
    nest: 'An open cup woven from twigs and bark, tucked in thick bushes', fact: 'Both parents sing, and pairs often share song phrases.',
    fly: 14, dive: 1, breath: 14, call: [[3600, 1900, .26], [3600, 1900, .26], [2000, 2700, .1], [2000, 2700, .1]],
    look: { s: 1, neck: 0, leg: .28, back: '#c92a2e', belly: '#e23b38', head: '#db3032', wing: '#a82028', tip: '#7f1a24', tail: [.8, .35], tailC: '#a5202a', beak: ['stub', '#f28a3a', 0, .22], legC: '#7a3b32', crest: ['spike', '#db3032'], patch: [['#231a1e', 0, -.05, .17, .17, .17, .12]], wingS: [1, .48] } },
  bluejay: { name: 'Blue jay', latin: 'Cyanocitta cristata', likes: ['seed', 'bug'], eggs: ['#b9c8a6', 4],
    nest: 'A sturdy cup of twigs, often held together with mud', fact: 'It hides acorns for winter, and the forgotten ones grow into oak trees.',
    fly: 15, dive: 1, breath: 14, call: [[2900, 2200, .22], [2900, 2100, .24]],
    look: { s: 1.05, neck: 0, leg: .3, back: '#4a86d8', belly: '#e9edf2', head: '#4d8ade', wing: '#2f69c4', tip: '#e8f0fb', tail: [.85, .4], tailC: '#2b62bd', beak: ['cone', '#26262c', 0, .28], legC: '#33333a', crest: ['spike', '#3f7bd2'], patch: [['#f0f3f7', 0, -.07, .08, .25, .2, .22], ['#1f2430', 0, -.2, .05, .23, .06, .22]], wingS: [1.1, .5] } },
  chickadee: { name: 'Black-capped chickadee', latin: 'Poecile atricapillus', likes: ['seed', 'bug'], eggs: ['#f4ece4', 5],
    nest: 'A hole dug in soft old wood, lined with moss and fur', fact: 'It can remember thousands of places where it has hidden food.',
    fly: 13, dive: 1, breath: 12, call: [[3900, 3900, .2], [3300, 3300, .28]],
    look: { s: .78, neck: -.06, leg: .24, back: '#8d9196', belly: '#efe0cc', head: '#1d1c21', wing: '#73777f', tip: '#c9ced6', tail: [.62, .3], tailC: '#5f636b', beak: ['cone', '#1c1c20', 0, .14], legC: '#4b5563', headS: 1.12, patch: [['#fbfaf6', .1, -.05, .06, .2, .13, .2], ['#fbfaf6', -.1, -.05, .06, .2, .13, .2]], wingS: [.9, .46] } },
  hummingbird: { name: 'Ruby-throated hummingbird', latin: 'Archilochus colubris', likes: ['nectar', 'bug'], eggs: ['#ffffff', 2],
    nest: 'A walnut-sized cup of plant fluff and spider silk that stretches', fact: 'Its wings beat about 50 times every second, and it can fly backwards.',
    fly: 17, dive: 1, breath: 8, hover: 1, call: [[5200, 4700, .05], [5400, 4600, .05], [5200, 4700, .05], [5500, 4700, .05]],
    look: { s: .62, neck: 0, leg: .12, back: '#2fa36b', belly: '#eef0ea', head: '#2b9a66', wing: '#4d5a5e', tip: '#38434a', tail: [.5, .35], tailC: '#2a4e4a', beak: ['needle', '#1d1d22', 0, .62], legC: '#222222', patch: [['#d81e4e', 0, -.13, .07, .21, .14, .2]], wingS: [.95, .3] } },
  kingfisher: { name: 'Common kingfisher', latin: 'Alcedo atthis', likes: ['fish'], eggs: ['#ffffff', 5],
    nest: 'A chamber at the end of a tunnel dug into a riverbank', fact: 'It plunges head first and shuts a clear eyelid over each eye underwater.',
    fly: 16, dive: 2, breath: 24, call: [[5600, 4900, .12], [5600, 4900, .12]],
    look: { s: .82, neck: -.02, leg: .14, back: '#1f9fc4', belly: '#ef8130', head: '#1a83b4', wing: '#137a9e', tip: '#0f5f86', tail: [.32, .35], tailC: '#1c8cc0', beak: ['dagger', '#24242b', 0, .58], legC: '#e2502c', headS: 1.12, patch: [['#ef8130', .14, -.03, 0, .13, .09, .17], ['#ef8130', -.14, -.03, 0, .13, .09, .17], ['#fdfaf2', 0, -.16, .08, .17, .1, .17]], wingS: [.9, .42] } },
  puffin: { name: 'Atlantic puffin', latin: 'Fratercula arctica', likes: ['fish'], eggs: ['#f3efe6', 1],
    nest: 'A grassy burrow dug into a sea cliff', fact: 'It "flies" underwater with its wings and can carry a row of fish in its beak.',
    fly: 14, dive: 2.4, breath: 34, call: [[190, 260, .4], [260, 180, .5]],
    look: { s: 1, neck: .04, leg: .22, back: '#23232b', belly: '#fbfaf6', head: '#24242c', wing: '#24242c', tip: '#15151b', tail: [.28, .4], tailC: '#1d1d24', beak: ['puffin', '#ef5a28', '#55687e', .34], legC: '#f06a2a', web: 1, headS: 1.08, patch: [['#f3f1ec', .11, -.02, .05, .18, .19, .19], ['#f3f1ec', -.11, -.02, .05, .18, .19, .19]], wingS: [.85, .38] } },
  mallard: { name: 'Mallard', latin: 'Anas platyrhynchos', likes: ['seed', 'worm'], eggs: ['#d5dcc4', 5],
    nest: 'A hollow in long grass near water, lined with down', fact: 'The famous loud quack belongs to the female. This is the green-headed male.',
    fly: 15, dive: 1.5, breath: 22, call: [[420, 330, .16, 'q'], [400, 310, .16, 'q'], [380, 290, .18, 'q']],
    look: { s: 1.25, neck: .14, leg: .2, back: '#9a948b', belly: '#cfcac0', head: '#1c7a4c', wing: '#857d73', tip: '#3f5ec4', tail: [.4, .45], tailC: '#f1efe8', beak: ['duck', '#efc42f', 0, .36], legC: '#ee8130', web: 1, chest: '#6d3b28', collar: '#ffffff', wingS: [1.1, .5] } },
  barnowl: { name: 'Barn owl', latin: 'Tyto alba', likes: ['bug', 'worm'], eggs: ['#ffffff', 5],
    nest: 'A quiet ledge or tree hollow, with very little lining', fact: 'Its heart-shaped face funnels sound to its ears so it can hunt in the dark.',
    fly: 13, dive: 1, breath: 12, call: [[1500, 900, .5, 's']],
    look: { s: 1.25, neck: 0, leg: .3, back: '#d99a4e', belly: '#fff8ea', head: '#dfa45c', wing: '#cf8f45', tip: '#f0cf96', tail: [.42, .5], tailC: '#e0b070', beak: ['hook', '#ecd9b6', 0, .14], legC: '#e8dcc6', headS: 1.35, face: '#fffaf0', wingS: [1.35, .6] } },
  eagle: { name: 'Bald eagle', latin: 'Haliaeetus leucocephalus', likes: ['fish'], eggs: ['#f7f4ec', 2],
    nest: 'A giant pile of sticks, reused and made bigger every year', fact: 'It builds the biggest tree nests of any bird in North America.',
    fly: 19, dive: 1.4, breath: 12, call: [[3000, 2300, .12], [3000, 2300, .12], [3300, 1900, .4]],
    look: { s: 1.55, neck: .06, leg: .34, back: '#4a3227', belly: '#573b2d', head: '#fdfcf8', wing: '#432c22', tip: '#2e1f19', tail: [.65, .6], tailC: '#fdfcf8', beak: ['hook', '#f4b81f', 0, .34], legC: '#f0b020', brow: '#e8e2d4', collar: '#fdfcf8', wingS: [1.6, .62] } },
  macaw: { name: 'Scarlet macaw', latin: 'Ara macao', likes: ['berry', 'seed'], eggs: ['#ffffff', 3],
    nest: 'A deep hollow high in a rainforest tree', fact: 'Pairs usually stay together for life and fly side by side.',
    fly: 16, dive: 1, breath: 12, call: [[900, 700, .3, 's'], [950, 650, .36, 's']],
    look: { s: 1.3, neck: .03, leg: .22, back: '#e0282c', belly: '#ea3a34', head: '#e2292d', wing: '#f6c02a', tip: '#2163c9', tail: [1.7, .12], tailC: '#d8242e', beak: ['hook', '#f3e7cf', '#26242a', .34], legC: '#4b4a50', headS: 1.08, patch: [['#fbf3e8', .15, -.03, .1, .16, .15, .16], ['#fbf3e8', -.15, -.03, .1, .16, .15, .16]], wingS: [1.3, .5] } },
  toucan: { name: 'Toco toucan', latin: 'Ramphastos toco', likes: ['berry', 'bug'], eggs: ['#ffffff', 3],
    nest: 'A tree hollow, often one that another bird made first', fact: 'Its huge beak is light, and helps it cool down on hot days.',
    fly: 13, dive: 1, breath: 12, call: [[480, 360, .2, 'q'], [480, 350, .22, 'q'], [470, 340, .24, 'q']],
    look: { s: 1.25, neck: .03, leg: .24, back: '#1f1d24', belly: '#26242c', head: '#201e26', wing: '#1b1a20', tip: '#121116', tail: [.7, .25], tailC: '#17161b', beak: ['toucan', '#f7922a', '#1c1a1f', .95], legC: '#6b93b8', ring: '#3c93e0', patch: [['#fffaf0', 0, -.12, .06, .23, .19, .2]], wingS: [1.05, .48] } },
  flamingo: { name: 'American flamingo', latin: 'Phoenicopterus ruber', likes: ['fish', 'seed'], eggs: ['#fbf7f0', 1],
    nest: 'A little volcano of mud with one egg on top', fact: 'It turns pink because of the tiny shrimp and algae that it eats.',
    fly: 15, dive: 1, breath: 18, call: [[520, 430, .14, 'q'], [560, 420, .2, 'q']],
    look: { s: 1.3, neck: .85, leg: 1.05, back: '#f7779a', belly: '#fb95ad', head: '#f98aa6', wing: '#f05c80', tip: '#231d24', tail: [.3, .4], tailC: '#f26487', beak: ['bent', '#fbe3dc', '#231f26', .34], legC: '#ee7f98', headS: .82, web: 1, wingS: [1.35, .5] } },
  cockatiel: { name: 'Cockatiel', latin: 'Nymphicus hollandicus', likes: ['seed', 'nectar'], eggs: ['#ffffff', 4],
    nest: 'A tree hollow near water, with a bed of wood dust', fact: 'Its crest shows its mood. Straight up means surprised, relaxed means calm.',
    fly: 15, dive: 1, breath: 12, call: [[2100, 2900, .14], [2900, 2500, .2], [2200, 3100, .22]],
    look: { s: .95, neck: 0, leg: .22, back: '#a9acb3', belly: '#c3c6cc', head: '#fbe07a', wing: '#9599a1', tip: '#ffffff', tail: [1.1, .14], tailC: '#8b8f98', beak: ['hook', '#b9b3ad', 0, .15], legC: '#a08d86', crest: ['plume', '#f9d858'], patch: [['#f4813c', .17, -.07, .02, .07, .08, .09], ['#f4813c', -.17, -.07, .02, .07, .08, .09]], wingS: [1.1, .44] } },
  // Visiting birds: unlocked with seeds (cost), or only met as neighbors (npc)
  pigeon: { name: 'Rock pigeon', latin: 'Columba livia', cost: 15, likes: ['seed', 'berry'], eggs: ['#ffffff', 2],
    nest: 'A flimsy little platform of twigs on a ledge', fact: 'It can find its way home from more than a thousand kilometers away.',
    fly: 17, dive: 1, breath: 12, call: [[260, 330, .3], [330, 250, .4], [260, 320, .3]],
    look: { s: 1.05, neck: .02, leg: .24, back: '#98a2b3', belly: '#aab3c2', head: '#6d788d', wing: '#b3bccb', tip: '#4a5162', tail: [.55, .4], tailC: '#5a6275', beak: ['cone', '#4b4a52', 0, .18], legC: '#e0607a', ring: '#f58a3c', headS: .9, collar: '#3f9a86', chest: '#8a6fa8', wingS: [1.15, .5] } },
  magpie: { name: 'Eurasian magpie', latin: 'Pica pica', cost: 25, likes: ['worm', 'bug'], eggs: ['#c3d3c0', 5],
    nest: 'A big ball of sticks with its own roof', fact: 'It is one of the few animals that seems to recognize itself in a mirror.',
    fly: 15, dive: 1, breath: 14, call: [[1500, 1300, .06, 's'], [1500, 1300, .06, 's'], [1500, 1300, .06, 's'], [1500, 1300, .06, 's']],
    look: { s: 1.05, neck: 0, leg: .34, back: '#16151d', belly: '#ffffff', head: '#191820', wing: '#ffffff', tip: '#1f4f8f', tail: [1.25, .22], tailC: '#1d5a63', beak: ['cone', '#17161c', 0, .28], legC: '#25242b', chest: '#17161d', wingS: [1.05, .5] } },
  finch: { name: 'Gouldian finch', latin: 'Chloebia gouldiae', cost: 35, likes: ['seed'], eggs: ['#ffffff', 5],
    nest: 'A hollow in a gum tree', fact: 'Its chicks have shiny beads beside their mouths that catch the light, so parents can find them in the dark.',
    fly: 15, dive: 1, breath: 10, call: [[4200, 4600, .08], [4600, 4100, .08], [4300, 4900, .12]],
    look: { s: .76, neck: -.03, leg: .22, back: '#3fae5a', belly: '#ffd52e', head: '#d92f35', wing: '#3a9c50', tip: '#4a5a50', tail: [.6, .18], tailC: '#22222a', beak: ['stub', '#f7ead8', 0, .15], legC: '#e8b08a', chest: '#8a4fd0', collar: '#4fd0e0', wingS: [.88, .44] } },
  hoopoe: { name: 'Eurasian hoopoe', latin: 'Upupa epops', cost: 40, likes: ['worm', 'bug'], eggs: ['#cfd8d3', 5],
    nest: 'A hole in a tree or wall, and a famously smelly one', fact: 'It is named after its own call: oop, oop, oop.',
    fly: 14, dive: 1, breath: 12, call: [[520, 510, .12], [520, 510, .12], [520, 510, .14]],
    look: { s: 1, neck: .02, leg: .2, back: '#e8a56a', belly: '#f6cfa4', head: '#eba66b', wing: '#ffffff', tip: '#1f1c22', tail: [.6, .35], tailC: '#1f1c22', beak: ['dagger', '#3a3436', 0, .6], legC: '#6b6068', crest: ['hoop', '#eb9450'], wingS: [1.15, .56] } },
  mandarin: { name: 'Mandarin duck', latin: 'Aix galericulata', cost: 45, likes: ['seed', 'fish'], eggs: ['#f3e9d8', 5],
    nest: 'A hole high in a tree', fact: 'Its ducklings leap out of the tree soon after they hatch, and bounce.',
    fly: 15, dive: 1.6, breath: 22, call: [[900, 1500, .2], [1500, 1100, .2]],
    look: { s: 1.1, neck: .06, leg: .18, back: '#7a5a48', belly: '#fdf8ee', head: '#d9702f', wing: '#f0902f', tip: '#2b5f9a', tail: [.38, .4], tailC: '#4a3b34', beak: ['duck', '#e2384a', 0, .28], legC: '#ee9a30', web: 1, chest: '#5b2f6b', crest: ['swoop', '#2f8a6a'], patch: [['#fffdf6', .13, .03, .02, .15, .1, .19], ['#fffdf6', -.13, .03, .02, .15, .1, .19]], wingS: [1.05, .48] } },
  roadrunner: { name: 'Greater roadrunner', latin: 'Geococcyx californianus', cost: 50, likes: ['bug', 'worm'], eggs: ['#fbf8ee', 4],
    nest: 'A stick platform in a cactus or thorny bush', fact: 'It would rather run than fly, at up to about 30 kilometers an hour.',
    fly: 12, run: 9.5, dive: 1, breath: 12, call: [[620, 480, .3], [560, 430, .3], [500, 380, .34]],
    look: { s: 1.15, neck: .12, leg: .5, back: '#8b7355', belly: '#f3e8d2', head: '#75604a', wing: '#9a8262', tip: '#5a4a3a', tail: [1.25, .2], tailC: '#4f4336', beak: ['cone', '#4a4448', 0, .38], legC: '#7d8ba8', ring: '#4f9fe0', crest: ['spike', '#5f4d3a'], wingS: [.95, .46] } },
  snowyowl: { name: 'Snowy owl', latin: 'Bubo scandiacus', cost: 60, likes: ['bug', 'fish'], eggs: ['#ffffff', 5],
    nest: 'A shallow scrape on a windy bump of tundra', fact: 'Unlike most owls it hunts in the daytime, because Arctic summers have no night.',
    fly: 16, dive: 1, breath: 12, call: [[330, 300, .4], [330, 290, .5]],
    look: { s: 1.45, neck: 0, leg: .24, back: '#eef2f8', belly: '#ffffff', head: '#ffffff', wing: '#e4eaf3', tip: '#c3cddd', tail: [.45, .5], tailC: '#e9eef6', beak: ['hook', '#2f2b33', 0, .14], legC: '#ffffff', headS: 1.32, face: '#ffffff', ring: '#ffc21f', wingS: [1.45, .62] } },
  quetzal: { name: 'Resplendent quetzal', latin: 'Pharomachrus mocinno', cost: 75, likes: ['berry'], eggs: ['#a9d5df', 2],
    nest: 'A hole pecked into a soft, rotting tree', fact: 'The tail feathers of the male can grow about a meter long.',
    fly: 14, dive: 1, breath: 12, call: [[1300, 1700, .3], [1700, 1200, .34]],
    look: { s: 1.1, neck: 0, leg: .16, back: '#12a06a', belly: '#e0263c', head: '#1bb67a', wing: '#0f9466', tip: '#1d2a2c', tail: [2.3, .12], tailC: '#19c08a', beak: ['stub', '#f3c52e', 0, .17], legC: '#5a5a5e', headS: 1.08, chest: '#14a870', crest: ['mohawk', '#1fc286'], wingS: [1.1, .5] } },
  peafowl: { name: 'Indian peafowl', latin: 'Pavo cristatus', cost: 90, likes: ['seed', 'bug'], eggs: ['#efe0c4', 4],
    nest: 'A quiet scrape on the ground, hidden by bushes', fact: 'The peacock drops his whole train every year and grows a new one.',
    fly: 12, dive: 1, breath: 12, call: [[700, 1150, .3, 's'], [1150, 700, .4, 's']],
    look: { s: 1.45, neck: .42, leg: .5, back: '#1f8f7a', belly: '#1b5fc4', head: '#1a58c2', wing: '#c8b590', tip: '#7a5a3a', tail: [.8, .5], tailC: '#2a8f5a', train: 1, beak: ['cone', '#b9b0a4', 0, .2], legC: '#a89a8c', headS: .8, chest: '#1a5bc6', crest: ['fan', '#2f7fe0'], ring: '#ffffff', wingS: [1.2, .56] } },
  penguin: { name: 'Adélie penguin', latin: 'Pygoscelis adeliae', npc: 1, likes: ['fish'], eggs: ['#f3f1e6', 2],
    nest: 'A ring of pebbles, some of them stolen from next door', fact: 'It cannot fly, but it is a rocket underwater.',
    fly: 8, dive: 2.6, breath: 40, call: [[400, 300, .2, 'q'], [420, 280, .3, 'q']],
    look: { s: 1.3, neck: .1, leg: .12, back: '#1d1f2a', belly: '#ffffff', head: '#1a1b25', wing: '#1f212c', tip: '#15161f', tail: [.3, .3], tailC: '#15161f', beak: ['cone', '#3a2a28', 0, .18], legC: '#f0a090', web: 1, ring: '#ffffff', wingS: [.7, .3] } },
  emperor: { name: 'Emperor penguin', latin: 'Aptenodytes forsteri', npc: 1, likes: ['fish'], eggs: ['#e6ebe0', 1],
    nest: 'No nest at all. Dad keeps the egg warm on his feet', fact: 'The biggest penguin of all. It can dive deeper than 500 meters.',
    fly: 8, dive: 3, breath: 60, call: [[300, 220, .3, 'q'], [320, 210, .4, 'q']],
    look: { s: 1.85, neck: .16, leg: .1, back: '#3f4658', belly: '#fff9e6', head: '#1a1b25', wing: '#333a4b', tip: '#1f2430', tail: [.25, .25], tailC: '#1f2430', beak: ['cone', '#e8875a', 0, .22], legC: '#2b2733', web: 1, chest: '#ffe9b0', patch: [['#ffb52e', .13, 0, .02, .05, .09, .07], ['#ffb52e', -.13, 0, .02, .05, .09, .07]], wingS: [.75, .3] } },
  gyrfalcon: { name: 'Gyrfalcon', latin: 'Falco rusticolus', npc: 1, likes: ['fish'], eggs: ['#e0b890', 4],
    nest: 'A bare cliff ledge, sometimes used for thousands of years', fact: 'The largest falcon in the world, and white as snow in the far north.',
    fly: 17, dive: 1, breath: 8, call: [[900, 700, .12, 'q'], [900, 700, .12, 'q'], [950, 650, .2, 'q']],
    look: { s: 1.5, neck: .1, leg: .22, back: '#f4f7fb', belly: '#ffffff', head: '#ffffff', wing: '#e6ecf4', tip: '#59617a', tail: [.6, .3], tailC: '#dfe6f0', beak: ['hook', '#8a93a8', 0, .16], legC: '#f0c24a', wingS: [1.25, .5] } },
  ptarmigan: { name: 'Willow ptarmigan', latin: 'Lagopus lagopus', npc: 1, likes: ['berry'], eggs: ['#e8c9a0', 8],
    nest: 'A hollow in the moss, lined with a few feathers', fact: 'It grows white feathers for winter, even on its feet, and brown ones for summer.',
    fly: 11, dive: 1, breath: 8, call: [[320, 420, .1, 'q'], [420, 300, .12, 'q'], [320, 420, .1, 'q']],
    look: { s: 1.15, neck: .04, leg: .14, back: '#ffffff', belly: '#ffffff', head: '#ffffff', wing: '#f6f9fc', tip: '#ffffff', tail: [.3, .3], tailC: '#2b2733', beak: ['cone', '#3a3540', 0, .12], legC: '#ffffff', wingS: [.95, .5] } },
  tern: { name: 'Arctic tern', latin: 'Sterna paradisaea', npc: 1, likes: ['fish'], eggs: ['#cfc49a', 2],
    nest: 'A small scrape on a pebbly beach', fact: 'It flies from the Arctic to the Antarctic and back each year, the longest trip of any animal.',
    fly: 16, dive: 1.4, breath: 10, call: [[2400, 1900, .1, 'q'], [2400, 1800, .16, 'q']],
    look: { s: 1.05, neck: .05, leg: .12, back: '#c9d3df', belly: '#f2f5f9', head: '#22232c', wing: '#d5dde7', tip: '#8a94a5', tail: [.75, .2], tailC: '#ffffff', beak: ['cone', '#e5382f', 0, .22], legC: '#e5382f', web: 1, wingS: [1.35, .36] } },
};

export const FOOD = {
  worm: { name: 'Worm', n: 60, fill: 22 }, seed: { name: 'Seeds', n: 40, fill: 14 }, berry: { name: 'Berries', n: 40, fill: 16 },
  bug: { name: 'Dragonfly', n: 26, fill: 18 }, fish: { name: 'Fish', n: 34, fill: 30 }, nectar: { name: 'Nectar', n: 24, fill: 14 },
};
export const STUFF = {
  twig: { name: 'Twig', n: 60 }, moss: { name: 'Moss', n: 34 }, fluff: { name: 'Soft feather', n: 26 }, stone: { name: 'Stone', n: 52 },
};

export const STONES = [
  { name: 'River pebble', c: '#9aa3ab', v: 1, w: 26, note: 'Smooth because the water rolled it for years.' },
  { name: 'Red jasper', c: '#b5432f', v: 2, w: 18, note: 'A tough kind of quartz, red from iron.' },
  { name: 'Clear quartz', c: '#eaf4fa', v: 2, w: 16, note: 'One of the most common minerals on Earth.' },
  { name: 'Blue agate', c: '#6fa3d8', v: 3, w: 12, note: 'Cut it open and you find stripes.' },
  { name: 'Sea glass', c: '#74d3b4', v: 3, w: 12, note: 'Old bottle glass, frosted by the sea.' },
  { name: 'Obsidian', c: '#25222e', v: 4, w: 8, note: 'Glass made by a volcano.' },
  { name: 'Turquoise', c: '#2fc0bd', v: 5, w: 6, note: 'Copper gives it that color.' },
  { name: 'Pyrite', c: '#e2bd4a', v: 5, w: 5, note: 'Also called fool\'s gold.' },
  { name: 'Amethyst', c: '#9b5de0', v: 6, w: 4, note: 'Purple quartz. A real treasure.' },
  // Only found on the far islands
  { name: 'Fire opal', c: '#ff7a3c', v: 8, w: 0, from: 'Sunstone Mesa', note: 'It flashes with color from tiny balls of glass inside.' },
  { name: 'Jade', c: '#3fae78', v: 8, w: 0, from: 'the jungle', note: 'So tough that people once made axes from it.' },
  { name: 'Moss agate', c: '#a9cdbf', v: 8, w: 0, from: 'Frostfeather', note: 'The green swirls look like moss, but they are minerals.' },
  { name: 'Rose quartz', c: '#ffa9c0', v: 8, w: 0, from: 'Old Harbor', note: 'Nobody is quite sure what makes it so pink.' },
  { name: 'Pearl', c: '#fbf1ea', v: 12, w: 0, from: 'the Sunken Star', note: 'Not a stone at all. An oyster made it.' },
  { name: 'Moonstone', c: '#cfd8ff', v: 12, w: 0, from: 'the Cloud Garden', note: 'A soft blue light seems to float inside it.' },
];

export const CRESTS = [['own', 'Natural'], ['smooth', 'Smooth'], ['mohawk', 'Mohawk'], ['swoop', 'Swoop'], ['poof', 'Poof'], ['curls', 'Curls'], ['fan', 'Peacock fan'], ['tails', 'Pigtails'], ['plume', 'Tall plume']];
export const HATS = [['none', 'Nothing', 0], ['daisy', 'Daisy', 6], ['bow', 'Bow', 10], ['acorn', 'Acorn cap', 14], ['scarf', 'Scarf', 18], ['glasses', 'Sunglasses', 24], ['crown', 'Tiny crown', 40],
  ['santa', 'Santa hat', 5], ['party', 'Party hat', 8], ['beanie', 'Beanie', 16], ['flowers', 'Flower crown', 22], ['cowboy', 'Cowboy hat', 28], ['phones', 'Headphones', 34], ['wizard', 'Wizard hat', 45], ['pirate', 'Pirate hat', 50], ['halo', 'Halo', 70],
  // Not for sale: woven, won or given
  ['straw', 'Straw hat', 0], ['leafy', 'Leaf crown', 0], ['shells', 'Shell necklace', 0], ['cape', 'Feather cape', 0], ['chef', 'Chef hat', 0], ['tophat', 'Lucky top hat', 0], ['feelers', 'Bug feelers', 0], ['captain', 'Captain hat', 0], ['icecrown', 'Ice crown', 0]];
// Left behind you as you fly
export const TRAILS = [['none', 'No trail', 0], ['petal', 'Petals', 20], ['drop', 'Bubbles', 20], ['snow', 'Snowflakes', 25], ['note', 'Music notes', 30], ['heart', 'Hearts', 35], ['star', 'Stardust', 45], ['rainbow', 'Rainbow', 80]];

// Things for your nest: [id, name, seeds]
export const DECOR = [['stones', 'Pebble ring', 8], ['pots', 'Flower pots', 10], ['pillow', 'Big pillow', 10], ['garland', 'Flower garland', 12], ['bunting', 'Bunting', 12], ['mailbox', 'Mailbox', 14], ['lantern', 'Lantern', 16], ['pinwheel', 'Pinwheel', 16], ['mobile', 'Star mobile', 20], ['lights', 'Fairy lights', 24], ['shelf', 'Treasure stand', 28], ['roof', 'Leaf roof', 32], ['scope', 'Telescope', 40], ['swing', 'Baby swing', 40], ['flag', 'Flock flag', 18], ['disco', 'Disco ball', 65],
  // Woven, not sold
  ['chime', 'Shell wind chime', 0], ['rugs', 'Woven rug', 0], ['hammock', 'Hammock', 0], ['basket', 'Flower basket', 0], ['dream', 'Dreamcatcher', 0], ['curtain', 'Vine curtain', 0], ['stove', 'Clay fire pot', 0]];
export const LININGS = [['moss', 'Moss', 0, ['#7fb04e', '#5f9643']], ['straw', 'Golden straw', 8, ['#f5d36a', '#e2b645']], ['petal', 'Pink petals', 10, ['#ffb0cb', '#ff86ac']], ['sky', 'Blue fluff', 12, ['#a9dcff', '#79bdf2']], ['lava', 'Lavender', 12, ['#c9a8ff', '#a583e6']], ['rain', 'Rainbow', 25, ['#ff8a8a', '#ffd76b', '#8fe08a', '#7fc4ff', '#c69bff']], ['quilt', 'Patchwork quilt', 0, ['#ff7f9f', '#ffe08a', '#7fc4ff', '#ffffff']], ['silky', 'Silk weave', 0, ['#f4fbff', '#d5e8f7']]];
export const SIZES = [null, { name: 'Cosy', k: 1 }, { name: 'Roomy', k: 1.28, twig: 10, seeds: 15 }, { name: 'Grand', k: 1.6, twig: 20, seeds: 40 }, { name: 'Palace', k: 1.95, twig: 35, seeds: 90 }];
export const TRICKS = [[3, 'Twirl'], [6, 'Backflip'], [10, 'Moonwalk'], [15, 'Loop the loop']];
export const DYES = [null, '#ff5a6e', '#ff9a3c', '#ffd93b', '#63c74d', '#2fc6c0', '#3f8cff', '#8a63f0', '#ff7ed1', '#ffffff', '#2b2733'];

export const JOBS = [
  { id: 'mail', name: 'Mail carrier', text: 'Fly a letter to a neighbour.', need: 1, pay: 12 },
  { id: 'worms', name: 'Garden helper', text: 'Pull up 4 worms for the community garden.', need: 4, pay: 12 },
  { id: 'fisher', name: 'Fisher', text: 'Dive in and catch 3 fish.', need: 3, pay: 16 },
  { id: 'stones', name: 'Stone hunter', text: 'Bring back 4 stones for the museum.', need: 4, pay: 14 },
  { id: 'patrol', name: 'Sky patrol', text: 'Fly through 6 cloud rings.', need: 6, pay: 16 },
  { id: 'plant', name: 'Forest planter', text: 'Plant 3 seeds. They grow into trees that stay.', need: 3, pay: 14 },
  { id: 'dance', name: 'Dance teacher', text: 'Dance next to other birds for 20 seconds.', need: 20, pay: 12 },
  { id: 'baker', name: 'Pie baker', text: 'Pick 5 bunches of berries for the bakery.', need: 5, pay: 14 },
  { id: 'nectar', name: 'Pollinator', text: 'Visit 5 big flowers for a sip of nectar.', need: 5, pay: 16 },
  { id: 'bugs', name: 'Bug patrol', text: 'Catch 4 dragonflies in the air.', need: 4, pay: 16 },
  { id: 'race', name: 'Air racer', text: 'Fly 8 rings as fast as you can. Beat 45 seconds for double pay.', need: 8, pay: 16 },
  { id: 'express', name: 'Island express', text: 'Carry a parcel across the sea to another island.', need: 1, pay: 32 },
];
export const RANKS = [[0, 'Fledgling'], [4, 'Flockmate'], [12, 'Songbird'], [25, 'Wing captain'], [50, 'Treetop elder'], [90, 'Sky captain'], [150, 'Legend of Featherwick']];

// Things the whole flock builds together at the Grand Oak
export const PROJECTS = [
  { id: 'bath', name: 'Birdbath fountain', text: 'Toss in a seed and make one wish a day.', need: { twig: 6, stone: 10 } },
  { id: 'lamps', name: 'Firefly lanterns', text: 'At night, light a sky lantern and let it go.', need: { twig: 12, moss: 8 } },
  { id: 'houses', name: 'Birdhouse village', text: 'One of them is yours. Furnish it and invite your flock in.', need: { twig: 24, fluff: 10, stone: 8 } },
  { id: 'swings', name: 'Rope swings', text: 'Sit on one, pump it higher, then leap off and see how far you fly.', need: { twig: 10, moss: 10, seeds: 30 } },
  { id: 'garden', name: 'Community garden', text: 'Eight plots to plant, water and pick with your flock.', need: { moss: 12, stone: 6, seeds: 40 } },
  { id: 'stage', name: 'Bandstand', text: 'Put on a show. Tap the notes in time and the crowd throws seeds.', need: { twig: 20, stone: 10, seeds: 60 } },
  { id: 'balloon', name: 'Hot air balloon', text: 'Ride around the island, spot hidden things with the spyglass and drop confetti.', need: { fluff: 18, twig: 15, seeds: 90 } },
  { id: 'rocket', name: 'Firework tower', text: 'Design your own fireworks. The whole flock can see them.', need: { stone: 16, moss: 12, seeds: 120 } },
  { id: 'statue', name: 'Golden bird', text: 'Jobs pay 3 extra seeds. Polish it every day for a growing reward.', need: { stone: 25, fluff: 20, seeds: 200 } },
  ...NEW_PROJECTS,
];

export const DANCES = [
  { name: 'Bob', note: 'Pigeons and grebes bob to say hello.' }, { name: 'Twirl', note: 'Cranes leap and spin together.' },
  { name: 'Moonwalk', note: 'The red-capped manakin really slides backwards.' }, { name: 'Shimmy', note: 'Riflebirds flash their wings.' },
  { name: 'Headbang', note: 'Cockatoos can keep a beat.' },
];
export const CHIRPS = ['Hi!', 'Follow me!', 'Yes!', 'No!', 'Let\'s dance!', 'Come see my nest!', 'Food over here!', 'Race you!', 'Wait for me!', 'I love you!', 'Look at this!', 'Good night!'];

export const FOLK = [
  { id: 'mayor', name: 'Mayor Hazel', sp: 'barnowl', at: [2.6, -22.5], likes: 'moss', lines: ['Welcome to Featherwick. We are a small town with a very big tree.', 'I keep the night watch. Somebody has to, and I am awake anyway.', 'At sunrise we all sing under the Oak. Bring your loudest voice.', 'Leave twigs and stones by the Oak and we will build something lovely.'] },
  { id: 'poppy', name: 'Poppy', sp: 'cardinal', at: [-17, -14], likes: 'berry', style: { crest: 'swoop' }, lines: ['The Preen Parlour is open. Sit by the pool and pick a new look.', 'A mohawk suits absolutely everyone. I will not be argued with.', 'Preening keeps feathers waterproof. Being gorgeous is extra.'] },
  { id: 'bertie', name: 'Bertie', sp: 'bluejay', at: [12.5, -19], likes: 'seed', lines: ['Need work? The job stump is right here.', 'I hid four hundred acorns last autumn. I remember, um, most of them.', 'Finish jobs and the town will start to look up to you.'] },
  { id: 'kip', name: 'Kip', sp: 'kingfisher', at: [33, 22], likes: 'fish', lines: ['Hold Dive over the pond and in you go.', 'Pretty stones sink. That is why the best ones are at the bottom.', 'Watch your air. Pop up when the bubbles run low.'] },
  { id: 'marina', name: 'Marina', sp: 'puffin', at: [118, -96], likes: 'fish', lines: ['You flew all the way out to my island! Sit down, sit down.', 'My burrow has a sea view and no front door.', 'I once carried sixty little fish at once. Nobody saw it.'] },
  { id: 'rosa', name: 'Rosa', sp: 'flamingo', at: [58, 5], likes: 'stone', lines: ['One leg. It is all about standing on one leg.', 'You are what you eat, darling. I eat pink things.', 'The dance ring is by the Oak. I will be judging you.'] },
  { id: 'rio', name: 'Rio', sp: 'macaw', at: [18, 4], likes: 'berry', style: { hat: 'glasses' }, lines: ['Dance with me in the ring and everyone will join in!', 'Try the moonwalk. A manakin taught me that one.', 'Two birds dancing is a party. Three is a festival.'] },
  { id: 'atlas', name: 'Atlas', sp: 'eagle', at: [-78, -72], likes: 'twig', lines: ['Few come this high. The view is worth the flapping.', 'My nest gets bigger every year. So does my back ache.', 'Drop off the peak and hold Dive. Then pull up. You will see.'] },
  { id: 'dot', name: 'Dot', sp: 'chickadee', at: [-34, 26], likes: 'fluff', lines: ['I am small but I am very busy.', 'The blossom trees are the comfiest place for a nest.', 'Eggs need warmth. Sit on them. A friend can take a turn too.'] },
  { id: 'jasper', name: 'Jasper', sp: 'magpie', at: [-10, -6.4], shop: 1, likes: 'stone', style: { hat: 'scarf' }, lines: ['Shiny things bought, shinier things sold!', 'A treasure map? Fifteen seeds. What is under the X is anybody\'s guess.', 'My cousin runs a stall in Old Harbor. Do not tell him my prices.'] },
  { id: 'fern', name: 'Fern', sp: 'finch', at: [-8, 84], likes: 'seed', lines: ['The sunflowers taste even better than they look.', 'That scarecrow and I are good friends. He is a wonderful listener.', 'Fly high over the sea and you may catch a tailwind.'] },
  { id: 'percy', name: 'Percy', sp: 'penguin', at: [-4, -309], far: 1, likes: 'stone', lines: ['Who took my pebble? Was it you? It was probably Pebbles.', 'I cannot fly. I have made peace with it. Mostly.', 'The Mirror Ice is best for sliding on your tummy.'] },
  { id: 'pebbles', name: 'Pebbles', sp: 'penguin', at: [-12, -318], far: 1, likes: 'fish', style: { hat: 'beanie' }, lines: ['I did NOT take his pebble. I borrowed it for ever.', 'At night the sky up here turns green and purple.', 'Someone hid something shiny on top of the Frost Spire.'] },
  { id: 'sofia', name: 'Sofia', sp: 'snowyowl', at: [36, -365], far: 1, likes: 'fluff', lines: ['Hush. Listen. Snow makes everything quiet.', 'You crossed the whole sea to visit me? Brave wings.', 'Fly through the Ice Arch. It is good luck.'] },
  { id: 'quinn', name: 'Quinn', sp: 'quetzal', at: [-314, 66], far: 1, likes: 'berry', lines: ['Welcome to the Temple of Wings. Mind the tail.', 'Climb the steps. The golden bird at the top is older than anyone.', 'Something is behind the waterfall pool. I have said too much.'] },
  { id: 'tango', name: 'Tango', sp: 'toucan', at: [-362, 48], far: 1, likes: 'bug', style: { hat: 'flowers' }, lines: ['The Old Kapok has more branches than I have jokes. Knock knock.', 'My beak is not heavy. It is full of personality.', 'Jade hides in this jungle. Look near the ferns.'] },
  { id: 'dusty', name: 'Dusty', sp: 'roadrunner', at: [352, -2], far: 1, likes: 'bug', style: { hat: 'cowboy' }, lines: ['Flying is fine, but have you tried RUNNING?', 'Race you to the arch! I will give you a head start. No I will not.', 'Shade at noon, stars at night. That is all the desert asks.'] },
  { id: 'zuri', name: 'Zuri', sp: 'hoopoe', at: [330, 0], far: 1, likes: 'worm', lines: ['Oop oop oop! That is hello.', 'Those big ribs? A whale, from when this was all sea.', 'Sit on top of Eagle Mesa at sunset. You will thank me.'] },
  { id: 'coo', name: 'Captain Coo', sp: 'pigeon', at: [9, 392], far: 1, likes: 'seed', style: { hat: 'pirate' }, lines: ['Ahoy! I sail these boats. Well, I sit on them.', 'The Sunken Star went down in a storm, east of the home island. Full of pearls!', 'I always find my way home. It is my one talent.'] },
  { id: 'miko', name: 'Miko', sp: 'mandarin', at: [20, 336], far: 1, likes: 'fish', lines: ['The clock tower is always right. Check it against yours.', 'I jumped out of a tree when I was one day old. Nothing scares me.', 'The humans left these houses to us. Very polite of them.'] },
  { id: 'jet', name: 'Jet', sp: 'magpie', at: [6, 336], far: 1, shop: 1, likes: 'stone', style: { hat: 'glasses' }, lines: ['Better prices than Jasper! They are the same prices.', 'Sunglasses are a lifestyle.', 'Buy a map, find a treasure, buy a hat. That is the circle of life.'] },
  { id: 'iris', name: 'Iris', sp: 'peafowl', at: [150, 184, 88], far: 1, likes: 'nectar', lines: ['You found the Cloud Garden! Hardly anyone looks up.', 'Moonstones grow here like daisies. Take one, dear.', 'Jump off the edge and glide. You can reach anywhere from here.'] },
  ...INDOOR_FOLK.map(f => { const R = ROOMS.find(r => r.id === f.in); return { ...f, far: 1, at: [R.x + f.spot[0], R.z + f.spot[1], ROOM_Y] }; }),
  { id: 'waddles', name: 'Captain Waddles', sp: 'emperor', at: [16.5, -309], far: 1, likes: 'fish', style: { hat: 'scarf' }, lines: ['Winter games, every day! Ten things to do, and I judge them all.', 'The Great Slide starts on top of the Frost Spire. The chairlift is right here.', 'On the Mirror Ice, let go and you just keep gliding. Do not forget to twirl!', 'Five ice bottles at the fort. Twenty seconds. My record is five, because I dropped one.', 'I kept an egg warm on my feet for two months. That was my longest event.'] },
  { id: 'juno', name: 'Juno', sp: 'ptarmigan', at: [24, -397], far: 1, hides: 1, likes: 'berry', lines: ['Shh. I am a snowball.', 'I am white in winter and brown in summer. I have never lost at hide and seek.', 'I will be somewhere else tomorrow. You will never guess.'] },
];
