/* Plays whole Rampage Runs without a graphics card.   node tools/qa/runplay.mjs <skill 0 to 1> <runs>   (runs.mjs starts several of these)
   Three players: wild (0, shoots anything), casual (0.5, half the shots make sense), good (1, cracks the big ones, then pushes from the end). Nobody uses the free shells, and fires and the crane are left out, so real runs last a little longer. Stops after 55 s. */
import fs from 'node:fs'; import { register } from 'node:module';
globalThis.location ??= { search: '' }; const ctx = new Proxy({}, { get: () => () => ({ addColorStop() { } }) }), el = () => ({ getContext: () => ctx, style: {}, addEventListener() { }, removeEventListener() { }, set src(v) { } });
globalThis.document = { createElement: el, createElementNS: el, addEventListener() { } }; globalThis.window = globalThis; globalThis.self = globalThis; globalThis.addEventListener ??= () => { };
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return n(s==='three'?${JSON.stringify(new URL('../../lib/three.module.min.js', import.meta.url).href)}:s,c)} export async function load(u,c,n){return n(u,{...c,format:u.startsWith('file:')&&u.endsWith('.js')?'module':c.format})}`));
const { THREE } = await import('../../src/core.js'), B = await import('../../src/building.js'), F = await import('../../src/fx.js'), T = await import('../../src/tower.js'), { stepWreck } = await import('../../src/wreck.js'), { CHAINS, place } = await import('../../src/sites.js'), RN = await import('../../src/run.js'), g = await import('../../src/ground.js');
g.buildGround(); for (const k of ['boom', 'fire', 'smoke', 'puff', 'flashS', 'glow', 'lines', 'beams', 'ebolts', 'pbeam', 'chunks', 'scorch', 'rings', 'blobs']) F.FX[k] = { add() { }, step() { }, clear() { } };
const J = f => JSON.parse(fs.readFileSync(new URL('../../assets/' + f, import.meta.url))); B.bareModules({ ...J('apartment.json'), ...J('factory.json') });
const V = (x, y, z) => new THREE.Vector3(x, y, z), eye = V(0, 13, 52); Object.assign(B.RULE, { chain: true, chip: 3, dead: 4 });
const busy = () => B.falling() > 0 || B.BLD.some(b => b.going && !b.down);
function play(D, bank, skill) {
  B.clearBuildings(); T.clearTowers(); F.clearPops(); g.resetGround(); for (const b of place(D.s[0].row)) B.addBuilding({ z: -5, nz: 3, ...b }); B.indexBare(); T.raiseTowers();
  let run = 0, best = 0, bill = 0, idle = 0, shells = bank; B.ON.creak = B.ON.fall = B.ON.hold = () => { }; B.ON.down = b => { best = Math.max(best, ++run); bill += b.nx * b.fl * 8e4 * run };
  B.ON.topple = (P, n, x, y) => { for (let i = 0; i < 3; i++) F.later(i * .1, () => B.blastBays(V(x + P.tip * 1.2, Math.max(2, y * (.92 - i * .25)), n.z - .6), 3, V(0, 0, 1), 1.1, 2)) };
  const sim = s => { for (let t = 0; t < s; t += 1 / 30) { B.stepBuildings(1 / 30); T.stepTowers(1 / 30, g.groundY, () => -4, () => { }, stepWreck); F.stepFX(1 / 30); if (busy()) idle = 0; else if ((idle += 1 / 30) > .6) run = 0 } };
  while (shells > 0) {
    const up = B.BLD.filter(b => !b.down).sort((a, b) => a.x - b.x); if (!up.length) break; let b, side;
    if (Math.random() < skill) { const big = up.find(b => !B.loose(b) && (B.RULE.power || 1) < B.need(b)); b = big && shells > 1 ? big : up[0]; side = 1 } else { b = up[Math.random() * up.length | 0]; side = Math.random() < .5 ? -1 : 1 }
    shells--; const mid = b.x + b.nx * 1.5;
    if (b.kind === 'tower') B.crack(b, mid + side * 2);
    else { let h = null; for (const [q, y] of [[1.1, 2], [1.1, 3.2], [0.8, 2], [0.9, 4.6], [0.5, 2.4], [0.2, 3]]) { h = B.rayBays(eye, V(mid + side * b.nx * q, y, b.z).sub(eye).normalize()); if (h && h.o.b === b) break } if (h) { B.blastBays(h.p, 2, V(0, .1, 1)); B.blastBays(V(h.p.x, h.p.y, h.p.z - .4), 3.1, V(0, .1, 1), 1.35, 1.5); if (h.p.y < B.LOW) { B.crack(h.o.b, h.p.x); if (B.RULE.wide) B.shiver(h.o.b) } } }
    sim(1.2); for (let q = 0; q < 40 && busy(); q++) sim(1); sim(.7);
  }
  return { flat: B.BLD.every(b => b.down), left: shells, bill, best };
}
const [skill, n] = process.argv.slice(2).map(Number), out = [], T0 = Date.now();
for (let i = 0; i < n && Date.now() - T0 < 42000; i++) {
  const R = RN.newRun(), banks = []; let why = '';
  while (R.k < 18) {
    RN.rules(B.RULE, R); banks.push(R.bank); const D = CHAINS[RN.street(R)], r = play(D, R.bank, skill);
    if (!r.flat) { R.total += RN.pay(R, r.bill); why = D.name; break }
    RN.onward(R, r.left, r.bill, r.best); const o = RN.offer(R), u = skill > .8 ? o.find(u => u.id === 'blast') || o.find(u => u.id === 'shells') || o[0] : o[Math.random() * o.length | 0]; RN.take(R, u.id);
  }
  out.push([R.k, Math.round(R.total / 1e6), why, banks.join('-')]);
}
console.log(JSON.stringify(out)); process.exit(0);
