/* Blown-up cars: one rigid box each, eight corners against the deformable street, so a wreck tumbles, scrapes and settles on whatever side it lands. */
import { THREE, rnd } from './core.js';
const G = 20, shape = (x, y, z) => { const c = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) c.push(new THREE.Vector3(a * x, b * y, d * z)); return { h: new THREE.Vector3(x, y, z), i: [3 / (y * y + z * z), 3 / (x * x + z * z), 3 / (x * x + y * y)], c } }, CAR = shape(2.2, 0.68, 0.88), H = CAR.h;
const V = () => new THREE.Vector3(), r = V(), vr = V(), n = V(), j = V(), a = V(), dq = new THREE.Quaternion(), iq = new THREE.Quaternion();
/* world-space inverse inertia times a vector */
const spin = (b, t, out) => { out.copy(t).applyQuaternion(iq.copy(b.q).invert()); out.set(out.x * b.s.i[0], out.y * b.s.i[1], out.z * b.s.i[2]); return out.applyQuaternion(b.q) };
const push = (b, at, J) => { b.v.add(J); b.w.add(spin(b, a.copy(at).cross(J), vr)) };
/* size: half length, height and width; along: the model's long side runs on z, not x */
export function toss(g, up = 1, size = null, along = false) { const sh = size ? along ? shape(size[2], size[1], size[0]) : shape(...size) : CAR; const b = { s: sh, g, q: g.quaternion.clone(), x: V(), v: new THREE.Vector3(rnd(-3, 3), rnd(9, 13) * up, rnd(-1.5, 2.5)), w: new THREE.Vector3(rnd(-3.4, 3.4), rnd(-1.4, 1.4), rnd(-2.6, 2.6)), still: 0, sleep: false }; b.x.set(0, sh.h.y, 0).applyQuaternion(b.q).add(g.position); return b }
const show = b => { b.g.quaternion.copy(b.q); b.g.position.set(0, -b.s.h.y, 0).applyQuaternion(b.q).add(b.x) };
export function stepWreck(b, dt, ground, wall, slam) { if (b.sleep) { const g = ground(b.x.x, b.x.z); if (Math.abs(g - b.g0) < 0.12) return; b.sleep = false; b.still = 0 }
  const N = 3, h = Math.min(dt, 0.034) / N; if (h <= 0) return; let hard = 0;
  for (let s = 0; s < N; s++) { b.v.y -= G * h; b.x.addScaledVector(b.v, h); const w = b.w.length(); if (w > 14) b.w.multiplyScalar(14 / w); if (w > 1e-4) b.q.premultiply(dq.setFromAxisAngle(a.copy(b.w).divideScalar(w), Math.min(w, 14) * h)).normalize();
    let deep = 0, touch = 0; for (const c of b.s.c) { r.copy(c).applyQuaternion(b.q); const px = b.x.x + r.x, pz = b.x.z + r.z, pen = ground(px, pz) - b.x.y - r.y; if (pen <= 0) continue; touch++; deep = Math.max(deep, pen);
      vr.copy(b.w).cross(r).add(b.v); const vn = vr.y; if (vn >= 0) continue; hard = Math.max(hard, -vn);
      n.set(0, 1, 0); const rn = V().copy(r).cross(n), k = 1 + rn.dot(spin(b, rn, V())), jn = -(1 + (vn < -3 ? 0.22 : 0)) * vn / k; const t = Math.hypot(vr.x, vr.z), jt = Math.min(0.55 * jn, t / k); j.set(t > 1e-4 ? -vr.x / t * jt : 0, jn, t > 1e-4 ? -vr.z / t * jt : 0); push(b, r, j) }
    if (deep) b.x.y += Math.max(0, deep - 0.02) * 0.35; if (touch) { b.w.multiplyScalar(1 - 1.6 * h); b.v.x *= 1 - 0.8 * h; b.v.z *= 1 - 0.8 * h }
    const f = wall(b.x.x); if (b.x.z < f + 1 && b.v.z < 0) { b.v.z *= -0.35; b.x.z = Math.max(b.x.z, f + 0.9) }
    b.still = touch && b.v.lengthSq() < 0.5 && b.w.lengthSq() < 0.35 ? b.still + h : 0 }
  if (hard > 5) slam(b, hard); if (b.still > 0.35) { b.sleep = true; b.g0 = ground(b.x.x, b.x.z); b.v.set(0, 0, 0); b.w.set(0, 0, 0) } show(b) }
/* wrecks and parked cars shoulder each other apart instead of passing through */
export function shove(list) { for (let i = 0; i < list.length; i++) for (let k = i + 1; k < list.length; k++) { const A = list[i], B = list[k]; if (!A.body && !B.body || A.drum || B.drum || (!A.body || A.body.sleep) && (!B.body || B.body.sleep)) continue; const p = A.body ? A.body.x : A.g.position, q = B.body ? B.body.x : B.g.position, dy = Math.abs(p.y - q.y - (A.body ? 0 : -H.y) + (B.body ? 0 : -H.y)); if (dy > 1.3) continue; const dx = q.x - p.x, dz = q.z - p.z, ox = 4 - Math.abs(dx), oz = 1.8 - Math.abs(dz); if (ox <= 0 || oz <= 0) continue; const alongZ = oz < ox, sgn = Math.sign(alongZ ? dz : dx) || 1, o = Math.min(ox, oz) * 0.12, ax = alongZ ? 'z' : 'x'; for (const [c, s] of [[A, -sgn], [B, sgn]]) if (c.body && !c.body.sleep) { c.body.x[ax] += s * o; if (c.body.v[ax] * s < 0) c.body.v[ax] *= -0.3 } } }
