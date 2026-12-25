/* Rain: streaks in the air, drops on the road, wet asphalt (ground.js reads WET), and now and then lightning with its thunder behind it.
   LIGHT in sites.js says where it rains: rain is how hard, 0 to 1. One draw call each for the streaks and the drops, and the graphics card moves them by itself. */
import { THREE, S, cam } from './core.js';
import { WET } from './ground.js';
import { arc } from './fx.js';
import { loop, snd3 } from './audio.js';
/* on: how hard it rains now. calm: for somebody who asked for less flashing, one soft flash instead of two */
export const RAIN = { on: 0, calm: false };
const U = { uT: { value: 0 }, uEye: { value: new THREE.Vector3() }, uPx: { value: 0.001 }, uK: { value: 0 }, uC: { value: new THREE.Color(0.62, 0.7, 0.78) }, uLit: { value: 0 } }, BOLTS = [], CLAPS = []; let air = null, road = null, next = 6, glow = 0, bg = 0.55, env = 0.7;
const quads = (n, seed) => { const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); let s = seed; for (let i = 0; i < a.length; i++) { s = s * 16807 % 2147483647; a[i] = s / 2147483647 } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('seed', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; return g };
const mesh = (g, vs, fs, order) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = order; m.visible = false; S.add(m); return m };
/* a box of rain that travels with the eye: a streak that leaves it on one side comes in on the other. Every streak is at least about a pixel wide, and fainter instead when it would be thinner than that */
export function loadRain() { if (air) return;
  air = mesh(quads(2400, 7), `attribute vec4 seed; uniform float uT,uPx; uniform vec3 uEye; varying vec2 vQ; varying float vA; const vec3 BOX=vec3(104.,46.,56.),V=vec3(-3.4,-27.,1.);
void main(){ vec3 o=uEye+vec3(-52.,-24.,-54.),p=mod(seed.xyz*BOX+V*(.85+.3*seed.w)*uT-o,BOX)+o,d=normalize(V); float l=distance(p,uEye),w=max(.012,l*uPx*.62); p-=d*position.y*(.8+.5*seed.w); p+=normalize(cross(d,p-uEye))*position.x*w; vQ=position.xy; vA=(.3+.4*seed.w)*clamp(.03/w,.3,1.)*smoothstep(2.,7.,l)*(1.-smoothstep(40.,54.,l)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    `uniform float uK,uLit; uniform vec3 uC; varying vec2 vQ; varying float vA; void main(){ float a=vA*uK*(1.-abs(vQ.x))*smoothstep(0.,.3,vQ.y)*smoothstep(1.,.6,vQ.y); gl_FragColor=vec4(uC*(1.+uLit*1.5),a); }`, 4);
  /* where a drop lands: a short bright fleck, somewhere else every time */
  road = mesh(quads(520, 11), `attribute vec4 seed; uniform float uT; varying vec2 vQ; varying float vA; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ float t=uT*(3.6+seed.w*2.)+seed.z*9.,n=floor(t),k=fract(t),x=h(vec2(seed.x*91.,n)),z=h(vec2(seed.y*57.,n)); vec3 p=vec3(mix(-42.,42.,x),0.,mix(-1.,26.,z)); p.y=p.z>19.||p.z<-1.2?.2:.04; float r=.1+.2*k; vec4 q=viewMatrix*vec4(p,1.); q.xy+=vec2(position.x*r,(position.y*1.1)*r); vQ=vec2(position.x,position.y*2.-1.); vA=(1.-k)*(.5+.5*seed.w); gl_Position=projectionMatrix*q; }`,
    `uniform float uK,uLit; uniform vec3 uC; varying vec2 vQ; varying float vA; void main(){ float d=length(vQ),a=vA*uK*.62*smoothstep(1.,.2,d); gl_FragColor=vec4(uC*(1.15+uLit*1.5),a); }`, 4) }
/* a new street: lt is its line in LIGHT. Called after mood(), which sets the sky */
export function rain(lt) { RAIN.on = lt.rain || 0; WET.wet.value = RAIN.on ? 1 : 0; bg = lt.bg ?? 0.55; env = lt.env ?? 0.7; BOLTS.length = CLAPS.length = 0; glow = 0; next = 4 + Math.random() * 5; U.uK.value = RAIN.on; if (lt.drops) U.uC.value.setRGB(...lt.drops); if (air) air.visible = road.visible = RAIN.on > 0; loop('ambrain', RAIN.on * 0.55) }
/* behind the loading screen both are drawn once, so nothing compiles in play */
export function warmRain() { loadRain(); air.visible = road.visible = true; return () => { air.visible = road.visible = RAIN.on > 0 } }
/* two flashes of one bolt behind the city, a third of a second apart, and the thunder a moment later. calm: one, and softer */
export function strike(x = (Math.random() - 0.5) * 210) { const far = Math.random(), a = new THREE.Vector3(x, 165, -190), b = new THREE.Vector3(x + (Math.random() - 0.5) * 60, 34, -190); for (const [t, k] of RAIN.calm ? [[0, 0.4]] : [[0, 1], [0.36, 0.7]]) BOLTS.push({ t, k, a, b }); CLAPS.push({ t: 0.5 + far * 1.6, x, v: 1.15 - far * 0.55 }) }
export function stepRain(dt, raw) { if (!RAIN.on) return; U.uT.value = (U.uT.value + dt) % 3600; WET.time.value = U.uT.value; U.uEye.value.copy(cam.position); U.uPx.value = 2 * Math.tan(cam.fov * Math.PI / 360) / (globalThis.innerHeight || 720);
  if ((next -= dt) < 0) { next = 8 + Math.random() * 9; strike() }
  for (let i = BOLTS.length - 1; i >= 0; i--) { const q = BOLTS[i]; if ((q.t -= raw) > 0) continue; glow = Math.max(glow, q.k); arc(q.a, q.b, [0.72, 0.84, 1], 1.1 * q.k, 5, 0.2); BOLTS.splice(i, 1) }
  for (let i = CLAPS.length - 1; i >= 0; i--) { const q = CLAPS[i]; if ((q.t -= raw) > 0) continue; snd3('thunder', cam.position.x + q.x * 0.3, cam.position.y, cam.position.z - 20, { vol: q.v, drift: 0.2 }); CLAPS.splice(i, 1) }
  glow = Math.max(0, glow - raw * (0.8 + glow * 5)); const f = glow * glow; U.uLit.value = f; S.backgroundIntensity = bg * (1 + 1.5 * f); S.environmentIntensity = env * (1 + 1.1 * f) }
