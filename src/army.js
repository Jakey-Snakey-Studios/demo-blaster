/* Rampage: the police and the army. Small units that drive, run, climb and fly in, shoot at the robot, and are wrecked by a shell, by a blast near them or by a building coming down.
   Cars and tanks are ordinary entries in the street's CARS list, so everything that can crush, throw or burn a parked car does the same to them. People and helicopters live here.
   Everybody is made once behind the loading screen and used again. */
import { THREE, S, cam, rnd, shake, CLOCK } from './core.js';
import { clone as copyBody } from '../lib/jsm/utils/SkeletonUtils.js';
import { FX, FXS, later, sparks, bolt, bigBlast, explosion } from './fx.js';
import { snd3, loop } from './audio.js';
import { BLD } from './building.js';
import { groundY } from './ground.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), Y = V(0, 1, 0);
const PEOPLE = [], FREE = { officer: [], soldier: [] }, CARS2 = [], HELI = [], KIT = {}, SAY = {};
/* tall: metres. A little over life size, so they read from the robot's height */
const KIND = { officer: { file: 'officer', tall: 2.35, n: 8, run: 'run', aim: 'idle', fall: ['die_b', 'die_f', 'die_sb'], gap: [1.5, 2.6], dmg: 1.2, snd: 'pistol', arm: 1 }, soldier: { file: 'soldier', tall: 2.35, n: 8, run: 'Run', aim: 'Walk Forward While Shooting', fall: ['Shot and Fall Backward'], gap: [1.7, 2.8], dmg: 1.8, snd: 'rifle', burst: 3 } };
/* how many of each may be on the street, by district, and what brings them */
export const FORCE = [
  { car: 2, officer: 4, roof: 0, soldier: 0, heli: 0, tank: 0, gap: 6.5 },
  { car: 2, officer: 4, roof: 2, soldier: 2, heli: 0, tank: 0, gap: 5.5 },
  { car: 1, officer: 2, roof: 2, soldier: 4, heli: 1, tank: 0, gap: 5 },
  { car: 1, officer: 2, roof: 3, soldier: 4, heli: 1, tank: 1, gap: 4.6 },
  { car: 0, officer: 0, roof: 3, soldier: 6, heli: 1, tank: 2, gap: 4 }];
export const PAY = { person: 1e5, car: 5e5, tank: 3e6, heli: 4e6 };
/* on: units are coming. hurt(n, x): the robot is hit. paid(kind, x, y, z): something was wrecked */
export const ARMY = { on: false, level: 0, lap: 0, t: 0, next: 0, n: 0, wrecked: 0, hurt() { }, paid() { }, warn() { }, car: null, cars: null, playing: () => true };

const NOISE = 'float mh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float mn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y);}';
/* bodies dissolve into the street */
function melting(m, u) { m = m.clone(); m.onBeforeCompile = s => { s.uniforms.uMelt = u; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMelt;\n' + NOISE).replace('#include <map_fragment>', '#include <map_fragment>\nif(uMelt>0.){float k=mn(vMapUv*46.)*.65+mn(vMapUv*140.)*.35; if(k<uMelt)discard; diffuseColor.rgb*=mix(1.,.35,smoothstep(uMelt+.12,uMelt,k));}') }; m.customProgramCacheKey = () => 'melt'; return m }

export async function loadArmy(load) {
  const [police, tank, heli, officer, soldier, pistol] = await Promise.all(['police', 'tank', 'heli', 'officer', 'soldier', 'pistol'].map(load)); /* the police car's own model sits at an angle */ { const w = new THREE.Group(); police.scene.rotation.y = 0.8726; w.add(police.scene); KIT.police = w } KIT.tank = tank.scene;
  /* the helicopter, hung from its middle, with both rotors on their hubs */
  { const g = heli.scene, main = g.getObjectByName('main'), tail = g.getObjectByName('tail'), hub = (o, p) => { const h = new THREE.Group(); h.position.copy(p); g.add(h); o.position.sub(p); h.add(o); return h }; g.updateMatrixWorld(true); const a = main && hub(main, V(0, 0, 0.13)), b = tail && hub(tail, V(-0.59, 2.72, -8.49)); if (a) a.name = 'spinMain'; if (b) b.name = 'spinTail'; g.position.set(0, -1.9, 1); const w = new THREE.Group(); w.add(g); w.traverse(q => { if (q.isMesh) { q.castShadow = true; q.frustumCulled = false } }); KIT.heli = w }
  for (const [kind, src] of [['officer', officer], ['soldier', soldier]]) { const K = KIND[kind]; for (let i = 0; i < K.n; i++) {
    const o = copyBody(src.scene), g = new THREE.Group(), melt = { value: 0 }, bones = {}; o.traverse(q => { if (q.isBone || q.type === 'Bone') bones[q.name] = q; if (q.isMesh) { q.frustumCulled = false; q.castShadow = true; q.receiveShadow = true; q.material = Array.isArray(q.material) ? q.material.map(m => melting(m, melt)) : melting(q.material, melt) } });
    const mix = new THREE.AnimationMixer(o), acts = {}; for (const c of src.animations) acts[c.name] = mix.clipAction(c); g.add(o); const P = { kind, K, g, o, mix, acts, bones, melt, now: null, st: 'off', v: V(), hub: V() };
    act(P, K.aim, 0); mix.update(0.01); g.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(o, true), k = K.tall / Math.max(0.01, box.max.y - box.min.y); o.scale.multiplyScalar(k); o.position.multiplyScalar(k); o.position.y -= box.min.y * k;
    if (K.arm && bones.Gun) { const w = pistol.scene.clone(), b = new THREE.Box3().setFromObject(w).getSize(V()), G = new THREE.Group(); w.scale.multiplyScalar(0.34 / Math.max(b.x, b.y, b.z)); w.rotation.set(0, 0, Math.PI / 2); G.add(w); bones.Gun.updateWorldMatrix(true, false); const s = bones.Gun.getWorldScale(V()).x || 1; G.scale.setScalar(1 / s * k); bones.Gun.add(G) }
    g.visible = false; S.add(g); PEOPLE.push(P); FREE[kind].push(P) } } }
/* behind the loading screen: one of each in view, so nothing compiles in play. Returns the clean-up */
export function showArmy() { const L = [], put = (g, x) => { g.position.set(x, 1, 5); S.add(g); L.push(g) }; for (const k of ['officer', 'soldier']) { const P = FREE[k][0]; P.g.visible = true; P.g.position.set(k === 'officer' ? -2 : 2, 0, 8); P.melt.value = 0.2 } put(KIT.police.clone(), -6); put(KIT.tank.clone(), 6); put(KIT.heli.clone(), 0); return () => { for (const g of L) S.remove(g); for (const P of PEOPLE) P.g.visible = false, P.melt.value = 0 } }

function act(P, name, fade = 0.18, once = false) { const a = P.acts[name]; if (!a || P.now === a && !once) return a; a.reset(); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once; a.enabled = true; a.setEffectiveWeight(1); if (P.now && P.now !== a && fade) a.crossFadeFrom(P.now, fade, false); else if (P.now && P.now !== a) P.now.stop(); a.play(); P.now = a; return a }
function give(P) { P.st = 'off'; P.g.visible = false; P.mix.stopAllAction(); P.now = null; if (!FREE[P.kind].includes(P)) FREE[P.kind].push(P) }
const facing = (g, x, z, k) => { const a = Math.atan2(x - g.position.x, z - g.position.z); let d = a - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * k };

/* ---- coming in ---- */
function person(kind, x, y, z, tx, tz, on = null) { const P = FREE[kind].pop(); if (!P) return null; P.g.visible = true; P.g.position.set(x, y, z); P.g.rotation.set(0, 0, 0); P.melt.value = 0; P.v.set(0, 0, 0); P.on = on; P.tx = tx; P.tz = tz; P.t = 0; P.cd = rnd(0.8, 1.8); P.shots = 0; P.st = on ? 'aim' : 'run'; act(P, on ? P.K.aim : P.K.run, 0); P.mix.update(rnd(0, 1)); if (!on) facing(P.g, tx, tz, 1); return P }
const alive = k => PEOPLE.filter(P => P.kind === k && !P.on && (P.st === 'run' || P.st === 'aim')).length, roofs = () => PEOPLE.filter(P => P.on && P.st === 'aim').length, rolling = k => CARS2.filter(u => u.kind === k && !u.c.dead).length;
/* somewhere nobody is standing */
const spot = (r = 20) => { for (let i = 0; i < 8; i++) { const x = rnd(-r, r); if (!PEOPLE.some(P => P.st !== 'off' && Math.abs(P.tx - x) < 2) && !CARS2.some(u => !u.gone && Math.abs(u.tx - x) < 5)) return x } return rnd(-r, r) };
function drive(kind) { const s = Math.random() < 0.5 ? -1 : 1, tank = kind === 'tank', z = tank ? 13.6 : rnd(10.6, 12.4), g = ARMY.make(KIT[tank ? 'tank' : 'police'], tank ? 6.4 : 5.3), tx = spot(tank ? 15 : 19); g.position.set(s * 46, 0, z); g.rotation.y = s > 0 ? Math.PI : 0;
  const c = { g, dead: false, r: tank ? 2.7 : 2.3, b: tank ? 4 : 3.2, k: tank ? 1.5 : 1.05, size: tank ? [3.1, 1.2, 1.7] : [2.5, 0.8, 1], bus: tank ? 1 : 0, hp: tank ? 2 + Math.min(1, ARMY.lap) : 1, army: 1 }, u = { kind, c, tx, z, s, v: tank ? 8 : 20, st: 'in', t: 0, cd: tank ? 1.2 : 0 }; ARMY.cars.push(c); CARS2.push(u);
  if (tank) { if (!SAY.tank) SAY.tank = 1, ARMY.warn('Tank') } else snd3('siren', s * 30, 2, z, { vol: 0.55, drift: 0.05 }) }
function climb() { const L = BLD.filter(b => !b.down && !b.going && !b.out && b.kind !== 'tower' && b.kind !== 'stack' && b.secs.every(c => c.cut > 90) && !PEOPLE.some(P => P.on === b && P.st === 'aim')); if (!L.length) return false; const b = L[Math.random() * L.length | 0], i = Math.random() * b.nx | 0, c = b.secs.find(c => i >= c.a && i < c.a + c.n), y = 0.2 + c.fl * 3; return !!person(Math.random() < 0.5 && ARMY.level > 1 ? 'soldier' : 'officer', b.x + 1.5 + i * 3, y, b.z - 0.75, 0, 0, b) }
function fly() { const s = Math.random() < 0.5 ? -1 : 1, g = KIT.heli.clone(); g.scale.setScalar(0.72); g.position.set(s * 50, 24, 6); g.rotation.y = -s * Math.PI / 2; S.add(g); HELI.push({ g, a: g.getObjectByName('spinMain'), b: g.getObjectByName('spinTail'), s, t: 0, st: 'in', cd: 3, n: 0, tx: rnd(-12, 12), y: rnd(15, 19), v: V(), hp: 1 }); if (!SAY.heli) SAY.heli = 1, ARMY.warn('Helicopter') }
/* who comes next: whatever there is room for, the dangerous ones a little less often */
function send() { const F = FORCE[ARMY.level], up = Math.min(2, ARMY.lap), L = []; if (rolling('car') < F.car + (F.car ? up : 0) && alive('officer') < F.officer + up * 2 && FREE.officer.length > 1) L.push('car', 'car'); if (alive('soldier') < F.soldier + (F.soldier ? up : 0) && FREE.soldier.length > 1) L.push('soldier', 'soldier'); if (roofs() < F.roof) L.push('roof'); if (HELI.filter(h => h.st !== 'down').length < F.heli + (F.heli && up > 1 ? 1 : 0)) L.push('heli'); if (rolling('tank') < F.tank) L.push('tank');
  if (!L.length) return; const k = L[Math.random() * L.length | 0]; if (k === 'car' || k === 'tank') drive(k); else if (k === 'heli') fly(); else if (k === 'roof') climb(); else { const s = Math.random() < 0.5 ? -1 : 1; for (let i = 0; i < 2; i++) { const x = spot(18); person('soldier', s * (38 + i * 2.5), 0, rnd(8, 14), x, rnd(9, 14.5)) } } }

/* ---- shooting at the robot ---- */
const EYE = V(), atRobot = (spread = 2.4) => { cam.getWorldPosition(EYE); return V(EYE.x + rnd(-spread, spread), EYE.y + rnd(-1.8, 0.4), EYE.z - 2.5) };
function round(x, y, z, big) { const e = atRobot(); if (big) { bolt(x, y, z, e.x, e.y, e.z, [1, 0.5, 0.16], 1.7, 90); return } FX.lines.add({ A: [x, y, z], B: [e.x, e.y, e.z], life: 0.16, w: 0.16, c: [1, 0.78, 0.36], slide: true }); FX.glow.add({ x, y, z: z + 0.2, life: 0.07, s0: 1.5, s1: 1.1, c: [1, 0.72, 0.35], a0: 0.75, a1: 0 }) }
/* an arm held straight at the robot, whatever the walk underneath is doing */
function reach(P) { const B = P.bones; cam.getWorldPosition(EYE); for (const n of ['RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm']) { const b = B[n]; if (!b) continue; b.updateWorldMatrix(true, false); b.getWorldPosition(_a); _b.copy(EYE).sub(_a).normalize(); b.parent.getWorldQuaternion(_p).invert(); _b.applyQuaternion(_p); b.quaternion.copy(_q.setFromUnitVectors(Y, _b)) } }
function fire(P) { const p = P.g.position, x = p.x + 0.3, y = p.y + P.K.tall * 0.74, z = p.z + 0.7; round(x, y, z); snd3(P.K.snd === 'pistol' ? 'pistol' : 'rifle' + (1 + (Math.random() * 3 | 0)), x, y, z, { vol: 0.5 }); ARMY.hurt(P.K.dmg / (P.K.burst || 1), x) }

/* ---- being wrecked ---- */
export function dropPerson(P, from, k = 1) { if (P.st !== 'run' && P.st !== 'aim') return; P.st = 'fall'; P.t = 0; const p = P.g.position; P.v.set(from ? p.x - from.x : rnd(-1, 1), 0, from ? p.z - from.z : 1); if (P.v.lengthSq() < 0.05) P.v.set(rnd(-1, 1), 0, 1); P.v.normalize().multiplyScalar(rnd(4, 8) * k); P.v.y = rnd(5, 9) * k; if (P.on) P.v.z = Math.abs(P.v.z) + 4; act(P, P.K.fall[Math.random() * P.K.fall.length | 0], 0.08, true); P.on = null; ARMY.wrecked++; ARMY.paid('person', p.x, p.y + 2, p.z) }
/* a blast at p reaches everyone near it */
export function blastArmy(p, r) { for (const P of PEOPLE) if (P.st === 'run' || P.st === 'aim') { const g = P.g.position, d = Math.hypot(g.x - p.x, (g.y + 1 - p.y) * 0.8, g.z - p.z); if (d < r + 1.6) dropPerson(P, p, 1.25 - 0.4 * d / (r + 1.6)) } for (const h of HELI) if (h.st !== 'down' && h.g.position.distanceTo(p) < r + 2.4) hitHeli(h) }
export function hitHeli(h) { if (h.st === 'down') return; h.st = 'down'; h.t = 0; const p = h.g.position; h.v.set((p.x > 0 ? -1 : 1) * rnd(3, 7), 2, -rnd(5, 8)); bigBlast(p.x, p.y, p.z, 0.8); snd3('carboom', p.x, p.y, p.z, { vol: 1 }); ARMY.wrecked++; ARMY.paid('heli', p.x, p.y, p.z) }
/* a building comes down between a and b: whoever is close to its foot goes with it */
export function crushArmy(a, b, z = 10.5) { for (const P of PEOPLE) if ((P.st === 'run' || P.st === 'aim') && !P.on && P.g.position.z < z && P.g.position.x > a && P.g.position.x < b) dropPerson(P, V(P.g.position.x, 0, P.g.position.z - 3), 0.8) }
export function rayArmy(o, d, far) { let best = null; const near = (c, r, kind, obj) => { _a.copy(c).sub(o); const t = _a.dot(d); if (t > 0 && t < (best ? best.t : far + 1) && _a.lengthSq() - t * t < r * r) best = { t, kind, obj, p: c.clone() } }; for (const P of PEOPLE) if (P.st === 'run' || P.st === 'aim') near(_b.copy(P.g.position).setY(P.g.position.y + P.K.tall * 0.5), 1.25, 'unit', P); for (const h of HELI) if (h.st !== 'down') near(h.g.position, 3.1, 'heli', h); return best }

/* a new run: the first tank and the first helicopter are announced again */
export const freshArmy = () => { SAY.tank = SAY.heli = 0 };
export function startArmy(level, lap) { clearArmy(); ARMY.on = true; ARMY.level = level; ARMY.lap = lap; ARMY.t = 0; ARMY.next = 2.2 }
export function clearArmy() { ARMY.on = false; for (const P of PEOPLE) if (P.st !== 'off') give(P); for (const h of HELI) S.remove(h.g); for (const u of CARS2) S.remove(u.c.g); HELI.length = CARS2.length = 0; loop('rotor', 0); loop('tankloop', 0) }
export const army = () => ({ people: PEOPLE.filter(P => P.st === 'run' || P.st === 'aim').length, cars: rolling('car'), tanks: rolling('tank'), helis: HELI.filter(h => h.st !== 'down').length, PEOPLE, CARS2, HELI });

export function stepArmy(dt, live) { if (!ARMY.on && !PEOPLE.some(P => P.st !== 'off') && !CARS2.length && !HELI.length) return; ARMY.t += dt; const now = CLOCK.t;
  if (ARMY.on && live && ARMY.t > ARMY.next) { ARMY.next = ARMY.t + FORCE[ARMY.level].gap * rnd(0.8, 1.2) * Math.max(0.6, 1 - 0.12 * ARMY.lap); send() }
  for (const P of PEOPLE) { if (P.st === 'off') continue; P.t += dt; const g = P.g, p = g.position;
    if (P.st === 'run') { const dx = P.tx - p.x, dz = P.tz - p.z, d = Math.hypot(dx, dz), v = 6.4 * dt; if (d < v + 0.05) { P.st = 'aim'; P.t = 0; act(P, P.K.aim, 0.2) } else { p.x += dx / d * v; p.z += dz / d * v; facing(g, P.tx, P.tz, Math.min(1, dt * 10)) } p.y = groundY(p.x, p.z) }
    else if (P.st === 'aim') { facing(g, cam.position.x, cam.position.z, Math.min(1, dt * 8)); if (P.on) { if (P.on.going || P.on.down || P.on.secs.some(c => c.cut < 90 && p.x > P.on.x + c.a * 3 && p.x < P.on.x + (c.a + c.n) * 3)) { dropPerson(P, V(p.x, p.y, p.z - 2), 0.7); continue } } else { p.y = groundY(p.x, p.z); if (P.kind === 'soldier' && p.z < 15.5) p.z += dt * 0.45 }
      if (live && (P.cd -= dt) <= 0) { P.shots++; if (P.K.burst && P.shots % P.K.burst) P.cd = 0.11; else P.cd = rnd(...P.K.gap); fire(P) } }
    else if (P.st === 'fall') { P.v.y -= 20 * dt; p.addScaledVector(P.v, dt); const y = groundY(p.x, p.z); if (p.y <= y) { p.y = y; P.v.x *= Math.exp(-7 * dt); P.v.z *= Math.exp(-7 * dt); P.v.y = 0; if (P.t > 1.7) P.st = 'melt', P.t = 0 } if (p.z < -4 && p.y < 3) p.z = -4; if (P.t > 6) P.st = 'melt', P.t = 0 }
    else if (P.st === 'melt') { const k = P.t / 1.7; P.melt.value = Math.min(1, k * 1.05); p.y -= dt * 0.22; if (k >= 1) { give(P); continue } }
    P.mix.update(dt); if (P.st === 'aim' && P.K.arm) reach(P) }
  let tanks = 0;
  for (let i = CARS2.length - 1; i >= 0; i--) { const u = CARS2[i], c = u.c, g = c.g, p = g.position; u.t += dt;
    if (c.dead) { if (!u.paid) { u.paid = 1; u.t = 0; ARMY.wrecked++; ARMY.paid(u.kind, p.x, 2, p.z) } /* the wreck sinks into the street, so the next one has room */ if (u.t > 9) { c.held = true; p.y -= dt * 0.55; if (u.t > 13) { S.remove(g); const k = ARMY.cars.indexOf(c); if (k >= 0) ARMY.cars.splice(k, 1); CARS2.splice(i, 1) } } continue }
    if (c.held) continue;
    if (u.st === 'in') { const d = (u.tx - p.x) * -u.s, v = Math.min(u.v, Math.max(1.2, d * 1.9)); p.x -= u.s * v * dt; if (d < 0.25) { u.st = 'here'; u.t = 0; if (u.kind === 'car') { g.rotation.y += -u.s * 0.35; for (const k of [-1, 1]) later(0.25 + 0.3 * (k + 1) / 2, () => { if (!c.dead && ARMY.on) person('officer', p.x + k * 1.2, 0, p.z - 1.4, p.x + k * rnd(2.6, 4.4), p.z + rnd(-1.6, 1.8)) }) } } }
    if (!c.hop) p.y = groundY(p.x, p.z);
    if (u.kind === 'car') { const f = Math.floor(now * 7 + i) % 2; FX.glow.add({ x: p.x + (f ? 0.45 : -0.45), y: p.y + 2, z: p.z + 0.2, life: 0.05, s0: 2.6, s1: 2.6, c: f ? [1, 0.12, 0.08] : [0.12, 0.3, 1], a0: 0.8, a1: 0.5 }) }
    else { tanks++; if (u.st === 'here') { let d = -Math.PI / 2 - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += Math.sign(d) * Math.min(Math.abs(d), dt * 1.3); if (Math.abs(d) < 0.05 && live) { u.cd -= dt; const x = p.x, y = p.y + 1.95, z = p.z + 3.4; if (u.cd < 1.3) FX.glow.add({ x, y, z: z + 0.2, life: 0.05, s0: 0.8 + (1.3 - u.cd) * 2.6, s1: 0.8, c: [1, 0.28, 0.1], a0: 0.55, a1: 0.4 }); if (u.cd <= 0) { u.cd = rnd(4.6, 6); round(x, y, z, true); explosion(x, y - 0.6, z, 0.35, { loud: false }); snd3('howitzer', x, y, z, { vol: 0.7, rate: 1.25 }); later(0.36, () => ARMY.hurt(10, x, true)) } } } } }
  loop('tankloop', tanks && live ? 0.3 : 0);
  let up = 0; for (let i = HELI.length - 1; i >= 0; i--) { const h = HELI[i], g = h.g, p = g.position; h.t += dt; if (h.a) h.a.rotation.y += dt * (h.st === 'down' ? 9 : 34); if (h.b) h.b.rotation.x += dt * 40;
    if (h.st === 'down') { h.v.y -= 11 * dt; p.addScaledVector(h.v, dt); g.rotation.y += dt * 5.5; g.rotation.z = Math.min(0.7, h.t * 0.6); if ((h.sm = (h.sm || 0) - dt) < 0) { h.sm = 0.035; FX.smoke.add({ x: p.x, y: p.y, z: p.z, vx: rnd(-1, 1), vy: rnd(1, 3), vz: rnd(-1, 1), life: rnd(1, 1.9), s0: 1.6, s1: 5, c: [0.2, 0.18, 0.17], a0: 0.6, drag: 0.5 }); FX.fire.add({ x: p.x, y: p.y, z: p.z, vy: 1, life: 0.4, s0: 2.2, s1: 0.8, a0: 0.8 }) }
      const b = p.z < -2.5 && BLD.find(b => !b.down && !b.going && p.x > b.x - 1 && p.x < b.x + b.nx * 3 + 1 && p.y < b.fl * 3 + 1); if (b || p.y < groundY(p.x, p.z) + 0.8) { bigBlast(p.x, Math.max(0.8, p.y), p.z, 1.7); shake(0.8); snd3('carboom', p.x, p.y, p.z, { vol: 1 }); snd3('scrap', p.x, p.y, p.z, { vol: 1, rate: 0.7 }); sparks(p.x, p.y + 1, p.z + 1, 18, [1, 0.8, 0.5], 13, 0.7); S.remove(g); HELI.splice(i, 1); ARMY.crash(p.clone(), b || null) } continue }
    up++; const bob = Math.sin(now * 1.3 + h.s) * 0.7; if (h.st === 'in' && Math.abs(p.x - h.tx) < 1.5) h.st = 'here', h.t = 0; if (h.t > 7 && h.st === 'here') { h.t = 0; h.tx = -Math.sign(p.x || 1) * rnd(6, 17); h.y = rnd(13, 20) }
    const want = THREE.MathUtils.clamp((h.tx - p.x) * 0.8, -13, 13); h.v.x += (want - h.v.x) * Math.min(1, dt * 1.6); p.x += h.v.x * dt; p.y += (h.y + bob - p.y) * Math.min(1, dt * 1.1); p.z += (9 - p.z) * Math.min(1, dt); g.rotation.z = -h.v.x * 0.028; const yaw = h.st === 'in' ? -h.s * 0.9 : Math.sin(now * 0.5 + h.s) * 0.55 + (h.v.x > 0 ? 0.4 : -0.4); g.rotation.y += Math.atan2(Math.sin(yaw - g.rotation.y), Math.cos(yaw - g.rotation.y)) * Math.min(1, dt * 1.8); g.rotation.x = 0.12;
    if (h.st === 'here' && live && (h.cd -= dt) <= 0) { h.n++; const n = V(0, -1.3, 4.6).applyQuaternion(g.quaternion).multiplyScalar(0.72).add(p); round(n.x, n.y, n.z); snd3('rifle' + (1 + h.n % 3), n.x, n.y, n.z, { vol: 0.6, rate: 0.7 }); ARMY.hurt(0.7, n.x); h.cd = h.n % 10 ? 0.09 : rnd(3, 4.4) } }
  loop('rotor', up && live ? 0.42 : 0) }
ARMY.crash = () => { };
