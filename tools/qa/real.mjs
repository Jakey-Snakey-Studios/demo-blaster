/* The real main.js with a pretend page and no graphics: the pointer moves, the trigger is pulled, frames are stepped by hand (HZ=144 for a fast screen, DIFF=easy for the other difficulty).
   Import it from a test: start(street), shot(at(building, side, height)), run(seconds, until), page(). tools/qa/long.mjs is an example. GAME=folder plays another copy of the game. */
import fs from 'node:fs'; import { registerHooks } from 'node:module'; import { pathToFileURL } from 'node:url';
const ROOT = process.env.GAME ? pathToFileURL(process.env.GAME.replace(/[\\/]*$/, '') + '/') : new URL('../../', import.meta.url), three = new URL('lib/three.module.min.js', ROOT).href;
const STUB = {
  'lib/jss-look.js': `export const createLook = () => ({ comp: { setPixelRatio() { }, setSize() { }, render() { globalThis.__render?.() }, renderTarget1: null }, bloom: {} })`,
  'lib/jsm/loaders/GLTFLoader.js': `export class GLTFLoader { setMeshoptDecoder() { return this } setDRACOLoader() { return this } }`,
  'lib/jsm/loaders/DRACOLoader.js': `export class DRACOLoader { setDecoderPath() { return this } }`,
  'lib/jsm/loaders/RGBELoader.js': `export class RGBELoader { loadAsync() { return Promise.reject(new Error('none')) } }`,
  'lib/jsm/libs/meshopt_decoder.module.js': `export const MeshoptDecoder = {}` };
const once = (s, a, b) => { if (!s.includes(a)) throw new Error('patch not found: ' + a.slice(0, 60)); return s.replace(a, () => b) };
const BOOT = `globalThis.__boot = info => { S.environment = S.background = null; S.fog = new THREE.Fog(0xb98f78, 60, 260); sun = new THREE.DirectionalLight(); setGround(groundY); setDebrisGround(groundY); buildGround(); bareModules(info);
  for (const k of ['boom', 'fire', 'smoke', 'puff', 'flashS', 'glow', 'lines', 'beams', 'ebolts', 'pbeam', 'chunks', 'scorch', 'rings', 'blobs']) FX[k] = { add() { }, step() { }, clear() { } };
  const box = (w, h, d) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial())); return g };
  KIT.cars = [box(1.9, 1.5, 4.7), box(1.9, 1.7, 4.7), box(1.9, 1.7, 4.9)]; KIT.props = [box(0.4, 5.6, 0.4), box(0.8, 1.4, 0.5), box(0.6, 0.7, 0.6), box(2, 0.95, 0.5)]; KIT.hydrant = box(0.4, 0.95, 0.4); KIT.bin = box(0.6, 1, 0.6); KIT.aircon = box(1.5, 1.7, 1.5); KIT.planter = box(1.2, 0.75, 0.6); KIT.tank = box(3, 4.6, 3); KIT.bus = box(10.4, 2.7, 2.4); KIT.rooms = [[box(1.2, 0.8, 0.6), 0.8], [box(0.7, 1, 0.7), 1], [box(1, 1, 1), 1], [box(0.4, 0.75, 0.4), 0.75]];
  setOnOpen(furnish); buildArm(new THREE.Group()); site(0); show('title'); last = performance.now() };
globalThis.__in = { frame, get mode() { return mode }, home, again, M, G, CH, RULE, TAGS, burningDown, stepMarks, CINE, hitWorld, rayChain, get DIFF() { return DIFF }, get JOB() { return JOB }, get RUN() { return RUN }, get LONG() { return typeof LONG === 'undefined' ? null : LONG }, longStart: typeof longStart === 'undefined' ? null : longStart, saveLong: typeof saveLong === 'undefined' ? null : saveLong, bill };`;
const patch = { 'src/main.js': s => { s = once(s, 'init().catch(loadFailed);', BOOT); s = once(s, 'finishBuildings(); raiseTowers();', 'indexBare(); raiseTowers();'); s = once(s, `choice('diff', 'normal'`, `choice('diff', globalThis.__diff || 'normal'`); return `import { bareModules, indexBare } from './building.js';\n` + s },
  'src/audio.js': s => once(s, 'export function startAudio() {', 'export function startAudio() { return;') };
registerHooks({
  resolve(s, c, next) { return s === 'three' ? { url: three, shortCircuit: true } : next(s, c) },
  load(u, c, next) { const p = u.split('?')[0]; for (const k in STUB) if (p.endsWith('/' + k)) return { format: 'module', source: STUB[k], shortCircuit: true };
    if (p === three && !u.includes('?real')) return { format: 'module', shortCircuit: true, source: `export * from '${three}?real'; export class WebGLRenderer { constructor() { this.shadowMap = {}; this.domElement = { width: 1280, height: 720 } } setPixelRatio() { } getPixelRatio() { return 1 } setSize() { } initTexture() { } setRenderTarget() { } }` };
    if (p.startsWith('file:') && p.endsWith('.js')) { let s = fs.readFileSync(new URL(p), 'utf8'); for (const k in patch) if (p.endsWith('/' + k)) s = patch[k](s); return { format: 'module', source: s, shortCircuit: true } }
    return next(u, c) } });
/* ---- a page that is not there ---- */
const ctx = new Proxy({}, { get: (t, k) => t[k] ?? (() => ({ addColorStop() { }, data: new Uint8ClampedArray(4) })), set: (t, k, v) => (t[k] = v, true) });
const list = () => new Proxy([], { get(t, k) { if (k === Symbol.iterator) return function* () { }; if (typeof k === 'string' && /^-?\d+$/.test(k)) return +k < 0 ? undefined : t[k] ??= new El(); if (k === 'length') return 0; return Reflect.get(t, k) } });
export class El { constructor(id = '') { this.id = id; this.style = new Proxy({ setProperty() { } }, { get: (t, k) => t[k] ?? '', set: (t, k, v) => (t[k] = v, true) }); this.cls = new Set(); const me = this; this.classList = { add: (...a) => a.forEach(c => me.cls.add(c)), remove: (...a) => a.forEach(c => me.cls.delete(c)), toggle(c, on) { on ??= !me.cls.has(c); me.cls[on ? 'add' : 'delete'](c); return on }, contains: c => me.cls.has(c) }; this.dataset = {}; this.children = list(); this.hidden = true; this.textContent = ''; this.innerHTML = ''; this.L = {} }
  addEventListener(t, f) { (this.L[t] ??= []).push(f) } click() { for (const f of this.L.click || []) f({ target: this, clientX: 0, clientY: 0 }) } append() { } remove() { this.gone = true } blur() { } closest() { return null } contains() { return false } toggleAttribute() { } querySelector() { return new El() } querySelectorAll() { return [] } getContext() { return ctx } getClientRects() { return [] } setAttribute() { } removeEventListener() { }
  get firstChild() { return this.fc ??= new El() } get firstElementChild() { return this.fe ??= new El() } get offsetWidth() { return 1 } set className(v) { this.cls = new Set(String(v).split(' ').filter(Boolean)) } get className() { return [...this.cls].join(' ') } set src(v) { } }
const Q = {}, PAN = ['title', 'sites', 'streets', 'rungo', 'pick', 'done', 'brief', 'pause', 'news', 'set', 'creds', 'jobs', 'longgo']; export const $ = q => Q[q] ??= new El(q.replace('#', '')); const quits = [new El('quit')]; const def = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
def('document', { body: new El('body'), documentElement: new El('html'), activeElement: null, hidden: false, createElement: () => new El(), createElementNS: () => new El(), addEventListener() { }, querySelector: $, querySelectorAll: q => q === '.panel' ? PAN.map(i => $('#' + i)) : q === '.quit' ? quits : [], elementFromPoint: () => null });
let NOW = 1000; def('performance', { now: () => NOW }); def('window', globalThis); def('self', globalThis); def('location', { search: '', reload() { } }); const EV = {}; def('addEventListener', (t, f) => { (EV[t] ??= []).push(f) }); def('matchMedia', () => ({ matches: false })); def('innerWidth', 1280); def('innerHeight', 720); def('devicePixelRatio', 1); def('getComputedStyle', () => ({ fontSize: '16px' })); def('requestAnimationFrame', () => 0); def('PerformanceObserver', class { observe() { } disconnect() { } });
const LS = {}; def('localStorage', { getItem: k => LS[k] ?? null, setItem(k, v) { LS[k] = String(v) } }); export const saved = LS; if (process.env.DIFF) globalThis.__diff = process.env.DIFF;
export const press = key => { for (const f of EV.keydown || []) f({ key }) };
export const core = await import(new URL('src/core.js', ROOT).href), B = await import(new URL('src/building.js', ROOT).href), Z = await import(new URL('src/blaze.js', ROOT).href), FXM = await import(new URL('src/fx.js', ROOT).href), SITES = await import(new URL('src/sites.js', ROOT).href); await import(new URL('src/main.js', ROOT).href);
const J = f => JSON.parse(fs.readFileSync(new URL('assets/' + f, ROOT))); const { cam, THREE } = core; globalThis.__render = () => cam.updateMatrixWorld(true); globalThis.__boot({ ...J('apartment.json'), ...J('factory.json') });
export const I = globalThis.__in, C = globalThis.__cd, V = (x, y, z) => new THREE.Vector3(x, y, z), quit = () => quits[0].click();
const HZ = +(process.env.HZ || 60); export let T = 0; export const LOG = []; const id = b => B.BLD.indexOf(b), note = s => LOG.push(T.toFixed(1) + ' ' + s);
for (const [k, f] of [['fall', P => id(P.b) + (P.f0 ? '^' + P.f0 : P.tip > 0 ? '>' : P.tip < 0 ? '<' : 'v')], ['down', b => id(b) + ' down' + (b.keep ? ' LOST' : '') + ' x' + (I.CH.n + (b.keep ? 0 : 1)) + (b.plumb ? ' plumb' : '') + (b.burnt ? ' burnt' : '')], ['hold', b => id(b) + ' held'], ['burn', b => id(b) + ' lit']]) { const was = B.ON[k]; B.ON[k] = (...a) => { note(f(...a)); return was(...a) } }
/* step: frames at 60 a second, until cond() or s seconds */
export function run(s, cond) { const t1 = T + s; while (T < t1) { NOW += 1000 / HZ; T += 1 / HZ; I.frame(NOW); if (cond?.()) return true } return false }
export const start = n => { C.brief(SITES.JOBS.length + n); C.show(''); T = 0; LOG.length = 0; run(0.6) };
/* the pointer on a point of the street, corrected for the lean of the view as a player's eye would */
export function aimAt(p) { for (let i = 0; i < 3; i++) { const q = p.clone().project(cam); I.M.x = q.x; I.M.y = q.y; run(i ? 0.12 : 0.25) } const q = p.clone().project(cam); I.M.x = q.x; I.M.y = q.y }
export const at = (i, side, y) => { const b = B.BLD[i]; return V(b.x + b.nx * 1.5 + side * b.nx * 1.2, y, b.z) };
export function shot(p, quick) { if (quick) { const q = p.clone().project(cam); I.M.x = q.x; I.M.y = q.y } else aimAt(p); const n = I.G.shots; I.M.q = true; run(0.7, () => !I.M.q); run(0.03); return I.G.shots - n }
export const marks = () => I.TAGS.filter(t => t.mark && t.s).map(t => id(t.b) + ':' + t.s).join(', ');
export const done = () => !$('#done').hidden, page = () => done() ? $('#rt').textContent + ' | stars ' + ($('#rs').innerHTML.match(/class="on"/g) || []).length + ' | ' + $('#rn').innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') : '(still playing)';
export const pops = () => FXM;
