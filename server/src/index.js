// The front door. It lets in phones that know the flock code, and hands them to the town (town.js).
import { Town } from './town.js';
export { Town };

const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const passFor = async code => hex(await crypto.subtle.digest('SHA-256', enc.encode('featherwick-town/1/' + code)));
const cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

export default {
  async fetch(req, env) {
    const url = new URL(req.url), codes = String(env.FLOCK_CODE || '').split(/[,;]+/).map(cleanCode).filter(c => c.length === 8);
    if (url.pathname === '/') return Response.json({ town: 'Featherwick', v: 4, key: !!env.ANTHROPIC_API_KEY, flock: codes.length > 0 }); // says whether both secrets are set, never what they are
    if (url.pathname !== '/town' || req.headers.get('Upgrade') !== 'websocket') return new Response('Nothing here', { status: 404 });
    const from = req.headers.get('Origin') || '', sites = String(env.SITES || '').split(',').map(s => s.trim());
    if (!sites.includes(from)) return new Response('Not from here', { status: 403 });
    // A browser cannot send headers with a WebSocket, so the pass travels as the second protocol name
    const [, pass = ''] = (req.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(s => s.trim()); let ok = false;
    for (const c of codes) if (same(await passFor(c), pass)) ok = true;
    if (!ok) return new Response('Wrong flock', { status: 401 });
    return env.TOWN.get(env.TOWN.idFromName('town')).fetch(req);
  },
};
