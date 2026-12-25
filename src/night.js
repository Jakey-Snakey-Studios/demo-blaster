/* After dark: a second sky, lit windows, street lamps that light the pavement, police lights on the road and a searchlight under every helicopter.
   LIGHT.night in sites.js holds the numbers, stage() in main.js picks the mood for each street. Lamps go out when they are knocked over. */
import { S } from './core.js';
import { LT } from './light.js';
import { AIR } from './fx.js';
export const NIGHT = { on: false };
const SKY = { day: null, night: null }, LAMPS = []; let now = null;
/* the night sky comes in after the game has started, so it makes nobody wait. A night street that starts before it is here gets it the moment it arrives */
export function sky(k, tex) { SKY[k] = tex; if (now) mood(now) }
export function mood(lt) { now = lt; NIGHT.on = !!lt.night; const q = NIGHT.on && SKY.night || SKY.day; if (q && S.background !== q) S.background = S.environment = q;
  S.backgroundIntensity = lt.bg ?? 0.55; S.environmentIntensity = lt.env ?? 0.7; S.fog?.color.set(lt.fog ?? 0xb98f78); AIR.k = lt.air || null }
const out = l => { if (!l.pool) return; l.pool.remove(); l.glint.userData.remove(); l.pool = l.glint = null };
export function clearLamps() { for (const l of LAMPS) out(l); LAMPS.length = 0 }
/* q is the lamp post itself, in PROPS */
export function lamp(q, x, z) { if (NIGHT.on && LT.on) LAMPS.push({ q, pool: LT.pool(x, 0.18, z + 1, { size: 12, color: 0xffb060, power: 1 }), glint: LT.glint(x, 5.1, z + 0.15, { mask: 'soft', size: 1.8, color: 0xffc484, power: 1.1 }) }) }
export function stepNight(dt) { if (!NIGHT.on) return; LT.step(dt); for (const l of LAMPS) if (l.pool && (l.q.t < 4 || l.q.ride || l.q.held)) out(l) }
/* light that follows something: red and blue under a police car */
export function wash(u, x, y, z, red) { if (!NIGHT.on || !LT.on) return; const w = u.wash ||= [0xff2412, 0x2450ff].map(c => LT.pool(0, -50, 0, { size: 11, color: c, power: 0 })); w.forEach((q, i) => { q.mesh.position.set(x + (i ? -0.7 : 0.7), y + 0.03, z + 0.6); q.power = !i === !!red ? 1.1 : 0.05 }) }
/* the searchlight of a helicopter whose lamp is at n, sweeping along the street in front of the buildings */
export function search(h, n, t, ground) { if (!NIGHT.on || !LT.on) return; if (!h.beam) { h.beam = LT.beam({ length: 36, r0: 0.2, r1: 3.4, color: 0xdfe8ff, power: 0.34, groundY: 0 }); S.add(h.beam); h.wash = [LT.pool(0, -50, 0, { size: 9, color: 0xdfe8ff, power: 0.9 })] }
  const x = n.x * 0.6 + Math.sin(t * 0.55 + h.s) * 9, z = 4 + Math.cos(t * 0.41 + h.s) * 5; h.beam.position.copy(n); h.beam.lookAt(x, 0, z); h.wash[0].mesh.position.set(x, ground(x, z) + 0.05, z) }
export function dark(u) { u.beam?.userData.remove(); for (const q of u.wash || []) q.remove(); u.beam = u.wash = null }
