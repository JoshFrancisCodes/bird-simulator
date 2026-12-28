import { COZY_RECIPES } from './cozy.js';
import { CASINO } from './spots.js';
import { HI_FISH, HI_BUGS, HI_SHELLS, HI_ROOMS, HI_RECIPES, HI_PERKS } from './hidata.js';
// Collections, crafting, crops, friendship perks: the lists behind js/play.js

// [id, name, where, rarity 1-5, time ('' any, d day, n night), smallest cm, biggest cm, seeds, body, belly, note]
export const FISH = [
  ['minnow', 'Minnow', 'pond', 1, '', 4, 9, 2, '#9fb4bd', '#eef3f2', 'Swims in big nervous groups.'],
  ['bluegill', 'Bluegill', 'pond', 1, 'd', 10, 25, 3, '#4f7f9a', '#f0b04a', 'Fathers guard the nest, like many birds.'],
  ['goldfish', 'Goldfish', 'pond', 2, '', 8, 30, 5, '#ff9a3c', '#ffd98a', 'It can remember things for months.'],
  ['koi', 'Koi', 'pond', 3, 'd', 30, 80, 10, '#ffffff', '#ff5a3c', 'Some live longer than people.'],
  ['bass', 'Largemouth bass', 'pond', 2, '', 25, 60, 6, '#5f8a4e', '#e6e2b8', 'Opens its mouth and the food falls in.'],
  ['catfish', 'Channel catfish', 'pond', 3, 'n', 40, 110, 11, '#6a6675', '#d9d3cf', 'It tastes with its whole skin.'],
  ['crayfish', 'Crayfish', 'pond', 2, 'n', 6, 16, 6, '#a8452f', '#d9754a', 'Swims backwards when surprised.'],
  ['sardine', 'Sardine', 'sea', 1, '', 12, 25, 2, '#5f86a8', '#e9f1f4', 'Never goes anywhere alone.'],
  ['mackerel', 'Mackerel', 'sea', 1, 'd', 20, 45, 4, '#2f7f8a', '#e4eef0', 'It has to keep swimming to breathe.'],
  ['flounder', 'Flounder', 'sea', 2, '', 20, 60, 6, '#a98f66', '#f1e6cf', 'Both its eyes are on the same side.'],
  ['snapper', 'Red snapper', 'sea', 2, 'd', 30, 90, 7, '#e5483e', '#ffd0c0', 'Can live for over fifty years.'],
  ['squid', 'Squid', 'sea', 3, 'n', 15, 60, 10, '#f3a5a8', '#fff0ee', 'It has three hearts and blue blood.'],
  ['mahi', 'Mahi-mahi', 'sea', 4, 'd', 60, 140, 18, '#3fb56a', '#ffe04a', 'Changes color when it is excited.'],
  ['anchovy', 'Anchovy', 'harbor', 1, '', 8, 20, 2, '#7a93a8', '#f2f5f5', 'Small fish, big flavor.'],
  ['seahorse', 'Seahorse', 'harbor', 3, 'd', 5, 30, 12, '#ffb52e', '#ffe39a', 'The fathers carry the babies.'],
  ['puffer', 'Pufferfish', 'harbor', 3, '', 15, 50, 11, '#e3c257', '#ffffff', 'Boo! Now it is a balloon.'],
  ['lobster', 'Lobster', 'harbor', 3, 'n', 20, 60, 13, '#2f5f9a', '#4f86c4', 'Blue ones are one in two million.'],
  ['boot', 'Soggy boot', 'harbor', 1, '', 24, 31, 1, '#6b4a35', '#8d6242', 'Not a fish. Somebody is hopping home.'],
  ['capelin', 'Capelin', 'snow', 1, '', 12, 20, 3, '#7fa07a', '#eef5ee', 'Puffins love these.'],
  ['cod', 'Atlantic cod', 'snow', 2, '', 40, 120, 8, '#9a8f5f', '#efe9d0', 'Grunts to its friends.'],
  ['char', 'Arctic char', 'snow', 3, 'd', 30, 90, 12, '#4f6f5f', '#ff7a4a', 'Lives farther north than any other river fish.'],
  ['kingcrab', 'King crab', 'snow', 4, '', 60, 170, 20, '#b5382f', '#f0a08a', 'Longer than a grown-up, leg to leg.'],
  ['icefish', 'Icefish', 'snow', 5, 'n', 25, 70, 30, '#dff4fb', '#ffffff', 'Its blood is see-through.'],
  ['tetra', 'Neon tetra', 'jungle', 1, '', 2, 4, 3, '#29c4e8', '#ff3b5a', 'A tiny swimming light.'],
  ['angelfish', 'Angelfish', 'jungle', 2, 'd', 8, 15, 6, '#f2e8c4', '#3a3440', 'Mums and dads raise babies together.'],
  ['piranha', 'Piranha', 'jungle', 2, '', 15, 33, 8, '#7f8792', '#e5483e', 'Mostly shy. Mostly.'],
  ['discus', 'Discus', 'jungle', 3, 'd', 12, 20, 13, '#3fa9c9', '#ffb84a', 'Round as a pancake.'],
  ['eel', 'Electric eel', 'jungle', 4, 'n', 100, 240, 22, '#4a4a3f', '#e0a03a', 'Not an eel. Definitely electric.'],
  ['arapaima', 'Arapaima', 'jungle', 5, '', 150, 300, 34, '#5f7f6a', '#d9534f', 'A giant that gulps air like you do.'],
  ['guppy', 'Guppy', 'desert', 1, '', 2, 6, 2, '#6ac6d9', '#ff9ad5', 'Every tail is different.'],
  ['tilapia', 'Tilapia', 'desert', 1, 'd', 20, 45, 4, '#a4a89a', '#e8e4d4', 'Keeps its babies safe in its mouth.'],
  ['pupfish', 'Desert pupfish', 'desert', 3, 'd', 3, 7, 14, '#4f8fd0', '#ffd84d', 'Lives in water as hot as a bath.'],
  ['lungfish', 'Lungfish', 'desert', 4, 'n', 60, 150, 21, '#7a6a4f', '#bfae8a', 'Sleeps in dry mud and waits for rain.'],
  ['clown', 'Clownfish', 'deep', 2, 'd', 7, 16, 8, '#ff7a1f', '#ffffff', 'Lives in a stinging flower and does not mind.'],
  ['moray', 'Moray eel', 'deep', 3, 'n', 60, 200, 14, '#6a8f4a', '#c4cf6a', 'Has a second set of jaws in its throat.'],
  ['tuna', 'Bluefin tuna', 'deep', 4, '', 120, 300, 24, '#2f4f8a', '#dfe6ee', 'As fast as a car in town.'],
  ['sunfish', 'Ocean sunfish', 'deep', 5, 'd', 150, 330, 36, '#9fa9b5', '#e4e8ec', 'Suns itself so gulls can clean it.'],
  ['oarfish', 'Oarfish', 'deep', 5, 'n', 300, 800, 45, '#dfe4ee', '#ff4f5e', 'Probably the real sea serpent.'],
].map(([id, name, at, rare, when, lo, hi, v, c, d, note]) => ({ id, name, at, rare, when, lo, hi, v, c, d, note }));

// [id, name, where ('' anywhere on land), rarity, time, flies, seeds, color, second color, note]
export const BUGS = [
  ['cabbage', 'Cabbage white', '', 1, 'd', 1, 2, '#ffffff', '#4a4450', 'It tastes with its feet.'],
  ['monarch', 'Monarch butterfly', 'home', 2, 'd', 1, 5, '#ff8a2e', '#2b2733', 'Flies thousands of miles for winter.'],
  ['painted', 'Painted lady', '', 2, 'd', 1, 5, '#f0a06a', '#5b3a4a', 'Found almost everywhere on Earth.'],
  ['swallow', 'Swallowtail', 'harbor', 3, 'd', 1, 9, '#ffe04a', '#2b2733', 'Has little tails, like a swallow.'],
  ['luna', 'Luna moth', 'home', 4, 'n', 1, 16, '#a9f0c0', '#8a63f0', 'It has no mouth. It lives on moonlight and memories.'],
  ['ladybug', 'Ladybug', 'home', 1, 'd', 0, 2, '#e5324f', '#2b2733', 'Eats thousands of plant pests.'],
  ['bee', 'Honeybee', '', 1, 'd', 1, 3, '#ffc93c', '#3b2a1f', 'Dances to tell friends where flowers are.'],
  ['bumble', 'Bumblebee', 'home', 2, 'd', 1, 5, '#ffd84d', '#2b2733', 'Sometimes naps inside flowers.'],
  ['firefly', 'Firefly', '', 2, 'n', 1, 6, '#e6ff6a', '#3b3a2f', 'Its light makes almost no heat.'],
  ['cricket', 'Field cricket', '', 1, 'n', 0, 3, '#5b4636', '#2f241c', 'Its ears are on its knees.'],
  ['hopper', 'Grasshopper', '', 1, 'd', 0, 3, '#7ac74f', '#4f8f3d', 'Jumps twenty times its own length.'],
  ['snail', 'Garden snail', 'home', 1, '', 0, 2, '#b98a5c', '#e8d2a8', 'Can sleep for three years.'],
  ['mantis', 'Praying mantis', 'harbor', 3, 'd', 0, 10, '#6fbf4f', '#a9e07a', 'The only insect that looks over its shoulder.'],
  ['stag', 'Stag beetle', 'home', 3, 'n', 0, 11, '#4a2f28', '#7a4a3a', 'All those horns, and it drinks tree sap.'],
  ['roly', 'Roly-poly', 'harbor', 1, '', 0, 2, '#6a7280', '#98a0ad', 'A cousin of crabs. Rolls into a ball.'],
  ['morpho', 'Blue morpho', 'jungle', 3, 'd', 1, 12, '#2f8fff', '#1b2a5a', 'Its wings have no blue in them. It is a trick of light.'],
  ['atlasm', 'Atlas moth', 'jungle', 5, 'n', 1, 26, '#c46a3a', '#ffd9a0', 'Wings as wide as a dinner plate.'],
  ['ant', 'Leafcutter ant', 'jungle', 1, '', 0, 3, '#a8452f', '#6fbf4f', 'It is a farmer. It grows mushrooms.'],
  ['tarantula', 'Tarantula', 'jungle', 4, 'n', 0, 17, '#4a3a4a', '#ff8a5c', 'Fuzzy, and much more scared of you.'],
  ['stick', 'Stick insect', 'jungle', 3, '', 0, 11, '#8d7a4a', '#a9965c', 'You have walked past ten already.'],
  ['scarab', 'Scarab beetle', 'desert', 3, 'd', 0, 12, '#2fa98a', '#ffd84d', 'Steers by the light of the Milky Way.'],
  ['jewel', 'Jewel beetle', 'desert', 4, 'd', 0, 17, '#3fe08a', '#ff5fa8', 'Shines like a gemstone.'],
  ['darkling', 'Darkling beetle', 'desert', 2, 'n', 0, 6, '#2b2733', '#5a5468', 'Stands on its head to drink fog.'],
  ['flea', 'Snow flea', 'snow', 2, 'd', 0, 6, '#3a4a7a', '#6a7aa8', 'Hops on snow and never freezes.'],
  ['bear', 'Woolly bear moth', 'snow', 4, '', 0, 18, '#8a5a35', '#2b2733', 'The caterpillar freezes solid each winter, then wakes up.'],
].map(([id, name, at, rare, when, fly, v, c, d, note]) => ({ id, name, at, rare, when, fly, v, c, d, note }));

export const SHELLS = [
  ['cockle', 'Cockle', 1, '#f0d9c0', 'It can jump with its one foot.'], ['scallop', 'Scallop', 1, '#ff9f8a', 'Has up to two hundred tiny blue eyes.'], ['auger', 'Auger shell', 1, '#d9b48a', 'Twisted like a drill.'],
  ['cowrie', 'Cowrie', 2, '#c98a5a', 'People once used these as money.'], ['dollar', 'Sand dollar', 2, '#efe6da', 'A flat cousin of the sea urchin.'], ['star', 'Sea star', 2, '#ff7a4a', 'Can grow back a lost arm.'],
  ['conch', 'Conch', 3, '#ffb0a0', 'Blow it like a trumpet.'], ['murex', 'Murex', 3, '#b48bd9', 'Kings wore purple made from these.'], ['abalone', 'Abalone', 4, '#6fd0c4', 'A rainbow hides inside.'], ['nautilus', 'Nautilus', 5, '#f3a06a', 'Older than the dinosaurs.'],
].map(([id, name, rare, c, note]) => ({ id, name, rare, c, note }));

// Things to weave with. They turn up on the ground like twigs do.
export const MATS = {
  grass: { name: 'Long grass', from: 'fields' }, petal: { name: 'Petals', from: 'flowers' }, silk: { name: 'Spider silk', from: 'trees and the jungle' }, clay: { name: 'Clay', from: 'beaches and ponds' }, vine: { name: 'Vine', from: 'the jungle' }, shell: { name: 'Shell', from: 'beaches' },
};

// [id, name, price of the seed, minutes to grow, sells for, color]
export const CROPS = [
  ['carrot', 'Carrot', 2, 4, 6, '#ff8a2e'], ['strawb', 'Strawberry', 3, 6, 9, '#e5324f'], ['tomato', 'Tomato', 4, 8, 12, '#ff4a3c'], ['corn', 'Corn', 5, 10, 15, '#ffd84d'],
  ['blueb', 'Blueberry', 6, 12, 18, '#4f6fd9'], ['pumpkin', 'Pumpkin', 8, 18, 27, '#ff9a2e'], ['sun', 'Sunflower', 6, 14, 20, '#ffc21f'], ['moon', 'Moonflower', 12, 25, 42, '#cfd8ff'],
].map(([id, name, cost, min, v, c]) => ({ id, name, cost, min, v, c }));

// What eating a treat does, for a few minutes
export const TREATS = [
  { id: 'pie', name: 'Berry pie', in: { berry: 3, seed: 2 }, buff: 'fast', min: 4, text: 'Fly faster' },
  { id: 'soup', name: 'Fisher\'s soup', in: { fish: 2, tomato: 1 }, buff: 'luck', min: 6, text: 'Rare fish and bugs show up more' },
  { id: 'juice', name: 'Nectar juice', in: { nectar: 2, strawb: 1 }, buff: 'breath', min: 5, text: 'Hold your breath three times as long' },
  { id: 'cake', name: 'Giant cake', in: { corn: 2, berry: 2, nectar: 1 }, buff: 'big', min: 2, text: 'Become enormous' },
  { id: 'muffin', name: 'Teeny muffin', in: { blueb: 2, seed: 2 }, buff: 'tiny', min: 2, text: 'Become very, very small' },
  { id: 'stew', name: 'Pumpkin stew', in: { pumpkin: 1, carrot: 2 }, buff: 'pay', min: 8, text: 'Jobs pay half as much again' },
  { id: 'tea', name: 'Moonflower tea', in: { moon: 1, petal: 3 }, buff: 'glow', min: 6, text: 'Leave a trail of starlight' },
];

// Woven and built things. kind: deco (nest), line (nest lining), hat, tool, home (birdhouse), toy (chicks), sell. by: the neighbour who teaches it.
export const RECIPES = [
  // Not woven: won on the far islands
  { id: 'icelamp', kind: 'home', name: 'Ice lantern', in: {}, prize: 1 },
  { id: 'globe', kind: 'home', name: 'Penguin snow globe', in: {}, prize: 1 },
  { id: 'totem', kind: 'home', name: 'Feathered totem', in: {}, prize: 1 },
  { id: 'giggle', kind: 'home', name: 'Toucan giggle box', in: {}, prize: 1 },
  { id: 'dino', kind: 'home', name: 'Little dinosaur', in: {}, prize: 1 },
  { id: 'eggchair', kind: 'home', name: 'Egg chair', in: {}, prize: 1 },
  { id: 'clambed', kind: 'home', name: 'Clam bed', in: {}, prize: 1 },
  { id: 'hammock', kind: 'home', name: 'Island hammock', in: {}, prize: 1 },
  { id: 'cloudbed', kind: 'home', name: 'Cloud bed', in: {}, prize: 1 },
  { id: 'starlantern', kind: 'home', name: 'Star lantern', in: {}, prize: 1 },
  { id: 'chime', kind: 'deco', name: 'Shell wind chime', in: { shell: 4, grass: 3 } },
  { id: 'rugs', kind: 'deco', name: 'Woven rug', in: { grass: 8, petal: 4 } },
  { id: 'hammock', kind: 'deco', name: 'Hammock', in: { vine: 4, twig: 4, moss: 3 } },
  { id: 'basket', kind: 'deco', name: 'Flower basket', in: { grass: 6, twig: 3, petal: 5 } },
  { id: 'dream', kind: 'deco', name: 'Dreamcatcher', in: { silk: 4, fluff: 4, twig: 2 }, by: 'willow' },
  { id: 'curtain', kind: 'deco', name: 'Vine curtain', in: { vine: 5, petal: 4 } },
  { id: 'stove', kind: 'deco', name: 'Clay fire pot', in: { clay: 5, twig: 4 } },
  { id: 'quilt', kind: 'line', name: 'Patchwork quilt', in: { fluff: 8, silk: 3, petal: 4 }, by: 'nana' },
  { id: 'silky', kind: 'line', name: 'Silk weave', in: { silk: 6, moss: 4 } },
  { id: 'straw', kind: 'hat', name: 'Straw hat', in: { grass: 8 } },
  { id: 'leafy', kind: 'hat', name: 'Leaf crown', in: { vine: 2, moss: 4, petal: 3 } },
  { id: 'shells', kind: 'hat', name: 'Shell necklace', in: { shell: 5, silk: 2 } },
  { id: 'cape', kind: 'hat', name: 'Feather cape', in: { fluff: 10, silk: 3 }, by: 'quinn' },
  { id: 'line2', kind: 'tool', name: 'Silk fishing line', in: { silk: 5, twig: 2 }, text: 'Fish are much easier to reel in.' },
  { id: 'net', kind: 'tool', name: 'Bug net', in: { silk: 3, twig: 3, grass: 3 }, text: 'Catch critters from farther away, and they scare less.' },
  { id: 'can', kind: 'tool', name: 'Clay watering jug', in: { clay: 6 }, text: 'Waters your whole garden at once.' },
  { id: 'pack', kind: 'tool', name: 'Woven backpack', in: { grass: 8, vine: 2, moss: 4 }, text: 'Pick up two of everything for building and weaving.', by: 'fern' },
  { id: 'ball', kind: 'toy', name: 'Moss ball', in: { moss: 5, grass: 2 } },
  { id: 'rattle', kind: 'toy', name: 'Seed rattle', in: { clay: 2, seed: 4 } },
  { id: 'kite', kind: 'toy', name: 'Petal kite', in: { petal: 6, silk: 2, twig: 2 }, by: 'jojo' },
  { id: 'bed', kind: 'home', name: 'Nest bed', in: { twig: 6, fluff: 5, moss: 3 } },
  { id: 'table', kind: 'home', name: 'Stump table', in: { twig: 8, clay: 2 } },
  { id: 'rug', kind: 'home', name: 'Round rug', in: { grass: 8, petal: 3 } },
  { id: 'lampy', kind: 'home', name: 'Silk lantern', in: { silk: 3, twig: 3, petal: 2 } },
  { id: 'plant', kind: 'home', name: 'Potted fern', in: { clay: 3, moss: 4 } },
  { id: 'tank', kind: 'home', name: 'Fish tank', in: { clay: 4, shell: 3, fish: 2 } },
  { id: 'art', kind: 'home', name: 'Pressed flower picture', in: { petal: 6, twig: 4 } },
  { id: 'bean', kind: 'home', name: 'Fluffy beanbag', in: { fluff: 8, silk: 2 } },
  { id: 'shelf', kind: 'home', name: 'Stone shelf', in: { twig: 6, stone: 3 } },
  { id: 'glowy', kind: 'home', name: 'String of lights', in: { silk: 3, petal: 3, vine: 2 } },
  { id: 'tub', kind: 'home', name: 'Bubble bath', in: { clay: 5, shell: 3 } },
  { id: 'books', kind: 'home', name: 'Little library', in: { twig: 7, petal: 4 } },
  { id: 'music', kind: 'home', name: 'Music box', in: { shell: 4, silk: 2, clay: 2 }, by: 'melody' },
  { id: 'globe', kind: 'home', name: 'Snow globe', in: { clay: 2, stone: 2, fluff: 3 }, by: 'nilak' },
  { id: 'throne', kind: 'home', name: 'Feather throne', in: { twig: 10, fluff: 10, petal: 6 }, by: 'mayor' },
  { id: 'loomy', kind: 'home', name: 'Little loom', in: { twig: 8, silk: 3 }, text: 'Weave wherever you put it.' },
  { id: 'toybox', kind: 'home', name: 'Toy box', in: { twig: 6, petal: 3 }, text: 'Make toys wherever you put it.' },
  { id: 'oven', kind: 'home', name: 'Little oven', in: { clay: 6, stone: 3 }, text: 'Bake treats wherever you put it.' },
  { id: 'mirror', kind: 'home', name: 'Shell mirror', in: { shell: 4, silk: 2 }, text: 'Change your look wherever you put it.' },
  { id: 'cloth', kind: 'out', name: 'Picnic blanket', in: {} },
  { id: 'towel', kind: 'out', name: 'Coral beach towel', in: {} }, { id: 'towelb', kind: 'out', name: 'Blue beach towel', in: {} }, { id: 'towelc', kind: 'out', name: 'Pineapple beach towel', in: {} },
  { id: 'bench', kind: 'out', name: 'Bench for two', in: { twig: 7, fluff: 4 } },
  { id: 'parasol', kind: 'out', name: 'Parasol', in: { twig: 3, petal: 5, silk: 1 } },
  { id: 'fire', kind: 'out', name: 'Campfire', in: { twig: 6, stone: 3 } },
  { id: 'flags', kind: 'out', name: 'Bunting', in: { silk: 2, petal: 6, twig: 2 } },
  { id: 'arch', kind: 'out', name: 'Flower arch', in: { vine: 4, petal: 6 } },
  { id: 'camera', kind: 'out', name: 'Camera on legs', in: { clay: 2, shell: 2, twig: 3 }, text: 'Take photos together wherever you put it.' },
  { id: 'mat', kind: 'sell', name: 'Grass mat', in: { grass: 5 }, v: 9 },
  { id: 'brace', kind: 'sell', name: 'Friendship bracelet', in: { silk: 2, petal: 3 }, v: 14 },
  { id: 'pot', kind: 'sell', name: 'Clay pot', in: { clay: 4 }, v: 13 },
  { id: 'blanket', kind: 'sell', name: 'Cloud blanket', in: { fluff: 6, silk: 3 }, v: 26 },
];
export const KINDS = [['deco', 'For your nest'], ['line', 'Nest linings'], ['home', 'Furniture'], ['out', 'For outdoors'], ['hat', 'To wear'], ['tool', 'Tools'], ['toy', 'Toys for chicks'], ['sell', 'To sell']];
export const COLORS_OF = { twig: '#9a6a3d', moss: '#79b74f', fluff: '#f7eef8', grass: '#d9c65a', petal: '#ff8fb8', silk: '#dff0ff', clay: '#c9794f', vine: '#3f9a52', shell: '#ffc4a8', stone: '#9aa3ab', fish: '#ff9a3c', seed: '#e8c98a' };

// Best friends: what five hearts does. Anyone not listed leaves you a parcel of their favourite thing every day.
export const PERKS = {
  mayor: 'The town gift basket holds twice as much', poppy: 'Look in your style box, there is a new hat', bertie: 'Every job pays 3 more seeds', kip: 'Fish bite twice as fast', marina: 'You hold your breath twice as long', rosa: 'Bandstand shows pay double', rio: 'Your chicks learn tricks twice as fast', atlas: 'You fly a bit faster, always', dot: 'Eggs hatch twice as fast', jasper: 'A free treasure map every day',
  fern: 'Your garden grows a third faster', percy: 'Spare stones sell for double', pebbles: 'Chests hold twice the seeds', sofia: 'Critters are not scared of you', quinn: 'The temple chimes pay double', dusty: 'You run much faster', coo: 'Tailwinds blow stronger', finn: 'Fish sell for half as much again', crumb: 'Treats last twice as long', willow: 'Woven things sell for double', ace: 'A second free spin every day',
};

// Friends who live indoors: spot is measured from the middle of the room
export const INDOOR_FOLK = [
  { id: 'moss', name: 'Grandpa Moss', sp: 'pigeon', in: 'oak', spot: [3.6, -3.4], likes: 'worm', style: { hat: 'glasses' }, lines: ['This hall is older than me, and I am older than soup.', 'Every ring in this tree is a year. I counted. Twice.', 'The basket by the door is a gift from the town. One a day!'] },
  { id: 'crumb', name: 'Crumb', sp: 'chickadee', in: 'bakery', spot: [0, -3.6], likes: 'berry', style: { hat: 'chef' }, lines: ['Mind the oven! Everything is hot and delicious.', 'Bring crops from the garden. I will show you what to do with them.', 'I tried the Giant Cake once. I got stuck in the door.'] },
  { id: 'paige', name: 'Paige', sp: 'barnowl', in: 'library', spot: [-3, -3], likes: 'fluff', style: { hat: 'glasses' }, lines: ['Shhh. Just kidding. Sing as loud as you like.', 'Every bird fact in here is true. I checked.', 'Try the quiz book. One new page every day.'] },
  { id: 'quill', name: 'Dr. Quill', sp: 'hoopoe', in: 'museum', spot: [0, -3.4], likes: 'stone', style: { hat: 'glasses' }, lines: ['Fish, critters, shells, stones! Show me everything.', 'Whatever you find gets its own place on these walls.', 'I pay good seeds to a serious collector.'] },
  { id: 'finn', name: 'Finn', sp: 'kingfisher', in: 'tackle', spot: [-2.6, -3], likes: 'fish', style: { hat: 'beanie' }, lines: ['Wait for the big splash, then pull. Not the little nibbles.', 'Some fish only wake up at night.', 'The biggest ones live out by the sunken ship.'] },
  { id: 'willow', name: 'Willow', sp: 'finch', in: 'loft', spot: [3, -3], likes: 'moss', style: { hat: 'flowers' }, lines: ['Over, under, over, under. That is the whole secret.', 'Weaver birds tie real knots with their beaks. True!', 'Spider silk is the best thread in the world.'] },
  { id: 'jojo', name: 'Jojo', sp: 'macaw', in: 'toys', spot: [0, -3.4], likes: 'seed', style: { hat: 'party' }, lines: ['Welcome to the best room in the world!', 'Do your chicks have toys? They need toys.', 'I test every toy myself. It is hard work.'] },
  { id: 'melody', name: 'Melody', sp: 'robin', in: 'music', spot: [3, -3], likes: 'berry', style: { hat: 'phones' }, lines: ['Play anything you like. There are no wrong notes.', 'If a friend stands in here, they hear you play.', 'A robin sings about ten different little tunes. I know twelve.'] },
  { id: 'basil', name: 'Basil', sp: 'hummingbird', in: 'green', spot: [2.8, -2.8], likes: 'nectar', lines: ['Warm in here, is it not? Plants adore it.', 'Buy a seed, plant it in the town garden, give it a drink.', 'Moonflowers take ages, but oh, they are worth it.'] },
  { id: 'nana', name: 'Nana Pearl', sp: 'mallard', in: 'cottage', spot: [-2.4, -2.2], likes: 'seed', style: { hat: 'flowers' }, lines: ['Come in, come in, you are all feathers and bones.', 'I raised eleven ducklings in this kitchen. Eleven!', 'There is always tea. Sit down, dear.'] },
  { id: 'wick', name: 'Keeper Wick', sp: 'puffin', in: 'light', spot: [2, -2.4], likes: 'fish', style: { hat: 'beanie' }, lines: ['I keep the light on so everyone gets home.', 'Look through the big glass. You can see all the islands.', 'On clear nights I wave at the moon.'] },
  { id: 'nilak', name: 'Nilak', sp: 'penguin', in: 'igloo', spot: [0, -2.6], likes: 'fish', style: { hat: 'scarf' }, lines: ['Warmest place on the island. It is made of snow!', 'Cocoa? I only spill a little.', 'Percy and Pebbles argue. I just listen.'] },
  { id: 'ace', name: 'Ace', sp: 'magpie', in: 'casino', spot: [0, -5.4], likes: 'stone', style: { hat: 'tophat' }, lines: ['Welcome to the Lucky Duck! It is only seeds, and it is only fun.', 'Here is a real tip: the house always wins a little. Stop while you are smiling.', 'The first spin of the wheel is free every day.'] },
  { id: 'freya', name: 'Lady Freya', sp: 'gyrfalcon', in: 'palace', spot: [2.4, -4.6], likes: 'stone', style: { hat: 'crown' }, lines: ['Welcome to the Winter Palace. Wipe your feet, or do not. It is all ice.', 'Eight ice friends hide on this island. Find one, and it gets a place in my hall.', 'My big window is empty. Would you cut a snowflake for it?', 'I am the largest falcon in the world. I also like tea.'] },
  { id: 'yuki', name: 'Yuki', sp: 'tern', in: 'hollow', spot: [3.4, 1.4], likes: 'fish', style: { hat: 'scarf' }, lines: ['I fly from one end of the world to the other, every single year.', 'The nine lanterns sleep. Touch one, and its neighbors wake or doze off too.', 'When all nine shine, the sky comes inside.', 'I have seen the First Flock carved on rocks in four different lands. Always with a star.'] },
  { id: 'lulu', name: 'Lulu', sp: 'motmot', in: 'canopy', spot: [-2.7, -2.1], likes: 'berry', style: { hat: 'flowers' }, lines: ['Welcome to the Treetop Inn! Mind the edge.', 'You can walk from tree to tree, all four of them. No flying, that is cheating.', 'My tail swings like a clock. That means I have seen you. It also means hello.', 'Hugo comes up for juice every night. He says he is close to something big.'] },
  { id: 'saffron', name: 'Madam Saffron', sp: 'pheasant', in: 'tent', spot: [-2.6, -2.7], likes: 'petal', style: { hat: 'shells' }, lines: ['Come in, come in! No seeds here. Seeds are boring. We swap!', 'Three swaps a day. Tomorrow I will want something else. I always do.', 'The carpet outside? It only bites if you wipe your feet on it.', 'A runner once swapped me a story for a drink of water. It was about a star.'] },
  { id: 'skerry', name: 'Skerry', sp: 'petrel', in: 'cabin', spot: [2.6, .2], likes: 'fish', style: { hat: 'captain' }, lines: ['A visitor! Mind the wet floor. It is always wet. We are under the sea.', 'I am the smallest seabird there is, nearly. And I cross whole oceans. Size is not everything.', 'My family has looked after this ship since the night it went down.', 'The bubbles outside are full of good air. Swim into them when your chest gets tight.'] },
  { id: 'lumi', name: 'Queen Lumi', sp: 'crane', in: 'cloudcastle', spot: [-2.4, -1.4], likes: 'nectar', style: { hat: 'none' }, lines: ['Welcome to my castle. Wipe your feet. Or do not. It is all cloud.', 'People ask where I got my crown. I was born with it, dear.', 'The machine makes the weather. I only make the decisions.', 'Sit on the throne, if you like. Everybody should be Queen for a minute.'] },
  { id: 'first', name: 'The First Bird', sp: 'archie', in: 'dawn', spot: [1.6, -.4], likes: 'fluff', lines: ['I was here before songs. You should have heard the quiet.', 'I have teeth, and claws on my wings, and a tail like a lizard. And feathers. The feathers were the good idea.', 'Every bird you have ever met is family. Every single one.', 'I could not fly very well, you know. I just kept jumping.'] },
];

export const NEW_PROJECTS = [
  { id: 'casino', name: 'The Lucky Duck casino', text: 'Bird games for seeds, out in the dunes of Sunstone Mesa: beetle races, slots, the egg shuffle and a free prize wheel.', need: { twig: 20, stone: 12, seeds: 80 } },
  { id: 'cannon', name: 'Bird cannon', text: 'Climb in. Boom. Land on another island, probably.', need: { stone: 14, clay: 6, seeds: 60 } },
  { id: 'wheel', name: 'Ferris wheel', text: 'Take a seat and see all of Old Harbor from above. It glows at night.', need: { twig: 24, vine: 6, seeds: 110 } },
  { id: 'work', name: 'Weavers\' workshop', text: 'A big loom in town. Weaving here is easier and earns extra stars.', need: { twig: 16, grass: 12, silk: 5 } },
];

// Indoors. Every room floats high above the clouds, out of sight, and its door is wherever `door` says: x, z and the way it faces.
// spots: [what it does, button text, x, z] measured from the middle of the room
export const ROOM_Y = 138;
export const ROOMS = [
  { id: 'oak', name: 'Oak Hall', door: [.6, -31.35, .22, .97], round: 1, w: 7, d: 7, h: 8, wall: '#a9764a', wall2: '#8d5f3a', floor: '#d6a468', spots: [['board', 'Town projects', -4.4, -2.6], ['gift', 'Town gift basket', 2.6, 3.6], ['journal', 'Your journal', -4.2, 2.4]] },
  { id: 'bakery', name: 'Crumb\'s Bakery', door: [1, 327.1, 0, 1], w: 6.5, d: 6, h: 5.5, wall: '#ffe3b8', wall2: '#f0b878', floor: '#e8c594', spots: [['cook', 'Cook something', 3.6, -3.4], ['cook', 'Cook something', -3.6, -3.4]] },
  { id: 'library', name: 'The Library', door: [-9, 326.6, 0, 1], w: 6.5, d: 6.5, h: 7, wall: '#7f9a8a', wall2: '#5a7466', floor: '#a9744a', spots: [['quiz', 'Quiz book', 2.6, -1], ['birds', 'Read about birds', -4.4, 1.2]] },
  { id: 'museum', name: 'The Museum', door: [28, 326.1, 0, 1], w: 11, d: 8, h: 6.5, wall: '#eef0f6', wall2: '#b9c4dc', floor: '#cfd3e0', spots: [['museum', 'Museum rewards', 0, -1], ['journal', 'Your journal', 0, 3]] },
  { id: 'tackle', name: 'Finn\'s Tackle Shop', door: [39, 327.1, 0, 1], w: 6, d: 5.5, h: 5, wall: '#a9d3dd', wall2: '#5f9aac', floor: '#c79a68', spots: [['sellfish', 'Sell fish', 0, -2.4], ['fishbook', 'Fish book', 4, 1]] },
  { id: 'loft', name: 'Willow\'s Loft', door: [-4.9, 360, 1, 0], w: 6, d: 6, h: 6.5, wall: '#f2dcc0', wall2: '#c99a6a', floor: '#d9b07c', spots: [['loom', 'Use the loom', -2, -2.6], ['mats', 'Buy weaving things', 3.8, 1.5]] },
  { id: 'toys', name: 'Jojo\'s Toy Box', door: [-5.4, 372, 1, 0], w: 6, d: 6, h: 6, wall: '#ffd1e3', wall2: '#ff9ac0', floor: '#ffe9a8', spots: [['toys', 'Make a toy', 0, -2.2], ['bounce', 'Bounce!', -3.4, 2.6]] },
  { id: 'music', name: 'Melody\'s Music Room', door: [34.9, 359, -1, 0], w: 6, d: 6, h: 6, wall: '#c9b8f0', wall2: '#8a6fd0', floor: '#b98a68', spots: [['piano', 'Play the piano', -1.6, -2.6], ['drums', 'Play the drums', 3.6, 2]] },
  { id: 'green', name: 'Basil\'s Greenhouse', door: [35.6, 371, -1, 0], w: 6, d: 6, h: 6, wall: '#cfeeda', wall2: '#7ac49a', floor: '#b98f68', glass: 1, spots: [['seeds', 'Buy garden seeds', 0, -2.6], ['sellcrops', 'Sell crops', -3.8, 1.5]] },
  { id: 'cottage', name: 'Nana Pearl\'s Cottage', door: [49.9, 356, -1, 0], w: 5.5, d: 5.5, h: 5, wall: '#f6d9c8', wall2: '#d98f7a', floor: '#c98f5c', spots: [['tea', 'Have tea and cookies', 1.4, .4]] },
  { id: 'mill', name: 'The Windmill', door: [-34, 369.8, 0, 1], round: 1, w: 5.5, d: 5.5, h: 9, wall: '#fff1dc', wall2: '#d9b98f', floor: '#b98a5c', spots: [['sellcrops', 'Sell crops', 0, -2.4]] },
  { id: 'light', name: 'The Lighthouse', door: [69, 322.9, 0, 1], round: 1, w: 5.5, d: 5.5, h: 8, wall: '#ffffff', wall2: '#e5786e', floor: '#b7bccb', spots: [['scope', 'Look through the big glass', -1.8, -2.6]] },
  { id: 'clock', name: 'The Clock Tower', door: [15, 344.6, 0, 1], w: 5, d: 5, h: 11, wall: '#e9d8bd', wall2: '#b9906a', floor: '#a98468', spots: [['bell', 'Ring the bell', 0, 0]] },
  { id: 'temple', name: 'Inside the Temple', door: [-304.1, 47, 1, 0], w: 10, d: 10, h: 8, wall: '#a89f86', wall2: '#7f775f', floor: '#b9b094', dark: 1, spots: [['chimes', 'Play the four chimes', 0, 1.6]] },
  { id: 'grotto', name: 'The Crystal Grotto', door: [-364, -8, 1, 0], round: 1, w: 9, d: 9, h: 7, wall: '#5f5a86', wall2: '#3f3a62', floor: '#6f6a92', dark: 1, spots: [['crystal', 'Chip the crystal', 0, -2]] },
  { id: 'igloo', name: 'Nilak\'s Igloo', door: [-24, -304.4, 0, -1], round: 1, w: 5, d: 5, h: 4.6, wall: '#eaf7fd', wall2: '#bfe0f0', floor: '#dcecf5', spots: [['cocoa', 'Drink cocoa', 2.4, .6]] },
  { id: 'tower', name: 'Tower Cellar', door: [-104, 51.4, 0, 1], w: 6.5, d: 6.5, h: 5, wall: '#8f8799', wall2: '#5f586b', floor: '#7f788c', dark: 1, spots: [['stash', 'Search the old barrels', 3.4, -3], ['hints', 'Read the wall', -4.6, 0]] },
  { id: 'casino', name: 'The Lucky Duck', need: 'casino', door: [CASINO[0] - 2.5, CASINO[1] + 3.4, -.6, .8], w: 9, d: 8, h: 6.5, wall: '#8a2f4f', wall2: '#5a1f3a', floor: '#c94a5f', spots: [['slots', 'Play the slots', -6.4, -2], ['race', 'Beetle races', 5.6, -2.6], ['eggs', 'Egg shuffle', 5.2, 3.4], ['spin', 'Prize wheel', -5.4, 3.8]] },
  { id: 'work', name: 'Weavers\' Workshop', need: 'work', door: [8.2, 7.4, 0, 1], w: 6.5, d: 6, h: 5.5, wall: '#f4e3c4', wall2: '#c08a4a', floor: '#c99a5f', spots: [['loom', 'Use the big loom', 0, -2.4]] },
  { id: 'palace', name: 'The Winter Palace', door: [34, -300.6, 0, -1], w: 10.5, d: 9, h: 9, wall: '#b9d4ff', wall2: '#8fa8ec', floor: '#dcecff', spots: [['flake', 'Cut a snowflake', 4, 3.2], ['frozen', 'The frozen door', -5, -7], ['icefolk', 'Ice friends', -8, -.6], ['icefolk', 'Ice friends', 8, -.6]] },
  { id: 'hollow', name: 'The Frozen Hollow', door: [-58.5, -379, -1, 0], round: 1, w: 7.5, d: 7.5, h: 7, wall: '#4f6490', wall2: '#33436b', floor: '#7f95bd', dark: 1, spots: [['lights', 'Touch the lanterns', 0, -.6]] },
  { id: 'canopy', name: 'The Treetop Inn', door: [-415.7, 27, 1, 0, 15.2], round: 1, w: 6.2, d: 6.2, h: 6, wall: '#f0d9a8', wall2: '#a9774a', floor: '#c99560', spots: [['juice', 'Drink jungle juice', 0, -2.2], ['drums', 'Play the drum', 3, -.8]] },
  { id: 'vault', name: 'The Lost Vault', lock: 'vault', door: [-336, -47.1, 0, 1], w: 6.4, d: 11, h: 6.5, wall: '#8f866a', wall2: '#5f7f5a', floor: '#6f6a55', dark: 1, spots: [['showpath', 'See the stones again', 0, 7.6], ['altar', 'The altar', 0, -7.4], ['vaultbox', 'Open the chest', -3.9, -6.4]] },
  { id: 'tent', name: 'Madam Saffron\'s Tent', door: [372, -40.1, 0, 1], round: 1, w: 6.6, d: 6.6, h: 6.4, wall: '#d96a52', wall2: '#a8325f', floor: '#e0b070', spots: [['trade', 'See today\'s swaps', 0, -2.2]] },
  { id: 'echo', name: 'The Painted Cave', door: [336.6, -60, 1, 0], w: 7.2, d: 7.2, h: 6.4, wall: '#b5684a', wall2: '#a85f42', floor: '#c98a5f', dark: 1, spots: [['paint', 'Look at the paintings', 0, -6]] },
  { id: 'burrow', name: 'Marina\'s Burrow', door: [120, -91.4, 0, 1], round: 1, w: 5.6, d: 5.6, h: 5.4, wall: '#8d6242', wall2: '#6b4630', floor: '#b98a5c', spots: [['shell', 'Listen to the shell', 0, -2.2]] },
  { id: 'cabin', name: 'The Captain\'s Cabin', door: [193.4, -78.6, .76, -.65, -11], w: 6.4, d: 6, h: 5.4, wall: '#a9774a', wall2: '#6b4630', floor: '#8d6242', spots: [['helm', 'Turn the wheel', 0, -2.4], ['shiplog', 'Read the log', -3.2, -1.8], ['niche', 'The little door', 3.6, -4.2]] },
  { id: 'cloudcastle', name: 'The Cloud Castle', door: [150, 221.9, 0, -1, 100], round: 1, w: 8.4, d: 8.4, h: 8.6, wall: '#cfdcff', wall2: '#f3f6ff', floor: '#f7f9ff', spots: [['throne', 'Sit on the throne', 0, -2.5], ['weather', 'The weather machine', 3.7, -.4]] },
  { id: 'dawn', name: 'Above Everything', door: [174, 207.4, 0, -1, 109], lock: 'sky', round: 1, w: 7.4, d: 7.4, h: 9, wall: '#ffc7a0', wall2: '#ffe3c2', floor: '#fff4e2', spots: [['firstnest', 'The first nest', -1.6, -.6]] },
];
ROOMS.forEach((r, i) => { r.x = (i % 6 - 2.5) * 60; r.z = ((i / 6 | 0) - 2) * 60; });
ROOMS.push(...HI_ROOMS.map(r => ({ ...r, x: r.at[0], z: r.at[1] }))); FISH.push(...HI_FISH); BUGS.push(...HI_BUGS); SHELLS.push(...HI_SHELLS); RECIPES.push(...HI_RECIPES, ...COZY_RECIPES); Object.assign(PERKS, HI_PERKS);
// Everybody's own birdhouse has a place of its own, worked out from their id so that friends can visit
export const DEN_DOOR = [-12.3, -26.3];
const slotOf = pid => [...String(pid || '')].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) >>> 0, 7) % 48;
export const denOf = pid => { const k = slotOf(pid); return { id: 'den', k, name: 'Birdhouse', need: 'houses', x: (k % 8 - 3.5) * 50, z: [-250, -210, -170, 170, 210, 250][k / 8 | 0], w: 6.5, d: 6.5, h: 5.5, wall: '#fff1dc', wall2: '#e0a96a', floor: '#d9b07c', spots: [['den', 'Decorate', 0, 1.5]] }; };
export const DEN_SPOTS = [['Back left', -4.6, -4.4], ['Back middle', 0, -4.8], ['Back right', 4.6, -4.4], ['Left', -4.9, 0], ['Right', 4.9, 0], ['Front left', -4.6, 4.4], ['Front right', 4.6, 4.4], ['Middle', 0, -.9]];
// A nest that is Roomy or bigger has a room inside. It has a place of its own too, worked out from the owner's id, or from the shared nest's id.
export const nookOf = (key, size) => { const k = [...String(key || '')].reduce((a, c) => Math.imul(a, 33) + c.charCodeAt(0) >>> 0, 11) % 128, w = [5.8, 5.8, 5.8, 6.9, 8.2][size]; return { id: 'nook', k, x: (k % 16 - 7.5) * 40, z: [-420, -380, -340, -300, 300, 340, 380, 420][k / 16 | 0], round: 1, w, d: w, h: [5, 5, 5, 5.6, 6.6][size], size, wall: '#a9794a', wall2: '#7d5530', floor: '#c79a63', spots: [['nook', 'Decorate', 0, .6]] }; };
// Places for furniture around the wall, then in the middle. A place keeps its number when the nest grows.
export const nookSpots = size => { const w = nookOf('', size).w, r = w - 1.6, at = (t, deg) => [t, Math.sin(deg / 57.3) * r, -Math.cos(deg / 57.3) * r], a = size < 3 ? [54, 104] : [42, 83, 124]; return [at('Back', 0), at('Back left', -a[0]), at('Back right', a[0]), at('Left', -a[1]), at('Right', a[1]), ...(size > 2 ? [at('Front left', -a[2]), at('Front right', a[2]), ['Middle', 0, -.9]] : []), ...(size > 3 ? [['Left of the middle', -3.2, -.4], ['Right of the middle', 3.2, -.4]] : [])]; };
export const NOOK_WALLS = ['#a9794a', '#d9b07c', '#ffd1e3', '#c9e8ff', '#d4f0c4', '#e2d4fa', '#ffe9a8', '#5a5a8a'];
export const DEN_WALLS = ['#fff1dc', '#ffd1e3', '#c9e8ff', '#d4f0c4', '#e2d4fa', '#ffe9a8', '#ffb8a0', '#5a5a8a'], DEN_FLOORS = ['#d9b07c', '#a9744a', '#f4ead8', '#9fd6c4', '#ff9ac0', '#6f6a92'];
