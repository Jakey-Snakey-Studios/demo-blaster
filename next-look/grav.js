/* The Gravity Beam. One trigger: the first shot grabs what you aim at, the next one throws it.
   What can be held: a whole room pulled out of a building, a big piece from the heap, a car, bus or wreck, street things and roof tanks, or a ball of rubble scooped off the ground. */
import { THREE, cam, rnd, shake, hitStop, CLOCK } from './core.js';
import { pull, carry, shatter } from './building.js';
import { scoop, plate, put, letGo } from './debris.js';
import { FX, heavy, arc, sparks, beamHit, glowAt } from './fx.js';
import { hitCrane } from './yard.js';
import { snd3, loop } from './audio.js';
import { toss } from './wreck.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), COL = [0.55, 0.36, 1], GRAV = 14, READY = 0.32;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = V(), _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), ONE = V(1, 1, 1), ray = new THREE.Raycaster();
let A = null, H = null, F = [];
/* A: what main.js lends: hitWorld, muzzle, ground, boom, blowCar, jet, count, limit, PROPS */
export const initGrav = api => { A = api };
export const holding = () => H;
export const clearGrav = () => { for (const h of [H, ...F]) if (h?.car) h.car.held = false; H = null; F = []; loop('beamloop', 0) };

/* ---- grabbing ---- */
function item(h) {
  if (h.kind === 'car') { const c = h.obj, y = c.size ? c.size[1] : 0.68; c.on = c.ride = null; c.body = null; c.held = true; return { car: c, g: c.g, off: y, far: c.bus ? 20 : 13.5, r: c.bus ? 3 : 1.8, wide: c.bus ? 4.6 : 2.2 } }
  if (h.kind === 'prop') { const p = h.obj; if (p.jet) A.jet(p); p.slab = p.ride = null; p.t = 9; p.held = true; return { prop: p, g: p.g, off: p.h / 2, far: p.h > 3 ? 15 : 12, r: Math.max(0.8, p.h / 2.4) } }
  if (h.kind === 'wall') { const c = pull(h.o, h.p); if (c) { for (const q of [...A.PROPS, ...A.CARS]) { const s = (q.on || q).slab; if (s && s.cell === c && !q.ride) { q.ride = { held: true }; q.p0 = q.g.position.clone(); q.q0 = q.g.quaternion.clone() } } return { cell: c, far: 13, r: 2.1 } } }
  /* the ground, or a wall with nothing left to pull: a ball of rubble, topped up with asphalt */
  const L = scoop(h.p, 3.2, 16), dug = L.length < 6; if (dug) { while (L.length < 9) { const p = plate(h.p); if (!p) break; L.push(p) } if (h.kind === 'road') A.dig(h.p) }
  if (!L.length) return null; L.forEach((p, i) => { const a = i * 2.4, y = L.length > 1 ? 1 - 2 * i / (L.length - 1) : 0, k = Math.sqrt(1 - y * y), R = 0.55 + 0.05 * L.length; p.off = V(Math.cos(a) * k, y, Math.sin(a) * k).multiplyScalar(R); p.from = p.x.clone(); p.q1 = p.q.clone() });
  return { rocks: L, far: 12, r: 1.4 } }
const centre = (h, p) => h.cell ? h.cell.mid.clone() : h.g ? V(0, h.off, 0).applyQuaternion(h.g.quaternion).add(h.g.position) : p.clone();
/* one pull of the trigger; returns how long until the next one counts */
export function trigger(nx, ny) {
  if (H) { if (H.t < READY) return 0; hurl(nx, ny); return 0.3 }
  if (A.limit()) return 0.2;
  ray.setFromCamera({ x: nx, y: ny }, cam); const o = ray.ray.origin, d = ray.ray.direction, h = A.hitWorld(o, d, true), a = A.muzzle();
  if (!h) { heavy({ A: a, B: o.clone().addScaledVector(d, 120), w0: 0.1, w1: 0.8, col: COL, life: 0.16, k: 0.6 }); snd3('beamfire', a.x, a.y, a.z, { vol: 0.25, rate: 1.3 }); return 0.25 }
  snd3('beamfire', a.x, a.y, a.z, { vol: 0.5 }); beamHit(h.p.x, h.p.y, h.p.z + 0.5, COL, 1);
  if (h.kind === 'crane') { A.count(); hitCrane(h.obj, h.p); heavy({ A: a, B: h.p, w0: 0.14, w1: 1, col: COL, life: 0.35 }); return 0.45 }
  const it = item(h); if (!it) return 0.25; H = it; H.t = 0; H.x = centre(H, h.p); H.v = V(); H.q = new THREE.Quaternion(); H.q0 = H.g ? H.g.quaternion.clone() : null; H.seed = rnd(0, 6);
  const p = H.x; for (let i = 0; i < 7; i++) FX.puff.add({ x: p.x + rnd(-1.5, 1.5), y: p.y + rnd(-1.5, 1), z: p.z + rnd(0.5, 1.8), vx: rnd(-1.5, 1.5), vy: rnd(-0.5, 1), vz: rnd(2, 6), life: rnd(0.9, 1.7), s0: 1, s1: rnd(3, 4.5), c: [0.6, 0.54, 0.47], a0: 0.34, a1: 0, drag: 1.4 });
  if (H.cell) { snd3('debris', p.x, p.y, p.z, { vol: 0.9, rate: 0.8 }); snd3('creak', p.x, p.y, p.z, { vol: 0.7 }) } else snd3(H.g ? 'scrap' : 'debris2', p.x, p.y, p.z, { vol: 0.6, rate: 0.9 }); shake(0.22); loop('beamloop', 0.34); return READY }

/* ---- throwing ---- */
function hurl(nx, ny) { const h = H; H = null; loop('beamloop', 0); A.count(); ray.setFromCamera({ x: nx, y: ny }, cam); const o = ray.ray.origin, d = ray.ray.direction, w = A.hitWorld(o, d), to = w ? w.p.clone() : o.clone().addScaledVector(d, 70); if (w && w.kind === 'car') to.y += 0.6;
  const T = Math.min(0.95, Math.max(0.3, h.x.distanceTo(to) / 50)); h.v.copy(to).sub(h.x).divideScalar(T); h.v.y += GRAV * T / 2; h.fly = 0; h.w = V(rnd(-5, -2.5), rnd(-1.6, 1.6), rnd(-2, 2)).multiplyScalar(h.car?.bus ? 0.5 : 1); F.push(h);
  const a = A.muzzle(); heavy({ A: a, B: h.x.clone(), w0: 0.2, w1: 1.7, col: COL, life: 0.18 }); snd3('whoosh', h.x.x, h.x.y, h.x.z, { vol: 0.9, rate: h.r > 2 ? 0.75 : 0.95 }); snd3('beamfire', a.x, a.y, a.z, { vol: 0.45, rate: 0.75 }); shake(0.18); A.kick() }
/* let go without throwing: the job is over */
export function release() { if (!H) return; const h = H; H = null; loop('beamloop', 0); h.v.set(0, 0, -3); h.fly = 0; h.w = V(rnd(-1, 1), 0, rnd(-1, 1)); F.push(h) }
function land(h, w) { const p = w.p.clone(), n = h.v.clone().normalize(), wall = w.kind === 'wall', heavyHit = h.r > 2; h.done = true; if (wall) p.z = Math.max(p.z, h.x.z - 1.5);
  snd3('strikeslam', p.x, p.y, p.z, { vol: heavyHit ? 1.1 : 0.8, rate: heavyHit ? 0.8 : 1 }); shake(heavyHit ? 0.6 : 0.4); hitStop(0.05); sparks(p.x, p.y, p.z + 0.6, 12, [1, 0.75, 0.45], 14, 0.7);
  for (let i = 0; i < 8; i++) FX.puff.add({ x: p.x + rnd(-1, 1), y: p.y + rnd(-1, 1), z: p.z + 0.8, vx: rnd(-5, 5), vy: rnd(-1, 4), vz: rnd(2, 7), life: rnd(1.1, 2.1), s0: 1.3, s1: rnd(4, 6), c: [0.62, 0.56, 0.49], a0: 0.4, a1: 0, drag: 1.7 });
  if (w.kind === 'crane') hitCrane(w.obj, w.p), hitCrane(w.obj, w.p);
  if (h.cell) { const k = Math.min(1, h.cell.n / 40); shatter(h.cell, n, wall); A.boom(p, 2.2 + 0.7 * k, true, 2) }
  else if (h.rocks) { for (const q of h.rocks) letGo(q, V(rnd(-6, 6), rnd(1, 8), wall ? rnd(2, 9) : rnd(-4, 4)), 6); A.boom(p, 2.4, false, 1.6) }
  else if (h.car) { const c = h.car; c.held = false; c.g.position.z = Math.max(c.g.position.z, wall ? p.z + 1.1 : -99); if (!c.dead) A.blowCar(c, 2); else { A.boom(p, 2.5, true, 2); c.sq = null; c.body = toss(c.g, 0.35, c.size) } if (wall) { c.body.v.z = rnd(1.5, 4); c.body.v.x = n.x * 4 + rnd(-2, 2) } }
  else { const q = h.prop; q.held = false; q.t = 0; q.v.set(rnd(-3, 3), rnd(2, 6), wall ? rnd(3, 7) : rnd(-2, 2)); q.w.set(rnd(-4, 4), rnd(-2, 2), rnd(-4, 4)); A.boom(p, q.h > 3 ? 2.5 : 1.9, false, q.h > 3 ? 1.6 : 1) } }

/* ---- every frame ---- */
function pose(h) {
  if (h.cell) { _m.compose(h.x, h.q, ONE).multiply(_t.makeTranslation(-h.cell.mid.x, -h.cell.mid.y, -h.cell.mid.z)); carry(h.cell, _m) }
  else if (h.g) { h.g.quaternion.copy(h.q).multiply(h.q0); h.g.position.set(0, -h.off, 0).applyQuaternion(h.g.quaternion).add(h.x) }
  else for (const p of h.rocks) { if (p.dead) continue; _v.copy(p.off).applyQuaternion(h.q).add(h.x); if (h.fly === undefined && h.t < 0.45) p.x.lerp(_v, Math.min(1, h.t / 0.45) ** 1.5); else p.x.copy(_v); p.q.copy(h.q).multiply(p.q1); put(p) } }
/* where it floats on the screen: low and left of the aim, clear of the arm, never on top of what you aim at. size is its half width as a share of half the screen height */
function berth(nx, ny, size) { const w = cam.aspect, ax = nx * w; let x = ax * 0.5 - 0.42, y = ny * 0.35 - 0.36; const dx = x - ax, dy = y - ny, d = Math.hypot(dx, dy) || 1, need = size + 0.14; if (d < need) x = ax + dx / d * need, y = ny + dy / d * need; const mx = w - size - 0.04; x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-0.96 + size * 0.75, Math.min(0.7, y)); if (Math.hypot(x - ax, y - ny) < need) y = Math.min(0.8, ny + Math.sqrt(Math.max(0, need * need - (x - ax) ** 2))); return [x / w, y] }
export function stepGrav(raw, dt, nx, ny, on) {
  if (H) { const h = H, D = h.far; h.t += raw; const [sx, sy] = berth(nx, ny, (h.wide || h.r) / (0.466 * D)); ray.setFromCamera({ x: sx, y: sy }, cam); const to = ray.ray.origin.clone().addScaledVector(ray.ray.direction, D), s = CLOCK.real + h.seed; to.y = Math.max(to.y + Math.sin(s * 1.7) * 0.14, A.ground(to.x, to.z) + h.r * 0.8);
    /* it comes loose slowly, then rushes in */
    const e = 1 - Math.exp(-raw * (1.5 + 11 * Math.min(1, h.t / 0.4) ** 2)), old = h.x.clone(); h.x.lerp(to, e); const vx = (h.x.x - old.x) / Math.max(raw, 0.004); h.lag = (h.lag || 0) + (vx - (h.lag || 0)) * Math.min(1, raw * 6);
    const k = Math.min(1, h.t / 0.5); _q.setFromEuler(_e.set((0.16 + Math.sin(s * 1.1) * 0.1) * k, (0.42 + Math.sin(s * 0.8) * 0.22) * k, (Math.sin(s * 0.9) * 0.08 - Math.max(-0.4, Math.min(0.4, h.lag * 0.02))) * k)); h.q.slerp(_q, Math.min(1, raw * 7)); pose(h);
    if (on) { const a = A.muzzle(), mid = a.clone().lerp(h.x, 0.5); mid.x -= h.lag * 0.05; mid.y += 0.35; heavy({ A: a, B: h.x.clone(), C: mid, w0: 0.08, w1: h.r * 0.5, col: COL, life: 0, k: 0.42, s: 1 }); glowAt(h.x.x, h.x.y, h.x.z + 1.4, 0x9a78ff);
      if ((h.zap = (h.zap || 0) - raw) < 0) { h.zap = rnd(0.07, 0.2); const q = () => V(rnd(-1, 1), rnd(-1, 1), rnd(0.2, 1)).multiplyScalar(h.r * 0.75).add(h.x); arc(q(), q(), [0.7, 0.55, 1], 0.09); FX.puff.add({ x: h.x.x + rnd(-1, 1), y: h.x.y - h.r * 0.6, z: h.x.z, vy: -1.6, life: 0.7, s0: 0.2, s1: 0.9, c: [0.6, 0.54, 0.47], a0: 0.3, a1: 0 }) } } }
  for (const h of F) { h.fly += dt; const n = _v.copy(h.v).normalize().clone(), len = h.v.length() * dt; if (len <= 0) continue; const w = A.hitWorld(h.x, n), lim = len + Math.min(1.2, h.r * 0.5); if (w && w.p.clone().sub(h.x).dot(n) < lim) { land(h, w); continue }
    h.x.addScaledVector(h.v, dt); h.v.y -= GRAV * dt; const s = h.w.length(); if (s > 0.01) h.q.premultiply(_q.setFromAxisAngle(_v.copy(h.w).divideScalar(s), s * dt)); if (h.x.y < A.ground(h.x.x, h.x.z) + 0.3 || h.fly > 3) { land(h, { kind: 'road', p: V(h.x.x, A.ground(h.x.x, h.x.z), h.x.z) }); continue } pose(h);
    FX.puff.add({ x: h.x.x + rnd(-1, 1), y: h.x.y + rnd(-1, 1), z: h.x.z, life: 0.8, s0: 0.8, s1: 2.4, c: [0.62, 0.56, 0.49], a0: 0.22, a1: 0 }) }
  if (F.length) F = F.filter(h => !h.done) }
