/* Chain Reaction without a graphics card. Set STREET to the street number, counted from 0.
   node tools/qa/chain.mjs plan 2R,3R,0R [rounds]   |   random [rounds]   |   search [part/parts]
   A + between two shells fires the second while the first one is still falling (0.75 s later, free in the game): 2L+4R,5R
   HZ=144 steps it like a fast screen (30 when left out), LOOSE=1 lets the aim wander like a hand does. tally instead of plan prints one line for all rounds, SECS=50 stops it after that long.
   search tries every sensible opening (crack any set of big ones, then push any one building either way) and prints what each one brings down. The crane is not in here: check crane streets with chainplay.mjs. */
import fs from 'node:fs'; import { register } from 'node:module';
globalThis.location ??= { search: '' }; const ctx = new Proxy({}, { get: () => () => ({ addColorStop() { } }) }), el = () => ({ getContext: () => ctx, style: {}, addEventListener() { }, removeEventListener() { }, set src(v) { } });
globalThis.document = { createElement: el, createElementNS: el, addEventListener() { } }; globalThis.window = globalThis; globalThis.self = globalThis; globalThis.addEventListener ??= () => { };
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return n(s==='three'?${JSON.stringify(new URL('../../lib/three.module.min.js', import.meta.url).href)}:s,c)} export async function load(u,c,n){return n(u,{...c,format:u.startsWith('file:')&&u.endsWith('.js')?'module':c.format})}`));
const { THREE } = await import('../../src/core.js'), B = await import('../../src/building.js'), F = await import('../../src/fx.js'), T = await import('../../src/tower.js'), { stepWreck } = await import('../../src/wreck.js'), { CHAINS, DRAFTS, place } = await import('../../src/sites.js'), g = await import('../../src/ground.js');
g.buildGround(); for (const k of ['boom', 'fire', 'smoke', 'puff', 'flashS', 'glow', 'lines', 'beams', 'ebolts', 'pbeam', 'chunks', 'scorch', 'rings', 'blobs']) F.FX[k] = { add() { }, step() { }, clear() { } };
const J = f => JSON.parse(fs.readFileSync(new URL('../../assets/' + f, import.meta.url))); B.bareModules({ ...J('apartment.json'), ...J('factory.json') });
let DT = 1 / (+process.env.HZ || 30); const LOOSE = !!process.env.LOOSE, stray = m => LOOSE ? (Math.random() * 2 - 1) * m : 0;
const V = (x, y, z) => new THREE.Vector3(x, y, z), eye = V(0, 13, 52); let D = [...CHAINS, ...DRAFTS][+process.env.STREET || 0] /* 12 and up: the drafts */; Object.assign(B.RULE, { chain: true, chip: 3, dead: 4, straight: !!D.straight, fuse: !!D.fuse });
/* one round: L is a list like ['2R', '0L'], or null for wild shooting */
function round(L) {
  B.clearBuildings(); T.clearTowers(); F.clearPops(); g.resetGround(); for (const b of place(D.s[0].row)) B.addBuilding({ z: -5, nz: 3, ...b }); B.indexBare(); T.raiseTowers();
  const log = [], id = b => B.BLD.indexOf(b); let run = 0, best = 0, bill = 0, idle = 0, shells = D.shells, k = 0;
  B.ON.creak = () => { }; B.ON.fall = P => log.push(id(P.b) + (P.f0 ? '^' : P.tip > 0 ? '>' : P.tip < 0 ? '<' : 'v')); B.ON.hold = b => log.push(id(b) + '#');
  B.ON.down = b => { if (b.keep) { log.push('LOST' + id(b)); return } if (b.kind === 'tower') log.push(id(b) + 'W'); best = Math.max(best, ++run); bill += b.nx * b.fl * 8e4 * run * (b.plumb ? 3 : 1) };
  B.ON.topple = (P, n, x, y) => { for (let i = 0; i < 3; i++) F.later(i * .1, () => B.blastBays(V(x + P.tip * 1.2, Math.max(2, y * (.92 - i * .25)), n.z - .6), 3, V(0, 0, 1), 1.1, 2)) };
  const busy = () => B.falling() > 0 || B.BLD.some(b => b.going && !b.down);
  const sim = s => { for (let t = 0; t < s; t += DT) { B.stepBuildings(DT); T.stepTowers(DT, g.groundY, () => -4, () => { }, stepWreck); F.stepFX(DT); if (busy()) idle = 0; else if ((idle += DT) > .6) run = 0 } };
  /* 3F sets building 3 on fire and goes on at once, W waits until something falls, so 3F,W,+1L is a free shell while 3 comes down */
  B.ON.burn = b => log.push(id(b) + '~');
  while (shells > 0 || L?.[k]?.startsWith('+') || L?.[k] === 'W') {
    if (L?.[k] === 'W') { k++; for (let q = 0; q < 60 && !busy(); q++) sim(0.2); if (!L[k]?.startsWith('+')) { for (let q = 0; q < 40 && busy(); q++) sim(0.5); sim(1) } continue }
    if (L?.[k]?.endsWith('F')) { const free = L[k].startsWith('+') && busy(), b = B.BLD[parseInt(L[k++].replace('+', ''))]; if (b.down) continue; if (!free) { if (shells < 1) break; shells-- } const p = V(b.x + b.nx * 1.5, Math.min(b.fl * 3 - 1.5, 11), b.z); B.blastBays(p, 2, V(0, .1, 1)); B.blastBays(p, 3.1, V(0, .1, 1), 1.35, 1.5); if (free || !B.kindle(b, p)) log.push(free ? '(a free shell lights nothing)' : '(does not burn)'); sim(0.6); continue }
    if (B.BLD.some(b => b.keep && (b.down || b.going))) break; const up = B.BLD.filter(b => !b.down && !b.keep); if (!up.length) break; let b, side, free = false;
    if (!L) { b = up[Math.random() * up.length | 0]; side = Math.random() < .5 ? -1 : 1 } else { if (k >= L.length) break; const s = L[k++]; free = s.startsWith('+'); b = B.BLD[parseInt(s.replace('+', ''))]; side = s.endsWith('R') ? 1 : -1; if (b.down) continue; if (free && !busy()) log.push('(not free)'), free = false }
    if (!free) shells--; const mid = b.x + b.nx * 1.5;
    if (b.kind === 'tower') B.crack(b, mid + side * 2);
    else { const x = mid + side * b.nx * (L ? 1 : Math.random()) * 1.2 + (L ? stray(0.3 * b.nx) : 0), y = L ? 2.4 + stray(1.2) : 1 + Math.random() * 6, p0 = V(x, y, b.z), far = p0.distanceTo(eye); /* a wall already shot open still counts as that building, as in the game */ let h = B.rayBays(eye, p0.clone().sub(eye).normalize()); if (!h || h.t > far + 0.8) h = { t: far, p: p0, o: { b } }; if (h) { B.blastBays(h.p, 2, V(0, .1, 1)); B.blastBays(V(h.p.x, h.p.y, h.p.z - .4), 3.1, V(0, .1, 1), 1.35, 1.5); if (h.p.y < B.LOW) B.crack(h.o.b, h.p.x) } }
    if (L && L[k]?.startsWith('+')) { sim(0.75); continue } sim(1.2); log.push('|'); for (let q = 0; q < 40 && busy(); q++) sim(1); sim(1)
  }
  for (let q = 0; q < 60 && (B.burningDown() || busy()); q++) sim(0.5);
  const lost = B.BLD.some(b => b.keep && (b.down || b.going)), goals = B.BLD.filter(b => !b.keep), down = goals.filter(b => b.down).length, flat = !lost && down === goals.length; if (flat) bill += shells * 5e6;
  return { down, of: goals.length, lost, flat, best, shells, bill: +(bill / 1e6).toFixed(1), air: B.hanging(9).length, who: B.hanging(9).slice(0, 4).map(h => h.join('/')).join(' '), log: log.join(' ') }
}
const [mode = 'random', a = '', n = '3'] = process.argv.slice(2);
if (mode === 'plan') for (let i = 0; i < +n; i++) { const r = round(a.replaceAll('+', ',+').split(',')); console.log(`${a}: ${r.lost ? 'LOST' : r.flat ? 'FLAT' : r.down + ' of ' + r.of}, $${r.bill}M, chain ${r.best}, left ${r.shells}, air ${r.air}${r.air ? ` (${r.who})` : ''} | ${r.log}`) }
/* streets from streetmaker.mjs: prove IN.jsonl OUT.jsonl part/parts. Each best opening is played twice at 60 and twice at 144 steps a second, with loose aim when LOOSE=1. "bad" says what went wrong; run it again to go on where it stopped */
if (mode === 'prove') {
  const { rowOf } = await import('../../src/sites.js'), [q, of] = (process.argv[5] || '0/1').split('/').map(Number), rd = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [], had = new Set(rd(n).map(s => s.t)), L = rd(a).filter((s, i) => i % of === q && !had.has(s.t)), t0 = Date.now(); let k = 0, ok = 0; Object.assign(B.RULE, { straight: true, fuse: false });
  for (const s of L) { if (Date.now() - t0 > 1e3 * (process.env.SECS || 50)) break; D = { s: [{ row: rowOf(s.t) }], shells: s.n }; let bad = ''; for (const hz of [60, 144, 60, 144]) { DT = 1 / hz; const r = round(s.plan.split(',')); if (!r.flat) { bad = (r.lost ? 'LOST ' : r.down + ' of ' + r.of + ' ') + r.log; break } } k++; if (!bad) ok++; fs.appendFileSync(n, JSON.stringify({ ...s, bad }) + '\n') }
  console.log(`part ${q}: ${k} streets played, ${ok} work every time, ${L.length - k} left`) }
if (mode === 'tally') { const t0 = Date.now(), T = {}; let k = 0, odd = ''; for (; k < +n && Date.now() - t0 < 1e3 * (process.env.SECS || 50); k++) { const r = round(a.replaceAll('+', ',+').split(',')), w = r.lost ? 'LOST' : r.flat ? 'FLAT' : r.down + ' of ' + r.of; T[w] = (T[w] || 0) + 1; if (w !== 'FLAT' && !odd) odd = `${w}: ${r.log}` } console.log(`street ${process.env.STREET || 0} ${a} at ${Math.round(1 / DT)} Hz${LOOSE ? ', loose aim' : ''}: ${k} rounds ${JSON.stringify(T)} ${odd}`) }
if (mode === 'random') { const R = [...Array(+(a || 10))].map(() => round(null)).sort((p, q) => p.bill - q.bill); console.log('random bills', R.map(r => r.bill).join(' '), '| flat', R.filter(r => r.flat).length, 'of', R.length, '| chains', R.map(r => r.best).join(' ')) }
if (mode === 'search') {
  round([]); const N = B.BLD.length, big = B.BLD.map((b, i) => !b.keep && B.need(b) > 1 ? i : -1).filter(i => i >= 0), all = [];
  for (let m = 0; m < 1 << big.length; m++) { const c = big.filter((_, i) => m >> i & 1); if (c.length + 1 > D.shells) continue; for (let i = 0; i < N; i++) for (const s of ['L', 'R']) { if (B.BLD[i].keep || big.includes(i) && !c.includes(i)) continue; all.push([...c.map(q => q + s), i + s]) } }
  const [q, of] = (a || '0/1').split('/').map(Number); all.forEach((L, i) => { if (i % of !== q) return; const r = round(L); console.log(`${r.bill}\t${r.lost ? 'LOST' : r.flat ? 'FLAT' : r.down + ' of ' + r.of}\t${L.join(',')}\tchain ${r.best}\t${r.log}`) })
}
process.exit(0);
