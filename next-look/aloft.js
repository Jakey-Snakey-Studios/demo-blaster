/* High over the city: the sea of clouds the robot falls towards, and the air that burns round it. Only there on the long way down (stepDrop in main.js): in play none of this is drawn. */
import { THREE, S, rnd } from './core.js';
import { FX } from './fx.js';
/* how high the clouds lie over the street, in metres */
export const CLOUDS = 330;
/* The long way down always ends in the first street, on a fine morning, so the light up there is fixed: a low sun ahead on the right, where that sky is warm. uHot: how much the air burns, 0 to 1 */
const U = { uMap: { value: null }, uSun: { value: new THREE.Vector3(0.62, 0.3, -0.72).normalize() }, uLit: { value: new THREE.Color(1.75, 1.14, 0.67) }, uShade: { value: new THREE.Color(0.11, 0.16, 0.29) }, uFar: { value: new THREE.Color(0.52, 0.47, 0.47) }, uGlow: { value: new THREE.Color(1.05, 0.72, 0.42) }, uHot: { value: 0 }, uTime: { value: 0 } }, SIZE = 1024, SPAN = 1500;
let deck = null, glow = null, owed = 0, clock = 0;
/* The map of the heaps, made once by the graphics card: round tops of four sizes piled on each other, the way real ones grow. 0 is the deepest valley, 1 the highest top. It repeats after SPAN metres without a seam, because the dice repeat after n cells (the half keeps mod() away from its edge, where some cards round it wrong; uint() drops it again) */
const PILE = `varying vec2 vP; uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 dice(ivec2 c,int n,int s){ vec2 q=mod(vec2(c)+.5,float(n)); return vec3(pcg(uvec3(uint(q.x),uint(q.y),uint(s))))/4294967295.; }
float hills(vec2 p,int n,int s){ p*=float(n); vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec2 c=ivec2(i); return mix(mix(dice(c,n,s).x,dice(c+ivec2(1,0),n,s).x,f.x),mix(dice(c+ivec2(0,1),n,s).x,dice(c+ivec2(1,1),n,s).x,f.x),f.y); }
float domes(vec2 p,int n,int s,float r0,float r1,float bend,int m){ vec2 q=p*float(n)+bend*(vec2(hills(p,m,s+9),hills(p,m,s+19))-.5); ivec2 i=ivec2(floor(q)); float h=0.; for(int y=-2;y<3;y++) for(int x=-2;x<3;x++){ ivec2 c=i+ivec2(x,y); vec3 d=dice(c,n,s); vec2 v=vec2(c)+.1+.8*d.xy-q; float r=mix(r0,r1,d.z); h=max(h,r*r-dot(v,v)); } return sqrt(h); }
void main(){ float a=domes(vP,6,523,.5,1.,.6,12),b=domes(vP,16,524,.45,.95,.35,30),c=domes(vP,42,525,.45,.95,.25,80),d=domes(vP,110,526,.45,.95,0.,1);
 float h=.6*(hills(vP,4,521)*.6+hills(vP,9,522)*.4)+.55*a+.34*b*(.45+.55*min(a,1.))+.15*c*(.5+.5*min(b,1.))+.05*d; gl_FragColor=vec4(clamp((h-.3714)/.9184,0.,1.05)); }`;
function pile(R) { const rt = new THREE.WebGLRenderTarget(SIZE, SIZE, { format: THREE.RedFormat, type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false }), s = new THREE.Scene(), was = R.getRenderTarget();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vP; void main(){ vP=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: PILE })); m.frustumCulled = false; s.add(m); R.setRenderTarget(rt); R.render(s, new THREE.Camera()); R.setRenderTarget(was); m.geometry.dispose(); m.material.dispose(); return rt.texture }
/* The sea itself is one sheet over the whole screen. For every point of it a ray walks down into the heaps until it meets one, so the near ones hide what lies behind them and slide past each other in the fall. Then a few more steps inside, for the soft edge.
   Light: the direct sun, less of it where a heap stands in the way, and blue sky that hardly reaches the valleys. Over the horizon the same haze, thinner and thinner.
   Heat: streaks that race up from below, thickest in the lower corners. The map of the heaps gives them their grain */
const SEA = `varying vec3 vDir; varying vec2 vP; uniform sampler2D uMap; uniform vec3 uSun,uLit,uShade,uFar,uGlow; uniform float uHot,uTime; const float FOOT=${(CLOUDS - 105).toFixed(1)},TALL=160.,TOP=FOOT+TALL*1.05;
float high(vec2 p,float lod){ return FOOT+TALL*textureLod(uMap,p/${SPAN.toFixed(1)}+vec2(.37,.61),lod).r; }
float veil(vec3 p,float r,float lod){ return clamp((high(p.xz+uSun.xz*r,lod+r/70.)-p.y-uSun.y*r)/(r*.5),0.,1.2); }
vec3 lit(vec3 p,float lod){ float o=.5*veil(p,8.,lod)+.6*veil(p,22.,lod)+.55*veil(p,60.,lod)+.4*veil(p,150.,lod),e=max(3.,exp2(lod)*1.5); vec2 g=vec2(high(p.xz-vec2(e,0.),lod)-high(p.xz+vec2(e,0.),lod),high(p.xz-vec2(0.,e),lod)-high(p.xz+vec2(0.,e),lod))/(2.*e); float q=sqrt(1.+dot(g,g)),h=clamp((p.y-FOOT)/TALL,0.,1.);
 return uShade*(.25+pow(h,1.2))*(.62+.38/q)+uLit*exp(-o*1.7)*clamp(.35+.8*dot(vec3(g.x,1.,g.y),uSun)/q,.04,1.05)*(.5+.5*h); }
void main(){ vec3 d=normalize(vDir),w=cameraPosition; float px=length(dFdx(d)); vec3 haze=mix(uFar,uGlow,pow(max(0.,dot(normalize(d.xz+1e-5),normalize(uSun.xz))),5.)); vec4 o;
 if(d.y>-.004) o=vec4(haze,pow(1.-clamp(d.y/.42,0.,1.),2.6));
 else { float t=max((TOP-w.y)/d.y,0.),end=(FOOT-4.-w.y)/d.y,last=0.,left=1.,thin=1./sqrt(max(.08,-d.y)),lod=0.; bool fresh=true,in1=false; vec3 c=vec3(0.),l=vec3(0.),p=w;
  for(int i=0;i<80;i++){ if(left<.03||t>end) break; p=w+d*t; float foot=t*px; lod=log2(max(1.,foot*thin*${(SIZE / SPAN).toFixed(4)})); float gap=p.y-high(p.xz,lod),go=max(2.5,foot);
   if(gap<0.&&fresh){ float a=t-last,b=t; for(int j=0;j<5;j++){ float m=(a+b)*.5; vec3 q=w+d*m; if(q.y<high(q.xz,lod)) b=m; else a=m; } t=b+.8; fresh=false; continue; }
   if(gap<0.){ go=max(3.,foot*1.2); if(!in1){ l=mix(haze,lit(p,lod),exp(-pow(t/2600.,1.3))); in1=true; } float k=1.-exp(-clamp(.15-gap/9.,0.,1.)*go*.5); c+=l*left*k; left*=1.-k; } else { go=max(go,gap*.6); in1=false; }
   t+=go; last=go; }
  if(!in1) l=mix(haze,lit(p,lod),exp(-pow(t/2600.,1.3))); o=vec4(c+l*left,1.); }
 if(uHot>0.){ float e=smoothstep(.6,1.42,length(vec2(vP.x*1.067,(vP.y-.42)*.86)))*(1.-.8*smoothstep(-.1,.8,vP.y)),x=vP.x*1.78*(1.+.1*vP.y);
  float n=clamp((textureLod(uMap,vec2(x*.23+.1,vP.y*.03-uTime*.22),2.).r*.45+textureLod(uMap,vec2(x*.61+.5,vP.y*.055-uTime*.41),2.).r*.5+textureLod(uMap,vec2(x*1.7+.3,vP.y*.1-uTime*.66),1.).r*.3-.47)*2.4,0.,1.6),h=uHot*e*(.3+.95*n),k=min(h*1.5,.95),a=k+o.a*(1.-k);
  vec3 r=mix(mix(mix(vec3(.55,.07,.01),vec3(1.5,.38,.05),smoothstep(.2,.55,h)),vec3(2.3,.82,.15),smoothstep(.55,1.05,h)),vec3(3.1,1.65,.55),smoothstep(1.05,1.75,h)); o=vec4((r*k+o.rgb*o.a*(1.-k))/max(a,.001),a); }
 gl_FragColor=o; }`;
/* it lies over everything that stands on the ground, and marks it as far away. After the scene, before the smoke and the sparks */
export function buildClouds(R) { if (deck) return; glow = document.querySelector('#heat'); U.uMap.value = pile(R);
  deck = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthFunc: THREE.AlwaysDepth, vertexShader: 'varying vec3 vDir; varying vec2 vP; void main(){ vP=position.xy; vec4 v=inverse(projectionMatrix)*vec4(position.xy,1.,1.); vDir=(inverse(viewMatrix)*vec4(v.xyz/v.w,0.)).xyz; gl_Position=vec4(position.xy,.99999,1.); }', fragmentShader: SEA })); deck.frustumCulled = false; deck.renderOrder = 1.5; deck.visible = false; S.add(deck) }
/* y: how high the robot is. True while it is above the clouds and sees nothing of the city */
export const clouds = y => deck.visible = y > CLOUDS - 20;
/* the eye as it will be in the picture that is about to be drawn: what hangs on it must not lag a frame behind, at a hundred metres a second */
const EYE = new THREE.Object3D(), _p = new THREE.Vector3(), seen = (x, y, z) => EYE.localToWorld(_p.set(x, y, z)); EYE.rotation.order = 'YXZ';
/* k: how hot, 0 to 1. On the way down the air burns, and sparks shoot past. eye: { x, y, z, tip, roll } */
export function burning(k, raw, eye) { U.uTime.value += raw; U.uHot.value = k * (0.93 + 0.05 * Math.sin(U.uTime.value * 31) + 0.04 * Math.sin(U.uTime.value * 47 + 1)); if (!k) return; EYE.position.set(eye.x, eye.y, eye.z); EYE.rotation.set(eye.tip, 0, eye.roll); EYE.updateMatrixWorld();
  for (owed += raw * 260 * k; owed > 1; owed--) { const p = seen((Math.random() < 0.5 ? -1 : 1) * rnd(0.8, 7.5), rnd(-6, -3.5), -rnd(4.5, 13)); FX.lines.add({ p: [p.x, p.y, p.z], v: [rnd(-5, 5), rnd(-26, 24), -24], len: rnd(1, 2.8), life: rnd(0.12, 0.2), w: rnd(0.03, 0.07), c: [3, rnd(1.1, 1.9), 0.55], a: 0.9 }) } }
/* on the way up the engines light the picture from below */
export function engines(k, raw) { clock += raw; glow.style.opacity = k * (0.84 + 0.1 * Math.sin(clock * 37) + 0.06 * Math.sin(clock * 59 + 2)) }
export function calmAir() { U.uHot.value = owed = 0; if (glow) glow.style.opacity = 0; if (deck) deck.visible = false }
/* drawn once behind the loading screen, so nothing has to be built when the first run starts */
export function warmClouds(R) { buildClouds(R); deck.visible = true; U.uHot.value = 1; return calmAir }
