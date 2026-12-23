// Everything you might want to tweak: birds, food, stones, jobs, styles, townsfolk.

// look: s size, neck, leg, beak [type, colour, second colour, length], crest [type, colour],
//       tail [length, spread], wing [span, chord], patch: ellipsoids painted on the head [colour, x,y,z, sx,sy,sz]
export const SPECIES = {
  robin: { name: 'American robin', latin: 'Turdus migratorius', likes: ['worm', 'berry'], eggs: ['#73cbd6', 4],
    nest: 'A neat cup of grass and twigs, plastered inside with mud', fact: 'Its eggs are so famously blue that a colour is named after them.',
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
    look: { s: 1.3, neck: .03, leg: .22, back: '#e0282c', belly: '#ea3a34', head: '#e2292d', wing: '#f6c02a', tip: '#2163c9', tail: [1.7, .12], tailC: '#d8242e', beak: ['hook', '#f3e7cf', '#26242a', .34], legC: '#4b4a50', headS: 1.08, patch: [['#fbf3e8', .13, -.02, .08, .13, .13, .14], ['#fbf3e8', -.13, -.02, .08, .13, .13, .14]], wingS: [1.3, .5] } },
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
  { name: 'Turquoise', c: '#2fc0bd', v: 5, w: 6, note: 'Copper gives it that colour.' },
  { name: 'Pyrite', c: '#e2bd4a', v: 5, w: 5, note: 'Also called fool\'s gold.' },
  { name: 'Amethyst', c: '#9b5de0', v: 6, w: 4, note: 'Purple quartz. A real treasure.' },
];

export const CRESTS = [['own', 'Natural'], ['smooth', 'Smooth'], ['mohawk', 'Mohawk'], ['swoop', 'Swoop'], ['poof', 'Poof'], ['curls', 'Curls'], ['fan', 'Peacock fan'], ['tails', 'Pigtails'], ['plume', 'Tall plume']];
export const HATS = [['none', 'Nothing', 0], ['daisy', 'Daisy', 6], ['bow', 'Bow', 10], ['acorn', 'Acorn cap', 14], ['scarf', 'Scarf', 18], ['glasses', 'Sunglasses', 24], ['crown', 'Tiny crown', 40]];
export const DYES = [null, '#ff5a6e', '#ff9a3c', '#ffd93b', '#63c74d', '#2fc6c0', '#3f8cff', '#8a63f0', '#ff7ed1', '#ffffff', '#2b2733'];

export const JOBS = [
  { id: 'mail', name: 'Mail carrier', text: 'Fly a letter to a neighbour.', need: 1, pay: 12 },
  { id: 'worms', name: 'Garden helper', text: 'Pull up 4 worms for the community garden.', need: 4, pay: 12 },
  { id: 'fisher', name: 'Fisher', text: 'Dive in and catch 3 fish.', need: 3, pay: 16 },
  { id: 'stones', name: 'Stone hunter', text: 'Bring back 4 stones for the museum.', need: 4, pay: 14 },
  { id: 'patrol', name: 'Sky patrol', text: 'Fly through 6 cloud rings.', need: 6, pay: 16 },
  { id: 'plant', name: 'Forest planter', text: 'Plant 3 seeds. They grow into trees that stay.', need: 3, pay: 14 },
  { id: 'dance', name: 'Dance teacher', text: 'Dance next to other birds for 20 seconds.', need: 20, pay: 12 },
];
export const RANKS = [[0, 'Fledgling'], [4, 'Flockmate'], [12, 'Songbird'], [25, 'Wing captain'], [50, 'Treetop elder']];

// Things the whole flock builds together at the Grand Oak
export const PROJECTS = [
  { id: 'bath', name: 'Birdbath fountain', need: { twig: 6, stone: 10 } },
  { id: 'lamps', name: 'Firefly lanterns', need: { twig: 12, moss: 8 } },
  { id: 'houses', name: 'Birdhouse village', need: { twig: 24, fluff: 10, stone: 8 } },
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
];
