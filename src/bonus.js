/* Bonuses you shoot: the Big Blasts crate and the gas main cover. One trigger, nothing shoots back. */
import { THREE, S, cam } from './core.js'; import { FX, sparks } from './fx.js'; import { snd3 } from './audio.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _p = V(); let BOX = null;
export const BONUS = { crates: [], take: () => { } };
export const initBonus = box => { BOX = box }; export const boxProto = () => BOX;
export function clearBonus() { for (const c of BONUS.crates) S.remove(c.g); BONUS.crates.length = 0 }
export function crate(p) { const g = BOX.clone(); g.position.copy(p); S.add(g); BONUS.crates.push({ g, t: 0, from: p.clone(), at: V(THREE.MathUtils.clamp(p.x * 0.75, -12, 10), THREE.MathUtils.clamp(p.y, 4, 11), 9) }) }
/* a generous circle on screen: these are meant to be hit */
export function pick(nx, ny, mains) { let best = null; const test = (o, pos, r, pad) => { _p.copy(pos).project(cam); if (_p.z > 1) return; const d = pos.distanceTo(cam.position), k = Math.hypot((_p.x - nx) * cam.aspect, _p.y - ny) / (r / d / Math.tan(cam.fov * Math.PI / 360) + pad); if (k < 1 && (!best || k < best.k)) best = { k, o, p: pos.clone() } };
  for (const c of BONUS.crates) test({ crate: c }, c.g.position, 0.9, 0.05); if (best) return best; for (const m of mains) if (!m.gone) test({ main: m }, m.g.position, 0.8, 0.018); return best }
export function grab(c) { const i = BONUS.crates.indexOf(c); if (i < 0) return; const p = c.g.position; S.remove(c.g); BONUS.crates.splice(i, 1); sparks(p.x, p.y, p.z, 24, [1, 0.8, 0.4], 12, 0.7); snd3('shieldup', p.x, p.y, p.z, { vol: 1 }); BONUS.take() }
export function stepBonus(dt) { for (let i = BONUS.crates.length - 1; i >= 0; i--) { const c = BONUS.crates[i], g = c.g; c.t += dt; const k = Math.min(1, c.t / 0.9); g.position.lerpVectors(c.from, c.at, 1 - (1 - k) ** 3); g.position.y += Math.sin(c.t * 2.2) * 0.25; g.rotation.y += dt * 1.8; g.visible = !(c.t > 6 && Math.sin(c.t * 22) > 0); FX.glow.add({ x: g.position.x, y: g.position.y, z: g.position.z - 0.6, life: 0.03, s0: 5.2, s1: 5.2, c: [1, 0.6, 0.15], a0: 0.5, a1: 0.5 }); if (c.t > 8.5) { S.remove(g); BONUS.crates.splice(i, 1) } } }
