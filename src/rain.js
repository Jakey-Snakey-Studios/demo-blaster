/* Rain: streaks in the air, drops on the road, wet asphalt that mirrors the street (ground.js reads WET), and now and then lightning with its thunder behind it.
   LIGHT in sites.js says where it rains: rain is how hard, 0 to 1. One draw call each for the streaks and the drops, and the graphics card moves them by itself. */
import { THREE, S, cam } from './core.js';
import { WET, POSTS } from './ground.js';
import { arc, FX } from './fx.js';
import { BLD } from './building.js';
import { LAMPS } from './night.js';
import { loop, snd3 } from './audio.js';
/* on: how hard it rains now. calm: for somebody who asked for less flashing, one soft flash instead of two */
export const RAIN = { on: 0, calm: false };
const U = { uT: { value: 0 }, uEye: { value: new THREE.Vector3() }, uPx: { value: 0.001 }, uK: { value: 0 }, uC: { value: new THREE.Color(0.62, 0.7, 0.78) }, uLit: { value: 0 } }, BOLTS = [], CLAPS = []; let air = null, road = null, next = 6, glow = 0, now = {};
const quads = (n, seed) => { const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); let s = seed; for (let i = 0; i < a.length; i++) { s = s * 16807 % 2147483647; a[i] = s / 2147483647 } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('seed', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; return g };
const mesh = (g, vs, fs, order) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = order; m.visible = false; S.add(m); return m };
/* a box of rain that travels with the eye: a streak that leaves it on one side comes in on the other. Every streak is at least about a pixel wide, and fainter instead when it would be thinner than that */
export function loadRain() { if (air) return;
  air = mesh(quads(4200, 7), `attribute vec4 seed; uniform float uT,uPx; uniform vec3 uEye; varying vec2 vQ; varying float vA; const vec3 BOX=vec3(104.,46.,62.),V=vec3(-5.6,-27.,1.);
void main(){ vec3 o=uEye+vec3(-52.,-24.,-60.),p=mod(seed.xyz*BOX+V*(.85+.3*seed.w)*uT-o,BOX)+o,d=normalize(V); float l=distance(p,uEye),w=max(.012,l*uPx*.62); p-=d*position.y*(1.+.8*seed.w); p+=normalize(cross(d,p-uEye))*position.x*w; vQ=position.xy; vA=(.34+.42*seed.w)*clamp(.03/w,.34,1.)*smoothstep(2.,7.,l)*(1.-smoothstep(44.,60.,l)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    `uniform float uK,uLit; uniform vec3 uC; varying vec2 vQ; varying float vA; void main(){ float a=vA*uK*(1.-abs(vQ.x))*smoothstep(0.,.3,vQ.y)*smoothstep(1.,.6,vQ.y); gl_FragColor=vec4(uC*(1.+uLit*1.5),a); }`, 4);
  /* where a drop lands: a small spray that is gone at once, somewhere else every time */
  road = mesh(quads(1300, 11), `attribute vec4 seed; uniform float uT,uPx; uniform vec3 uEye; varying vec2 vQ; varying float vA; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ float t=uT*(4.6+seed.w*2.6)+seed.z*9.,n=floor(t),k=fract(t),x=h(vec2(seed.x*91.,n)),z=h(vec2(seed.y*57.,n)); vec3 p=vec3(mix(-46.,46.,x),0.,mix(-1.,30.,z)); p.y=p.z>19.||p.z<-1.2?.18:.02; float r=max(.035+.075*k,distance(p,uEye)*uPx*.8); vec4 q=viewMatrix*vec4(p,1.); q.xy+=vec2(position.x*r,position.y*r*1.5); vQ=vec2(position.x,position.y); vA=(1.-k)*(.35+.5*seed.w); gl_Position=projectionMatrix*q; }`,
    `uniform float uK,uLit; uniform vec3 uC; varying vec2 vQ; varying float vA; void main(){ float d=length(vec2(vQ.x,(vQ.y-.1)*.9)),a=vA*uK*.5*smoothstep(1.,.35,d); gl_FragColor=vec4(uC*(1.1+uLit*1.5),a); }`, 4) }
/* the colour of each kind of house in a wet road, the way its front looks in this light */
const PAINT = { p: [0.3, 0.13, 0.07], r: [0.1, 0.045, 0.035], t: [0.25, 0.16, 0.05], f: [0.16, 0.06, 0.035], h: [0.17, 0.04, 0.02], k: [0.3, 0.28, 0.24], u: [0.15, 0.16, 0.17], a: [0.34, 0.33, 0.3], c: [0.33, 0.34, 0.34], d: [0.05, 0.07, 0.11], g: [0.26, 0.28, 0.3], j: [0.34, 0.35, 0.35] }, DULL = [0.2, 0.21, 0.22], HAD = [];
/* the mirror in the road follows the street: a house that comes down leaves it, and so does a part of one. UP: left end, right end and top of what still stands. A heap is as wide as the house was */
const UP = [0, 0, 0];
function standing(b) { let l = 1e9, r = -1e9, t = 0; if (!b.going) for (const c of b.secs) { const f = Math.min(c.cut, c.fl); if (f > 0) { l = Math.min(l, c.a); r = Math.max(r, c.a + c.n); t = Math.max(t, f) } } if (!t) l = 0, r = b.nx; UP[0] = b.x + l * 3; UP[1] = b.x + r * 3; UP[2] = t ? t * 3 + 0.8 : 1.4 }
function mirror(dt) { const H = WET.house.value, e = Math.min(1, dt * 1.8);
  for (let i = 0; i < H.length; i++) { const b = BLD[i], h = H[i]; if (!b || b.kind === 'tower') { h.z = -9; HAD[i] = null; continue } standing(b);
    if (HAD[i] !== b) { HAD[i] = b; WET.left.value[i] = b.x; h.set(...UP,'uhk'.includes(b.skin) ? 0 : now.glow || 0); WET.paint.value[i].setRGB(...(PAINT[b.skin] || DULL)).multiplyScalar(now.night ? 0.2 : 0.8); /* wet asphalt takes most of the colour out: red brick in a puddle must not look like blood */ const q = WET.paint.value[i], g = q.r * 0.3 + q.g * 0.55 + q.b * 0.15; q.setRGB(q.r * 0.5 + g * 0.5, q.g * 0.5 + g * 0.51, q.b * 0.5 + g * 0.53) } h.z += (UP[2] - h.z) * e; /* it only gets wider again once it is as low as a heap: a gap must not fill with wall */ const low = h.z < 3; if (low || UP[0] > h.x) h.x += (UP[0] - h.x) * e; if (low || UP[1] < h.y) h.y += (UP[1] - h.y) * e }
  for (let i = 0; i < POSTS; i++) { const l = LAMPS[i]; WET.lamp.value[i].set(l ? l.x : 0, l?.pool ? 5 : 0) } }
/* a new street: lt is its line in LIGHT. Called after mood(), which sets the sky */
export function rain(lt) { now = lt; RAIN.on = lt.rain || 0; WET.wet.value = RAIN.on ? 1 : 0; HAD.length = 0; WET.pane.value = lt.night ? 1.5 : 0.7; if (lt.night) WET.far.value.setRGB(0.03, 0.042, 0.07); else WET.far.value.setRGB(0.15, 0.18, 0.21); BOLTS.length = CLAPS.length = 0; glow = 0; next = 4 + Math.random() * 5; U.uK.value = RAIN.on; if (lt.drops) U.uC.value.setRGB(...lt.drops); if (air) air.visible = road.visible = RAIN.on > 0; loop('ambrain', RAIN.on * 0.55) }
/* behind the loading screen both are drawn once, so nothing compiles in play */
export function warmRain() { loadRain(); air.visible = road.visible = true; return () => { air.visible = road.visible = RAIN.on > 0 } }
/* two flashes of one bolt behind the city, a third of a second apart, and the thunder a moment later. calm: one, and softer */
export function strike(x = (Math.random() - 0.5) * 210) { const far = Math.random(), a = new THREE.Vector3(x, 172, -190), b = new THREE.Vector3(x + (Math.random() - 0.5) * 60, 34, -190); for (const [t, k] of RAIN.calm ? [[0, 0.4]] : [[0, 1], [0.36, 0.7]]) BOLTS.push({ t, k, a, b }); CLAPS.push({ t: 0.5 + far * 1.6, x, v: 1.15 - far * 0.55 }) }
export function stepRain(dt, raw) { if (!RAIN.on) return; U.uT.value = (U.uT.value + dt) % 3600; WET.time.value = U.uT.value; U.uEye.value.copy(cam.position); U.uPx.value = 2 * Math.tan(cam.fov * Math.PI / 360) / (globalThis.innerHeight || 720); mirror(dt);
  if ((next -= dt) < 0) { next = 8 + Math.random() * 9; strike() }
  for (let i = BOLTS.length - 1; i >= 0; i--) { const q = BOLTS[i]; if ((q.t -= raw) > 0) continue; glow = Math.max(glow, q.k); arc(q.a, q.b, [0.72, 0.84, 1], 2.6 * q.k, 6, 0.26); /* where it comes out of the cloud */ FX.glow.add({ x: q.a.x, y: q.a.y - 8, z: q.a.z - 4, life: 0.3, s0: 150, s1: 190, c: [0.55, 0.7, 1], a0: 0.5 * q.k, a1: 0 }); BOLTS.splice(i, 1) }
  for (let i = CLAPS.length - 1; i >= 0; i--) { const q = CLAPS[i]; if ((q.t -= raw) > 0) continue; snd3('thunder', cam.position.x + q.x * 0.3, cam.position.y, cam.position.z - 20, { vol: q.v, drift: 0.2 }); CLAPS.splice(i, 1) }
  glow = Math.max(0, glow - raw * (0.8 + glow * 5)); const f = glow * glow, k = now.night ? 2.4 : 1; U.uLit.value = f; S.backgroundIntensity = (now.bg ?? 0.55) * (1 + 1.5 * k * f); S.environmentIntensity = (now.env ?? 0.7) * (1 + 1.1 * k * f) }
