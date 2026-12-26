/* A building under construction: scaffolding and nets on the front, a tower crane beside it, machines and materials on the pavement. */
import { THREE, S, rnd, shake } from './core.js';
import { BLD, blastBays, fail, crack, RULE } from './building.js';
import { registerChunks, launch } from './debris.js';
import { FX, later, sparks } from './fx.js';
import { snd3 } from './audio.js';
import { toss } from './wreck.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), MAX = 160, KIT = {}, SC = { L: [], im: [] }, CR = []; let dirty = false;
const CS = 0.72, MASTH = 22.4, BEAMY = 25.3, Q = [3.02 / 1.27, 3 / 1.15, 2.3];
export async function loadYard(load) {
  const n = ['crane', 'digger', 'mixer', 'scaffold', 'pipes', 'cement', 'planks', 'reel', 'pipe'], g = await Promise.all(n.map(k => load(k))); n.forEach((k, i) => { KIT[k] = g[i] });
  KIT.crane.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true });
  /* paint without a picture came out as mirror metal */
  for (const k of ['digger', 'mixer']) KIT[k].traverse(q => { if (q.isMesh && !q.material.map) { q.material.metalness = Math.min(0.3, q.material.metalness); q.material.roughness = Math.max(0.5, q.material.roughness) } });
  KIT.digger.traverse(q => { if (q.isMesh && !q.material.map) { const c = q.material.color; if (c.r > 0.9 && c.b < 0.2 && c.g > 0.5) c.setRGB(0.72, 0.36, 0.015); else if (c.r > 0.7) c.multiplyScalar(0.5) } });
  const list = []; KIT.scaffold.updateMatrixWorld(true); for (const nm of ['seg', 'net']) { const parts = []; KIT.scaffold.getObjectByName(nm).traverse(o => { if (!o.isMesh) return; const q = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) q.setAttribute(a, new THREE.BufferAttribute(Float32Array.from({ length: o.geometry.attributes[a].count * o.geometry.attributes[a].itemSize }, (_, i) => { const t = o.geometry.attributes[a]; return t.getComponent(i / t.itemSize | 0, i % t.itemSize) }), o.geometry.attributes[a].itemSize)); q.setIndex(o.geometry.index.clone()); q.applyMatrix4(o.matrixWorld); const m = o.material; m.side = THREE.DoubleSide; if (nm === 'net') { m.transparent = false; m.alphaTest = 0.35; m.roughness = 1; m.metalness = 0 } parts.push({ geo: q, mat: m }) }); list.push({ key: nm, parts, c: V(0, 0.57, 0), r: 0.75 });
    for (const p of parts) { const im = new THREE.InstancedMesh(p.geo, p.mat, MAX); im.count = 0; im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.userData.net = nm === 'net'; S.add(im); SC.im.push(im) } }
  registerChunks(list) }
export const yardKit = KIT, HOOK = { land() { } };
/* everything for one building site. put = { car, prop } from main.js */
export function dress(b, put) { const z = b.z, w = b.nx * 3;
  for (let i = 0; i < b.nx; i++) for (let f = 0; f < b.fl - 1 - (i * 5 + b.nx) % 3; f++) { if (SC.L.length >= MAX) break; const m = new THREE.Matrix4().compose(V(b.x + 1.5 + i * 3, 0.16 + f * 3, z + 0.72), new THREE.Quaternion(), V(...Q)); SC.L.push({ b, i, f, m, m0: m.clone(), slab: b.map.get('slab' + f + '_' + i * 20), net: (i * 7 + f * 3 + b.nx) % 5 < 2, on: true }) } dirty = true;
  const P = (k, h, x, zz, r, o = {}) => put.prop(KIT[k], h, x, 0.16, zz, r, { hit: 1, ...o });
  P('cement', 1.15, b.x + 2, -2.6, 0.1); P('pipes', 1.9, b.x + w * 0.42, -2.5, 1.57); P('planks', 0.6, b.x + w * 0.68, -2.7, 1.6); P('reel', 1.3, b.x + w - 1.6, -2.7, 0.6); P('pipe', 1.2, b.x + w * 0.54, -2.3, 0.4);
  put.car(KIT.mixer, 9, b.x + w * 0.5 - (w > 17 ? 5 : 0), 2, { size: [4.4, 1.6, 1.4], k: 1.3, r: 2.4, b: 3.6 }); if (w > 17) put.car(KIT.digger, 8.6, b.x + w * 0.5 + 5.2, 2, { size: [4, 1.4, 1.5], k: 1.2, r: 2.3, b: 3.4 });
  if ((b.gap || 0) >= 3.5) crane(b, b.x - 1.7, z - 3.4) }
function crane(b, x, z) { const g = new THREE.Group(), o = KIT.crane.clone(), mast = o.getObjectByName('mast'), top = o.getObjectByName('top'); g.position.set(x, 0.16, z); const M = new THREE.Group(), T = new THREE.Group(); for (const [p, q] of [[M, mast], [T, top]]) { q.position.set(8.86, 0, 0); p.add(q); p.scale.setScalar(CS); g.add(p) } S.add(g); CR.push({ b, g, M, T, x, z, a: 0, w: 0, hp: 3, st: 0, kick: 0 }) }
export function clearYard() { for (const c of CR) for (const q of [c.g, c.M, c.T]) S.remove(q); CR.length = SC.L.length = 0; dirty = true }
const loose = (s, v) => { if (!s.on) return; s.on = false; dirty = true; launch('seg', s.m, v, 5, null); if (s.net) launch('net', s.m, v.clone().multiplyScalar(0.6).add(V(rnd(-1, 1), 1, 1)), 3, null) };
/* a blast at p knocks scaffolding loose, and what stood on it follows */
export function boomYard(p, r) { let n = 0; for (const s of SC.L) { if (!s.on) continue; const e = s.m.elements, dx = e[12] - p.x, dy = e[13] + 1.5 - p.y, dz = e[14] - p.z, d = Math.hypot(dx, dy, dz); if (d > r + 0.7) continue; n++; loose(s, V(dx * 1.6 + rnd(-2, 2), rnd(2, 7), rnd(4, 9))); for (const u of SC.L) if (u.on && u.b === s.b && u.i === s.i && u.f > s.f && Math.random() < 0.55) later(0.12 * (u.f - s.f) + rnd(0.05, 0.2), () => loose(u, V(rnd(-1.5, 1.5), 0, rnd(0.5, 3)))) } if (n) { snd3('scrap', p.x, p.y, p.z, { vol: 0.7, rate: rnd(0.9, 1.2) }); sparks(p.x, p.y, p.z + 0.8, 6, [1, 0.8, 0.5], 9, 0.5) }
  for (const c of CR) if (!c.st && Math.abs(p.x - c.x) < r + 0.8 && Math.abs(p.z - c.z) < r + 1.5 && p.y < MASTH + 5) hitCrane(c, p) }
export function hitCrane(c, p) { if (c.st) return; c.hp--; c.kick = 1; sparks(p.x, p.y, c.z + 1, 14, [1, 0.8, 0.45], 14, 0.7); snd3('creak', c.x, 8, c.z, { vol: 1, rate: 0.9 }); if (c.hp <= 0) drop(c, Math.abs(p.x - c.x) > 0.25 ? Math.sign(p.x - c.x) : 1) }
export function drop(c, dir) { if (c.st) return; c.st = 1; c.dir = dir; snd3('creak', c.x, 14, c.z, { vol: 1.3, rate: 0.6 }); later(0.5, () => snd3('rumble', c.x, 14, c.z, { vol: 1 })) }
/* the crane is tied to the frame beside it, so it goes when that does */
export function yardFall(P) { for (const c of CR) if (c.b === P.b && !c.st && P.L.some(q => q.s === 0) && P.f0 < 3) later(0.9, () => drop(c, 1)) }
export function rayYard(o, d, t) { let best = null; for (const c of CR) { if (c.st) continue; const k = (c.z - o.z) / d.z; if (k < 0 || k > (best ? best.t : t)) continue; const x = o.x + d.x * k - c.x, y = o.y + d.y * k; if ((Math.abs(x) < 1.1 && y < MASTH + 5) || (Math.abs(y - BEAMY) < 0.9 && x > -8 && x < 20)) best = { t: k, c, p: V(c.x + (Math.abs(x) < 1.1 ? x : Math.sign(x)), y, c.z + 0.8) } } return best }
const roofAt = x => { let r = null; for (const b of BLD) for (const c of b.secs) if (c.cut > 0 && x > b.x + c.a * 3 && x < b.x + (c.a + c.n) * 3) { const y = 0.16 + Math.min(c.cut, c.fl) * 3; if (!r || y > r.y) r = { y, c } } return r };
export function stepYard(dt, ground, wall, slam, step) {
  for (const s of SC.L) { if (!s.on) continue; const c = s.slab?.cell; if (c) { if (c.st || c.dead) { loose(s, V(c.vx + rnd(-2, 2), Math.min(2, c.vy * 0.4), rnd(3, 8))); continue } s.m.multiplyMatrices(c.mx, s.m0); dirty = true } else if (s.slab?.gone > 6) loose(s, V(rnd(-1, 1), 0, 2)) }
  if (dirty) { dirty = false; let n = 0, k = 0; for (const s of SC.L) if (s.on) { for (const im of SC.im) if (!im.userData.net) im.setMatrixAt(n, s.m); n++; if (s.net) { for (const im of SC.im) if (im.userData.net) im.setMatrixAt(k, s.m); k++ } } for (const im of SC.im) { im.count = im.userData.net ? k : n; im.instanceMatrix.needsUpdate = true } }
  for (const c of CR) { if (c.st === 2) { for (const w of c.body) step(w, dt, ground, wall, slam); sweep(c); continue } if (!c.st) { if (c.kick > 0) { c.kick = Math.max(0, c.kick - dt * 0.8); c.g.rotation.z = Math.sin(c.kick * 26) * c.kick * 0.012 } continue }
    c.w += (0.1 + Math.sin(c.a) * 0.8) * dt; c.a += c.w * dt; c.g.rotation.z = -c.dir * c.a; const sn = Math.sin(c.a) * c.dir, cs = Math.cos(c.a), hits = []; for (const [u, v] of [[0, 8], [0, 12], [0, 16], [0, 20], [0, 24], [8 * c.dir, BEAMY], [14 * c.dir, BEAMY]]) { if (u > 19 || u < -7.5) continue; const x = c.x + u * cs + v * sn, y = 0.16 + v * cs - u * sn, r = roofAt(x); if (y < (r ? r.y : ground(x, c.z) + 0.6)) hits.push({ x, y, r }) }
    if (!hits.length) continue; if (c.a > 0.62 || !hits.some(h => h.r)) smash(c, hits); else if ((c.bite = (c.bite || 0) - dt) <= 0 && c.a > 0.06) { c.bite = 0.22; c.w = Math.max(0.16, c.w * 0.55); bite(c, hits.filter(h => h.r).slice(0, 2)) } } }
/* on the way down it ploughs into the roof it leans on */
function bite(c, hits) { shake(0.35); snd3('scrap', hits[0].x, hits[0].y, c.z, { vol: 0.9, rate: rnd(0.65, 0.9) }); for (const h of hits) { blastBays(V(h.x, h.r.y - 0.6, -5.6), 2.7, V(c.dir * 0.4, 0.4, 0.7), 1, 2); boomYard(V(h.x, h.r.y - 1, -4.6), 2.4); sparks(h.x, h.r.y, -4, 10, [1, 0.8, 0.5], 12, 0.6); const q = h.r.c, n = Math.min(q.cut, q.fl); if (n > 2 && !q.bit) { q.bit = 1; later(0.1, () => fail(q.b, [q], n - 2)) } } }
/* the arm sweeps scaffolding off the front and flattens what it lands on */
function sweep(c) { const t = c.body[1], y = t.x.y, hw = 13; if (t.v.lengthSq() < 4) return; for (const s of SC.L) if (s.on && Math.abs(s.m.elements[12] - t.x.x) < hw && Math.abs(s.m.elements[13] + 1.5 - y) < 1.8) loose(s, V(rnd(-2, 2), t.v.y * 0.4, rnd(3, 7))); if (y < 3 && !c.land) { c.land = true; HOOK.land(t.x.x, t.x.z, hw) } }
/* it lands: roofs cave in where it hits, and the crane breaks in two */
function smash(c, hits) { c.st = 2; shake(0.9); const seen = new Set(); snd3('boomclose2', c.x + c.dir * 8, 6, c.z, { vol: 1 }); snd3('scrap', c.x, 6, c.z, { vol: 1.1, rate: 0.7 });
  for (const h of hits) { blastBays(V(h.x, h.y, -5.4), 3, V(0, 0.3, 0.8), 1.1, 2); sparks(h.x, h.y, -4, 16, [1, 0.8, 0.5], 13, 0.7); FX.puff.add({ x: h.x, y: h.y, z: -3.5, vy: 1, life: 1.8, s0: 2, s1: 7, c: [0.55, 0.5, 0.44], a0: 0.45, a1: 0, drag: 1 }); if (h.r && !seen.has(h.r.c)) { seen.add(h.r.c); const q = h.r.c, n = Math.min(q.cut, q.fl); q.weak = Math.min(q.weak, 0.6); if (RULE.chain) crack(q.b, h.x); if (n > 2) later(rnd(0.15, 0.4), () => fail(q.b, [q], n - 2)) } }
  c.g.updateMatrixWorld(true); const cut = (G, off, size) => { const p = new THREE.Group(), pos = V(), q = new THREE.Quaternion(), s = V(); G.matrixWorld.decompose(pos, q, s); const w = V(off.x, off.y, off.z).applyQuaternion(q).add(pos); S.add(p); p.add(G); G.position.set(-off.x, -off.y, -off.z); G.quaternion.identity(); G.scale.copy(s); p.position.copy(w); p.quaternion.copy(q); const b = toss(p, 0, size); b.v.set(c.dir * rnd(1, 3), rnd(-2, 1), rnd(4, 6.5)); b.w.set(rnd(0, 0.35), rnd(-0.15, 0.15), -c.dir * c.w * 0.5); return b };
  S.remove(c.g); c.body = [cut(c.M, V(0, 0, 0), [0.75, MASTH / 2, 0.75]), cut(c.T, V(6.6, 24.3, 0), [14.2, 1, 0.8])]; const [m, t] = c.body; c.M = m.g; c.T = t.g; /* its tip has just hit something: the arm comes down flat, it does not swing on upwards */ t.w.z = c.dir * 0.3 }
export const dropAll = d => { for (const c of CR) drop(c, d) };
/* a crane on its way over: the street is not finished yet */
export const craning = () => CR.some(c => c.st === 1);
