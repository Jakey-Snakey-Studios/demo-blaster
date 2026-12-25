/* Every way to play a Chain Reaction street, worked out with the rules alone (no physics), in a second: how many openings win, the best bill, and whether the usual habits still work.
   node tools/qa/streetmath.mjs [street from 0, or all]      confirm the winners with the real physics: STREET=n node tools/qa/chain.mjs plan 2L,4R
   A plan is a list of paid shells, each one fired when everything has settled. Free shells while things fall are not in here, so a player can always do a little better.
   REACH: the widest gap each building still crosses when it falls, in metres, measured with the real physics. */
import { CHAINS, DRAFTS, place } from '../../src/sites.js';
const SLIM = { 5: 6, 6: 8, 7: 9, 8: 12, 9: 13, 10: 15 }, BIG = { 4: 3, 5: 4, 6: 5, 7: 6, 8: 7 }, reach = b => b.skin === 'w' ? 23 : b.skin === 'h' ? 27 + (b.fl - 10) * 3 : (b.secs === 1 ? SLIM : BIG)[b.fl] ?? 5;
const need = b => b.need ? b.need : b.skin === 'w' || b.skin === 'h' || b.secs === 1 ? 1 : 2;
export function play(row, plan, straight) {
  const L = place(row).map(b => ({ ...b, r: reach(b), n: need(b), c: 0, side: 0, h: [0, 0], down: false })), log = []; let bill = 0, best = 0, used = 0;
  for (const [i, s] of plan) {
    const b = L[i]; if (b.down) return null; used++; b.c++; b.side += s * b.nx * 1.2; b.h[s < 0 ? 0 : 1]++; if (b.c < b.n) continue;
    /* cracked as often on the left as on the right: straight down, it touches nobody and pays three times */
    if (straight && b.n > 1 && b.h[0] && b.h[0] === b.h[1]) { b.down = true; best = Math.max(best, 1); bill += b.nx * Math.max(...[b.fl].flat()) * 8e4 * 3; log.push(i + 'v |'); continue }
    /* the chain that follows */
    let run = 0, at = i, dir = Math.sign(b.side) || 1;
    for (;;) {
      const f = L[at]; f.down = true; log.push(at + (dir > 0 ? '>' : '<')); run++; bill += f.keep ? 0 : f.nx * f.fl * 8e4 * run; best = Math.max(best, run);
      let j = at + dir; while (L[j]?.down) j += dir; const n = L[j]; if (!n) break;
      const gap = dir > 0 ? n.x - f.x - f.nx * 3 : f.x - n.x - n.nx * 3; if (gap > f.r) break;
      if (n.c >= n.n - 1) { at = j; continue }
      n.c++; n.side = -dir * 0.5; log.push(j + '#'); break }
    log.push('|'); if (L.some(b => b.keep && b.down)) return { lost: true, used, log: log.join(' ') } }
  const flat = L.every(b => b.down || b.keep); return { flat, used, best, down: L.filter(b => b.down).length, bill: +(bill / 1e6).toFixed(1), hits: L.filter(b => b.keep && b.c).length, log: log.join(' ') } }
/* all plans of up to n shells on buildings that are not to be kept */
export function* plans(row, n) { const I = row.map((b, i) => b.keep ? -1 : i).filter(i => i >= 0), rec = function* (p) { if (p.length) yield p; if (p.length < n) for (const i of I) for (const s of [-1, 1]) yield* rec([...p, [i, s]]) }; yield* rec([]) }
const txt = p => p.map(([i, s]) => i + (s > 0 ? 'R' : 'L')).join(',');
if (process.argv[1]?.endsWith('streetmath.mjs')) {
  const ALL = [...CHAINS, ...DRAFTS], a = process.argv[2] ?? 'all', list = a === 'all' ? ALL.map((_, i) => i) : a.split(',').map(Number);
  for (const k of list) {
    const D = ALL[k], row = D.s[0].row, N = Math.min(4, D.shells); let n = 0; const win = [];
    if (D.shells > N) console.log(`(it gives ${D.shells} shells and only plans of up to ${N} are tried here: no winner does not mean it cannot be won. chain.mjs plays a plan of any length)`);
    for (const p of plans(row, N)) { n++; const r = play(row, p, D.straight); if (r?.flat) win.push([p, r]) }
    const P0 = p => { const r = play(row, p, D.straight); return !r ? 'not possible' : r.lost ? 'LOSES IT' : r.flat ? 'wins' : r.down + ' down' }, big = row.map((b, i) => !b.keep && need(b) > 1 ? i : -1).filter(i => i >= 0), ends = row.map((b, i) => b.keep ? -1 : i).filter(i => i >= 0);
    const habit = (e, s) => P0([...big.filter(i => i !== e).map(i => [i, s]), ...(big.includes(e) ? [[e, s], [e, s]] : [[e, s]])].slice(0, D.shells));
    win.sort((x, y) => x[0].length - y[0].length || y[1].bill - x[1].bill); const least = win[0]?.[0].length;
    console.log(`${k} ${D.name}: ${row.map(b => (b.gap > 5 ? '~' + b.gap + '~ ' : '') + (b.keep ? 'KEEP ' : '') + (b.skin === 'w' ? 'tower' : b.skin === 'h' ? 'stack' : (b.secs === 1 ? 'slim' : 'BIG') + b.fl)).join(' | ')}\n   ${D.shells} shells: ${win.length} of ${n} plans of up to ${N} win (${(100 * win.length / n).toFixed(2)}%), fewest shells ${least ?? '-'}; habits: crack all, push from the left ${habit(ends[0], 1)}, from the right ${habit(ends.at(-1), -1)}`);
    for (const [p, r] of win.filter(w => w[0].length === least).slice(0, 4)) console.log(`     ${txt(p)}  $${r.bill}M  chain ${r.best}${r.hits ? '  (leans on the one to keep)' : ''}  ${r.log}`) } }
