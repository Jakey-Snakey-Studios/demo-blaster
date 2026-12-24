import * as THREE from '../lib/three.module.min.js';
export { THREE };
export const TOUCH = false, LITE = false;
export const rnd = (a, b) => a + Math.random() * (b - a);
export const S = new THREE.Scene();
export const cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.3, 900);
export const CLOCK = { t: 0, real: 0 }, FR = { k: 1 }, HS = { t: 0, at: -9 }, SH = { k: 0 };
export function hitStop(t) { if (CLOCK.real - HS.at < 0.5) return; HS.at = CLOCK.real; HS.t = Math.min(0.08, t) }
export function shake(k) { SH.k = Math.min(1, SH.k + k * 0.55) }
const TL = new THREE.TextureLoader();
export function tex(p, srgb = false, rep = true) { const t = TL.load(p); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t }
export const fxTex = p => tex(p, true, false);
export const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t })();
/* fire and muzzle glow: bright in the middle with a long, even fade, so it reads as light in the air and not as a disc */
export const haloTex = (() => { if (/[?&]light=0/.test(location.search)) return glowTex; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 24; i++) { const r = i / 24, w = 1 - r * r; g.addColorStop(r, `rgba(255,255,255,${(w * w / (1 + 3 * r * r)).toFixed(4)})`) } x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t })();
