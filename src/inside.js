/* What is behind the walls of a Rampage street: a vault, a power unit, gas tanks. A light in the window gives most of them away. The first shell opens the room, the next one gets what is in it.
   Whatever is still shut in when the building goes is lost, but the gas goes off. A thing in an open room rides down with it and lies in the street, still there for the taking.
   main.js fills in INSIDE: what it pays, where the cannon is, and what the gas does to the street. */
import { THREE, S, CLOCK, FR, rnd, shake } from './core.js';
import { FX, later, sparks, bigBlast, arc } from './fx.js';
import { snd3 } from './audio.js';
import { BLD, need, glint, dark, BEAT } from './building.js';
import { groundY } from './ground.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _v = V(), _s = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
/* its name over the sight, the colour of its light, and how high it stands in the room */
export const WHAT = { vault: { name: 'Vault', c: [1, 0.66, 0.18], h: 2.3 }, power: { name: 'Power Unit', c: [0.3, 0.68, 1], h: 1.6 }, gas: { name: 'Gas Tanks', c: [1, 0.3, 0.1], h: 1.5 } };
export const INSIDE = { kit: {}, got() { }, hand: () => V(0, 8, 30), target: () => null, land() { }, blast() { }, away() { } };
const L = [], C = [], MOST = 72; let coins = null;
export const inside = () => L;

export async function loadInside(load) {
  const [vault, power, tank, coin] = await Promise.all(['vault', 'power', 'gas', 'coins'].map(load));
  /* the generator's little window was real refracting glass, and one piece of that in view draws the whole street twice */
  power.traverse(q => { if (q.isMesh && q.material.transmission) q.material.transmission = 0 });
  /* rooms are dark: like the furniture, each shows its own colours a little */
  for (const o of [vault, power, tank]) o.traverse(q => { if (q.isMesh && q.material.map) { q.material.emissiveMap = q.material.map; q.material.emissive.set(0xffffff); q.material.emissiveIntensity = 0.75 } });
  const gas = new THREE.Group(); for (const [x, z, r] of [[-0.19, 0.02, 0.4], [0.19, 0.05, 2.1], [0.02, -0.3, 4]]) { const o = tank.clone(); o.position.set(x, 0, z); o.rotation.y = r; gas.add(o) }
  Object.assign(INSIDE.kit, { vault, power, gas });
  let m = null; coin.updateMatrixWorld(true); coin.traverse(q => { if (q.isMesh && (!m || /Gold-New/.test(q.name))) m = q });
  const g = m.geometry.clone().applyMatrix4(m.matrixWorld); g.center(); g.computeBoundingSphere(); const k = 0.34 / g.boundingSphere.radius; g.scale(k, k, k);
  const mat = m.material.clone(); mat.emissiveMap = mat.map; mat.emissive.set(0xffb347); mat.emissiveIntensity = 0.4;
  coins = new THREE.InstancedMesh(g, mat, MOST); coins.frustumCulled = false; coins.count = 0; coins.setMatrixAt(0, _m.makeTranslation(0, 2, 8)); S.add(coins) }
/* behind the loading screen one coin is drawn, so that nothing is prepared in play */
export const showCoins = on => { coins.count = on ? 1 : 0 };

/* Where they are, for the street k of a run. They come in one kind at a time, one more on each of the first three streets. After that one in four has no light, for a surprise */
export const wanted = (k, level, lap) => k < 3 ? ['vault', 'power', 'gas'].slice(0, k + 1) : ['vault', 'power', 'gas', ...(level > 1 || lap ? ['gas'] : []), ...(level > 2 || lap ? ['vault'] : [])];
/* one photo wall has wide piers: its windows stand 4.5 m apart, so in every third room there is none to light, and in the others it stands off the middle */
const pane = o => o.mod === 'wall|d' ? [0.75, null, -0.75][((o.i + o.b.shift) % 3 + 3) % 3] : 0;
export function hideThings(k, level, lap) { clearInside();
  const rooms = b => b.bays.filter(o => { if (o.role !== 'front' || o.wreck || o.f < 1 || o.f > 7 || pane(o) === null) return false; const c = b.secs.find(c => o.i >= c.a && o.i < c.a + c.n); return c && !c.off && o.f < c.fl - 1 });
  const all = BLD.filter(b => !b.out && !b.open && !b.giant && b.kind !== 'tower' && b.kind !== 'stack').map(b => ({ b, r: rooms(b), n: Math.random() })).filter(x => x.r.length);
  /* gas only where there is enough building left for the player after it goes off */
  for (const kind of wanted(k, level, lap)) { all.sort((p, q) => p.n - q.n); const x = kind === 'gas' ? all.find(x => need(x.b) > 3) || [...all].sort((p, q) => need(q.b) - need(p.b))[0] : all[0]; if (!x) return; const far = x.r.filter(o => !L.some(e => e.b === x.b && Math.abs(e.i - o.i) < 2 && Math.abs(e.f - o.f) < 2)), o = far[Math.random() * far.length | 0]; x.n += 1; if (!o) continue;
    /* the floor under it holds: it has to be shot, not just dropped into the street */
    const sl = x.b.map?.get('slab' + (o.f - 1) + '_' + o.i * 20) || null; if (sl) sl.holds = true;
    const e = { kind, b: x.b, o, i: o.i, f: o.f, sl, x: o.c.x, y: o.c.y, z: x.b.z, dx: pane(o), st: 'hid', t0: 0, t1: 0, tick: 0, q: null, ph: Math.random() * 0.98, dark: k > 2 && Math.random() < 0.25 }; L.push(e); if (!e.dark) glint(o, 5 + KINDS.indexOf(kind) + e.ph), dark(x.b, o.f) } }
const KINDS = ['vault', 'power', 'gas'], gone = e => { e.st = 'gone'; e.t1 = CLOCK.t; glint(e.o, 0); if (e.sl) e.sl.holds = false };
export function clearInside() { for (const e of L) glint(e.o, 0); L.length = C.length = 0; if (coins) coins.count = 0 }
/* a wall has opened: is there something in this room? main.js puts it there */
export function reveal(o) { const e = L.find(e => e.st === 'hid' && e.b === o.b && e.f === o.f && e.i === o.i); if (e) e.st = 'open', e.t0 = CLOCK.t, glint(o, 0); return e }
export const at = (e, to = _v) => e.q ? to.copy(e.q.g.position).setY(e.q.g.position.y + e.q.h * 0.5) : to.set(e.x, e.y, e.z);
/* the one the sight is on, for its label. One without a light keeps its secret until its room is open */
export function under(o, d) { let best = null, off = 6.5; for (const e of L) { if (e.st === 'gone' || e.dark && e.st === 'hid') continue; const p = at(e).sub(o), t = p.dot(d), k = p.lengthSq() - t * t; if (t > 0 && k < off) best = e, off = k } return best }
/* an open room: the thing itself stops a shell */
export function rayInside(o, d, far) { let best = null; for (const e of L) { if (e.st !== 'open') continue; const p = at(e, V()), t = _s.copy(p).sub(o).dot(d); if (t < 0 || t > (best ? best.t : far + 2.2) || _s.lengthSq() - t * t > 2) continue; best = { t, p, e } } return best }
/* a blast of radius r at a distance d from it. The one that opened its room leaves it alone; true once it may be thrown about like anything else */
export function near(e, d, r) { if (e.st === 'gone') return CLOCK.t - e.t1 > 1.3; if (CLOCK.t - e.t0 > 0.5 && d < r * 0.9 + 0.7) claim(e); return false }

/* the shell, or a blast close by, gets it */
export function claim(e) { if (e.st === 'gone') return; if (e.kind === 'gas') { blow(e); return } const p = at(e, V()), q = e.q, c = WHAT[e.kind].c; gone(e); sparks(p.x, p.y, p.z + 1, 16, c, 11, 0.6);
  if (e.kind === 'vault') { snd3('vault', p.x, p.y, p.z, { vol: 1.3 }); later(0.12, () => snd3('coins', p.x, p.y, p.z + 4, { vol: 1.3 })); pour(p, 34);
    /* the door is blown out into the street, onto a car if there is one below */
    if (q && !q.ride) { const g = q.g.position, to = INSIDE.target(p), vy = 7.5, T = (vy + Math.sqrt(vy * vy + 38 * Math.max(0.1, g.y - 0.6))) / 19; q.slab = null; q.t = 0; q.v.set(to ? (to.x - g.x) / T : rnd(-3, 3), vy, to ? (to.z - g.z) / T : rnd(9, 12)); q.w.set(rnd(-7, -4), rnd(-2, 2), rnd(-2, 2)); e.fly = true } }
  else { snd3('arc', p.x, p.y, p.z, { vol: 1.2 }); snd3('charge', p.x, p.y, p.z + 6, { vol: 1.1 });
    /* what is in it jumps over to the cannon, then it bursts */
    for (let i = 0; i < 13; i++) later(i * 0.07, () => { const h = INSIDE.hand(), a = e.q ? at(e, V()) : p; arc(V(a.x + rnd(-0.6, 0.6), a.y + rnd(-0.4, 0.8), a.z + 0.8), V(h.x + rnd(-0.2, 0.2), h.y + rnd(-0.2, 0.2), h.z), [0.35, 0.72, 1], 0.46, 2); FX.glow.add({ x: a.x, y: a.y, z: a.z + 0.8, life: 0.09, s0: 3.4, s1: 2.2, c, a0: 0.9, a1: 0.2 }); FX.glow.add({ x: h.x, y: h.y, z: h.z, life: 0.09, s0: 0.5, s1: 0.8, c, a0: 0.8, a1: 0 }) });
    later(0.95, () => { const a = e.q ? at(e, V()) : p; bigBlast(a.x, a.y, a.z + 0.6, 0.55); snd3('scrap', a.x, a.y, a.z, { vol: 0.8 }); if (q && !q.held && !q.ride) { q.slab = null; q.t = 0; q.v.set(rnd(-3, 3), rnd(3, 6), rnd(7, 10)); q.w.set(rnd(-5, 5), rnd(-3, 3), rnd(-5, 5)) } }) }
  INSIDE.got(e.kind, p) }
/* the gas hisses out for a moment, then takes the rooms around it */
function blow(e) { if (e.st === 'gone') return; gone(e); const p = at(e, V()); snd3('hiss', p.x, p.y, p.z, { vol: 1.2 });
  for (let i = 0; i < 9; i++) later(i * 0.04, () => FX.puff.add({ x: p.x + rnd(-0.4, 0.4), y: p.y + 0.6, z: p.z + 0.8, vx: rnd(-3, 3), vy: rnd(3, 7), vz: rnd(5, 10), life: rnd(0.4, 0.7), s0: 0.5, s1: 2.6, c: [0.9, 0.93, 0.96], a0: 0.55, a1: 0, drag: 2 }));
  later(0.4, () => { const r = at(e, V()); if (e.q) INSIDE.away(e.q), e.q = null; bigBlast(r.x, r.y, r.z + 1.2, 1.5); snd3('carboom', r.x, r.y, r.z, { vol: 1.3, rate: 0.85 }); shake(0.8); INSIDE.blast(e.b, r); /* and any other tanks close by */ for (const o of L) if (o !== e && o.kind === 'gas' && o.st !== 'gone' && at(o).distanceTo(r) < 9) later(rnd(0.15, 0.4), () => blow(o)) }) }
/* part of a building comes down with something in it */
export function fallInside(P) { for (const e of L) { if (e.st === 'gone' || e.b !== P.b || e.f < P.f0 || !P.L.some(c => e.i >= c.a && e.i < c.a + c.n)) continue; if (e.kind === 'gas') later(rnd(0.3, 1), () => blow(e)); else if (e.st === 'hid') gone(e) } }

/* what an open room does while it waits: gold glitters, the power unit crackles, the tanks leak */
function idle(e, p) { if (e.kind === 'vault') { e.tick = 0.11; FX.glow.add({ x: p.x + rnd(-1, 1), y: p.y + rnd(-1, 1), z: p.z + 1.15, life: rnd(0.18, 0.35), s0: 0.05, s1: rnd(0.35, 0.7), c: [1, 0.85, 0.5], a0: 0.9, a1: 0 }) }
  else if (e.kind === 'power') { e.tick = rnd(0.07, 0.3); arc(V(p.x + rnd(-0.7, 0.7), p.y + 0.6, p.z + 0.7), V(p.x + rnd(-1.4, 1.4), p.y + rnd(-0.6, 1.9), p.z + rnd(0.3, 1.4)), [0.35, 0.72, 1], 0.1); if (Math.random() < 0.12) snd3('arc', p.x, p.y, p.z, { vol: 0.3, rate: rnd(1.2, 1.6) }) }
  else { e.tick = 0.09; FX.puff.add({ x: p.x + rnd(-0.2, 0.2), y: p.y + 0.6, z: p.z + 0.4, vx: rnd(-0.6, 0.6), vy: rnd(0.8, 1.6), vz: rnd(1.6, 2.8), life: rnd(0.5, 0.8), s0: 0.25, s1: 1.3, c: [0.92, 0.94, 0.96], a0: 0.32, a1: 0, drag: 1.4 }) } }
/* a fountain of coins: they bounce, lie on the road for a moment and sink into it */
function pour(p, n) { for (let i = 0; i < n; i++) { if (C.length >= MOST) C.shift(); C.push({ x: p.x + rnd(-0.8, 0.8), y: p.y + rnd(-0.6, 0.8), z: p.z + 1.4, vx: rnd(-5.5, 5.5), vy: rnd(4, 12), vz: rnd(3, 12), a: rnd(0, 6), b: rnd(0, 6), wa: rnd(-14, 14), wb: rnd(-14, 14), t: -i * 0.012, up: rnd(1.8, 3.4) }) } }
export function stepInside(dt) {
  BEAT.value = CLOCK.t; const blip = 3.5 * dt / FR.k; /* a light that is put up again every frame lasts three frames, whatever the frame rate */
  for (const e of L) {
    if (e.st === 'gone') { if (e.fly && e.q) { const g = e.q.g.position; if (e.q.v.y > -1 && e.q.t > 0.4 && g.y < groundY(g.x, g.z) + 0.5) { e.fly = false; INSIDE.land(g); pour(_s.copy(g).setY(g.y + 0.6).clone(), 14) } } continue }
    /* tanks that drop out of their room go off when they land */
    if (e.kind === 'gas' && e.q && !e.q.slab && !e.q.ride && e.q.t > 0.6 && e.q.t < 4) { claim(e); continue }
    if (e.dark && e.st === 'hid') continue; const w = WHAT[e.kind], open = e.st === 'open', p = at(e); let k = 0.5 + 0.5 * Math.sin(CLOCK.t * (open ? 7 : 3.4) + e.ph * 6.283); k *= k;
    /* shut in, it is the window that glows, with only a haze in front of it; in an open room the light stands behind the thing, so nothing covers it */
    if (open) { FX.glow.add({ x: p.x, y: p.y + 0.1, z: p.z - 1.15, life: blip, s0: 4.4, s1: 4.4, c: w.c, a0: 0.4 + 0.25 * k, a1: 0.34 + 0.21 * k }); if (!e.q?.ride && (e.tick -= dt) < 0) idle(e, p) }
    else FX.glow.add({ x: p.x + e.dx, y: p.y, z: p.z + 0.6, life: blip, s0: 5, s1: 5, c: w.c, a0: 0.05 + 0.13 * k, a1: 0.04 + 0.11 * k }) }
  if (!C.length) { if (coins.count) coins.count = 0; return }
  let n = 0; for (let i = C.length - 1; i >= 0; i--) { const c = C[i]; c.t += dt; if (c.t < 0) continue; if (c.t > c.up + 1.4) { C.splice(i, 1); continue } c.vy -= 19 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; const g = groundY(c.x, c.z) + 0.07; if (c.y < g) { c.y = g; c.vy = c.vy < -2 ? -c.vy * 0.42 : 0; c.vx *= 0.6; c.vz *= 0.6; c.wa *= 0.5; c.wb *= 0.5; /* down flat */ if (!c.vy) { const e = Math.min(1, dt * 12); c.wa = c.wb = 0; c.a += (Math.round(c.a / Math.PI) * Math.PI - c.a) * e; c.b += (Math.round(c.b / Math.PI) * Math.PI - c.b) * e } } c.a += c.wa * dt; c.b += c.wb * dt }
  for (const c of C) { if (c.t < 0 || n >= MOST) continue; const sink = Math.max(0, c.t - c.up); _m.compose(_v.set(c.x, c.y - sink * 0.35, c.z), _q.setFromEuler(_e.set(c.a, 0, c.b)), _s.setScalar(1 - 0.3 * sink)); coins.setMatrixAt(n++, _m) } coins.count = n; coins.instanceMatrix.needsUpdate = true }
