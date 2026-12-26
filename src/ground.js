/* Street as one deformable sheet: craters push it down, raise a rim and tear the asphalt through to rubble and soil. */
import { THREE, S, tex, rnd } from './core.js';
const X0 = -62, X1 = 62, Z0 = -26, Z1 = 34, ST = 0.4, NX = Math.round((X1 - X0) / ST), NZ = Math.round((Z1 - Z0) / ST), W = NX + 1;
export const KERB = -1.2; /* pavement edge nearest the buildings; the road is z > KERB */
/* how many houses and street lamps a wet road can mirror at once */
export const HOUSES = 10, POSTS = 8;
/* rain.js sets these. wet: 0 is dry, 1 is wet. time: the clock that moves the rings in the puddles. The rest is what a wet road mirrors: the houses (left, right and top of what still stands, share of the windows that are lit) with their paint and where their first column was (left: the windows keep their places when a part falls), the city behind the gaps, the street lamps (x, how bright) and how bright a lit window is */
const many = (n, f) => Array.from({ length: n }, f);
export const WET = { wet: { value: 0 }, time: { value: 0 }, house: { value: many(HOUSES, () => new THREE.Vector4(0, 0, -9, 0)) }, paint: { value: many(HOUSES, () => new THREE.Color(0, 0, 0)) }, left: { value: new Float32Array(HOUSES) }, far: { value: new THREE.Color(0, 0, 0) }, lamp: { value: many(POSTS, () => new THREE.Vector2()) }, pane: { value: 1 } };
/* the photographed tar of the road; far.js lays it behind the houses too */
export let TAR = null;
const base = z => z < KERB ? 0.16 : z > 19 ? 0.16 : 0, H = new Float32Array(W * (NZ + 1)), D = new Float32Array(W * (NZ + 1)); let geo;
export function groundY(x, z) { const fx = (x - X0) / ST, fz = (z - Z0) / ST; if (fz < 0) return 0; if (fz >= NZ || fx < 0 || fx >= NX) return base(z); const i = fx | 0, j = fz | 0, a = fx - i, b = fz - j, k = j * W + i;
  return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + W] * (1 - a) + H[k + W + 1] * a) * b }
export function buildGround() {
  geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { H[i] = base(p.getZ(i)); p.setY(i, H[i]) } geo.setAttribute('dmg', new THREE.BufferAttribute(D, 1)); geo.computeVertexNormals();
  const T = n => ({ c: tex(`assets/tex/${n}_Color.jpg`, true), n: tex(`assets/tex/${n}_NormalGL.jpg`), r: n === 'Asphalt031' && tex(`assets/tex/${n}_Roughness.jpg`) }), a = T('Asphalt031'), b = T('Concrete034'), g = T('Ground031'); TAR = a;
  const m = new THREE.MeshStandardMaterial({ map: a.c, normalMap: a.n, roughnessMap: a.r, roughness: 1 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { pC: { value: b.c }, pN: { value: b.n }, dC: { value: g.c }, dN: { value: g.n }, uWet: WET.wet, uWT: WET.time, uHo: WET.house, uHp: WET.paint, uHx: WET.left, uFa: WET.far, uLa: WET.lamp, uPa: WET.pane });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float dmg; varying float vD; varying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=dmg; vW=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D pC,pN,dC,dN; uniform float uWet,uWT,uPa,uHx[${HOUSES}]; uniform vec4 uHo[${HOUSES}]; uniform vec3 uHp[${HOUSES}],uFa; uniform vec2 uLa[${POSTS}]; varying float vD; varying vec2 vW; float gK,gP,gW,gU;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
/* the rings of the drops in a puddle */
vec2 rings(vec2 p){ vec2 g=vec2(0.); for(int i=0;i<2;i++){ vec2 q=p*(1.3+.7*float(i))+float(i)*5.3,c=floor(q); float r=h2(c),k=fract(uWT*1.3+r); vec2 d=fract(q)-.5-(vec2(h2(c+3.1),h2(c+5.7))-.5)*.5; float l=length(d),e=l-k*.5; g+=d/(l+.001)*sin(e*44.)*exp(-abs(e)*18.)*(1.-k); } return g; }
/* what stands across the street, the way a wet road shows it: the houses with their lit windows, the city in the gaps between them, and nothing (a = 0) where the sky begins. p: metres along the fronts and up. s: how soft */
vec4 mirrored(vec2 p,float s){ vec4 o=vec4(uFa,1.-smoothstep(16.,30.,p.y)); for(int i=0;i<${HOUSES};i++){ vec4 h=uHo[i]; float a=smoothstep(-s,s,p.x-h.x)*smoothstep(-s,s,h.y-p.x)*smoothstep(-2.*s,2.*s,h.z-p.y); if(a<.004) continue;
 vec2 q=vec2(p.x-uHx[i],p.y)/3.,c=floor(q),f=abs(fract(q)-.5); float r=h2(c+float(i)*7.3); vec3 w=mix(vec3(1.,.58,.25),vec3(.7,.85,1.),step(.72,h2(c+31.7)))*step(r+.001,h.w)*smoothstep(.5,.5-.28*(1.+s*.5),f.x)*smoothstep(.5,.5-.28*(1.+s*.5),f.y); o=mix(o,vec4(uHp[i]*(.75+.5*vn(p*vec2(1.3,.6)))+w*uPa,1.),a); } return o; }`)
      .replace('#include <map_fragment>', `gP=step(vW.y,${KERB.toFixed(2)})+step(19.0,vW.y); float nn=vn(vW*2.3)*.6+vn(vW*7.)*.4; gK=smoothstep(.30,.42,vD+(nn-.5)*.35);
vec3 A=texture2D(map,vW*.22).rgb*.85*(.8+.35*vn(vW*.35)); float worn=smoothstep(.25,.6,vn(vW*3.1)*.6+vn(vW*11.)*.5);
float dash=step(abs(vW.y-8.9),.07)*step(fract(vW.x/6.),.5), edge=step(abs(vW.y-.1),.06)+step(abs(vW.y-17.7),.06); A=mix(A,vec3(.72,.7,.62),clamp(dash+edge,0.,1.)*worn*.8);
A*=1.-.25*smoothstep(.45,.8,vn(vW*vec2(.18,.9)));
vec3 P=texture2D(pC,vW*.21).rgb; P=vec3(dot(P,vec3(.33)))*vec3(1.02,.97,.9)*.78; vec2 sl=abs(fract(vW/vec2(1.5,1.27))-.5); P*=1.-.5*smoothstep(.485,.496,max(sl.x,sl.y)); P*=.86+.28*h2(floor(vW/vec2(1.5,1.27))); float kb=step(abs(vW.y-(${KERB.toFixed(2)}-.17)),.17); P=mix(P,vec3(.5,.48,.45),kb);
vec3 G=texture2D(dC,vW*.33).rgb*mix(vec3(.6,.52,.46),vec3(.26,.225,.2),smoothstep(.55,1.,vD)); vec3 col=mix(A,P,gP); float lip=smoothstep(.12,.36,vD+(nn-.5)*.35)*(1.-gK); col*=1.-.55*lip; diffuseColor.rgb*=mix(col,G,gK);
/* rain: everything darker, torn ground less so, and puddles that lie along the road */
gW=0.; gU=0.; if(uWet>0.){ gW=uWet*(1.-.7*gK); gU=gW*smoothstep(.5,.62,vn(vW*vec2(.15,.34)+7.)*.64+vn(vW*.86)*.36)*(1.-.75*gP); diffuseColor.rgb*=1.-gW*(.42+.33*gU); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(texture2D(roughnessMap,vW*.22).g*.9,.92,gP),1.,gK);')
      .replace('#include <lights_physical_fragment>', 'if(gW>0.) roughnessFactor=mix(roughnessFactor,mix(.34,.05,gU),gW); /* after the wear of the look library, or it would roughen the puddles */\n#include <lights_physical_fragment>\nif(gW>0.) material.specularColor=mix(material.specularColor,vec3(mix(.11,.34,gU)),gW);')
      /* the look library knows only the sky, but from here a wet road mostly has the houses in it: follow the way of the light to the front of the street (z -5) and to the row of lamps (z -1.9) */
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
if(gW>0.){ vec3 rv=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix); float dz=max(.04,-rv.z),k=(vW.y+5.)/dz,j=(vW.y+1.9)/dz; vec4 m=mirrored(vec2(vW.x+k*rv.x,k*rv.y),mix(1.,.22,gU)); vec3 seen=mix(radiance,m.rgb,m.a);
 if(j>0.) for(int i=0;i<${POSTS};i++){ vec2 d=vec2(vW.x+j*rv.x-uLa[i].x,j*rv.y-5.1); seen+=vec3(1.,.56,.22)*uLa[i].y*exp(-d.x*d.x*mix(1.6,6.,gU)-d.y*d.y*mix(.1,.35,gU)); }
 radiance=mix(radiance,seen,gW); }`)
      .replace('#include <normal_fragment_maps>', `{ vec3 t=mix(mix(texture2D(normalMap,vW*.22).xyz,texture2D(pN,vW*.3).xyz,gP),texture2D(dN,vW*.33).xyz,gK)*2.-1.; t.xy*=mix(.8,1.6,gK); if(gW>0.){ t.xy*=1.-.5*gW-.48*gU; if(gU>.02) t.xy+=gU*.2*rings(vW); } vec3 X=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),Zz=normalize((viewMatrix*vec4(0.,0.,-1.,0.)).xyz); normal=normalize(normal*t.z+X*t.x+Zz*t.y); }`) };
  const me = new THREE.Mesh(geo, m); me.receiveShadow = true; me.castShadow = false; me.renderOrder = 3; /* last, under everything */ S.add(me);
  /* The street runs on past both ends of the sheet, and the pavement on this side runs on under the camera. Nothing is dug up out there, so plain strips with the same paint are enough. Without them the collapse film and very wide screens look straight into the sky. */
  const far = new THREE.PlaneGeometry(1, 1, 3, NZ + 1), q = far.attributes.position, X = [-400, X0, X1, 400], ix = [];
  for (let i = 0; i < q.count; i++) { const j = i >> 2, z = j > NZ ? 120 : p.getZ(j * W); q.setXYZ(i, X[i & 3], base(z), z) }
  for (let j = 0; j <= NZ; j++) for (const c of j < NZ ? [0, 2] : [0, 1, 2]) { const k = j * 4 + c; ix.push(k, k + 4, k + 1, k + 4, k + 5, k + 1) }
  far.setIndex(ix); far.setAttribute('dmg', new THREE.BufferAttribute(new Float32Array(q.count), 1)); far.computeVertexNormals();
  const ends = new THREE.Mesh(far, m); ends.receiveShadow = true; ends.renderOrder = 3; S.add(ends); return me }
export function crater(x, z, r, depth) {
  const p = geo.attributes.position, R = r * 1.75, i0 = Math.max(0, ((x - R - X0) / ST) | 0), i1 = Math.min(NX, Math.ceil((x + R - X0) / ST)), j0 = Math.max(0, ((z - R - Z0) / ST) | 0), j1 = Math.min(NZ, Math.ceil((z + R - Z0) / ST)), ph = rnd(0, 6.28);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * W + i, dx = X0 + i * ST - x, dz = Z0 + j * ST - z, a = Math.atan2(dz, dx), rr = r * (1 + 0.13 * Math.sin(a * 3 + ph) + 0.09 * Math.sin(a * 7 + ph * 2)), d = Math.hypot(dx, dz) / rr; if (d > 1.75) continue;
    const bowl = d < 1 ? -depth * (1 - d * d) ** 0.8 : 0, rim = depth * 0.3 * Math.exp(-((d - 1.08) ** 2) / 0.03); H[k] = Math.max(-3.2, H[k] + bowl + rim * (1 - Math.min(1, D[k])) + (d < 1.2 ? rnd(-0.07, 0.07) * depth : 0));
    D[k] = Math.min(1.1, Math.max(D[k], d < 1 ? 1.05 - d * 0.6 : Math.max(0, 0.45 * (1.5 - d) / 0.5))); p.setY(k, H[k]) }
  p.needsUpdate = true; geo.attributes.dmg.needsUpdate = true;
  const n = geo.attributes.normal; for (let j = Math.max(1, j0 - 1); j <= Math.min(NZ - 1, j1 + 1); j++) for (let i = Math.max(1, i0 - 1); i <= Math.min(NX - 1, i1 + 1); i++) { const k = j * W + i, nx = H[k - 1] - H[k + 1], nz = H[k - W] - H[k + W], l = Math.hypot(nx, 2 * ST, nz); n.setXYZ(k, nx / l, 2 * ST / l, nz / l) } n.needsUpdate = true }
/* rubble heap under a falling building: grows to height h over the footprint */
const NZE = new Float32Array(W * (NZ + 1)).map(() => Math.random());
export function mound(x0, x1, z0, z1, h) { const p = geo.attributes.position, i0 = Math.max(1, ((x0 - 3 - X0) / ST) | 0), i1 = Math.min(NX - 1, ((x1 + 3 - X0) / ST) | 0), j0 = Math.max(1, ((z0 - Z0) / ST) | 0), j1 = Math.min(NZ - 1, ((z1 + 3 - Z0) / ST) | 0), n = geo.attributes.normal;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * W + i, x = X0 + i * ST, z = Z0 + j * ST, e = Math.min(x - x0 + 3, x1 + 3 - x, z1 + 3 - z) / 5; if (e <= 0) continue; const y = h * Math.min(1, e) ** 1.3 * (0.75 + 0.3 * Math.sin(x * 0.9 + 1) * Math.cos(z * 0.7) + 0.32 * NZE[k]); if (y > H[k]) { H[k] = y; D[k] = Math.max(D[k], Math.min(0.75, y)); p.setY(k, y) } }
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * W + i, nx = H[k - 1] - H[k + 1], nz = H[k - W] - H[k + W], l = Math.hypot(nx, 2 * ST, nz); n.setXYZ(k, nx / l, 2 * ST / l, nz / l) } p.needsUpdate = n.needsUpdate = geo.attributes.dmg.needsUpdate = true }

export function resetGround() { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { H[i] = base(p.getZ(i)); p.setY(i, H[i]); D[i] = 0 } geo.computeVertexNormals(); p.needsUpdate = geo.attributes.dmg.needsUpdate = geo.attributes.normal.needsUpdate = true }
