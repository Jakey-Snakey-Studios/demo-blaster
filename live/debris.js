/* Every flying piece is the exact chunk that was in the wall: same shape, same paint, same broken faces. */
import { THREE, S, rnd } from './core.js';
const CAP = 2600, BM = new Map(), GEO = new Map(), P = [], FREE = [], _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Vector3();
let GY = () => 0; export const setDebrisGround = f => { GY = f };
/* rubble smaller than this (radius, metres) is left out of the shadow redraw; 0 = every piece casts one */
export const CAST = { min: 0 };
function bigOnly(b) { const small = b.userData.small = new Uint8Array(CAP), before = b.onBeforeShadow; let saved = null;
  b.onBeforeShadow = function (...a) { before.apply(this, a); if (!CAST.min) return; const n = this._multiDrawCount, C = this._multiDrawCounts, I = this._indirectTexture.image.data; saved = C.slice(0, n); for (let k = 0; k < n; k++) if (small[I[k]]) C[k] = 0 };
  b.onAfterShadow = function () { if (saved) { this._multiDrawCounts.set(saved); saved = null } } }
export function markSmall() { for (const p of P) for (const q of p.inst) q.B.b.userData.small[q.i] = p.g.r * p.s.x < CAST.min ? 1 : 0 }
export const flying = () => P.some(p => p.held || p.rest <= 0.35);
export const DEBRIS = P;
export function registerChunks(list) { /* list: [{key, parts:[{geo, mat}], c, r}] */
  const need = new Map(); for (const k of list) for (const p of k.parts) { const n = need.get(p.mat) || { v: 0, i: 0 }; n.v += p.geo.attributes.position.count; n.i += p.geo.index.count; need.set(p.mat, n) }
  for (const [mat, n] of need) { const b = new THREE.BatchedMesh(CAP, n.v, n.i, mat); b.sortObjects = false; b._availableInstanceIds.sort = function () { return this }; /* any free place will do: three.js sorts them all again for every single piece, and there are more of them after every street */ b.perObjectFrustumCulled = false; b.frustumCulled = false; b.castShadow = b.receiveShadow = true; bigOnly(b); S.add(b); BM.set(mat, { b, n: 0 }) }
  for (const k of list) GEO.set(k.key, { c: k.c, r: k.r, parts: k.parts.map(p => ({ B: BM.get(p.mat), id: BM.get(p.mat).b.addGeometry(p.geo) })) });
}
function kill(p) { for (const q of p.inst) q.B.b.deleteInstance(q.i), q.B.n--; p.dead = true }
export function launch(key, matrix, v, spin = 6, tint = null) {
  const g = GEO.get(key); if (!g) return null;
  while (P.length >= 2000 || g.parts.some(p => p.B.n >= CAP - 4)) { const o = P.shift(); if (!o) return null; kill(o) }
  const p = { g, x: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), v: v.clone(), w: new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(spin / Math.max(0.5, g.r)), t: 0, rest: 0, inst: [] };
  matrix.decompose(p.x, p.q, p.s); p.x.copy(g.c).applyMatrix4(matrix);
  for (const q of g.parts) { const i = q.B.b.addInstance(q.id); q.B.n++; if (tint) q.B.b.setColorAt(i, tint); q.B.b.userData.small[i] = p.g.r * p.s.x < CAST.min ? 1 : 0; p.inst.push({ B: q.B, i }) }
  place(p); P.push(p); return p }
function place(p) { _m.compose(p.x, p.q, p.s); _e.copy(p.g.c).negate(); _m.multiply(new THREE.Matrix4().makeTranslation(_e)); for (const q of p.inst) q.B.b.setMatrixAt(q.i, _m) }
export let onLand = () => { }; export const setOnLand = f => { onLand = f };
export function stepDebris(dt) {
  for (const p of P) { if (p.held) continue; if (p.rest > 0.35) { const g = GY(p.x.x, p.x.z) + p.g.r * 0.3; if (p.x.y > g + 0.4) { p.rest = 0 } else continue }
    p.t += dt; p.v.y -= 19 * dt; p.x.addScaledVector(p.v, dt);
    const w = p.w.length(); if (w > 0.01) { _q.setFromAxisAngle(_e.copy(p.w).divideScalar(w), w * dt); p.q.premultiply(_q) }
    const gy = GY(p.x.x, p.x.z) + p.g.r * 0.3;
    if (p.x.y < gy) { p.x.y = gy; const hit = -p.v.y; if (hit > 5) onLand(p.x, p.g.r, hit); p.v.y = hit > 2.5 ? hit * rnd(0.12, 0.3) : 0; p.v.x *= 0.55; p.v.z *= 0.55; p.w.multiplyScalar(0.5); if (hit < 2.5) p.rest += dt * 4; }
    place(p) }
}
export function clearDebris() { for (const p of P) kill(p); P.length = 0 }
/* the Gravity Beam: pick up loose pieces near a point, hold them, let them go */
export function scoop(at, r, max) { const L = P.filter(p => !p.held && p.x.distanceToSquared(at) < r * r).sort((a, b) => b.g.r - a.g.r).slice(0, max); for (const p of L) p.held = true; return L }
export function plate(at) { const s = rnd(0.5, 0.85), p = launch('slab|p' + (Math.random() * 9 | 0), new THREE.Matrix4().makeScale(s, s, s).setPosition(at.x + rnd(-1, 1), at.y + 0.3, at.z + rnd(-1, 1)), new THREE.Vector3(), 0, ROAD); if (p) p.held = true; return p }
const ROAD = new THREE.Color(0x4a4744);
export const put = p => { if (!p.dead) place(p) };
export function letGo(p, v, spin) { if (p.dead) return; p.held = false; p.rest = 0; p.t = 0; p.v.copy(v); p.w.set(rnd(-spin, spin), rnd(-spin, spin), rnd(-spin, spin)) }
export const debrisCount = () => P.length;
export const scraps = { add() { }, step() { }, clear() { } }; /* no generic scrap: only real chunks */
