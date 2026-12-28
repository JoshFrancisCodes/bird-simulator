// Everything you can do in Hawaiʻi: the flight over, and one table that hands the time, the buttons and the talk to each
// part of it (the clothes store, the island jobs, the pastimes, the kapa). What it looks like is in hawaii.js.
import { THREE, clamp, damp, angle, smooth } from './kit.js';
import { h, toast } from './ui.js';
import { sfx, hiss, tone } from './audio.js';
import { Bird } from './bird.js';
import { HX, HZ, inHawaii } from './hiland.js';
import { spotOf } from './hidata.js';
import { makeStore } from './store.js';
import { makeSights } from './sights.js';
import { makeJobs, JOBS } from './hijobs.js';
import { makeWork } from './hiwork.js';
import { makeWaves } from './waves.js';
import { makeTagging } from './tagging.js';
import { makeSurf } from './surf.js';
import { makePlay } from './hiplay.js';
import { makeKapa } from './kapa.js';
import { makeHomes } from './homes.js';
import { makeExtra } from './extra.js';
import { makeCook } from './kitchen.js';
import { makeDj } from './dj.js';
import { makeKicks } from './kicks.js';
import { makeSkate } from './skate.js';
import { makeAtelier } from './atelier.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = Math.hypot, o = (x, z) => spotOf.oahu(x, z);
const PARTS = [['jobs', makeJobs], ['store', makeStore], ['sights', makeSights], ['work', makeWork], ['tag', makeTagging], ['waves', makeWaves], ['surf', makeSurf], ['play', makePlay], ['kapa', makeKapa], ['homes', makeHomes], ['cook', makeCook], ['extra', makeExtra], ['dj', makeDj], ['kicks', makeKicks], ['skate', makeSkate], ['sew', makeAtelier]];
export const freshHi = () => ({ flown: 0, wear: [], shoes: [], lei: {}, jobs: {}, done: {}, mine: null, best: {} });
// Places > Show me, while you are in Hawaiʻi: [id, name, where, spot, room]
export const HI_WHERE = [
  ['hflight', 'Flights home', 'Captain Kaulana, at the runway on Oʻahu', o(-44, 92)], ['hstore', 'Plumaria, clothes and shifts', 'In the Ala Manu Center', o(-3, 92), 'plumaria'], ['hshoes', 'Fresh Feet, the shoe store', 'In the Ala Manu Center', o(7, 92), 'kicks'], ['hsew', 'Thread & Feather, the sewing studio', 'Tilda, by the beach on Molokaʻi', spotOf.molokai(16, 13.4), 'atelier'], ['heat', 'Food court', 'In the Ala Manu Center', o(17, 92), 'foodhall'], ['hstage', 'Center Stage', 'By the koi pond at Ala Manu', o(6, 111)], ['hdj', 'Sunset Sound, the DJ stage', 'DJ Shimmy, by the water at Ala Manu', o(8.4, 126.9)], ['hbirds', 'New birds to be', 'Auntie Momi, at the desk in Ala Manu', o(4, 100)],
  ['hice', 'Snowcap Shave Ice', 'On the beach road in Waikīkī', o(37, 103)], ['hlei', 'Lei stand', 'Tūtū Rose in Waikīkī', o(80, 103)], ['hskate', 'Turnstone Skatepark', 'Ollie, between the runway and the Pineapple Maze', o(-37.6, 74.6)], ['hsurf', 'Surfing', 'Nalu, by the boards on Waikīkī beach', o(66, 110)], ['hhome', 'Homes in the towers', 'Four towers in Waikīkī, with a desk in every lobby', o(73, 83)], ['hpond', 'The fishpond', 'Kai, at Heʻeia near Kāneʻohe', o(30, -76)], ['htower', 'Runway tower', 'Terry, by the runway', o(-57, 87)], ['hclinic', 'Feather Clinic', 'Dr. Opal, between the fishpond and the lookout', o(30, -55)], ['hphoto', 'Photo ride', 'Kiʻi, in Mānoa', o(25, 42)],
  ['hstudio', 'Hohonu Studio', 'In Kāneʻohe, on the windy side', o(56, -46), 'hohonu'], ['hcook', 'The Hungry Nēnē, cooking shifts', 'By the bay in Kāneʻohe', o(56, -61.4), 'grill'], ['hkonane', 'Kōnane and tea', 'The Rain House in Mānoa', o(38, 44), 'rainhouse'],
  ['hwhale', 'Whale watch', 'Captain Pōhaku, at Whale Harbor on Maui', spotOf.maui(-64, 32)], ['htag', 'Whale lab', 'Dr. Kilo, by the little dock at Whale Harbor on Maui', spotOf.maui(-65.5, 22)], ['hcoffee', 'Coffee farm', 'Old Kalani, above Kona on the Big Island', spotOf.bigisle(-80, 4)], ['hsled', 'Sled run', 'Loea, near the lava on the Big Island', spotOf.bigisle(20, 48)], ['hhens', 'Chicken herding', 'Big Red, on Kauaʻi', spotOf.kauai(30, 62)],
];

const TELL = ['Crossing the ocean…', 'Still ocean…', 'So much ocean…'], FACTS = ['An albatross can glide for hours without one flap.', 'Hawaiʻi is further from any big land than almost any other place on Earth.', 'The first people here crossed all this in canoes, reading stars, waves and birds.', 'White terns fly home to land at sunset. Sailors followed them.', 'Pacific golden plovers fly here from Alaska in about three days, without a stop.'];
const OUT = { home: [[-6, 1.6, 113], [-6, 5, 130], [2, 16, 160], [26, 36, 220], [58, 62, 300]], oahu: [o(-52, 98), o(-70, 101), o(-96, 112), o(-130, 134), o(-190, 180)].map(([x, z], i) => [x, [1.4, 5, 18, 38, 62][i], z]) };
const IN = { oahu: [[196, 196, 48], [150, 142, 36], [116, 128, 28], [84, 124, 19], [50, 122, 13], [14, 122, 11], [-18, 114, 7], [-42, 98.6, 2.6], [-52, 98, .9]].map(([x, z, y]) => [...o(x, z), y]).map(([x, z, y]) => [x, y, z]), home: [[90, 58, 330], [54, 40, 260], [24, 24, 190], [6, 12, 146], [-4, 4, 124], [-6, 1, 113]] };

export function makeHawaii(X) {
  const { S, me, world, scene, net, burst, earn, touch, ground, floor } = X, P = me.p; S.hi = { ...freshHi(), ...(S.hi || {}) }; const K = S.hi;
  const near = (x, z, r, up = 5) => !me.room && D(P.x - x, P.z - z) < r && Math.abs(P.y - ground(x, z)) < up, folkOf = id => X.folk.find(f => f.id === id), by = (id, r = 4.5) => { const f = folkOf(id); return f && !f.run && (f.in || null) === (me.room || null) && f.p.distanceTo(P) < r ? f : null; };
  // ---- the flight ----
  const veil = h('div.veil', h('p'), h('small')); veil.hidden = true; document.body.append(veil); let ride = null;
  const curve = l => new THREE.CatmullRomCurve3(l.map(p => V3(...p)));
  function takeOff(to) {
    if (me.trip || me.rail) return; X.shut?.(); if (X.play.pal) X.play.bye(); const from = to === 'oahu' ? 'home' : 'oahu', cap = folkOf(to === 'oahu' ? 'molihome' : 'moli'); me.trip = to; me.rail = 1; me.perch = me.goal = null; me.dance = 0; me.v.set(0, 0, 0); X.lands.stamp; const b = new Bird('moli', { hat: 'captain' }); b.root.scale.setScalar(2); scene.add(b.root); if (cap) cap.away = 1;
    ride = { to, ph: 0, t: 0, b, a: curve(OUT[from]), c: curve(IN[to]), cap }; me.mode = 'sit'; toast(to === 'oahu' ? 'Hold on to my feathers! Next stop, Oʻahu' : 'All aboard! Next stop, the home island', 3000); sfx.flap(1); document.body.classList.add('trip');
  }
  function land() { const r = ride; ride = null; me.trip = null; me.rail = 0; r.b.dispose(); if (r.cap) r.cap.away = 0; me.mode = 'walk'; P.y = floor(P.x, P.z, P.y + 2); me.v.set(0, 0, 0); veil.hidden = true; document.body.classList.remove('trip'); burst('puff', P, 14, { size: .5 }); sfx.good(); const first = !K.flown; K.flown++; if (r.to === 'oahu') { toast(first ? 'Aloha! Welcome to Oʻahu, in the Hawaiian islands' : 'Aloha, welcome back!', 4500); if (first) toast('Ala Manu Center is just east, past the palms. Say hello to Auntie Momi at the desk', 5500); } else toast('Home again', 2500); touch(); }
  const at = V3(), dir = V3();
  function fly(dt) {
    const r = ride; if (!r) { me.trip = null; me.rail = 0; return; } r.t += dt; const L = r.ph ? 12 : 7.5, q = r.ph === 1 ? r.b2 : 0;
    if (r.ph === 1) { const more = world.nextHi && r.to === 'oahu' ? world.nextHi({ x: IN.oahu[4][0], z: IN.oahu[4][2], reach: 900 }) : false; if (r.t > 2.4 && !more) { r.ph = 2; r.t = 0; veil.classList.remove('on'); setTimeout(() => { if (!ride || ride.ph) veil.hidden = true; }, 900); } return; }
    const k = clamp(r.t / L, 0, 1), u = r.ph ? 1 - (1 - k) ** 1.6 : k ** 1.7, c = r.ph ? r.c : r.a; c.getPointAt(clamp(u, 0, 1), at); c.getTangentAt(clamp(u, 0, .999), dir); const yaw = Math.atan2(dir.x, dir.z), turn = angle(yaw - me.yaw); if (r.t <= dt) me.yaw = yaw; else me.yaw += turn * damp(5, dt);
    r.b.root.position.copy(at); r.b.root.rotation.y = me.yaw; r.b.pose({ mode: 'fly', speed: 8, vy: dir.y * 8, flap: (!r.ph && r.t < 5) || (r.ph && r.t > L - 2.5), bank: clamp(-turn * 1.5, -.4, .4) }, X.clock, dt);
    P.set(at.x, at.y + r.b.height * 2 * .52 + .25, at.z).addScaledVector(V3(Math.sin(me.yaw), 0, Math.cos(me.yaw)), -.15); me.v.copy(dir).multiplyScalar(9); X.look(me.yaw + (r.ph === 2 ? Math.sin(k * 3.1) * .55 : 0), r.t <= dt * 2 ? 1 : damp(2.5, dt), r.ph ? .3 : .22); if (r.t <= dt * 2) X.snap();
    if (Math.random() < dt * 5) hiss(.5, 500, { v: .06 });
    if (!r.ph && r.t > L - 1.1 && veil.hidden) { veil.hidden = false; veil.children[0].textContent = TELL[K.flown % 3]; veil.children[1].textContent = FACTS[K.flown % FACTS.length]; requestAnimationFrame(() => veil.classList.add('on')); } if (k >= 1) { if (!r.ph) { r.ph = 1; r.t = 0; r.c.getPointAt(0, P); } else land(); }
  }
  const api = { ...X, X, S, K, P, V3, D, near, by, folkOf, o, spotOf, touch, get clock() { return X.clock; }, get camYaw() { return X.camYaw; }, stamp: (k, id) => X.lands.stamp(k, id), paid: (id, v, low) => { const b = K.best[id]; if (b == null || (low ? v < b : v > b)) { K.best[id] = v; touch(); return b != null; } return false; } };
  const parts = Object.fromEntries(PARTS.map(([id, make]) => [id, make(api)])), all = Object.values(parts); Object.assign(api, { parts }); for (const k of ['oahu', 'maui', 'bigisle', 'kauai']) X.lands.packs[k].extra = () => parts.sights.page(k); Object.assign(X.lands.DO, ...all.map(p => p.DO || {}));
  let hum = 0, hinted = 0;
  return {
    api, parts, takeOff, fly, closet: (set, st) => parts.store.closet(set, st), get trying() { const f = parts.kicks.trying, t = parts.sew.trying; return f || t ? { ...(f && { feet: f }), ...(t && { top: t }) } : null; }, get pace() { return parts.kicks.pace; }, film: () => parts.surf.film() || parts.dj.film(), get music() { return parts.dj.sound; }, time: p => parts.dj.time(p), get riding() { return all.some(p => p.riding); }, ride: (dt, x, y) => all.find(p => p.riding).ride(dt, x, y), flap: () => all.find(p => p.riding)?.flap?.(), flapped: () => parts.cook.flap(), camera: cam => me.room === 'grill' && parts.cook.camera(cam), get shut() { return parts.cook.locked(); }, busy: () => { for (const p of all) { const b = p.busy?.(); if (b) return b; } return me.trip ? [] : null; },
    acts(add) { if (by('molihome', 5)) add('Fly to Hawaiʻi', () => takeOff('oahu'), .2); if (by('moli', 5)) add('Fly home', () => takeOff('home'), .6); for (const p of all) p.acts?.(add); },
    offers: f => [f.id === 'molihome' && h('button.btn.small.gold', { onclick: () => { X.shut?.(); takeOff('oahu'); } }, 'Fly to Hawaiʻi'), f.id === 'moli' && h('button.btn.small.gold', { onclick: () => { X.shut?.(); takeOff('home'); } }, 'Fly home'), ...all.flatMap(p => p.offers?.(f) || [])],
    talked: f => all.forEach(p => p.talked?.(f)), msg: (f, m) => all.forEach(p => p.msg?.(f, m)), extra: () => Object.assign({}, ...all.map(p => p.extra?.() || {})),
    tick(dt, t) {
      for (const p of all) p.tick?.(dt, t); if (!K.flown && !hinted && t > 14 && S.step === undefined || (!K.flown && !hinted && t > 14 && S.spot && !me.room && !inHawaii(P.x) && S.xp > 20)) { hinted = 1; toast('New islands! Captain Mōlī on the south beach flies to Hawaiʻi. Menu > Places shows the way', 7000); }
    },
  };
}
