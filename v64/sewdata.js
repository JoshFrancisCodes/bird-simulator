// Your own fashion brand, all the plain data: colors, fabrics, shapes, patterns, customers. No page needed, so it can be tried in Node.
// Only ever add to the END of the lists a design is made of: a finished piece is saved as a row of numbers into them.

// ---------- colors ----------
export const INKS = [
  ['Chalk', '#fffaf0'], ['Oat', '#ecdcc0'], ['Sand', '#d8b98a'], ['Cinnamon', '#a9683f'], ['Cocoa', '#5f3b2c'], ['Ink', '#2a2632'],
  ['Pebble', '#c9c6cc'], ['Slate', '#77808f'], ['Midnight', '#2c3558'], ['Navy', '#33508f'], ['Sky', '#7fc4ee'], ['Ice', '#cfe9f6'],
  ['Lagoon', '#2f9fb0'], ['Seafoam', '#9adfca'], ['Pine', '#2f6650'], ['Fern', '#5fa457'], ['Lime', '#b5d95a'], ['Moss', '#8a9560'],
  ['Butter', '#ffe695'], ['Sunflower', '#ffc12e'], ['Mango', '#ff9d3c'], ['Papaya', '#ff7a4a'], ['Chili', '#dd3b3b'], ['Ruby', '#a52a48'],
  ['Hibiscus', '#f0476c'], ['Guava', '#ff8f94'], ['Blush', '#fcc9c9'], ['Bubblegum', '#ff8fc4'], ['Orchid', '#c270c8'], ['Taro', '#a58ad2'],
  ['Lilac', '#d9c8f4'], ['Plum', '#663c78'], ['Peacock', '#1c6f80'], ['Clay', '#c96f50'], ['Gold', '#d9a336'], ['Silver', '#dfe4ec'],
];
export const HUES = { red: [22, 23, 24], pink: [24, 25, 26, 27], orange: [20, 21, 33], yellow: [18, 19, 34], green: [13, 14, 15, 16, 17], blue: [8, 9, 10, 11, 12, 32], purple: [28, 29, 30, 31], brown: [2, 3, 4, 33], dark: [4, 5, 7, 8, 14, 23, 31], pale: [0, 1, 6, 11, 18, 26, 30, 35], bright: [12, 15, 16, 19, 20, 21, 22, 24, 27, 28, 9, 10] };

// ---------- fabrics ----------
// How it is made and how it behaves, 0 to 5. pile: it has a direction, so every piece has to lie the same way round.
// needle: 0 all-round, 1 ball tip, 2 fine and sharp, 3 strong. iron: 0 cool, 1 warm with steam, 2 hot. look: how it is drawn, in sewcloth.js
const F = (id, name, made, look, price, lvl, p, needle, iron, say, fact, o = {}) => ({ id, name, made, look, price, lvl, warm: p[0], airy: p[1], dry: p[2], stretch: p[3], drape: p[4], tough: p[5], soft: p[6], shine: p[7], needle, iron, say, fact, ...o });
export const TRAITS = [['warm', 'Warm'], ['airy', 'Airy'], ['dry', 'Keeps rain out'], ['stretch', 'Stretchy'], ['drape', 'Flows'], ['tough', 'Tough'], ['soft', 'Soft'], ['shine', 'Shiny']];
export const CLOTHS = [
  F('jersey', 'Cotton jersey', 'Knitted', 'jersey', 5, 0, [2, 4, 0, 4, 3, 2, 4, 0], 1, 2, 'T-shirt cloth. It gives when you move.', 'Your softest T-shirt is not woven at all. It is knitted, one long thread in thousands of tiny loops, and the loops are what stretch.'),
  F('poplin', 'Cotton poplin', 'Woven', 'plain', 5, 0, [1, 4, 0, 0, 2, 3, 2, 1], 0, 2, 'Crisp and smooth. The classic shirt.', 'Woven means threads going over and under each other, like a basket. That hardly stretches, so a poplin shirt needs an opening to get into.'),
  F('linen', 'Linen', 'Woven', 'linen', 8, 0, [0, 5, 0, 0, 2, 4, 2, 0], 0, 2, 'The coolest thing to wear on a hot day.', 'Made from the stems of the flax plant. It creases the moment you sit down, and everybody has agreed to call that charming.'),
  F('denim', 'Denim', 'Woven', 'denim', 7, 0, [2, 2, 1, 0, 1, 5, 1, 0], 3, 2, 'Stiff at first, yours forever.', 'Look closely and you see slanted lines. That weave is called twill. Only the threads going one way are dyed, so the inside is paler and it fades where you bend.'),
  F('woolknit', 'Wool knit', 'Knitted', 'knit', 10, 0, [5, 3, 1, 4, 2, 2, 4, 0], 1, 1, 'A sweater that is still only cloth.', 'Wool curls, and the curls trap air. The air is what keeps you warm. It even stays fairly warm when it is damp.'),
  F('fleece', 'Fleece', 'Knitted', 'fleece', 6, 0, [4, 2, 1, 2, 2, 3, 5, 0], 1, 0, 'Fluffy on both sides, light as a chick.', 'Fleece is plastic, brushed until it is fuzzy. Some of it is spun from old drink bottles. Keep a hot iron away from it, or it melts.'),
  F('rayon', 'Rayon', 'Woven', 'silky', 8, 1, [1, 4, 0, 0, 5, 2, 4, 2], 2, 1, 'Falls like water. The old aloha shirt cloth.', 'Rayon starts as wood. The pulp is turned into syrup and squeezed through tiny holes into thread. Many of the famous old aloha shirts were rayon.'),
  F('cord', 'Corduroy', 'Woven', 'cord', 9, 1, [4, 2, 0, 0, 1, 4, 4, 0], 0, 1, 'Soft ridges, and a small zip-zip noise when you walk.', 'The ridges are called wales. Stroke it one way and it is smooth, the other way it is rough and looks darker. So every piece must point the same way.', { pile: 1 }),
  F('satin', 'Silk satin', 'Woven', 'satin', 18, 1, [2, 3, 0, 0, 5, 1, 5, 5], 2, 0, 'Shines like the moon on the bay. Slippery to sew.', 'Silk is the fiber, satin is the weave. One silkworm cocoon is a single thread, hundreds of meters long.', { slip: 1 }),
  F('waxed', 'Waxed canvas', 'Woven', 'waxed', 12, 1, [3, 1, 5, 0, 0, 5, 0, 1], 3, 0, 'Rain gives up and rolls off.', 'Sailors noticed that wet sails caught the wind better, so they oiled them, and then wore the leftovers. Do not iron it hot: the wax comes out.'),
  F('tweed', 'Tweed', 'Woven', 'tweed', 13, 2, [5, 2, 2, 0, 1, 5, 1, 0], 0, 1, 'Woolly, speckled and very sure of itself.', 'Tweed is dyed before it is spun, so one thread can hold five colors. From far away it looks like a hillside.'),
  F('velvet', 'Velvet', 'Woven', 'velvet', 17, 2, [4, 1, 0, 0, 4, 2, 5, 3], 2, 1, 'Drinks the light. Everybody will want to pet you.', 'Velvet is woven as two cloths face to face, and then a blade cuts them apart. The cut threads stand up, and all of them lean the same way.', { pile: 1, slip: 1 }),
  F('swim', 'Swim knit', 'Knitted', 'swim', 9, 2, [1, 2, 3, 5, 3, 3, 3, 3], 1, 0, 'Stretches four ways and dries in no time.', 'Nylon with a little elastane. Some of it is made from old fishing nets pulled out of the sea.'),
  F('chiffon', 'Silk chiffon', 'Woven', 'chiffon', 16, 2, [0, 5, 0, 0, 5, 0, 4, 1], 2, 0, 'Nearly not there. Floats behind you.', 'The threads are twisted so hard that the cloth ends up airy and a little rough. Sewers put tissue paper under it so that it holds still.', { slip: 1 }),
  F('quilted', 'Quilted puff', 'Woven', 'puff', 14, 3, [5, 1, 3, 0, 0, 3, 4, 2], 0, 0, 'A duvet with sleeves. Filled with recycled fluff.', 'The stitched lines keep the filling from sliding to the bottom. You can also fill it with down. We do not ask where the down comes from.'),
  F('sequin', 'Sequin mesh', 'Knitted', 'sequin', 22, 3, [1, 3, 0, 3, 4, 1, 0, 5], 1, 0, 'For birds who are also a disco ball.', 'Every sequin is held by a stitch. When you cut it they scatter, and you will find them in your nest until the end of time.', { pile: 1 }),
];
export const NEEDLES = [['All-round', 'A bit of a point, a bit of a ball', 'for most woven cloth'], ['Ball tip', 'Slides between the loops instead of cutting them', 'for knits'], ['Fine and sharp', 'Leaves the smallest holes', 'for silky, delicate cloth'], ['Strong', 'Goes through thick layers without bending', 'for denim and canvas']];
export const IRONS = [['Cool', 'for silk, and anything made of plastic or wax'], ['Warm, with steam', 'for wool, rayon and pile'], ['Hot', 'for cotton and linen']];

// ---------- the shape ----------
// a and b: where it starts and ends on the body. The rest is explained in wear.js, at CUT
export const SHAPES = [
  ['Top', { a: .66, b: 1.97 }], ['Dress', { a: .7, b: 2.24, flare: .14, wave: .012, n: 10 }], ['Skirt', { a: 1.5, b: 2.15, flare: .14, belt: 1 }], ['Dungarees', { a: 1.3, b: 2.12, bib: 1 }],
  ['Jacket', { a: .62, b: 2.04, k: 1.05, open: .3 }], ['Coat', { a: .56, b: 2.28, k: 1.06, flare: .06, open: .14 }], ['Cape', { a: .54, b: 2.12, k: 1.08, flare: .24, wave: .012, n: 7, open: .34 }], ['Apron', { a: .8, b: 2.1, k: 1.05, apron: 1 }],
];
export const NECKS = ['Round', 'Wide', 'V-neck', 'Collar', 'Turtleneck', 'Hood', 'Ruffle', 'Bow'];
export const SLEEVES = ['No sleeves', 'Short', 'Elbow', 'Long', 'Puff', 'Bell'];
export const LENGTHS = ['Cropped', 'Usual', 'Long'], FITS = ['Close', 'Easy', 'Big'];
export const HEMS = ['Straight', 'Swing', 'Ruffle', 'Pleats', 'Fringe'];
export const FRONTS = ['Closed', 'Buttons', 'Zip', 'Open'];
export const EXTRAS = ['Nothing', 'Chest pocket', 'Big pouch', 'Belt', 'Your badge', 'Flowers', 'Big bow', 'Gold braid'];
// what you can change on each shape: necks, sleeves, front
export const HAS = [[1, 1, 1], [1, 1, 1], [0, 0, 0], [0, 0, 0], [1, 1, 1], [1, 1, 1], [1, 0, 0], [0, 0, 0]];
// The paper pattern: pieces on squares of cloth, 8 squares wide. [name, rows from the neck down, how many]
const P = (n, rows, k = 1) => ({ n, rows, k });
const BODY = ['.##.', '####', '####', '####'], LONGB = ['.##.', '####', '####', '####', '####', '####'], HALF = ['.#', '##', '##', '##'], COATB = ['.#', '##', '##', '##', '##', '##'], SL = [['###'], ['###', '###'], ['.#.', '###', '###']];
export function piecesOf(d) {
  const s = d.sh, l = [], sl = HAS[s][1] ? d.sl : 0;
  if (s === 0) l.push(...(d.fr === 1 || d.fr === 2 || d.fr === 3 ? [P('Front', HALF, 2)] : [P('Front', BODY)]), P('Back', BODY)); if (s === 1) l.push(P('Front', LONGB), P('Back', LONGB)); if (s === 2) l.push(P('Skirt', ['.##.', '####', '####'], 2), P('Waistband', ['#####'])); if (s === 3) l.push(P('Bib', ['.##.', '.##.', '####']), P('Leg', ['##', '##', '##'], 2), P('Strap', ['###'], 2));
  if (s === 4) l.push(P('Front', HALF, 2), P('Back', BODY)); if (s === 5) l.push(P('Front', COATB, 2), P('Back', LONGB)); if (s === 6) l.push(P('Cape half', ['..##', '.###', '####', '####'], 2)); if (s === 7) l.push(P('Apron', ['.##.', '.##.', '####', '####', '####']), P('Ties', ['####'], 2));
  if (sl) l.push(P('Sleeve', SL[[0, 0, 1, 2, 1, 2][sl]], 2)); if (HAS[s][0]) { if (d.nk === 3) l.push(P('Collar', ['###'])); if (d.nk === 4) l.push(P('Neck', ['###'])); if (d.nk === 5) l.push(P('Hood', ['##.', '###', '###'])); if (d.nk === 6) l.push(P('Ruffle', ['####'])); if (d.nk === 7) l.push(P('Bow', ['##', '##'])); }
  if (d.hm === 2) l.push(P('Hem ruffle', ['######'])); if (d.ex === 2) l.push(P('Pouch', ['##'])); if (d.ex === 6) l.push(P('Bow', ['###', '###'])); return l.flatMap(p => Array.from({ length: p.k }, () => ({ n: p.n, rows: p.rows })));
}

// ---------- the look ----------
export const PATTERNS = [['Plain', 0], ['Stripes', 1], ['Pinstripe', 1], ['Gingham', 1], ['Plaid', 2], ['Dots', 1], ['Zigzag', 1], ['Houndstooth', 1], ['Print', 2], ['Dip dye', 1], ['Tie dye', 2], ['Color block', 1]]; // name, how many colors besides the cloth
export const LINES = ['Around', 'Up and down', 'Slanted'], SIZES = ['Huge', 'Big', 'Medium', 'Small'];
export const REPEATS = [['Block', 'Straight rows and columns, like tiles. Tidy, but your eye finds the rows.'], ['Half-drop', 'Every second column slides down by half. The rows disappear, which is why designers love it.'], ['Brick', 'Every second row slides sideways, like a brick wall.'], ['Mirror', 'Every second one is flipped. It makes shapes between the shapes.'], ['Tossed', 'Scattered, turned every way. No top and no bottom, so the pieces can be cut any way round.']];
export const FREE = 4; // the repeat that has no up or down
export const RANKS = [[0, 'Beginner', 'Six cloths to start with'], [14, 'Stitcher', 'Rayon, corduroy, satin and waxed canvas'], [45, 'Dressmaker', 'Tweed, velvet, swim knit and chiffon. Plumaria will hang up your clothes'], [100, 'Designer', 'Quilted puff and sequins. Customers pay a third more'], [190, 'Fashion house', 'A golden thimble hat for you, and everybody has heard of you']];

// ---------- customers ----------
// wants: [kind, what, words when it is right, words when it is wrong]. Kinds: a trait with the least or most of it, a part of the shape, a color family, a pattern
export const CLIENTS = [
  ['misty', 'Misty', 'uau', 'I live in the Cloud Swamp. It has rained since I hatched. I want ONE dry afternoon. And a hood, please.', [['min', 'dry', 4, 'Not one drop got in!', 'I am wet. It let the rain straight through. Something waxed, maybe?'], ['is', 'nk', [5], 'And a hood. Bliss.', 'My head is still wet. I did say a hood.']]],
  ['gale', 'Aunty Gale', 'nene', 'Lunch on the beach, at noon, in August. I need to breathe in it. Something yellow, like the sun.', [['min', 'airy', 4, 'The wind goes right through it. Lovely.', 'I am steaming like a dumpling. Linen breathes. This does not.'], ['hue', 'yellow', 0, 'As yellow as noon!', 'It is nice. It is not yellow.']]],
  ['crash', 'Crash', 'booby', 'I land on my face. Every time. I need something that survives me.', [['min', 'tough', 5, 'I have crashed twice already and there is not a scratch on it!', 'It ripped on the first landing. Denim or canvas would have lived.'], ['is', 'sh', [0, 3, 4], 'And I can still move.', 'It is a bit long. I trip on it, and then I crash.']]],
  ['stella', 'Stella', 'whitetern', 'Tonight I dance under the lights at the Center Stage. When I turn, I want it to flow. When I stop, I want it to shine.', [['min', 'drape', 4, 'It turned one second after I did. Perfect.', 'It stands there like a cardboard box. It needs cloth that flows.'], ['min', 'shine', 3, 'Somebody asked if I was the moon.', 'Nobody could see me. It has to shine.'], ['is', 'sh', [1, 2, 6], '', 'I had hoped for something to twirl in. A dress, a skirt, a cape.']]],
  ['flex', 'Coach Flex', 'moa', 'Stretching class, six in the morning. Everything has to stretch. EVERYTHING.', [['min', 'stretch', 4, 'Look! I can put my foot behind my head! Do not look!', 'I bent over and it went rrrrip. It has to be a knit. Knits stretch.'], ['is', 'ft', [0, 1], '', 'So much cloth. I got tangled in it.']]],
  ['frosti', 'Mr. Frosti', 'uau', 'I took a job on Frostfeather. There is snow there. Real snow! In my own nest! Nobody told me.', [['min', 'warm', 5, 'Toasty. I ate my lunch in a snowdrift.', 'My beak froze shut. Wool, tweed, something puffy, please!'], ['is', 'sl', [3, 5], '', 'My wings are cold. I needed long sleeves.']]],
  ['peanut', 'Peanut', 'zebradove', 'It is my first day of school! I want strawberries on it. Or fruit. ANY fruit. And it cannot be scratchy.', [['motif', '', ['berry', 'pine', 'cherry'], 'FRUIT! It has FRUIT on it!', 'There is no fruit on it. I looked everywhere.'], ['min', 'soft', 4, 'It is so soft I fell asleep in math.', 'It is scratchy. I scratched all day.']]],
  ['tycoon', 'Ms. Pinfeather', 'iwa', 'I run three fish companies. When I walk in, I want them to sit up straight. Stripes. Dark. With a collar.', [['pat', '', [1, 2], 'Sharp stripes. Somebody called me sir.', 'I asked for stripes. I always get what I ask for. Nearly always.'], ['hue', 'dark', 0, 'Serious. Good.', 'Too cheerful. They smiled at me.'], ['is', 'nk', [3], 'A collar means business.', 'No collar? They thought that I was on holiday.']]],
  ['wave', 'Little Kai-Boy', 'kolea', 'I am learning to surf! I mostly fall in. It has to dry fast, and I want waves or fish on it.', [['min', 'dry', 3, 'Dry again before I fell in again!', 'It drank the whole bay. I can hardly stand up.'], ['motif', '', ['wave', 'fish', 'shell'], 'It has the sea on it!', 'No waves on it. I have plenty of real ones, I guess.']]],
  ['nana', 'Nana Plume', 'pueo', 'Something soft for my rocking chair, dear. Purple. My husband always said purple.', [['min', 'soft', 4, 'Oh, it is like a hug.', 'It is a little rough for these old feathers.'], ['hue', 'purple', 0, 'He would have loved this.', 'A pretty color. But not purple, dear.'], ['min', 'warm', 3, '', 'It is a bit thin for the evenings.']]],
  ['bzz', 'DJ Bzz', 'myna', 'I play at the stage on Friday. I want them to see me from the parking lot. LOUD. A pattern! Colors!', [['notpat', '', [0], 'It is so loud I turned my music up!', 'It is plain. Plain! I am not a plain bird!'], ['hue', 'bright', 0, 'They saw me from Waikīkī.', 'A bit sleepy, this color.'], ['min', 'shine', 2, '', 'It could have sparkled a little more.']]],
  ['herb', 'Professor Herb', 'auku', 'I study ferns in Mānoa. I sit very still in wet leaves for hours. Something green, so that the ferns do not notice me.', [['hue', 'green', 0, 'A snail walked over me. The highest praise.', 'The ferns noticed.'], ['min', 'dry', 2, 'And a dry tail!', 'My tail is soaked. Wet leaves, remember?'], ['min', 'warm', 2, '', 'It gets chilly when you do not move for five hours.']]],
  ['chef', 'Tiny', 'javasparrow', 'I cook. I spill. I need an apron that can take it, with a big check, like a proper kitchen.', [['is', 'sh', [7], 'A real apron!', 'It is lovely, but it is not an apron.'], ['pat', '', [3, 4, 7], 'Checks! Now I look like I can cook.', 'I wanted checks. Gingham, plaid, something square.'], ['min', 'tough', 3, '', 'It did not survive the soup.']]],
  ['bride', 'Leilani', 'redcrest', 'I am getting married on the beach! Pale, floaty, flowers somewhere. I am NOT nervous. Do I look nervous?', [['hue', 'pale', 0, 'It is the color of the morning.', 'It is a strong color for a wedding.'], ['min', 'drape', 4, 'It floated all the way down the beach!', 'It is rather stiff. I walked down the beach like a tent.'], ['flower', '', 0, 'And flowers!', 'I could not find the flowers.']]],
  ['ghost', 'Hush', 'pueo', 'I fly at night. Nobody must see me. Dark, plain, and quiet cloth. Nothing that rustles or shines.', [['hue', 'dark', 0, 'Hello. I have been here for ten minutes.', 'Everybody waved at me. Everybody.'], ['pat', '', [0], '', 'A pattern? At night? They could see me from the moon.'], ['max', 'shine', 1, 'Not a glint.', 'I shone. An owl must not shine.']]],
  ['picnic', 'The Finch Twins', 'waxbill', 'We share everything, so one is enough. Red, cute, and cool enough for a picnic. We want to match the blanket.', [['hue', 'red', 0, 'As red as jam!', 'It is not red. The jam will show.'], ['pat', '', [3, 5, 4], 'It matches the blanket!', 'It does not match the blanket. Think checks. Or dots.'], ['min', 'airy', 3, '', 'We got very warm. There are two of us in here.']]],
];

// Things worth knowing, said by the teacher when you wait for something
export const TIPS = ['In a real workshop, up to a quarter of the cloth ends up on the floor. Lay the pieces close.', 'The arrow on a paper pattern goes along the cloth, never across. Cut it crooked, and the seam wanders around your leg after the first wash.', 'Measure twice, cut once. I have it embroidered on a pillow. The pillow is crooked.', 'Pins out before the needle gets there. A needle that hits a pin breaks, and then it flies.', 'Press every seam as you go. Half of sewing is ironing. Nobody tells you that at the start.', 'Sew it with the pretty sides facing each other. Then turn it around, and all the mess is inside.', 'Cloth cut on the slant, on the bias, stretches and hugs. That is how a plain woven silk can cling.', 'Stand back. A print you love on the table can vanish from three meters away, or shout.'];
