export const $ = id => document.getElementById(id);
const I = { // little line drawings
  up: 'M12 20V5M5 12l7-7 7 7', skate: 'M7 3h7v6l4.500 2c1.500.7 2 1.600 2 3.500H6V9zM11 9h3M9.800 18.500a1.800 1.800 0 1 1-3.600 0 1.800 1.800 0 0 1 3.600 0zM19.800 18.500a1.800 1.800 0 1 1-3.600 0 1.800 1.800 0 0 1 3.600 0z', board: 'M2.5 8.500c1.500 0 1.800 3 4 3h11c2.200 0 2.500-3 4-3M9 15.500a1.800 1.800 0 1 1-3.600 0 1.800 1.800 0 0 1 3.600 0zM18.600 15.500a1.800 1.800 0 1 1-3.600 0 1.800 1.800 0 0 1 3.600 0z', dash: 'M10 5l7 7-7 7M3 8h6M2 12h8M3 16h6', spin: 'M20 12a8 8 0 1 1-3-6.2M20 3v5h-5', boom: 'M4 17l9-9 4 4-9 9a3 3 0 0 1-4-4zM17 4v2M20 7h-2M19 3l-1 1', door: 'M6 21V8a6 6 0 0 1 12 0v13M3 21h18M14.5 14h.01', down: 'M12 4v15M5 12l7 7 7-7', note: 'M9 18V6l10-2v11M9 18a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0zM19 15a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0z', chirp: 'M4 5h16v11H11l-5 4v-4H4zM8 10.5h.01M12 10.5h.01M16 10.5h.01',
  bag: 'M5 9h14l1.5 11h-17zM8.500 9V7a3.500 3.500 0 0 1 7 0v2', nest: 'M2.500 13c1 5 5 7 9.500 7s8.500-2 9.500-7zM7 13c0-4 1.500-7 3.500-7S14 9 14 13M14 9.500c2-1.500 4 .5 4 3.500M5 16.500h14', brush: 'M14 4l6 6-9 8-5-5zM6 13c-3 1-1 5-4 7 4 1 8 0 9-2', place: 'M4 12h12v5H4zM6 17v3M14 17v3M6 12V7h8v5M19 3v8M16 5.500l3-2.500 3 2.500', job: 'M3 8h18v11H3zM8.500 8V5h7v3M3 13h18', flock: 'M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM1.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 11a3 3 0 1 0 0-6M17.500 14c3 .3 5 2.300 5 6',
  menu: 'M4 7h16M4 12h16M4 17h16', loom: 'M5 3v18M19 3v18M5 7h14M5 12h14M5 17h14M9 7v10M14 7v10', town: 'M4 21V10l8-6 8 6v11zM10 21v-6h4v6', chick: 'M7 13a6 6 0 1 1 10 4c-1 3-9 3-11-1-1-2-2-3-3-3 1-1 3-1 4 0zM12 9h.01M17 10l3 1-3 2', book: 'M12 6c-2-2-5-2.500-9-2v14c4-.5 7 0 9 2 2-2 5-2.500 9-2V4c-4-.5-7 0-9 2zM12 6v14', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', x: 'M6 6l12 12M18 6L6 18', heart: 'M12 20C5 15 2.500 11.500 2.500 8.500A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9.500 1.500C21.500 11.500 19 15 12 20z', seed: 'M12 2.500c5 5 6.500 9 6.500 12a6.500 6.500 0 0 1-13 0c0-3 1.500-7 6.500-12z',
};
export const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
// h('button.btn', {onclick}, 'text', child…). Text always goes in as text, never as markup.
export function h(sel, props, ...kids) {
  const [tag, ...cls] = sel.split('.'), el = document.createElement(tag || 'div'); if (cls.length) el.className = cls.join(' ');
  if (props && (typeof props !== 'object' || props.nodeType || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) if (k === 'icon') el.insertAdjacentHTML('afterbegin', icon(v)); else if (k === 'style') Object.assign(el.style, v); else el[k] = v;
  el.append(...kids.flat(9).filter(k => k != null && k !== false)); return el;
}
export const hearts = n => { const s = h('span.hearts', { ariaLabel: `${n} of 5 hearts` }); s.setAttribute('role', 'img'); for (let i = 0; i < 5; i++) { s.insertAdjacentHTML('beforeend', icon('heart')); if (i < n) s.lastChild.classList.add('f'); } return s; };
export const bar = v => h('div.bar', h('i', { style: { width: Math.max(0, Math.min(100, v)) + '%' } }));
// One message at a time. If more arrive they wait their turn, and the one on show makes way sooner.
const line = []; let showing = 0, since = 0; function next() { clearTimeout(showing); showing = 0; $('toasts').replaceChildren(); const q = line.shift(); document.body.classList.toggle('telling', !!q); if (!q) return; since = Date.now(); $('toasts').append(h('p', q[0])); showing = setTimeout(next, line.length ? Math.min(q[1], 1700) : q[1]); }
// What was said lately, for the journal. jot() writes something down there without putting it on the screen.
export const lately = []; let ear = null; export const told = f => { ear = f; }; export const jot = text => { ear?.(text); const i = lately.indexOf(text); if (i >= 0) lately.splice(i, 1); lately.push(text); if (lately.length > 30) lately.shift(); };
export function toast(text, ms = 3200) { if (ms >= 3000) jot(text); if (line.some(q => q[0] === text)) return; line.push([text, ms]); if (line.length > 3) line.shift(); if (!showing) return next(); clearTimeout(showing); showing = setTimeout(next, Math.max(0, 1300 - (Date.now() - since))); }
let openName = '', redraw = null;
export function sheet(name, title, draw) { if (openName === name && name) return shut(); openName = name; redraw = draw; $('sheet').querySelector('h2').textContent = title; $('body').replaceChildren(...[draw()].flat(9).filter(Boolean)); $('sheet').dataset.page = name; $('sheet').hidden = false; $('body').scrollTop = 0; }
// A redraw in the middle of a tap would swallow the tap, so it waits for the finger to lift.
let held = false, late = false;
addEventListener('pointerdown', () => { held = true; }, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { held = false; if (late) setTimeout(() => { late = false; refresh(); }, 60); }, true);
export function refresh() { if (!openName || !redraw || $('body').contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (held) { late = true; return; } const b = $('body'), y = b.scrollTop; b.replaceChildren(...[redraw()].flat(9).filter(Boolean)); b.scrollTop = y; }
export function shut() { openName = ''; redraw = null; $('sheet').hidden = true; }
export const opened = () => openName;

const marks = new Map(); let W = 1, H = 1; export function resizeMarks(w, h2) { W = w; H = h2; }
// Keeps a label over something in the world, or at the screen edge with an arrow when it is out of view
export function mark(key, v, cam, { text, color = '#fff', edge = true, bubble = false, fade }) {
  let m = marks.get(key); if (!m) { m = { el: h(bubble ? 'div.say' : 'div.mark') }; if (!bubble) { m.a = h('i', { style: { transition: 'none' } }); m.t = h('span'); m.a.style.setProperty('--c', color); m.el.append(m.a, m.t); } marks.set(key, m); $('marks').append(m.el); }
  m.used = true; if (fade != null) m.el.style.opacity = fade.toFixed(2); const p = v.clone().project(cam), behind = p.z > 1; let x = p.x, y = p.y; if (behind) { x = -x; y = -Math.abs(y) - 1; }
  const off = behind || Math.abs(x) > .86 || y > .72 || y < -.5, t = bubble ? m.el : m.t; if (t.textContent !== text) t.textContent = text;
  if (off && !edge) { m.el.style.display = 'none'; return; } m.el.style.display = '';
  let a = 180; if (off) { const k = Math.max(Math.abs(x) / .76, y > 0 ? y / .5 : -y / .3); a = Math.atan2(x * W, y * H) * 180 / Math.PI; x /= k; y /= k; }
  if (!bubble) m.a.style.transform = `rotate(${a}deg)`; if (!bubble) { m.a.style.order = off ? 0 : 1; }
  let X = (x + 1) / 2 * W; if (bubble) { const w = Math.min(236, 24 + text.length * 9) / 2 + 6; m.el.classList.toggle('long', text.length > 24); X = Math.max(w, Math.min(W - w, X)); }
  m.el.style.transform = `translate(${X.toFixed(1)}px,${((1 - y) / 2 * H).toFixed(1)}px) translate(-50%,${off ? '-50%' : '-100%'})`;
}
export function sweepMarks() { for (const [k, m] of marks) { if (!m.used) { m.el.remove(); marks.delete(k); } m.used = false; } }
