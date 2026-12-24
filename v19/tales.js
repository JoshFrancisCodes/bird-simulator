// The stories: rare things found in one place that open something in another. Every step is somebody to talk to, something
// to find, or somewhere to use it. S.tales keeps { at: steps done in each story, has: rare things in your wings }.
//
// The world behind them: long ago the First Flock crossed the sea behind a star lantern, lit by the First Bird. In a great
// storm its ship, the Sunken Star, went down and the star broke in four. Four keepers each carried a piece to an island and
// locked it away: winter (Frostfeather), green (the jungle), sun (the mesa) and sea (the harbor). Whole again, it lights a
// door in the clouds, and the First Bird is waiting behind it.
import { THREE, Mesher, G, SOFT, stick } from './kit.js';
import { h, toast, sheet } from './ui.js';
import { sfx, call } from './audio.js';
import { ROOMS, ROOM_Y, RECIPES } from './more.js';

// id: name, color for the journal, what the journal says, model
export const RARE = {
  lens: ['Brass lens', '#f0b43a', 'Tiny writing looks big through it.', m => { m.add(G.ring, '#e0a02e', { at: [0, .4, 0], s: [.34, .34, .5] }); m.add(G.disc, '#bfeaff', { at: [0, .4, 0], rot: [1.57, 0, 0], s: [.3, .04, .3] }); stick(m, [0, .1, 0], [0, -.25, 0], .06, '#8d5c33', G.tube); }],
  icekey: ['Key in a lump of ice', '#8fd8f2', 'The ice never melts, not even in the sea.', m => { m.add(G.rock, '#a9e4f7', { at: [0, .36, 0], s: [.42, .36, .34], top: '#ffffff' }); m.add(G.ring, '#e8edf5', { at: [0, .8, 0], s: [.16, .16, .3] }); }],
  key: ['Silver star key', '#dfe6f2', 'The end is shaped like a star.', m => { m.add(G.ring, '#f2f5fb', { at: [0, .6, 0], s: [.18, .18, .4] }); stick(m, [0, .42, 0], [0, -.05, 0], .05, '#dfe6f2', G.tube); }],
  winter: ['Winter piece of the star', '#8fe6ff', 'Cold, bright, and one quarter of something.', m => { m.add(G.cone5, '#c9f4ff', { at: [0, .6, 0], s: [.3, .8, .16], top: '#ffffff' }); m.add(G.cone5, '#8fd8f2', { at: [.2, .3, 0], rot: [0, 0, -1.9], s: [.2, .6, .12], top: '#ffffff' }); }],
  conch: ['Old conch horn', '#ffb48f', 'It sounds a bit rude. Somebody will love it.', m => { m.add(G.cone, '#ffcfae', { at: [0, .3, 0], rot: [1.2, 0, 0], s: [.26, .7, .26], top: '#ff9a7f' }); }],
  rose: ['Frostrose', '#ff9ac8', 'A flower made of ice. It only grows on ice that floats.', m => { stick(m, [0, -.1, 0], [0, .4, 0], .035, '#5fae8a', G.tube); for (let i = 0; i < 10; i++) m.add(G.small, i % 2 ? '#ffb8dc' : '#ffffff', { at: [Math.cos(i * 1.26) * .16, .46 + (i > 4) * .09, Math.sin(i * 1.26) * .16], rot: [0, -i * 1.26, .6], s: [.15, .04, .11] }); m.add(G.small, '#ff7eb6', { at: [0, .58, 0], s: .09 }); }],
  pebble: ['Percy\'s best pebble', '#6f9fe8', 'Blue, with a white heart on it.', m => { m.add(G.ball, '#6f9fe8', { at: [0, .2, 0], s: [.26, .18, .2] }); }],
};
const SEA = [188, -78], FLOE = [-78.4, -291.4];
// talk: who says it. find: where it lies. use: where it is needed, with the words on the button. clue: what the journal says while you look.
export const TALES = [
  { id: 'winter', name: 'The door behind the throne', part: 'The broken star, part 1 of 5', seeds: 60, more: 'The star piece points at green land, far to the west. That part of the story opens when the jungle does, in the next update.', steps: [
    { talk: 'freya', clue: 'Lady Freya in the Winter Palace, on Frostfeather, has a door that nobody can open.', say: 'Do you see the frozen door behind my throne? My family has guarded it for a hundred winters, and nobody ever told us why. A lighthouse keeper took the key away, far over the sea. If you find it, I will let you look first.', did: 'Lady Freya told you about a frozen door. A lighthouse keeper took the key over the sea.' },
    { talk: 'wick', clue: 'A lighthouse keeper took the key across the sea. Which island has a lighthouse?', say: 'The palace key? My great-grandmother hid it, the night the big ship went down. She wrote down where, but in letters as small as mites! I need my brass lens. I left it in the cellar of a tumbledown tower, on the home island.', did: 'Keeper Wick has a note about the key, in tiny letters. The lens to read it is in an old tower cellar.' },
    { find: 'lens', in: 'tower', at: [-2.6, 1.05, -5.4], clue: 'Wick left a brass lens in the cellar of the Tumbledown Tower, on the home island.', did: 'You found the brass lens on an old box.' },
    { talk: 'wick', take: 'lens', clue: 'Bring the brass lens to Keeper Wick in the lighthouse.', say: 'Let me see. “I dropped it where the star went to sleep, by the golden nose of the ship.” That is the Sunken Star, east of the home island! Under the water. Take a very deep breath.', did: 'The note says: by the golden nose of the sunken ship.' },
    { find: 'icekey', at: [SEA[0] - 9.4, undefined, SEA[1] - 7], clue: 'The key lies under the sea, by the golden nose of the Sunken Star, east of the home island.', did: 'You found the key at the bottom of the sea, stuck in a lump of ice.' },
    { use: 'spring', text: 'Melt the ice off the key', take: 'icekey', give: 'key', clue: 'The key is stuck in ice that will not melt. Somewhere on Frostfeather there must be hot water.', say: 'The ice cracks, hisses, and slides away. A silver key, shaped like a star!', did: 'The hot spring melted the ice.' },
    { use: 'frozen', text: 'Unlock the frozen door', take: 'key', give: 'winter', clue: 'Take the silver key to the frozen door in the Winter Palace.', did: 'Behind the door was a piece of a star, and a message from the First Flock.',
      read: ['We were one flock once. We crossed the sea behind a star lantern, and the First Bird lit it for us.', 'Then came the storm. The ship went down, and the star broke in four.', 'So four of us flew four ways, and each hid a piece. I took the winter piece to the coldest place I knew.', 'If you can read this, bring them together again. She is still waiting for us, somewhere above the clouds.'] },
    { talk: 'freya', clue: 'Tell Lady Freya what was behind her door.', say: 'A star, broken in four! So that is what we were guarding. Look, it glows when you turn it west. There is green land that way. Keep it safe, and find the others.', did: 'The star piece glows when it points west, at green land.' } ] },
  { id: 'pebble', name: 'Percy\'s best pebble', part: 'A long trail of swaps', seeds: 40, home: 'globe', steps: [
    { talk: 'percy', clue: 'Percy in the Pebble Colony, on Frostfeather, has lost something.', say: 'My best pebble is gone! It is blue, with a white heart on it. My dad gave it to my mum. I am not saying it was Pebbles. But it was Pebbles.', did: 'Percy\'s best pebble is gone. It is blue, with a white heart.' },
    { talk: 'pebbles', clue: 'Percy thinks Pebbles has it. She is close by.', say: 'I only borrowed it! And then I swapped it for a bowl of hot soup, from Nilak in the igloo. It was very good soup.', did: 'Pebbles swapped it for soup.' },
    { talk: 'nilak', clue: 'Pebbles gave it to Nilak, in the igloo, for soup.', say: 'That blue one? A sailor gave me this scarf for it. A pigeon with a pirate hat, from Old Harbor. He is always on the Long Pier.', did: 'Nilak swapped it for a scarf.' },
    { talk: 'coo', give: 'conch', clue: 'A pigeon in a pirate hat has it now. Try the Long Pier in Old Harbor.', say: 'Arr, I paid for a toy boat with it. And then I sat on the boat. Jojo at the toy box has your pebble. Here, take my old conch horn. Jojo never gives anything away without a swap.', did: 'Captain Coo swapped it for a toy boat, and gave you a conch horn to swap.' },
    { talk: 'jojo', take: 'conch', clue: 'Swap the conch horn with Jojo, at the toy box in Old Harbor.', say: 'PAAARP! Oh, I LOVE it! But the pebble is not here any more. A very pink bird took it back to the home island. She said it matched the pond.', did: 'Jojo loves the horn. A very pink bird has the pebble.' },
    { talk: 'rosa', clue: 'A very pink bird took it home. She likes to stand in the pond on one leg.', say: 'This old pebble? It is my favourite, darling. I would only swap it for a frostrose. It is a flower made of ice, and it only grows on ice that floats. Nobody has ever brought me one.', did: 'Rosa will only swap for a frostrose, which grows on floating ice.' },
    { find: 'rose', at: [FLOE[0], 4.06, FLOE[1]], clue: 'A frostrose only grows on ice that floats. Look at the sea around Frostfeather.', did: 'You found a frostrose on the iceberg.' },
    { talk: 'rosa', take: 'rose', give: 'pebble', clue: 'Bring the frostrose to Rosa at the Lily Pond.', say: 'It is pink! AND it sparkles! Oh, darling. Take the pebble, take it. I hope it goes to somebody who loves it.', did: 'Rosa swapped the pebble for the frostrose.' },
    { talk: 'percy', take: 'pebble', clue: 'Take the pebble home to Percy.', say: 'My pebble! All that way! You know, when a penguin gives you a pebble, it means you are family. So here is something for your nest. Family.', did: 'Percy has his best pebble back.' } ] },
];

export function makeTales(X) {
  const { S, me, scene, world, folk, burst, earn, touch, ground, play } = X, T = S.tales, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), has = id => !!T.has[id], at = t => T.at[t.id] || 0, step = t => t.steps[at(t)], owner = id => TALES.find(t => t.steps.some(s => s.give === id || s.find === id));
  // Things that lie about until somebody finds them. You can stumble on them before anyone has asked.
  const lie = TALES.flatMap(t => t.steps.map((s, i) => ({ t, s, i }))).filter(q => q.s.find).map(q => { const [x, y, z] = q.s.at, R = q.s.in && ROOMS.find(r => r.id === q.s.in), m = new Mesher(), o = new THREE.Group(); RARE[q.s.find][3](m); o.add(m.mesh(SOFT)); o.visible = false; scene.add(o); return { ...q, o, room: q.s.in || null, p: R ? V3(R.x + x, ROOM_Y + y, R.z + z) : V3(x, y ?? ground(x, z) + .1, z) }; }), out = q => at(q.t) <= q.i && !has(q.s.find);
  function next(t) { // moves a story on by one step
    const s = step(t); if (s.take) delete T.has[s.take]; if (s.give) T.has[s.give] = 1; T.at[t.id] = at(t) + 1; burst('star', X.headOf(me), 12); while (step(t)?.find && has(step(t).find)) T.at[t.id]++;
    if (s.give) { sfx.ring(); toast(`You got: ${RARE[s.give][0]}`, 3500); } if (step(t)) { earn(4, 2); if (!s.give) toast('New clue in your journal'); }
    else { earn(t.seeds, 10); if (t.home && !S.homeware.includes(t.home)) S.homeware.push(t.home); sfx.good(); burst('star', X.headOf(me), 30, { spread: 2, up: 5 }); setTimeout(() => toast(`${t.name}: finished! ${t.seeds} seeds${t.home ? ` and ${RECIPES.find(r => r.id === t.home).name.toLowerCase()} for your nest` : ''}`, 6000), s.give ? 2500 : 0); } touch();
  }
  const letter = s => sheet('letter', 'A message from the First Flock', () => s.read.map(l => h('p', { style: { fontSize: '18px', lineHeight: '1.45' } }, `“${l}”`)));
  // Where the next step is, for the arrow
  function where(s) { const door = id => { const d = play.doorAt(ROOMS.find(r => r.id === id)); return V3(d[0], Math.max(0, ground(d[0], d[1])) + 3, d[1]); }; if (s.talk) { const f = folk.find(f => f.id === s.talk); return f.in ? door(f.in) : X.headOf(f).add(V3(0, .8, 0)); } if (s.find) { const q = lie.find(q => q.s === s); return q.room ? door(q.room) : q.p.clone().add(V3(0, 1.5, 0)); } return s.use === 'frozen' ? door('palace') : V3(-50, ground(-50, -335) + 3, -335); }
  // One floating mark for each neighbor who has something to say
  const marks = new Map(), markFor = f => { if (!marks.has(f)) { const o = X.label('!', { bg: '#ffc93c', color: '#3b1f3f' }); scene.add(o); marks.set(f, o); } return marks.get(f); }; let list = [], slow = 9;
  return {
    has, step, at, lie, next, where,
    // What somebody says when a story has reached them
    talk(f) { const t = TALES.find(t => step(t)?.talk === f.id && (!step(t).take || has(step(t).take))); if (!t) return null; const s = step(t); next(t); return s.say; },
    // Something can be used here: a button for it, if you have what it takes
    use(id, add, pr = .05) { for (const t of TALES) { const s = step(t); if (s?.use === id && has(s.take)) { add(s.text, () => { next(t); burst('snow', me.p, 20, { spread: 2, up: 3 }); if (s.read) { letter(s); X.redo?.(); } else if (s.say) toast(s.say, 5000); }, pr); return true; } } return false; },
    past: (tale, i) => (T.at[tale] || 0) > i, letter: (tale, i) => letter(TALES.find(t => t.id === tale).steps[i]),
    pickables: P => lie.filter(q => out(q) && q.room === (me.room || null)).map(q => ({ d: q.p.distanceTo(P), max: 3, n: RARE[q.s.find][0].toLowerCase(), p: q.p, deep: 1, go() { const id = q.s.find; T.has[id] = 1; sfx.ring(); burst('star', q.p, 18, { up: 3 }); if (step(q.t) === q.s) { toast(`You found: ${RARE[id][0]}`, 3500); T.at[q.t.id]++; earn(4, 2); } else toast(`${RARE[id][0]}! ${RARE[id][2]} Who could need this?`, 5000); touch(); } })).filter(q => q.d < q.max),
    tick(dt, t) {
      for (const q of lie) { const v = out(q) && q.room === (me.room || null) && q.p.distanceTo(me.p) < 60; q.o.visible = v; if (v) { q.o.position.set(q.p.x, q.p.y + .1 + Math.sin(t * 2 + q.i) * .05, q.p.z); q.o.rotation.y = t; if (Math.random() < dt * 1.5) burst('star', q.p, 1, { size: .2, up: .8, life: 1 }); } }
      if ((slow += dt) > .5) { slow = 0; list = folk.filter(f => TALES.some(t => { const s = step(t); return s?.talk === f.id && (!s.take || has(s.take)); })); } for (const [f, o] of marks) if (!list.includes(f)) o.visible = false; for (const f of list) { const o = markFor(f); o.visible = f.tag.visible && !f.shy; if (o.visible) o.position.set(f.p.x, f.p.y + f.b.height + 1.15 + Math.sin(t * 3) * .08, f.p.z); }
    },
    page() {
      const held = Object.keys(RARE).filter(has), on = TALES.filter(t => at(t) && step(t)), fresh = TALES.filter(t => !at(t)), old = TALES.filter(t => !step(t)), far = s => h('button.btn.small.alt', { onclick: () => { X.lead(s.talk ? folk.find(f => f.id === s.talk).name : 'The next clue', () => where(s)); X.shut(); toast('Follow the yellow arrow', 3000); } }, 'Show me where');
      return [h('p.dim', 'Rare things from one place open something in another. Look for neighbors with a yellow mark.'), held.length > 0 && h('div.gems', held.map(id => h('div.gem', h('i', { style: { background: `linear-gradient(135deg,#fff8,transparent 55%),${RARE[id][1]}` } }), RARE[id][0], h('small', RARE[id][2])))),
        ...on.map(t => h('div.card', h('b', t.name), h('small', t.part), h('p', step(t).clue), h('div.wrap', far(step(t))), h('small.did', t.steps.slice(0, at(t)).map(s => s.did).join(' ')))),
        fresh.length > 0 && h('h3', 'Rumors'), ...fresh.map(t => h('div.card', h('b', t.name), h('small', t.part), h('p', t.steps[0].clue), h('div.wrap', far(t.steps[0])))),
        old.length > 0 && h('h3', 'Finished'), ...old.map(t => h('div.card', h('b', `✓ ${t.name}`), t.more && h('p', t.more), h('small.did', t.steps.map(s => s.did).join(' ')), t.steps.some(s => s.read) && h('div.wrap', h('button.btn.small.alt', { onclick: () => letter(t.steps.find(s => s.read)) }, 'Read the message again'))))];
    },
  };
}
