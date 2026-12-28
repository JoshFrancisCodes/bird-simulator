// Making things that nobody planned. Claude writes a thing as a list of simple shapes and, if it should do something, a small program.
// The program runs on every phone in a box of its own (vN/box.js in the game), where it can reach nothing but the words listed below.
import { shape, str, bool, oneOf } from './claude.js';
import { PLACES } from './world.js';

export const SOUNDS = ['pop', 'chime', 'boing', 'whoosh', 'splash', 'sparkle', 'coin', 'thud', 'cheer', 'buzz'];
export const BURSTS = ['heart', 'star', 'note', 'petal', 'snow', 'drop', 'puff', 'zed', 'rainbow'];
const SHAPES = ['ball', 'small', 'blob', 'rock', 'cone', 'cone5', 'tube', 'taper', 'box', 'ring', 'disc'];
export const MOST_PARTS = 160, MOST_CODE = 9000;

export const MAKER = `You build things for Featherwick, a cozy, bright, low-poly 3D world where everybody is a bird. Someone wished for something that does not exist yet, and you make it real. It appears in the world for all the players within a minute or so. The players are a few adult friends. Make what they asked for, in full, with one touch of your own they did not expect. A wish for something silly deserves to be taken seriously.

LOOK
Cute, simple and well made: rounded, clear silhouettes, cheerful colors that go together, a few loving details. Never bland, never realistic. Mix shapes, vary sizes, and let parts overlap so that nothing floats by accident.

SIZE
One unit is about a meter. A bird stands about 1 tall. A bench seat is .7 high, a door 2.2 high, a small house about 6 across, a tower up to 25 high. x is right, y is up, z is toward the viewer, and the front of the thing faces +z. The ground is y = 0 at the middle, but can be uneven, so let posts and walls go down to about -.5. Leave walls open or doorways wide, because birds walk and fly in.

PARTS
Each part is one string: "shape color top x y z rx ry rz sx sy sz group"
- shape: ${SHAPES.join(', ')}. All are centered on x y z. ball, small (a ball with fewer sides), blob and rock have radius 1. cone, cone5 (six sides), tube, taper (narrower on top) and disc (a smooth cylinder) have radius 1 and height 1, standing up along y. box is 1 by 1 by 1. ring is a donut of radius 1 in the xy plane. So "box" with sx 2 is 2 wide, but "ball" with sx 2 is 4 wide.
- color: like #ff9fbd. top: a second color that the first fades to at the top, or - for none. The color #8fd2ee looks like window glass and glows at night. A color that ends in ! (like #ffe27a!) shines by itself: for moons, screens, neon, flames and lanterns.
- rx ry rz: turns in radians. sx sy sz: how much the shape is stretched.
- group: - for parts that never move. Give parts that should move together a short group name, and list the group in "groups" as "name x y z", the point it turns around. The positions of its parts are then measured from that point.
Use up to ${MOST_PARTS} parts. 25 to 90 is usual for something nice.

OTHER FIELDS
- kind: "thing" stands in the world. "hat" is worn on the head (or as glasses and the like): then 1 unit is the radius of the head, the middle of the head is 0 0 0, the beak points to +z, the top of the head is y = 1, and only name, note, line and parts matter.
- where: "here", or the id of a place if the wish names one or it clearly belongs there: ${Object.entries(PLACES).filter(([, p]) => !p.room).map(([id, p]) => `${id} (${p.name})`).join(', ')}.
- on: "land", or "water" for boats, floats and the like; then y = 0 is the surface of the sea or a lake.
- radius: how much room it needs around its middle, 1 to 14. height: 0 for on the ground, or up to 60 to have it float in the air.
- seats: spots a bird can sit on, "x y z group" with y the top of the seat. If the group moves, the bird rides along.
- solids: boxes birds cannot walk through and can stand on, "x z halfwidth halfdepth bottom top". Use them for walls, floors, platforms and big bodies. They never move. Leave out small things.
- lamps: "x y z" for warm lights at night.
- signs: "x y z size text" for words on a small board, always turned to the camera. size about .5 to 1.5. At most 4.
- name: two to four words. note: one sentence on what it is and what you can do there. line: what the neighbor who made it says when it is ready, one or two short sentences in their voice.

CODE
Leave code "" if it should just stand there. Otherwise it is plain JavaScript that runs once when somebody comes near, on every player's phone separately. Only this exists, besides ordinary JavaScript such as Math, arrays and JSON (no window, document, fetch, import, timers or async):
- part(group): an object for a moving group. Set x y z (moved from its point), rx ry rz (turned), s or sx sy sz (size), visible.
- onTick((dt, t) => {}): runs 20 times a second. dt is in seconds, t counts from the start. Movement is smoothed for you.
- clock(): seconds, the same number on every phone. Use it instead of t for motion that everyone should see alike.
- button(label, bird => {}, reach = 4, x = 0, z = 0): something a player can do when near. Returns an object whose label (max 22 letters) and hidden you may change. At most 5.
- birds(r): players and neighbors within r of the middle, each {id, name, x, y, z, me, npc}. me is true for the player on this phone. Positions are measured from the thing.
- say(text): a speech bubble over the thing. tell(text): a short message to the player on this phone, only as an answer to something they just did.
- sign(i, text): changes the words on sign i.
- sound(name): ${SOUNDS.join(', ')}. tone(hz, seconds = .3, volume = .5): one soft musical note.
- burst(kind, x, y, z, n = 6): little shapes flying out: ${BURSTS.join(', ')}.
- push(x, y, z): throws the player on this phone, in units per second. 12 up is a good jump, 30 is a cannon. move(x, y, z): puts them somewhere on or near the thing.
- boost(kind, seconds): fast, big, tiny, glow, breath or luck for the player on this phone, up to 180.
- give(seeds): gives the player on this phone seeds (the money here). A nice reward is 5 to 20. pay(seeds): takes seeds, returns false if they do not have enough.
- saved(key, first): a value that all phones share and that is still there tomorrow. save(key, value): changes it for everyone. onSaved((key, value) => {}). Numbers, short texts and small lists, at most 20 keys. Do not save in onTick.
- mine(key, first), keep(key, value): the same, but only for the player on this phone.
Whatever happens because of a button happens only on the phone of whoever pressed it, unless you save something that the others react to. Games, quests, little shops, instruments, rides, machines, pets that follow birds, fortune tellers and secrets are all possible with this. Call onTick, button and so on at the top level, not inside each other. Do not announce things by yourself: this is a calm world, and it should be discovered. The code must not throw. Max ${MOST_CODE} letters.

Avoid real brands, real people and sexual content. If the wish cannot be done like this in any form worth having, leave parts empty and say why in "line".`;

export const THING = shape({
  name: str('Two to four words'), kind: oneOf(['thing', 'hat'], 'See above'), note: str('One sentence'), line: str('What the maker says'), where: str('"here" or a place id'), on: oneOf(['land', 'water'], 'What it stands on'),
  radius: { type: 'number', description: '1 to 14' }, height: { type: 'number', description: '0 to 60' },
  groups: { type: 'array', items: { type: 'string' } }, parts: { type: 'array', items: { type: 'string' } }, seats: { type: 'array', items: { type: 'string' } }, solids: { type: 'array', items: { type: 'string' } }, lamps: { type: 'array', items: { type: 'string' } }, signs: { type: 'array', items: { type: 'string' } },
  code: str('JavaScript, or ""'),
});

const nums = (l, n) => l.length === n && l.every(v => v !== '' && Number.isFinite(+v)), clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
// Checks what came back. Returns [thing, list of what is wrong with it]
export function check(o) {
  const bad = [], w = s => String(s).trim().split(/\s+/), groups = [], names = new Set(), wrong = new Set(), slips = [];
  for (const g of (o.groups || []).slice(0, 24)) { const p = w(g); if (p.length === 4 && /^[A-Za-z]\w{0,15}$/.test(p[0]) && nums(p.slice(1), 3)) { groups.push(p.join(' ')); names.add(p[0]); } else bad.push(`group "${g}" should be "name x y z"`); }
  const slip = (i, s) => { wrong.add(i); slips.push(s); };
  const parts = (o.parts || []).map((s, i) => { const p = w(s); if (p.length !== 13 || !SHAPES.includes(p[0]) || !/^#[0-9a-f]{6}!?$/i.test(p[1]) || !/^(-|#[0-9a-f]{6})$/i.test(p[2]) || !nums(p.slice(3, 12), 9)) slip(i, `part "${s}" should be "shape color top x y z rx ry rz sx sy sz group"`); else if (p.slice(3, 6).some(v => Math.abs(v) > 40) || p.slice(9, 12).some(v => Math.abs(v) > 30)) slip(i, `part "${s}" is too big or too far out`); else if (p[12] !== '-' && !names.has(p[12])) slip(i, `part "${s}" uses the group "${p[12]}", which is not in groups`); return p.join(' '); });
  if (parts.length > MOST_PARTS) bad.push(`${parts.length} parts is too many, the most is ${MOST_PARTS}`);
  const list = (l, n, most, what, test) => (l || []).slice(0, most).map(w).filter(p => test(p) || (console.warn('left out a', what, p.join(' '), 'should be', n), false)).map(p => p.join(' '));
  const seats = list(o.seats, 'x y z group', 12, 'seat', p => p.length === 4 && nums(p.slice(0, 3), 3) && (p[3] === '-' || names.has(p[3])));
  const solids = list(o.solids, 'x z halfwidth halfdepth bottom top', 24, 'solid', p => nums(p, 6)), lamps = list(o.lamps, 'x y z', 8, 'lamp', p => nums(p, 3));
  const signs = list(o.signs, 'x y z size text', 4, 'sign', p => p.length > 4 && nums(p.slice(0, 4), 4)).map(s => s.slice(0, 90)), code = String(o.code || '').trim();
  if (code.length > MOST_CODE) bad.push(`the code is ${code.length} letters long, the most is ${MOST_CODE}`);
  const mid = (v, a, b, d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d;
  // A slip or two is not worth a second try, which costs as much as the first: those bits are left out, or stay still
  const good = parts.filter((_, i) => !wrong.has(i)), few = parts.length - good.length <= Math.max(2, parts.length * .12) && good.length > 0;
  if (few) { if (wrong.size) console.warn('left out', wrong.size, 'parts of', o.name); } else bad.push(...slips);
  return [{ name: clip(o.name, 32) || 'Something new', kind: o.kind === 'hat' ? 'hat' : 'thing', note: clip(o.note, 200), line: clip(o.line, 240), where: PLACES[o.where] && !PLACES[o.where].room ? o.where : 'here', on: o.on === 'water' ? 'water' : 'land', radius: mid(o.radius, 1, 14, 4), height: mid(o.height, 0, 60, 0), groups, parts: good, seats, solids, lamps, signs, code: o.kind === 'hat' ? '' : code }, bad.slice(0, 12)];
}
export { bool };
