/* After dark: a second sky, lit windows on the street and in the city behind it, street lamps that light the pavement, headlights, police lights on the road, red lights on chimneys and water towers and a searchlight under every helicopter.
   LIGHT.night in sites.js holds the numbers, stage() in main.js picks the mood for each street. Lamps go out when they are knocked over. */
import { THREE, S } from './core.js';
import { LT } from './light.js';
import { AIR, FXS } from './fx.js';
export const NIGHT = { on: false }, LAMPS = [];
const SKY = { day: null, night: null, storm: null }, RED = [], CITY = { value: 0 }; let now = null, t = 0;
/* the late skies come in after the game has started, so they make nobody wait. A street that starts before its own is here gets it the moment it arrives: only the picture, since a landing sets the haze by itself */
const dome = lt => { const q = lt.over && SKY.storm || NIGHT.on && SKY.night || SKY.day; if (q && S.background !== q) S.background = S.environment = q };
export function sky(k, tex) { SKY[k] = tex; if (now) dome(now) }
export function mood(lt) { now = lt; NIGHT.on = !!lt.night; dome(lt);
  S.backgroundIntensity = lt.bg ?? 0.55; S.environmentIntensity = lt.env ?? 0.7; if (S.fog) S.fog.color.set(lt.fog ?? 0xb98f78), S.fog.near = lt.near ?? 60, S.fog.far = lt.far ?? 260; AIR.k = lt.air || null; /* the smoke and dust of the effects library, and the dust on the way in */ FXS?.tint.splice(0, 3, ...(lt.air || [1, 1, 1])); globalThis.document?.body?.classList.toggle('night', NIGHT.on); globalThis.document?.body?.classList.toggle('storm', !!lt.over); CITY.value = NIGHT.on ? 1 : 0 }
/* the city behind the street: its windows light up after dark. The pictures know where the glass is (the smooth part, asked from the picture itself, without the look library's wear in it), and a cell is one of its windows. grid: how many it has across and up */
export function city(m, grid = [12, 12]) { m.customProgramCacheKey = () => 'city'; m.onBeforeCompile = s => { s.uniforms.uCity = CITY; s.uniforms.uCell = { value: new THREE.Vector2(...grid) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCity;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCity=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCity; uniform float uCity; uniform vec2 uCell;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(uCity>0.){ vec3 c=vec3(floor(vMapUv*uCell),floor(vCity.x/40.)+floor(vCity.z/9.)*7.); float r=fract(sin(dot(c,vec3(12.99,78.23,37.72)))*43758.55),w=fract(r*41.3),g=1.-smoothstep(.1,.3,texelRoughness.g); totalEmissiveRadiance+=uCity*g*step(r,.3)*mix(vec3(1.,.66,.32),vec3(.78,.9,1.),step(.66,w))*(.25+.42*w); }`) } }
const out = l => { if (!l.pool) return; l.pool.remove(); l.glint.userData.remove(); l.pool = l.glint = null };
export function clearLamps() { for (const l of LAMPS) out(l); for (const r of RED) r.g.userData.remove(); LAMPS.length = RED.length = 0 }
/* a red light on everything tall and thin, until it goes */
export function beacon(b) { if (!NIGHT.on || !LT.on || b.kind !== 'stack' && b.kind !== 'tower') return; const y = b.kind === 'tower' ? 27.4 : b.fl * 3 + 0.9; RED.push({ b, g: LT.glint(b.x + b.nx * 1.5, y, b.z - 1.2, { mask: 'soft', size: 2.4, color: 0xff2a14, power: 2 }) }) }
/* q is the lamp post itself, in PROPS */
export function lamp(q, x, z) { if (NIGHT.on && LT.on) LAMPS.push({ q, x, pool: LT.pool(x, 0.18, z + 1.2, { size: 13, color: 0xffa850, power: 4.5 }), glint: LT.glint(x, 5.1, z + 0.15, { mask: 'soft', size: 1.8, color: 0xffc484, power: 1.1 }) }) }
export function stepNight(dt) { if (!NIGHT.on) return; t += dt; LT.step(dt); for (const l of LAMPS) if (l.pool && (l.q.t < 4 || l.q.ride || l.q.held)) out(l);
  for (let i = RED.length - 1; i >= 0; i--) { const r = RED[i]; if (r.b.going || r.b.down) { r.g.userData.remove(); RED.splice(i, 1) } else r.g.visible = (t + i * 0.4) % 1.7 < 0.9 } }
/* light that follows something. Every vehicle has its headlights on the road in front of it (the nose is at +x of the model), a police car red and blue around it as well */
export function wash(u, g, red) { if (!NIGHT.on || !LT.on) return; const p = g.position, a = g.rotation.y, w = u.wash ||= [LT.pool(0, -50, 0, { size: 8, color: 0xffe9c4, power: 4 }), ...(red === undefined ? [] : [0xff2412, 0x2450ff].map(c => LT.pool(0, -50, 0, { size: 12, color: c, power: 0 })))];
  w[0].mesh.position.set(p.x + Math.cos(a) * 5.4, p.y + 0.04, p.z - Math.sin(a) * 5.4); for (let i = 1; i < w.length; i++) { w[i].mesh.position.set(p.x + (i > 1 ? -0.8 : 0.8), p.y + 0.03, p.z + 0.6); w[i].power = (i === 1) === !!red ? 5 : 0.2 } }
/* searchlight beams that nobody uses: made once behind the loading screen, hidden and used again. A beam that is thrown away takes its shader with it, and the next one would have to build it in the middle of play */
const SPARE = [], newBeam = () => { const b = LT.beam({ length: 36, r0: 0.2, r1: 3.4, color: 0xdfe8ff, power: 0.34, groundY: 0 }); S.add(b); return b };
export function warmBeam() { if (!LT.on) return () => { }; const b = newBeam(); b.position.set(0, 12, 6); b.lookAt(0, 0, 8); return () => { b.visible = false; SPARE.push(b) } }
/* the searchlight of a helicopter whose lamp is at n, sweeping along the street in front of the buildings */
export function search(h, n, t, ground) { if (!NIGHT.on || !LT.on) return; if (!h.beam) { h.beam = SPARE.pop() || newBeam(); h.beam.visible = true; h.wash = [LT.pool(0, -50, 0, { size: 9, color: 0xdfe8ff, power: 5 })] }
  const x = n.x * 0.6 + Math.sin(t * 0.55 + h.s) * 9, z = 4 + Math.cos(t * 0.41 + h.s) * 5; h.beam.position.copy(n); h.beam.lookAt(x, 0, z); /* never lower than the pavement, or the kerb cuts it off */ h.wash[0].mesh.position.set(x, Math.max(ground(x, z), 0.16) + 0.05, z) }
export function dark(u) { if (u.beam) u.beam.visible = false, SPARE.push(u.beam); for (const q of u.wash || []) q.remove(); u.beam = u.wash = null }
