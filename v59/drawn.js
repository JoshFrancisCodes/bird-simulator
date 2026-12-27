// Nest rooms made from somebody's drawing. Each design is a locked file in rooms/, and its code both finds it and opens it.
import { clamp } from './kit.js';

export const CODE = /^[A-Z]{4}-[A-Z]{4}-[A-Z]{4}$/, tidy = s => { const t = String(s || '').toUpperCase().replace(/[^A-Z]/g, ''); return t.length === 12 ? t.replace(/(.{4})(.{4})(.{4})/, '$1-$2-$3') : ''; };
export const SHAPES = ['box', 'ball', 'small', 'tube', 'disc', 'taper', 'cone', 'cone5', 'rock', 'blob', 'ring'];
const enc = new TextEncoder(), num = (v, a, b, d = 0) => Number.isFinite(v) ? clamp(v, a, b) : d, col = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d, text = (t, n) => typeof t === 'string' ? t.slice(0, n) : '';
// The code gives the file's name and the key that opens it
export async function lock(code) { const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('featherwick-room-1'), iterations: 200000 }, base, 384)); return { file: [...b.slice(32, 48)].map(x => x.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']) }; }

// What a design may hold. pieces: [shape, color, x, y, z, width, height, depth, tiltX, turn, tiltZ, flags, top color], flags: 1 solid, 2 a seat on top, 4 a light
export function check(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.pieces)) return null; const w = num(d.w, 4, 14, 6), D = d.round ? w : num(d.d, 4, 14, 6), h = num(d.h, 3.5, 14, 5), at = l => (Array.isArray(l) ? l : []);
  return { name: text(d.name, 40), w, d: D, h, round: d.round ? 1 : 0, wall: col(d.wall, '#a9794a'), trim: col(d.trim, '#7d5530'), floor: col(d.floor, '#c79a63'), woven: !!d.woven, windows: !!d.windows,
    lamps: at(d.lamps).slice(0, 24).map(p => [num(p[0], -w, w), num(p[1], 0, h), num(p[2], -D, D)]), seats: at(d.seats).slice(0, 40).map(p => [num(p[0], -w, w), num(p[1], 0, h), num(p[2], -D, D), num(p[3], -7, 7)]),
    spots: at(d.spots).slice(0, 10).map(s => [text(s[0], 24) || 'Here', num(s[1], -w, w), num(s[2], -D, D)]), solids: at(d.solids).slice(0, 80).map(s => [num(s[0], -w, w), num(s[1], -D, D), num(s[2], .05, 14, 1), num(s[3], .05, 14, 1), num(s[4], 0, h), num(s[5], 0, 14, 1)]),
    pieces: d.pieces.slice(0, 700).filter(p => SHAPES.includes(p?.[0])).map(p => [p[0], col(p[1], '#ffffff'), ...[2, 3, 4].map(i => num(p[i], -15, 15)), ...[5, 6, 7].map(i => num(p[i], .005, 30, 1)), ...[8, 9, 10].map(i => num(p[i], -7, 7)), num(p[11], 0, 7) | 0, col(p[12], undefined)]) };
}

const got = new Map(); // code: a design, 0 while it is on its way, or null if there is none
export const design = code => { if (!CODE.test(code || '')) return null; if (!got.has(code)) load(code); return got.get(code) || null; };
export async function load(code) {
  if (got.get(code)) return got.get(code); got.set(code, 0);
  try { const { file, key } = await lock(code), r = await fetch(`${new URL('../rooms/', import.meta.url)}${file}.bin`, { cache: 'no-cache' }); if (r.status === 404) { got.set(code, null); return null; } if (!r.ok) throw r.status; const b = new Uint8Array(await r.arrayBuffer()), d = check(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))))); got.set(code, d); return d; }
  catch { setTimeout(() => { if (!got.get(code)) got.delete(code); }, 15000); return undefined; } // no signal: try again in a while
}
