/* High over the city: the sea of clouds the robot falls towards, and what it does to the air on its way through. Only there while it falls or climbs (stepDrop in main.js): in play none of this is drawn. */
import { THREE, S, rnd } from './core.js';
import { FX, FXS } from './fx.js';
/* how high the clouds lie over the street, in metres */
export const CLOUDS = 330;
const U = { uMid: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3(-0.82, 0.47, 0.33) }, uLit: { value: new THREE.Color(1.36, 1.22, 1.04) }, uShade: { value: new THREE.Color(0.4, 0.47, 0.62) }, uFar: { value: new THREE.Color() } }, TONGUES = []; let deck = null, glow = null, owed = 0, clock = 0;
/* round heaps with creases between them, small ones on big ones. far off only the big ones are left, or the horizon would crawl. (The odd numbers move it away from 0, where the dice below repeat themselves) */
const HEAPS = `vec3 dice(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
float hills(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(dice(i).x,dice(i+vec2(1,0)).x,f.x),mix(dice(i+vec2(0,1)).x,dice(i+vec2(1,1)).x,f.x),f.y); }
float dome(vec2 p){ vec2 i=floor(p),f=fract(p); float m=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 c=vec2(float(x),float(y)),d=c+.15+.7*dice(i+c).xy-f; m=min(m,dot(d,d)); } return clamp(1.-m*1.15,0.,1.); }
vec2 bend(vec2 p){ return p+(vec2(hills(p*.9+vec2(3.1,0.)),hills(p*.9+vec2(8.7,4.)))-.5)*.8; }
float heaps(vec2 p,float fine){ p=bend(p); float h=hills(p*.33)*.5+dome(p)*.42; if(fine>.01) h+=fine*(dome(p*2.3+vec2(5.,0.))*.19+dome(p*5.1+vec2(0.,9.))*.08+hills(p*13.)*.03); return h; }`;
export function buildClouds() { if (deck) return; glow = document.querySelector('#heat'); const g = new THREE.RingGeometry(0.0001, 1, 128, 70), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y), k = 4200 * r ** 2.3 / r; p.setXYZ(i, x * k, 0, -y * k) }
  /* drawn farther out than the camera sees: what lies beyond is laid on its last metre. After the wall of haze, before the smoke */
  deck = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, vertexShader: `varying vec3 vP; ${HEAPS}
void main(){ vec3 p=(modelMatrix*vec4(position,1.)).xyz; vec2 q=bend(p.xz/95.+vec2(137.,71.)); p.y+=(hills(q*.33)*.5+dome(q)*.42-.45)*62.; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_Position.z=min(gl_Position.z,gl_Position.w*.99998); }`,
    fragmentShader: `varying vec3 vP; uniform vec3 uMid,uSun,uLit,uShade,uFar; ${HEAPS}
void main(){ vec2 p=vP.xz/95.+vec2(137.,71.); float r=distance(vP.xz,uMid.xz),k=1.-smoothstep(500.,2200.,r),e=.09,d=heaps(p,k); vec2 g=vec2(heaps(p+vec2(e,0.),k)-d,heaps(p+vec2(0.,e),k)-d)*(62./95./e);
 float l=smoothstep(-.05,.85,dot(vec3(-g.x,1.,-g.y),uSun)/sqrt(1.+dot(g,g)))*(.55+.6*smoothstep(.25,.85,d)); gl_FragColor=vec4(mix(mix(uShade,uLit,min(l,1.15)),uFar,pow(smoothstep(350.,3600.,r),.8)),1.); }` }));
  deck.frustumCulled = false; deck.renderOrder = 1.5; deck.visible = false; S.add(deck) }
/* eye: where the robot is. sun: the light of this street. far: the colour of the haze at the horizon */
export function clouds(eye, sun, far) { deck.visible = eye.y > CLOUDS - 20; if (!deck.visible) return; deck.position.set(0, CLOUDS, 100); U.uMid.value.copy(eye); U.uSun.value.copy(sun).normalize(); U.uFar.value.copy(far) }
/* the eye as it will be in the picture that is about to be drawn: what hangs on it must not lag a frame behind, at a hundred metres a second */
const EYE = new THREE.Object3D(), _p = new THREE.Vector3(), seen = (x, y, z) => EYE.localToWorld(_p.set(x, y, z)), ORANGE = [0.8, 0.45, 0.2]; EYE.rotation.order = 'YXZ';
/* k: how hot, 0 to 1. On the way down the air burns: a glow round the picture, flames that lick up from below, sparks that shoot past. eye: { x, y, z, tip, roll } */
export function burning(k, raw, eye) { clock += raw; if (!k) return cool(); glow.className = ''; glow.style.opacity = k * (0.86 + 0.09 * Math.sin(clock * 31) + 0.05 * Math.sin(clock * 47 + 1)); EYE.position.set(eye.x, eye.y, eye.z); EYE.rotation.set(eye.tip, 0, eye.roll); EYE.updateMatrixWorld();
  if (!TONGUES.length && FXS?.sheets.flame?.add) for (let i = 0; i < 7; i++) { const f = FXS.flame(0, -50, 0, 0.01); if (!f.p) break; f.p.c = ORANGE; f.p.near = 0; f.p.gy = -1e6; TONGUES.push({ f, x: (i - 3) * 1.55 + rnd(-0.4, 0.4), z: -5.4 - (i % 3) * 0.7, h: rnd(1.5, 2.5) * (i === 3 ? 0.7 : 1), s: i * 2.1 }) }
  for (const t of TONGUES) { t.f.p.s0 = t.f.p.s1 = Math.max(0.01, t.h * k * (0.85 + 0.25 * Math.sin(clock * 9 + t.s))); t.f.p.a0 = 0.85 * k; const p = seen(t.x, -2.75, t.z); t.f.move(p.x, p.y, p.z) }
  for (owed += raw * 260 * k; owed > 1; owed--) { const p = seen((Math.random() < 0.5 ? -1 : 1) * rnd(0.8, 7.5), rnd(-6, -3.5), -rnd(4.5, 13)); FX.lines.add({ p: [p.x, p.y, p.z], v: [rnd(-5, 5), rnd(-26, 24), -24], len: rnd(1, 2.8), life: rnd(0.12, 0.2), w: rnd(0.03, 0.07), c: [3, rnd(1.1, 1.9), 0.55], a: 0.9 }) } }
/* on the way up the engines light the picture from below */
export function engines(k, raw) { clock += raw; glow.className = 'up'; glow.style.opacity = k * (0.84 + 0.1 * Math.sin(clock * 37) + 0.06 * Math.sin(clock * 59 + 2)) }
function cool() { for (const t of TONGUES) t.f.stop(); TONGUES.length = 0; owed = 0; if (glow) glow.style.opacity = 0 }
export function calmAir() { cool(); if (deck) deck.visible = false }
/* drawn once behind the loading screen, so nothing has to be built when the first run starts */
export function warmClouds() { buildClouds(); deck.visible = true; deck.position.set(0, -80, 0); return () => { deck.visible = false } }
