// The first page of the journal: what is going on right now, and a few things you could do. Nothing here is announced
// on the screen, and nothing has to be done. Arrows only show up when somebody asks for one here.
import { h, shut, refresh, lately } from './ui.js';
import { PLACES, isleAt } from './isles.js';
import { inHawaii } from './hiland.js';
import { sfx } from './audio.js';

const HOME = { id: 'home', name: 'the home island', x: 0, z: 0, r: 125 }, SIDES = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
// [idea, a few words more, the place in Places (or a function), only when]. Two lists, one for each sea
const ALIVE = [['Get to know somebody', 'Everybody has a mind of their own. Say anything to them, and they may come out into the world', q => q.journal('wishes'), q => q.town()], ['Wish for something', 'A neighbor can make almost anything', q => q.journal('wishes'), q => q.town()], ['Read the story of the islands', 'It is being written right now', q => q.journal('story'), q => q.town()]];
const HERE = [
  ['Learn a dance', 'You learn each one by doing something', q => q.journal('dances')],
  ['Try flying tricks', 'Hold Flap and drag it like a joystick', q => q.journal('moves')],
  ['Follow a rumor', 'The neighbors have a few', q => q.journal('tales')],
  ...ALIVE,
  ['Play with your chicks', 'Tap one of them any time', null, q => q.S.fam.length],
  ['Go for a ride', 'Skateboard and roller skates work anywhere', q => q.skate()],
  ['Weave something', 'At the loom by the market', 'loom'], ['Look through the market', 'Jasper has treasure maps', 'market'], ['Take a dip at the Preen Parlour', 'New feathers, new hair, or just a splash', 'style'],
  ['Help the town', 'Bertie knows a little job for every mood', 'jobs'], ['Look after some chicks', 'At Little Wings, past the Blossom Grove', 'chicks'], ['Go up in the photo balloon', 'Flash is on the east meadow', 'photo'],
  ['Bake a treat', 'In Old Harbor, across the sea', 'cook'], ['Get shot out of a cannon', 'There is one on every big island', 'cannon'], ['Race through the sea arches', 'Low and fast, over the water', 'run'], ['Go fishing', 'Any quiet water will do. Finn buys what you catch', 'fish'],
  ['Grow a pumpkin', 'Basil has the seeds, in Old Harbor', 'garden'], ['Ride the Ferris wheel', 'On the east side of Old Harbor', 'wheel', q => q.has('wheel')], ['Play the bandstand', 'In the meadow by the Sunflower Field', 'band', q => q.has('stage')], ['Light up the sky', 'The firework tower is on the hill southeast of town', 'rocket', q => q.has('rocket')], ['Spin the prize wheel', 'At the Lucky Duck, in the dunes of Sunstone Mesa', 'casino', q => q.has('casino')],
  ['Fly to Hawaiʻi', 'Captain Mōlī leaves from the south beach', 'flight'],
  ['Have a picnic', 'Better with a friend', null, q => q.friends.size], ['Play hide and seek', 'It is on the Flock page', null, q => q.friends.size], ['Play prop hunt', 'Hide by turning into a tree, a bench or the mayor. It is on the Flock page', null, q => q.friends.size], ['Fly somewhere you have never been', 'The map has grey dots', q => q.map()],
], THERE = [
  ['Learn a dance', 'You learn each one by doing something', q => q.journal('dances')], ['Follow a rumor', 'The neighbors have a few', q => q.journal('tales')], ...ALIVE, ['Lie on the beach', 'Just land in the sand', null], ['Play prop hunt', 'Hide by turning into anything you see. It is on the Flock page', null, q => q.friends.size],
  ['Catch a wave', 'Nalu is by the boards in Waikīkī', 'hsurf'], ['Skate at Turnstone', 'On the north shore of Maui', 'hskate'], ['Play the evening at Sunset Sound', 'The sun goes down behind the decks. On the Big Island', 'hdj'], ['Try something at the food court', 'In the Ala Manu Center', 'heat'],
  ['Look for new clothes', 'Plumaria, in the Ala Manu Center', 'hstore'], ['Smell the new shoes', 'Fresh Feet, in Hilo on the Big Island', 'hshoes'], ['Get a shave ice', 'At Big Wave Beach, on the north shore', 'hice'], ['String a lei', 'With Tūtū Rose in Waikīkī', 'hlei'], ['Look at the towers', 'You can live up there', 'hhome'],
  ['Mend the fishpond', 'Kai is there most days', 'hpond'], ['Cook at the Hungry Nēnē', 'By the bay in Kāneʻohe', 'hcook'], ['Play kōnane and have tea', 'The Rain House in Mānoa', 'hkonane'], ['Help a hurt bird', 'Dr. Opal is on the quiet side of Kauaʻi', 'hclinic'], ['Take photos in the valley', 'Kiʻi is in Mānoa', 'hphoto'],
  ['Watch whales', 'From Whale Harbor on Maui', 'hwhale'], ['Pick some coffee', 'Above Kona, on the Big Island', 'hcoffee'], ['Ride a sled down the mountain', 'Loea is near the lava', 'hsled'], ['Herd chickens', 'Good luck. On Kauaʻi', 'hhens'], ['Fly home', 'Captain Kaulana is at the runway', 'hflight'], ['Design some cloth and sew it up', 'Tilda has a studio on Molokaʻi', 'hsew'],
];

// Where something is, in words, so that finding it is still up to you
export function spotWords(S, x, z) {
  const I = isleAt(x, z) || (inHawaii(x) ? null : HOME); if (!I) return 'somewhere at sea';
  const p = PLACES.filter(p => p.y == null && S.places[p.id] && Math.hypot(p.x - x, p.z - z) < 38).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; if (p) return `near ${p.name.replace(/^The /, 'the ')}`;
  const dx = x - I.x, dz = z - I.z; return Math.hypot(dx, dz) < I.r * .25 ? `in the middle of ${I.name}` : `in the ${SIDES[Math.round(Math.atan2(dx, -dz) / (Math.PI / 4) + 8) % 8]} of ${I.name}`;
}

export function makeIdeas(X) {
  const { S } = X; let turn = 0;
  const go = f => () => { sfx.tap(); shut(); f(); }, row = (t, s, b, f) => h('div.row', h('div', t, h('small', s)), f && h('button.btn.small.alt', { onclick: go(f) }, b)), show = 'Show me';
  function now() {
    const ev = X.event(), out = [], w = (x, z) => spotWords(S, x, z), lead = X.lead();
    if (lead) out.push(row(`An arrow points to ${lead.t}`, 'It goes away when you get there', 'Hide it', X.unlead));
    if (S.job) out.push(row('Your job', X.jobText(), show, X.showJob));
    if (S.treasure) out.push(row('A treasure map', 'X marks the spot, and digging takes four tries', 'Look at it', X.map));
    if (ev?.kind === 'star') out.push(row('A star has fallen', `Its light goes straight up, ${w(ev.x, ev.z)}`));
    if (ev?.kind === 'lost') out.push(ev.found ? row('A lost chick is following you', 'It lives with Mayor Hazel, at the Grand Oak') : row('Somebody small is peeping', `It sounds lost, ${w(ev.x, ev.z)}`));
    if (X.dawn()) out.push(row('The sun is coming up', 'The birds sing together under the Grand Oak'));
    if (S.presents?.length) out.push(row('There is a present inside your nest', `${S.presents[0].n} left it there`));
    if (S.hint != null && X.gold(S.hint)) { const g = X.gold(S.hint); out.push(row('A friend told you about a golden feather', w(g.x, g.z).replace(/^./, c => c.toUpperCase()))); }
    return out;
  }
  function ideas() {
    const d = new Date(), day = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(), l = (inHawaii(X.me.p.x) ? THERE : HERE).filter(q => !q[3] || q[3](X)), n = 4, off = (day * 7 + turn * n) % l.length;
    // a walk through the list in steps, so neighbors in the list do not show up together
    const step = [7, 5, 11, 3].find(k => l.length % k); return Array.from({ length: n }, (_, i) => l[(off + i) * step % l.length]).map(([t, s, f]) => row(t, s, typeof f === 'string' ? show : 'Open', f && (typeof f === 'string' ? () => X.guide(f) : () => f(X))));
  }
  return { page() { const l = now(); return [h('p.dim', 'You are a bird. There is nothing you have to do.'), l.length > 0 && h('h3', 'Right now'), ...l, h('h3', 'If you feel like it'), ...ideas(), h('div.wrap', { style: { marginTop: '12px' } }, h('button.btn.small.alt', { onclick: () => { turn++; sfx.tap(); refresh(); } }, 'Other ideas')),
    lately.length > 0 && h('h3', 'Lately'), h('div.lately', lately.slice(-8).reverse().map(t => h('p', t)))]; } };
}
