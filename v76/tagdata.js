// The whale and dolphin tagging job, the lists: who swims out there, what a tag can film, and what is true about it.
// The boat and the pole are in tagging.js, the film from the tag in tagfilm.js, and the animals themselves in whales.js.
//
// len: how long it is in the game. wide: half its width. v: how fast it swims. beat: seconds from one breath to the next.
// rank: from which rank on you can look for it. pairs: what happens on a film, in twos, because one thing leads to another.
export const WHALES = {
  hump: { name: 'Humpback whale', haw: 'Koholā', len: 10, wide: 1.15, v: 3.2, beat: 3.9, up: 21, rank: 0, pod: 0, shy: 1, btn: ['breath', 'calf', 'sing', 'jump', 'visit'], pairs: { f: [['calf', 'jump'], ['visit', 'calf'], ['calf', 'visit'], ['jump', 'calf']], m: [['sing', 'jump'], ['sing', 'visit'], ['visit', 'sing'], ['jump', 'sing']] }, deep: 25, about: 'As long as a school bus. They come from Alaska every winter to have their babies here.', how: 'Come up slowly from behind or from the side.' },
  naia: { name: 'Bottlenose dolphin', haw: 'Naiʻa', len: 3.6, wide: .36, v: 5.4, beat: 2.3, up: 24, rank: 0, pod: 4, shy: .5, btn: ['breath', 'jump', 'fish', 'roll', 'friend'], pairs: { f: [['friend', 'jump'], ['fish', 'roll'], ['roll', 'friend'], ['jump', 'fish']] }, deep: 40, about: 'Curious, and quick. A dolphin sleeps with one half of its brain at a time.', how: 'Keep a steady, gentle speed. They like to swim along with a boat.' },
  pilot: { name: 'Pilot whale', haw: '', len: 5.4, wide: .58, v: 3.6, beat: 3.1, up: 20, rank: 1, pod: 3, shy: .8, btn: ['breath', 'click', 'squid', 'friend', 'visit'], pairs: { f: [['click', 'squid'], ['click', 'squid'], ['friend', 'visit'], ['visit', 'friend']] }, deep: 700, about: 'They dive half a mile down for squid, in families that stay together.', how: 'The whole family rests at the top. Glide in slowly.' },
  false: { name: 'False killer whale', haw: '', len: 5, wide: .48, v: 5.2, beat: 2.6, up: 22, rank: 2, pod: 3, shy: .7, btn: ['breath', 'fish', 'share', 'jump', 'visit'], pairs: { f: [['fish', 'share'], ['fish', 'share'], ['jump', 'visit'], ['visit', 'jump']] }, deep: 60, about: 'Very rare. Only about 140 of them live around the main islands.', how: 'They are fast and curious. A steady speed brings them to you.' },
  sperm: { name: 'Sperm whale', haw: 'Palaoa', len: 13, wide: 1.2, v: 2.6, beat: 4.6, up: 24, rank: 3, pod: 1, shy: 1.2, btn: ['breath', 'click', 'squid', 'nap', 'calf'], pairs: { f: [['click', 'squid'], ['nap', 'calf'], ['calf', 'nap'], ['click', 'squid']] }, deep: 950, about: 'The biggest hunter with teeth on Earth. It can stay under for an hour.', how: 'It lies still to catch its breath. That is your chance, and it is a short one.' },
};
// Everybody in the book: id, name, mother or singer (only humpback males sing), and what people say about them.
// The number is the place in the list, and the picture of the tail or fin is made from it, so only add at the end.
export const POD = {
  hump: [['Moonbeam', 'f', 'Has a new baby nearly every second winter.'], ['Low Note', 'm', 'You feel this one before you hear it.'], ['Dumpling', 'f', 'Round, calm, and never in a hurry.'], ['Old Thunder', 'm', 'Was first photographed a very long time ago.'], ['Auntie Barnacle', 'f', 'Carries half a beach on her chin.'], ['Encore', 'm', 'Always sings it once more.']],
  naia: [['Zip', 'f', 'Was here a second ago.'], ['Notch', 'f', 'Easy to spot, from behind.'], ['Pepper', 'f', 'Splashes the boat on purpose.'], ['Giggle', 'f', 'The whistle goes up at the end, like a question.'], ['Skipper', 'f', 'Thinks the boat belongs to dolphins.']],
  pilot: [['Midnight', 'f', 'The first one down, and the last one up.'], ['Lantern', 'f', 'Has a pale patch like a little lamp.'], ['Inky', 'f', 'Knows where the squid are. Will not tell.'], ['Grandma Deep', 'f', 'The whole family follows her.']],
  false: [['Picnic', 'f', 'Brings enough for everybody.'], ['Half Moon', 'f', 'Look at the bite in the fin.'], ['Comet', 'f', 'Gone before you can say it.'], ['Shadow', 'f', 'Swims just behind her sister, always.']],
  sperm: [['Boulder', 'f', 'Asleep. No, awake. No, asleep.'], ['Thimble', 'f', 'The smallest one. Still longer than a bus.'], ['Old Quiet', 'f', 'Clicks twice, then listens for a long time.']],
};
export const HOW_MANY = Object.values(POD).reduce((a, l) => a + l.length, 0);
// What can be on a film: [button, what the book says once you have seen it]
export const MOMENTS = {
  breath: ['A breath', { hump: 'A humpback empties its huge lungs in a moment. The cloud is higher than a basketball hoop.', naia: 'A dolphin has to think about every breath. It never happens by itself.', pilot: 'After a deep dive a pilot whale rests at the top and just breathes.', false: 'They come up together, one after the other, like a row of buttons.', sperm: 'The blowhole sits on the left, so the cloud always leans to one side.' }],
  jump: ['A jump', { hump: 'Nobody is sure why such a heavy animal jumps. It is loud, and others hear it from far away.', naia: 'From up there a dolphin can see birds, and under the birds there are fish.', false: 'They sometimes leap right out of the water with a fish.' }],
  calf: ['The baby', { hump: 'Mothers eat nothing here all winter, and still feed the baby. Cameras like this one have filmed it up close around Maui.', sperm: 'Babies can\'t dive as deep as their mothers. Somebody from the family stays up with them.' }],
  sing: ['Singing', { hump: 'Only the males sing. All of them sing the same song, and it changes a little every year.' }],
  visit: ['A visitor', { hump: 'Humpbacks and dolphins have been seen playing together here.', pilot: 'Whitetip sharks like to follow pilot whales. Nobody is quite sure why, but there may be leftovers.', false: 'Out here everybody meets everybody.' }],
  friend: ['A friend up close', { naia: 'Dolphins swim fin to fin with their best friends, and touch each other to say that all is well.', pilot: 'Pilot whales stay with the family they were born into, sons and daughters both.' }],
  fish: ['Catching a fish', { naia: 'It finds fish with clicks. The echo tells it where, how big, and how fast.', false: 'A mahimahi is one of the fastest fish in the sea. This one was faster.' }],
  share: ['Sharing the fish', { false: 'They pass a fish from mouth to mouth before anybody takes a bite. They even offer it to people.' }],
  roll: ['Upside down', { naia: 'Swimming upside down helps it to find fish near the top. Also, it looks like fun.' }],
  click: ['Hunting clicks', { pilot: 'In the dark they see with sound. The clicks get faster and faster, until they turn into a buzz.', sperm: 'The loudest animal there is. One click can be heard for miles under the water.' }],
  squid: ['A squid', { pilot: 'A grown pilot whale needs about 142 squid a day. People at the university here counted, with cameras just like this one.', sperm: 'It is black down there. The little lights on the tag are the only ones for miles.' }],
  nap: ['Sleeping upright', { sperm: 'Sperm whales sleep standing up in the water, all together, and only for a little while.' }],
};
export const TIPS = ['Nobody but a researcher with a permit may come this close. Everybody else stays a hundred yards away.', 'The cup holds on by suction, like the one on a bathroom hook. It does not hurt.', 'After some hours the cup lets go by itself, and the tag floats up.', 'Tail and fin edges are like fingerprints. No two are the same.'];
