// Locks a nest room design so it can be published: node tools/room.mjs design.json [CODE-CODE-CODE]
// Prints the code to give to the player. Keep the design itself out of this repository: anyone can read it here.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), v = 'v' + fs.readFileSync(path.join(root, 'version.txt'), 'utf8').trim();
const tmp = fs.mkdtempSync(path.join((await import('node:os')).tmpdir(), 'room-')); for (const f of ['drawn.js', 'kit.js']) fs.writeFileSync(path.join(tmp, f), f === 'kit.js' ? 'export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;' : fs.readFileSync(path.join(root, v, f))); fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const { lock, check, tidy } = await import(pathToFileURL(path.join(tmp, 'drawn.js')));
const d = check(JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))); if (!d) throw Error('That is not a design');
const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ', code = tidy(process.argv[3]) || tidy([...crypto.getRandomValues(new Uint32Array(12))].map(n => abc[n % 23]).join(''));
const { file, key } = await lock(code), iv = crypto.getRandomValues(new Uint8Array(12)), body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(d))));
fs.mkdirSync(path.join(root, 'rooms'), { recursive: true }); fs.writeFileSync(path.join(root, 'rooms', file + '.bin'), Buffer.concat([iv, body])); console.log(`${code}\nrooms/${file}.bin, ${d.pieces.length} pieces`);
