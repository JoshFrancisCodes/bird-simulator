// The DJ stage by the water at Ala Manu: who runs it, where it is, and the records. How a record is written: every line
// has eight bars or repeats, 'x' is a hit, 'o' a soft one, '-' holds, '.' waits. Songs use steps of the scale, 1 is home.
import { spotOf } from './hidata.js';
export const STAGE = spotOf.bigisle(-82, -28), BOOTH = [STAGE[0], STAGE[1] + 5], DECK = [STAGE[0], STAGE[1] + 6.3], FLOOR = [4.5, 3.2]; // middle of the dance floor, the desk, where the DJ stands, half the size of the floor
export const DJ_SPECIES = {
  shama: { name: 'White-rumped shama', latin: 'Copsychus malabaricus', npc: 1, hi: 1, likes: ['bug', 'berry'], eggs: ['#bfe0d8', 4], nest: 'Leaves and rootlets in a hole in a tree', fact: 'One of the best singers in the forest. It borrows bits of song from other birds and mixes them into its own.',
    fly: 14, dive: 1, breath: 12, call: [[1500, 2100, .1], [2100, 1700, .12], [1300, 1900, .08], [2400, 2400, .06], [1900, 1400, .16]],
    look: { s: .98, neck: .02, leg: .3, back: '#1c2140', belly: '#c8602a', head: '#1a1e3a', wing: '#232849', tip: '#12142a', tail: [1.15, .26], tailC: '#ffffff', beak: ['cone', '#15131a', 0, .2], legC: '#e8a8a0', chest: '#1c2140', patch: [['#ffffff', 0, .1, -.26, .16, .1, .14]], wingS: [.95, .46] } },
};
export const DJ_FOLK = [{ id: 'shimmy', name: 'DJ Shimmy', sp: 'shama', at: [DECK[0] + 2.7, DECK[1] + .5], far: 1, hi: 1, likes: 'berry', style: { hat: 'phones', feet: 'boogie.0' }, lines: ['Everybody in my family borrows songs from other birds. I just bought a table for it.', 'Do not look at the records. Look at the birds. Their feet tell you what to play next.', 'If two songs run at the same speed, nobody hears where one stops and the other starts. That is the whole magic.', 'My first party had one guest. It was a chicken. It was a GREAT party.', 'A good DJ plays what they asked for. A great DJ plays what they were about to ask for.'] }];
export const DJ_HATS = [['mirrorball', 'Mirror ball', 0]], DJ_FROM = { mirrorball: 'Become a scratcher at DJ Shimmy\'s stage, on the sunset side of the Big Island' };

// what a crowd can be in the mood for: [name, two colors]
export const MOODS = { sunny: ['Sunny', '#ffb52e', '#ff7a4a'], dreamy: ['Dreamy', '#8f7bff', '#4fb8e6'], groovy: ['Groovy', '#ff5fa8', '#a04fe0'], wild: ['Wild', '#ff4438', '#ffcf2e'] };
export const ASK = {
  sunny: [['Something sunny, please!', 'Play a beach song!', 'I want sunshine in my ears!'], ['I just had a shave ice. Match it.', 'My towel is dry and my drink has an umbrella.', 'Is it lunchtime? It feels like lunchtime.']],
  dreamy: [['Something dreamy, please.', 'A slow and soft one!', 'Play something for the moon.'], ['My feet hurt. In a nice way.', 'Look at that sky. Shh.', 'I would like to lean on somebody.']],
  groovy: [['Something groovy!', 'I want to shake my tail!', 'Play a funky one!'], ['I did not iron my feathers for nothing.', 'My hips have a question.', 'Watch this. No, wait for the right song.']],
  wild: [['Something WILD!', 'Louder! Faster!', 'Shake the whole beach!'], ['I had three coffees.', 'My mom said I have to be home soon. Hurry!', 'I want to forget my own name.']],
};
export const RECORDS = [
  { id: 'slippers', name: 'Rubber Slippers', mood: 'sunny', bpm: 102, key: 67, scale: 'major', chords: ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D'],
    drums: { k: '........x.......', r: '........x.....o.', h: 'x.x.x.x.x.x.x.x.', g: '......x.......x.', z: '..o...o...o...o.' }, fill: { t: '............x.x.', T: '........x.x.....' }, bassOn: 'round', bass: ['0 - . 0 . . 5 - 0 - . . 8 - 5 .', '0 - . 0 . . 5 - 8 - 5 . 3 - . .'], low: 7,
    comp: [['organ', '....x.......x...', 60, .32], ['uke', '..x...x...x...x.', 60, .2]], sings: 'steel', loud: .3, song: ['5 . 5 6 5 . 3 .', '2 . 2 3 2 - - .', '3 . 3 5 6 . 5 .', '4 . 3 2 1 - - .', '5 . 5 6 8 . 6 .', '5 . 3 2 2 - - .', '4 . 4 6 5 . 4 .', '3 2 . 2 2 - - .'] },
  { id: 'paddle', name: 'Paddle Out', mood: 'sunny', bpm: 112, key: 62, scale: 'major', chords: ['G', 'A', 'Bm', 'F#m', 'G', 'A', 'D', 'D'],
    drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.', z: 'o.oxo.oxo.oxo.ox', G: '...x......x.....' }, fill: { k: 'x...x...x.......', c: '....x.....x.x.xx' }, bassOn: 'round', bass: ['0 - . 0 . . 0 - . . 0 - . . 5 .'], low: 4, pump: .55,
    comp: [['uke', 'x..x..x...x.x...', 60, .22], ['pad', 'x---------------', 57, .26]], sings: 'marimba', loud: .42, song: ['6 . . 6 . . 5 . 6 . 8 . . . 6 .', '7 . . 7 . . 5 . 7 . 9 . . . 7 .', '8 . . 8 . . 6 . 8 . 10 . . . 8 .', '7 . . 7 . . 5 . 3 . 5 . . . . .', '6 . . 6 . . 5 . 6 . 8 . . . 6 .', '7 . . 7 . . 5 . 7 . 9 . . . 7 .', '8 . . 8 . . 5 . 10 . 9 . 8 . . .', '. . 5 . 6 . 8 . 5 - - - . . . .'] },
  { id: 'moon', name: 'Moon Over the Palms', mood: 'dreamy', bpm: 100, key: 65, scale: 'major', swing: .28, chords: ['Fmaj7', 'Dm7', 'Bbmaj7', 'C7', 'Am7', 'Dm7', 'Gm7', 'C7'],
    drums: { K: 'x......x..x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xo', r: '.......o........' }, fill: { s: '....x.......x..o', o: '..............x.' }, bassOn: 'round', bass: ['0 - - - . . 5 . 0 - - . . . 8 .'], low: 2,
    comp: [['keys', 'x-----..x----...', 57, .42]], sings: 'whistle', loud: .2, song: ['5 - - 3 5 - 8 -', '6 - - 5 3 - - .', '4 - - 6 8 - 7 6', '5 - - - . . 2 .', '3 - - 5 7 - 5 -', '6 - 5 - 3 - - .', '4 - 2 4 6 - 4 -', '5 - - 3 2 - - .'] },
  { id: 'tide', name: 'Tide Pool', mood: 'dreamy', bpm: 106, key: 57, scale: 'minor', chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'Em'],
    drums: { K: 'x.......x.x.....', s: '....x.......x...', h: 'x.xox.xox.xox.xo', z: '..x...x...x...x.' }, fill: { m: '........x.......', T: '..........x.....', t: '............x.x.' }, bassOn: 'growl', bass: ['0 . 0 0 . 0 0 . 0 . 0 0 . 0 8 .'], low: 4, bassV: .8,
    comp: [['pad', 'x---------------', 57, .42], ['marimba', 'x.x.x.x.x.x.x.x.', 69, .2, 1]], sings: 'lead', loud: .16, song: ['5 - - - 3 - 1 -', '6 - - - 5 - 3 -', '5 - - - 3 - 5 -', '7 - - - 5 - 2 -', '8 - - - 7 - 5 -', '6 - - - 8 - 6 -', '7 - - - 9 - 7 -', '5 - - - . . . .'] },
  { id: 'boa', name: 'Feather Boa', mood: 'groovy', bpm: 118, key: 62, scale: 'major', chords: ['Em7', 'A7', 'Dmaj7', 'Bm7', 'Em7', 'A7', 'Dmaj7', 'Bm7'],
    drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x...x...x...x...', o: '..x...x...x...x.', g: '...o..x....o..x.' }, fill: { s: '........x.x.xxxx' }, bassOn: 'slap', bass: ['0 . 8 . 0 . 8 . 0 . 8 . 5 . 8 .'], low: 2, pump: .35,
    comp: [['stab', '..x..x....x..x..', 60, .34], ['pad', 'x---------------', 62, .16]], sings: 'lead', loud: .17, song: ['4 - 4 5 4 - 2 .', '5 - 5 6 7 - 5 .', '8 - 7 8 10 - 8 .', '8 - 6 5 6 - - .', '4 - 4 5 6 - 8 .', '7 - 5 7 9 - 7 .', '10 - 9 8 10 - 8 .', '6 - 8 - 6 5 4 .'] },
  { id: 'strut', name: 'Chicken Skin Strut', mood: 'groovy', bpm: 108, key: 64, scale: 'dorian', swing: .12, chords: ['Em7', 'Em7', 'A7', 'A7', 'Em7', 'Em7', 'G', 'A7'],
    drums: { k: 'x..x......x..x..', s: '....x..o.o..x...', h: 'x.x.x.x.x.x.x...', o: '..............x.', G: '...x......x.....' }, fill: { s: '....x..o..x.xx.x' }, bassOn: 'slap', bass: ['0 . . 0 . . 8 . . 0 . 7 . 8 . .', '0 . . 0 . . 8 . . 0 . 5 . 7 8 .'], low: 4,
    comp: [['clav', 'x..xx.x...x.x..x', 55, .3]], sings: 'organ', loud: .3, song: ['. . 5 . 7 . 8 . . . 7 8 . . 5 .', '. . . . . . . . 3 4 . 3 1 . . .', '. . 4 . 6 . 8 . . . 6 8 . . 4 .', '. . . . . . . . 5 4 . 3 4 . . .', '. . 5 . 7 . 8 . . . 7 8 . . 5 .', '. . . . . . . . 3 4 . 3 1 . . .', '3 . 3 . 5 . 7 . . . 5 7 . . 5 .', '4 . 4 . 6 . 8 . 10 . 8 . 6 . 4 .'] },
  { id: 'lava', name: 'Lava Flow', mood: 'wild', bpm: 122, key: 60, scale: 'minor', chords: ['Cm', 'Ab', 'Eb', 'Bb', 'Cm', 'Ab', 'Eb', 'Bb'],
    drums: { k: 'x...x...x...x...', c: '....x.......x...', o: '..x...x...x...x.', h: 'xoxoxoxoxoxoxoxo' }, fill: { k: 'x...x...........', s: '........x.x.xxxx' }, bassOn: 'growl', bass: ['. . 0 0 . . 0 0 . . 0 0 . . 8 0'], low: 3, pump: .6,
    comp: [['pad', 'x---------------', 60, .34], ['stab', 'x..x..x.x..x..x.', 60, .22]], sings: 'stab', loud: .42, song: ['8 . 8 . 10 . 8 . 7 . 8 . . . 5 .', '8 . 8 . 10 . 8 . 6 . 8 . . . 10 .', '10 . 10 . 12 . 10 . 9 . 7 . . . 5 .', '9 . 9 . 11 . 9 . 7 . 9 . . . 7 .', '8 . 8 . 10 . 8 . 7 . 8 . . . 5 .', '8 . 8 . 10 . 8 . 6 . 8 . . . 10 .', '10 . 10 . 12 . 10 . 9 . 7 . . . 5 .', '9 . 9 . 11 . 9 . 11 . 9 . 7 . 5 .'] },
  { id: 'drums', name: 'Big Wave Drums', mood: 'wild', bpm: 116, key: 62, scale: 'minor', chords: ['Dm', 'Dm', 'C', 'C', 'Dm', 'Dm', 'Bb', 'C'],
    drums: { K: 'x...x...x...x...', t: 'x..x..x.....x...', T: '..........x...x.', m: '....x..x........', G: '..x..x..x..x.xx.', g: 'o......o......o.', z: 'x.xxx.xxx.xxx.xx' }, fill: { m: 'x.xx............', T: '....x.xx........', t: '........x.xxxxxx' }, bassOn: 'growl', bass: ['0 - . . . . 0 - . . 0 . 5 . 7 .'], low: 0, bassV: 1.1,
    comp: [['organ', '......x.......x.', 57, .3]], sings: 'whistle', loud: .24, song: ['1 . 3 4 5 - - .', '. . 7 5 4 . 3 .', '7 . 9 7 4 - - .', '. . 4 5 4 . 2 .', '8 . 10 11 12 - - .', '. . 7 8 7 . 5 .', '6 . 6 8 10 - 8 .', '9 . 7 . 4 . 2 .'] },
];
