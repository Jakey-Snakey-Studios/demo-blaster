/* Buildings on fire. A shell sets the room it opened alight; the fire grows, climbs, spreads to the rooms beside it, and now and then something inside goes up.
   A blast is always announced by a flare-up. Fires follow their room down when the building falls, and burn on in the heap.
   Fair play: in jobs and Chain Reaction a blast only blows out walls. Columns (what a building stands on) are only hurt in the free sandbox. */
import { THREE, rnd, shake } from './core.js';
import { BAYS, BARE, FUSE, blastBays } from './building.js';
import { FX, FXS, explosion, sparks, later } from './fx.js';
import { snd3, loop } from './audio.js';
import { groundY } from './ground.js';
import { LT } from './light.js';
const F = [], HOT = new Map();
export const BLAZE = { max: 10, each: 4, blasts: 5, pace: 1, rough: () => false, onBlast() { } };
let quiet = 0, roar = 0; const _v = new THREE.Vector3(), V = (x, y, z) => new THREE.Vector3(x, y, z);
const burns = b => !b.keep && !b.out && !BARE.has(b.kind);
const alight = o => F.some(f => f.o === o);
/* added over each other the flames would burn out to white, so they are drawn well below full strength */
const ORANGE = [0.62, 0.36, 0.17], LICK = [0.5, 0.24, 0.08], lick = o => FXS?.sheets.fire.add ? FXS.sheets.fire.add({ ...o, c: LICK }) : FX.fire.add(o);
/* where the fire sits: just inside the front of its room, wherever that room is now */
function spot(f) { let o = f.o; if ((o.part || o.wreck) && o.gone >= o.M.n) { const c = o.cell || o.wreck, q = c?.bays?.find(q => q.role !== 'col' && q.gone < q.M.n); if (!q) return false; f.o = o = q } _v.set(f.dx, 0.35, -0.35).applyMatrix4(o.m); f.x = _v.x; f.y = Math.max(0.2, _v.y); f.z = _v.z; return true }
export function ignite(o, wait = 0, cap = BLAZE.max) {
  if (F.length >= cap || alight(o)) return null; const b = o.b, H = HOT.get(b) || HOT.set(b, { n: 0, cook: rnd(1, 3), left: BLAZE.blasts }).get(b); if (H.n >= (H.each || BLAZE.each)) return null;
  H.n++; const f = { o, b, t: -wait, heat: 0, flare: 0, life: rnd(32, 46), spread: rnd(4, 7), dx: rnd(-0.6, 0.6), lick: 0, smoke: 0, glow: 0, x: 0, y: 0, z: 0, L: [] }; F.push(f); return f }
/* the room nearest a hit catches */
export function catchFire(p, r = 3.4, wait = 0.5) { let best = null, d = r * r; for (const o of BAYS) { if (o.role !== 'front' || o.part || !burns(o.b)) continue; const q = o.c.distanceToSquared(p); if (q < d) d = q, best = o } return best && ignite(best, wait) }
/* every building that is set alight has to be seen to burn: fires in old heaps make room first, then one from whichever building has the most */
const MANY = 14;
function room() { let k = F.findIndex(f => f.o.part || f.o.wreck || f.b.down); if (k < 0) { const n = new Map(); for (const f of F) n.set(f.b, (n.get(f.b) || 0) + 1); const [b, m] = [...n].reduce((p, q) => q[1] > p[1] ? q : p); if (m < 4) return false; k = F.findLastIndex(f => f.b === b) } out(F[k]); F.splice(k, 1); return true }
/* Chain Reaction, area four: a building set on fire for good. The fire runs through it from the room that was hit, room after room, and things go up inside until it comes down */
export function torch(b, p) { const L = b.bays.filter(o => o.role === 'front' && !o.part && o.gone < o.M.n && o.f > 0); if (!L.length) return; const d = o => (o.c.x - p.x) ** 2 + (o.c.y - p.y) ** 2, got = []; L.sort((a, c) => d(a) - d(c));
  /* the first where the shell went in, the others well apart from each other, so the whole front is seen to burn */
  for (const o of L) { if (got.length >= 5) break; if (got.every(q => Math.hypot(q.c.x - o.c.x, q.c.y - o.c.y) > 3.6)) got.push(o) }
  const H = HOT.get(b) || HOT.set(b, { n: 0, cook: 0, left: BLAZE.blasts }).get(b); H.each = 5; H.left = 4; H.cook = 1.4; H.quick = 1;
  while (F.length > MANY - got.length && room()); got.forEach((o, i) => { const f = ignite(o, 0.3 + i * (FUSE - 3.4) / 5, MANY); if (f) f.fast = 1 }) }
function flames(f) { if (!FXS?.sheets.flame.add || f.L.length) return; for (let i = 0; i < 3; i++) { const s = FXS.flame(f.x, f.y, f.z, 0.1); s.p.c = ORANGE; f.L.push({ s, dx: [rnd(-0.3, 0.2), rnd(-1.1, -0.8), rnd(0.8, 1.1)][i], dz: [0.2, 0, 0.1][i], k: [1, rnd(0.55, 0.75), rnd(0.6, 0.8)][i] }) } }
function out(f) { for (const l of f.L) l.s.stop(); f.L.length = 0; const H = HOT.get(f.b); if (H) H.n-- }
function spread(f) { const o = f.o; if (o.part || o.wreck || f.b.going) return; const go = Math.random() < 0.55 ? [[1, 0], [0, 1], [0, -1]] : Math.random() < 0.5 ? [[0, 1], [0, -1], [1, 0]] : [[0, -1], [0, 1], [1, 0]];
  for (const [u, s] of go) { const q = f.b.bays.find(q => q.role === 'front' && !q.part && q.f === o.f + u && q.i === o.i + s); if (!q || alight(q)) continue; if (!ignite(q, 0.3)) return; /* the window bursts */ blastBays(q.c, 0.9, V(0, 0.1, 1), 0.5, 0, q.b); snd3('glass', q.c.x, q.c.y, q.c.z, { vol: 0.45 }); return } }
function goUp(f) { if (!F.includes(f) || !spot(f)) return; const H = HOT.get(f.b), last = H.left === 1, s = last ? 1.15 : rnd(0.62, 0.85); H.left--; quiet = 1.6; f.flare = 1; const standing = !f.o.part && !f.o.wreck;
  explosion(f.x, f.y + 0.6, f.z + 1.1, s, { loud: false, wall: f.y > 3 }); blastBays(V(f.x, f.y + 0.9, f.z), last ? 3 : 2.4, V(0, 0.2, 1), last ? 1.4 : 1.1, standing && BLAZE.rough() ? 1 : 0, f.b);
  snd3('boomclose' + (1 + (Math.random() * 3 | 0)), f.x, f.y, f.z, { vol: last ? 0.95 : 0.65, rate: rnd(0.85, 1.05) }); if (last) snd3('subdrop', f.x, f.y, f.z, { vol: 0.6 }); later(0.2, () => snd3('debris', f.x, f.y, f.z, { vol: 0.5 })); shake(last ? 0.5 : 0.3); BLAZE.onBlast(f);
  if (standing) for (let i = 0; i < (last ? 2 : 1); i++) later(rnd(0.4, 1.2), () => F.includes(f) && spread(f)) }
/* 0.8 s of warning, then it goes up */
function cook(f) { f.flare = 1.6; quiet = 2.4; snd3('whoosh', f.x, f.y, f.z, { vol: 0.5, rate: 0.7 }); sparks(f.x, f.y + 0.8, f.z + 0.6, 8, [1, 0.7, 0.3], 7, 0.7); later(0.8, () => goUp(f)) }
/* firelight: one soft uneven patch per fire. It lights the wall around a burning room; once the building is down it lies on the ground around the heap.
   The patches are made once and reused, so a new fire costs nothing to set up */
let lit = null;
export const patches = () => lit ||= Array.from({ length: BLAZE.max }, (_, i) => { const p = LT.pool(0, -50, 0, { size: 10, color: 0xff8a3a, power: 0, turn: i * 2.4 }); p.mesh.visible = false; return p });
function firelight() { if (!LT.on) return; const P = patches(), t = performance.now() / 1000;
  for (let i = 0; i < P.length; i++) { const f = F[i], p = P[i], h = f && f.t > 0 ? f.heat * (1 + f.flare * 0.6) : 0; p.mesh.visible = h > 0.02; if (h <= 0.02) continue;
    const down = f.o.part || f.o.wreck, k = 0.86 + 0.09 * Math.sin(t * 11 + i * 2.1) + 0.05 * Math.sin(t * 23 + i * 5.3);
    if (down) { p.mesh.rotation.set(0, i * 2.4, 0); p.mesh.position.set(f.x, groundY(f.x, f.z + 2) + 0.25, f.z + 2); p.mesh.scale.set(13, 1, 10) }
    else { p.mesh.rotation.set(Math.PI / 2, i * 2.4, 0); p.mesh.position.set(f.x, f.y + 1.6, f.z + 0.75); p.mesh.scale.set(11, 1, 11) }
    p.power = (down ? 4 : 3) * h * k } }
export function stepBlaze(dt) { quiet -= dt; let sum = 0;
  for (let i = F.length - 1; i >= 0; i--) { const f = F[i]; f.t += dt; if (f.t < 0) continue; if (f.t > f.life || !spot(f)) { out(f); F.splice(i, 1); continue }
    f.heat = Math.min(1, f.t / (f.fast ? 1.3 : 3.2)) * Math.min(1, (f.life - f.t) / 7); f.flare = Math.max(0, f.flare - dt * 0.9); const h = f.heat * (1 + f.flare * 0.6), low = f.o.part || f.o.wreck ? 0.75 : 1; sum += f.heat; flames(f);
    for (const l of f.L) { const p = l.s.p, k = h * low * l.k; p.s0 = p.s1 = 0.6 + 4.4 * k; p.a0 = Math.min(1, 0.3 + k); /* just outside the wall, so the storey above does not cut them off */ l.s.move(f.x + l.dx, f.y - 0.25, f.z + 0.75 + l.dz) }
    if ((f.lick -= dt) <= 0) { f.lick = rnd(0.12, 0.24) / Math.max(0.35, h); lick({ x: f.x + rnd(-1, 1), y: f.y + rnd(0.8, 2), z: f.z + rnd(0.8, 1.2), vx: rnd(-0.4, 0.4), vy: rnd(1.4, 3.2), vz: rnd(0, 0.7), life: rnd(0.35, 0.65), s0: 0.6 * h + 0.3, s1: 1.4 * h + 0.3, c: [1, 0.72, 0.35], a0: 0.6, a1: 0, drag: 1, vr: rnd(-1, 1) }); if (Math.random() < 0.25 * h) sparks(f.x, f.y + 1.5, f.z + 0.8, 2, [1, 0.6, 0.25], 4, 0.8) }
    if ((f.glow -= dt) <= 0) { f.glow = rnd(0.07, 0.13); FX.glow.add({ x: f.x, y: f.y + 1.2, z: f.z + 0.7, life: 0.2, s0: 6 * h, s1: 6.5 * h, c: [1, 0.45, 0.14], a0: 0.2 * h * rnd(0.7, 1.1), a1: 0 }) }
    if ((f.smoke -= dt) <= 0) { f.smoke = rnd(0.7, 1.2) / Math.max(0.4, h); const g = rnd(0.35, 0.6); FX.smoke.add({ x: f.x + rnd(-0.6, 0.6), y: f.y + 2.4, z: f.z + 0.8, vx: rnd(0.5, 1.3), vy: rnd(2.4, 3.8), vz: rnd(-0.2, 0.4), life: rnd(3, 4.6), s0: 1.6 + h, s1: 5.2 + 3 * h, c: [g, g * 0.93, g * 0.88], a0: 0.42 * f.heat, a1: 0, drag: 0.35, vr: rnd(-0.2, 0.2), fade: 0.18 }) }
    if ((f.spread -= dt) <= 0 && f.heat > 0.6) { f.spread = rnd(6, 10); spread(f) } }
  firelight();
  if (quiet <= 0) for (const [b, H] of HOT) { if (H.n <= 0 || H.left <= 0) continue; const L = F.filter(f => f.b === b && f.heat > 0.55); if (!L.length) continue; if ((H.cook -= dt) > 0) continue; H.cook = H.quick ? rnd(0.2, 0.7) : rnd(4, 9) * BLAZE.pace; cook(L[Math.random() * L.length | 0]); break }
  if (Math.abs(sum - roar) > 0.05 || (!sum && roar)) { roar = sum < 0.05 ? 0 : sum; loop('ambfire', Math.min(0.55, roar * 0.16)) } }
/* a burnt-out car: the same upright flames as in a building, standing on the wreck, lower as they die. f: { o: where the wreck is, t: seconds left, big, thin: hardly any smoke, where many burn at once } */
export function wreckFire(f, dt) { const old = !FXS?.sheets.flame.add; f.t -= dt; f.age = (f.age || 0) + dt; if (f.t <= 0) return stopWreckFire(f); const h = Math.min(1, f.age * 1.6) * Math.min(1, 0.25 + f.t / 6), w = f.big ? 1.7 : 0.8, p = f.o;
  if (!old) { f.L ||= (f.big ? [-1, 0.1, 1.05] : [-0.9, 0.7]).map((x, i) => { const s = FXS.flame(p.x, -50, p.z, 0.1); s.p.c = ORANGE; return { s, dx: x * w, dz: i % 2 ? 0.35 : 0.1, k: i ? rnd(0.6, 0.8) : 1 } }); for (const l of f.L) { const q = l.s.p; q.s0 = q.s1 = (f.big ? 3.6 : 2.7) * h * l.k; q.a0 = Math.min(1, 0.3 + h); l.s.move(p.x + l.dx, p.y - 0.15, p.z + l.dz) } }
  if ((f.lick = (f.lick || 0) - dt) <= 0) { f.lick = rnd(0.14, 0.3) / h; lick({ x: p.x + rnd(-1, 1) * w, y: p.y + rnd(0.5, 1.4), z: p.z + rnd(0, 0.5), vx: rnd(-0.4, 0.4), vy: rnd(1.4, 3), vz: rnd(-0.2, 0.4), life: rnd(0.35, 0.6), s0: 0.5 * h + 0.3, s1: 1.2 * h + 0.3, a0: 0.55, a1: 0, drag: 1, vr: rnd(-1, 1) }) }
  if ((f.smoke = (f.smoke || 0) - dt) <= 0) { f.smoke = rnd(0.28, 0.45) * (f.thin ? 3.2 : 1); const g = rnd(0.3, 0.5); FX.smoke.add({ x: p.x + rnd(-0.6, 0.6), y: p.y + 2, z: p.z, vx: rnd(0.6, 1.6), vy: rnd(2.8, 4.4), vz: rnd(-0.3, 0.3), life: rnd(3, 4.6), s0: 1.5, s1: f.big ? 7 : 5.4, c: [g, g * 0.93, g * 0.88], a0: (f.thin ? 0.26 : 0.42) * h, a1: 0, drag: 0.35, vr: rnd(-0.2, 0.2), fade: 0.18 }) }
  return true }
export function stopWreckFire(f) { for (const l of f.L || []) l.s.stop(); f.L = null; return false }
/* a burning building that comes down gives one more blast from the heap */
export function fallen(b) { const H = HOT.get(b); if (H && H.n > 0) H.left = Math.max(1, Math.min(2, H.left)), H.cook = rnd(1.5, 3) }
export function clearBlaze() { for (const f of F) for (const l of f.L) l.s.stop(); F.length = 0; firelight(); HOT.clear(); quiet = 0; roar = 0; loop('ambfire', 0) }
export const blazing = () => F.length;
export const FIRESET = F;
