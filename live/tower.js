/* The water tower: one model instead of rooms. It counts as a slim building (one shell or one push fells it), but it is tall and stiff, so it reaches across open ground that stops everything else. The tank bursts where it lands. */
import { THREE, S, rnd, shake } from './core.js';
import { BLD, ON, knock, blastBays } from './building.js';
import { FX, later, sparks } from './fx.js';
import { snd3 } from './audio.js';
import { toss } from './wreck.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), K = 0.9, TALL = 27, FOOT = 3.4, TW = [], HALF = 4.2;
let KIT = null;
export const SPILL = { burst() { }, land() { } };
export async function loadTower(load) { KIT = await load('tower'); KIT.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true }) }
export function clearTowers() { for (const t of TW) { S.remove(t.g); for (const b of t.body || []) S.remove(b.g) } TW.length = 0 }
/* call once the street is laid out */
export function raiseTowers() { for (const b of BLD) if (b.kind === 'tower') { const x = b.x + b.nx * 1.5, z = b.z - 4.4, g = new THREE.Group(); let legs = new THREE.Group(), tank = new THREE.Group(); if (KIT) { const o = KIT.clone(); legs = o.getObjectByName('legs'); tank = o.getObjectByName('tank') } for (const q of [legs, tank]) { q.position.multiplyScalar(K); q.scale.multiplyScalar(K); g.add(q) } g.position.set(x, 0.16, z); S.add(g); TW.push({ b, g, legs, tank, x, z, a: 0, w: 0, st: 0, kick: 0, dir: 1 }) } }
export function rayTower(o, d, far) { let best = null; for (const c of TW) { if (c.st) continue; const t = (c.z + 2 - o.z) / d.z; if (t < 0 || t > (best ? best.t : far)) continue; const p = o.clone().addScaledVector(d, t); if (p.y > 0 && p.y < TALL + 1 && Math.abs(p.x - c.x) < HALF) best = { t, p, o: { b: c.b } } } return best }
ON.tip = (b, dir) => { const c = TW.find(c => c.b === b); if (!c || c.st) return; c.st = 1; c.dir = dir; snd3('creak', c.x, 12, c.z, { vol: 1.3, rate: 0.55 }); later(0.6, () => snd3('rumble', c.x, 12, c.z, { vol: 1 })); for (let i = 0; i < 3; i++) later(i * 0.09, () => sparks(c.x + dir * FOOT, 0.8 + i, c.z + 3.4, 14, [1, 0.8, 0.45], 12, 0.7)) };
const roofAt = (x, me) => { let r = null; for (const b of BLD) if (b !== me) for (const c of b.secs) if (c.cut > 0 && x > b.x + c.a * 3 && x < b.x + (c.a + c.n) * 3) { const y = 0.16 + Math.min(c.cut, c.fl) * 3; if (!r || y > r.y) r = { y, b } } return r };
const PTS = [[0, 9], [0, 14], [0, 18], [3.6, 21.5], [3.8, 25]];
export function stepTowers(dt, ground, wall, slam, step) { for (const c of TW) {
  if (c.st === 2) { for (const w of c.body) step(w, dt, ground, wall, slam); continue }
  if (!c.st) continue;
  /* it turns about the feet on the side it falls to */
  c.w += (0.13 + Math.sin(c.a) * 0.85) * dt; c.a += c.w * dt; const s = Math.sin(c.a) * c.dir, k = Math.cos(c.a), px = c.x + c.dir * FOOT;
  c.g.rotation.z = -c.dir * c.a; c.g.position.set(px - c.dir * FOOT * k, 0.16 + FOOT * Math.sin(c.a), c.z);
  let hit = null; for (const [u, v] of PTS) { const U = c.dir * (u - FOOT), x = px + U * k + v * s, y = 0.16 + v * k - U * s, r = roofAt(x, c.b), h = r ? r.y : ground(x, c.z) + 0.3; if (y < h && (!hit || r)) hit = { x, y, r } }
  if (hit) smash(c, hit) } }
function smash(c, hit) { c.st = 2; const { x, y, r } = hit, at = V(0, 27.5, 0); c.g.updateMatrixWorld(true); c.tank.localToWorld(at); shake(1);
  snd3('boomclose2', x, y, c.z, { vol: 1.1 }); snd3('scrap', x, y, c.z, { vol: 1.2, rate: 0.6 }); snd3('spray', at.x, at.y, c.z, { vol: 1.4, rate: 0.7 }); sparks(x, y, c.z + 4, 18, [1, 0.8, 0.5], 13, 0.7);
  if (r) { blastBays(V(x, Math.min(y, r.y - 1), -5.4), 3, V(c.dir * 0.4, 0.3, 0.8), 1.1, 2); knock(r.b, c.dir, Math.min(y, r.y - 1)) } else SPILL.land(at.x, c.z);
  SPILL.burst(at.x, Math.max(1.5, at.y), c.z + 4.5, c.dir);
  const cut = (o, off, size, v, w) => { const p = new THREE.Group(), pos = V(), q = new THREE.Quaternion(), s = V(); o.matrixWorld.decompose(pos, q, s); const m = V(...off).multiplyScalar(s.x).applyQuaternion(q).add(pos); S.add(p); p.add(o); o.position.set(...off).multiplyScalar(-s.x); o.quaternion.identity(); o.scale.copy(s); p.position.copy(m); p.quaternion.copy(q); const b = toss(p, 0, size); b.v.copy(v); b.w.copy(w); return b };
  S.remove(c.g); c.body = [cut(c.legs, [0, 0, 0], [3, 11, 3], V(c.dir * 1.5, 0, rnd(0.5, 1.5)), V(0, 0, -c.dir * c.w * 0.6)), cut(c.tank, [0, 23.7, 0], [3.6, 3.1, 3.6], V(c.dir * rnd(4, 6), rnd(1, 3), rnd(3, 5)), V(rnd(0.2, 0.8), rnd(-0.3, 0.3), -c.dir * 1.2))];
  c.b.down = true; ON.down(c.b) }
export const towers = TW;
