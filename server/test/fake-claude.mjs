// A stand-in for Claude, so that the server and the game can be tested without a key and without spending anything.
// It checks that requests look right, and answers with canned but sensible JSON.
import http from 'node:http';
export const log = [];
let n = 0; const pick = l => l[n++ % l.length];
const GAZEBO = { name: 'Moon Swing', kind: 'thing', note: 'A swing under a moon that rocks when you ring the bell.', line: 'There. It only squeaks a little.', where: 'here', on: 'land', radius: 4, height: 0,
  groups: ['swing 0 3.6 0', 'moon 0 5 0'],
  parts: ['tube #8d5c33 - -2 1.7 0 0 0 .12 .12 4.2 .12 -', 'tube #8d5c33 - 2 1.7 0 0 0 -.12 .12 4.2 .12 -', 'tube #a9713f - 0 3.7 0 0 0 1.5708 .1 4 .1 -', 'box #ff9fbd #ffe0ea 0 -2.7 0 0 0 0 1.8 .16 .7 swing', 'tube #ffffff - -.7 -1.3 0 0 0 0 .04 2.7 .04 swing', 'tube #ffffff - .7 -1.3 0 0 0 0 .04 2.7 .04 swing', 'ball #ffe27a! #fff6d0 0 0 0 0 0 0 .7 .7 .7 moon', 'small #ffd84d - 2.4 .5 1 0 0 0 .4 .5 .4 -'],
  seats: ['0 -2.6 0 swing'], solids: ['2.4 1 .4 .4 0 1'], lamps: ['0 5 0'], signs: ['0 2.2 .1 .6 Rings: 0'],
  code: `const swing = part('swing'), moon = part('moon'); let n = saved('rings', 0), k = 1;
sign(0, 'Rings: ' + n);
onTick((dt, t) => { k = Math.max(.3, k - dt * .1); swing.rx = Math.sin(clock() * 1.6) * .35 * k; moon.ry = t; moon.y = Math.sin(t) * .2; });
button('Ring the bell', b => { k = 2; n++; save('rings', n); sign(0, 'Rings: ' + n); sound('chime'); burst('star', 0, 4, 0, 6); give(3); });
button('Launch me', () => { push(0, 14, 0); sound('boing'); });
onSaved((key, v) => { if (key === 'rings') { n = v; sign(0, 'Rings: ' + n); } });` };
const HAT = { name: 'Volcano Hat', kind: 'hat', note: 'A small volcano for your head.', line: 'Mind the lava.', where: 'here', on: 'land', radius: 1, height: 0, groups: [], parts: ['cone #6b4a3a #ff7a3a 0 1.4 0 0 0 0 .7 1.1 .7 -', 'small #ffb03a - 0 1.9 0 0 0 0 .22 .16 .22 -'], seats: [], solids: [], lamps: [], signs: [], code: '' };
export const broken = { once: false }; // set to make the first try of the next thing break when it runs
function answer(b) {
  const text = b.messages.at(-1).content, props = Object.keys(b.output_config.format.schema.properties), low = text.toLowerCase();
  if (props.includes('thought')) { // a neighbor thinking
    if (/by their side \(with\)/.test(text)) return { thought: 'That was nice.', say: 'That was fun. I am off to the pond.', to: /out with (\w+)/.exec(text)[1], place: 'pond', act: 'sit', minutes: 3, remember: '', goal: '', story: '', wish: '' };
    const at = /You are (?:at|on your way to) .*?\((\w+)\)/.exec(text)?.[1] || 'oak', here = /Here with you: (.*)\./.exec(text)?.[1] || '', mate = /(\w+) the /.exec(here)?.[1] || '', calls = /(\w+) is waiting/.exec(text)?.[1];
    if (mate) return { thought: 'Company.', say: pick([`${mate}, have you seen the moon tonight?`, 'I had a dream about soup again.', 'You owe me a dance, by the way.', 'Somebody moved my chair. I am not angry. I am curious.']), to: calls || mate, place: at, act: 'chat', minutes: 3, remember: '', goal: '', story: n % 4 ? '' : `${mate} was asked about the moon and had no answer.`, wish: '' };
    return { thought: 'Time to go.', say: '', to: '', place: pick(['oak', 'pond', 'oak', 'skatepark', 'cherry', 'oak', 'plumaria', 'bakery']), act: pick(['skate', 'dance', 'watch', 'sit', 'read', 'work']), minutes: 3, remember: 'The pond is loud in the morning.', goal: 'Find a good chair', story: '', wish: '' };
  }
  if (props.includes('going')) { const said = low.split(' says: ').at(-1), no = { do: 'none', id: '', want: '' }, base = { say: 'Ha. I was just thinking about you, funnily enough.', going: false, place: '', act: '', minutes: 0, gist: 'The two of you chatted.', remember: '', secret: false, goal: '', story: '', lead: false, wake: false, wish: no };
    if (/wake up/.test(said)) return { ...base, say: 'You know what, I might go and see the world.', wake: true };
    if (/show me/.test(said)) return { ...base, say: 'Follow me.', going: true, place: 'pond', act: 'watch', minutes: 3, lead: true };
    if (/can i join/.test(said)) return { ...base, say: 'We are all going.', going: true, place: 'with', act: 'stroll', minutes: 5 };
    if (/come with/.test(said)) return { ...base, say: 'Lead the way. Not too fast.', going: true, place: 'with', act: 'stroll', minutes: 5 };
    if (/secret/.test(said)) return { ...base, say: 'That stays with me.', gist: 'Ada trusts you, and you feel close to them.', remember: 'They are afraid of thunder', secret: true };
    if (/hat/.test(said)) return { ...base, say: 'A volcano for your head. On it.', wish: { do: 'make', id: '', want: 'a volcano hat' } };
    if (/change/.test(said)) return { ...base, say: 'Give me a minute with it.', wish: { do: 'change', id: /- (w\d+): Moon/.exec(text)?.[1] || '', want: 'make it bigger' } };
    if (/swing|make/.test(said)) return { ...base, say: 'A swing. With a moon. Give me a minute.', wish: { do: 'make', id: '', want: 'a swing with a moon over it' } };
    if (/controls/.test(said)) return { ...base, say: 'That one is beyond my hammer. I will write it down.', wish: { do: 'dream', id: '', want: 'other flying controls' } };
    return base; }
  if (props.includes('title')) return { title: 'The Night of the Chair', text: 'Nobody could say who moved the chair.\n\nThe moon had an opinion, but kept it.' };
  if (/volcano hat/.test(low)) return HAT;
  if (broken.once) { broken.once = false; return { ...GAZEBO, code: GAZEBO.code + '\nonTick(() => { nothing.here(); });' }; }
  return /It is a change/.test(text) ? { ...GAZEBO, name: 'Big Moon Swing', parts: [...GAZEBO.parts, 'ball #8fd06a - 0 6.4 0 0 0 0 .3 .3 .3 -'] } : GAZEBO;
}
export const start = (port, delay = 150) => new Promise(done => { const s = http.createServer(async (q, r) => {
  let raw = ''; for await (const c of q) raw += c; const b = JSON.parse(raw), head = q.headers; log.push({ b, beta: head['anthropic-beta'] || '' });
  if ((head['x-api-key'] || head.authorization) !== 'Bearer test-key') { r.writeHead(401, { 'content-type': 'application/json' }); return r.end('{"type":"error","error":{"type":"authentication_error","message":"invalid x-api-key"}}'); }
  const out = JSON.stringify(answer(b)), usage = { input_tokens: Math.round(raw.length / 4), output_tokens: Math.round(out.length / 3), cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }, msg = { id: 'msg_1', type: 'message', role: 'assistant', model: b.model, stop_reason: 'end_turn', stop_sequence: null, usage };
  await new Promise(f => setTimeout(f, delay));
  if (!b.stream) { r.writeHead(200, { 'content-type': 'application/json' }); return r.end(JSON.stringify({ ...msg, content: [{ type: 'thinking', thinking: '', signature: 'x' }, { type: 'text', text: out }] })); }
  r.writeHead(200, { 'content-type': 'text/event-stream' }); const ev = (t, d) => r.write(`event: ${t}\ndata: ${JSON.stringify({ type: t, ...d })}\n\n`);
  ev('message_start', { message: { ...msg, content: [], stop_reason: null } }); ev('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }); for (let i = 0; i < out.length; i += 400) ev('content_block_delta', { index: 0, delta: { type: 'text_delta', text: out.slice(i, i + 400) } }); ev('content_block_stop', { index: 0 }); ev('message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage }); ev('message_stop', {}); r.end();
}); s.listen(port, () => done(s)); });
