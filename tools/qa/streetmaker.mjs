/* Makes streets for the endless Chain Reaction (src/long.js): random rows, solved with the rules of streetmath.mjs, and only the good puzzles are written down.
   node tools/qa/streetmaker.mjs STEP(0-4) SECONDS OUT.jsonl        then prove them with the real physics: node tools/qa/chain.mjs prove OUT.jsonl PROVEN.jsonl 0/1
   How a row is written as text: see rowOf in src/sites.js. */
import fs from 'node:fs'; import { play } from './streetmath.mjs'; import { place, rowOf } from '../../src/sites.js';
const pick = a => a[Math.random() * a.length | 0], chance = p => Math.random() < p, int = (a, b) => a + (Math.random() * (b - a + 1) | 0);
/* the widest gap each building crosses when it falls: the same numbers as in streetmath.mjs */
const SLIM = { 5: 6, 6: 8, 7: 9, 8: 12, 9: 13, 10: 15 }, BIG = { 4: 3, 5: 4, 6: 5, 7: 6, 8: 7 }, reach = b => b.skin === 'w' ? 23 : b.skin === 'h' ? 33 : (b.secs === 1 ? SLIM : BIG)[b.fl];
/* what each step brings in. n buildings, big ones, tall: chance of smokestacks or water towers, keep: how many have to stay, wide: chance of open ground, least: fewest shells, max: the largest share of plans that may win, habit: cracking all and pushing from the end may win */
const STEPS = [
  { n: [4, 6], big: [1, 1], tall: 0, keep: 0, wide: 0, least: [2, 2], max: 0.12, habit: true },
  { n: [5, 7], big: [1, 2], tall: 0.7, keep: 0, wide: 0.8, least: [2, 3], max: 0.03 },
  { n: [6, 7], big: [1, 2], tall: 0.3, keep: 1, wide: 0.6, least: [2, 3], max: 0.02 },
  { n: [6, 8], big: [2, 3], tall: 0.6, keep: 1, wide: 0.7, least: [3, 4], max: 0.006 },
  { n: [7, 8], big: [2, 3], tall: 0.6, keep: 2, wide: 0.6, least: [3, 4], max: 0.004 }];
const thin = ['a', 'r', 'c', 't', 'e', 'p', 'g', 'i', 'j'], thick = [['P', 5, 6], ['F', 4, 4], ['B', 6, 7], ['D', 6, 7], ['A', 7, 8], ['G', 5, 6], ['J', 5, 6], ['R', 5, 6], ['C', 6, 8], ['E', 6, 7]];
function draw(STEP) {
  const n = int(...STEP.n), W = Array(n).fill('s'), spots = () => W.map((w, i) => w === 's' ? i : -1).filter(i => i >= 0);
  for (let k = int(...STEP.big); k--;) W[pick(spots())] = 'b';
  if (chance(STEP.tall)) for (let k = chance(0.35) ? 2 : 1; k--;) W[pick(spots())] = chance(0.6) ? 'H' : 'Y';
  const keep = new Set(); if (STEP.keep) { const I = W.map((w, i) => w === 's' || w === 'b' ? i : -1).filter(i => i > 0 && i < n - 1); while (keep.size < STEP.keep) keep.add(pick(I)) }
  let last = ''; return W.map((w, i) => { let s; do s = w === 's' ? pick(thin) : w === 'b' ? pick(thick)[0] : w; while (w !== 'H' && w !== 'Y' && s.toLowerCase() === last); last = s.toLowerCase();
    const T = thick.find(q => q[0] === s), body = w === 's' ? s + (keep.has(i) ? int(5, 7) : int(5, 9)) : w === 'b' ? s + int(T[1], T[2]) : w; let gap = w === 'Y' || W[i - 1] === 'Y' ? 3 : 2; if (i && chance(STEP.wide * 0.3)) gap = pick([8, 9, 10, 11, 12, 14]);
    return (i ? gap === 2 ? '' : gap + ':' : '0:') + body + (keep.has(i) ? '!' : '') }).join(' ') }
/* no building may only just reach the next one, or only just miss it: that would be luck */
const clear = row => { const L = place(row); return L.every((a, i) => L.every((b, j) => i === j || Math.abs((j > i ? b.x - a.x - a.nx * 3 : a.x - b.x - b.nx * 3) - reach(a)) >= 1.5)) };
const need = b => b.skin === 'w' || b.skin === 'h' || b.secs === 1 ? 1 : 2, txt = p => p.map(([i, s]) => i + (s > 0 ? 'R' : 'L')).join(',');
/* every plan of the shortest length that wins at all */
export function solve(row, most = 4) {
  const moves = row.flatMap((b, i) => b.keep ? [] : [[i, -1], [i, 1]]);
  for (let n = 1; n <= most; n++) { const win = []; let all = 0, lost = 0; const rec = p => { if (p.length < n) { for (const m of moves) rec([...p, m]); return } all++; const r = play(row, p, true); if (r?.lost) lost++; if (r?.flat) win.push([p, r]) }; rec([]); if (win.length) return { n, all, lost, win: win.sort((a, b) => b[1].bill - a[1].bill), plan: txt(win[0][0]) } } return null }
const habit = (row, n) => { const big = row.map((b, i) => !b.keep && need(b) > 1 ? i : -1).filter(i => i >= 0), ends = row.map((b, i) => b.keep ? -1 : i).filter(i => i >= 0); return [[ends[0], 1], [ends.at(-1), -1]].some(([e, s]) => { const p = [...big.filter(i => i !== e).map(i => [i, s]), ...(big.includes(e) ? [[e, s], [e, s]] : [[e, s]])]; return p.length <= n && play(row, p, true)?.flat }) };
if (process.argv[1]?.endsWith('streetmaker.mjs')) {
  const [k, secs, out] = [+process.argv[2], +process.argv[3], process.argv[4]], STEP = STEPS[k], t0 = Date.now(), seen = new Set(), keepers = []; let tried = 0;
  while (Date.now() - t0 < secs * 1e3) {
    const t = draw(STEP); if (seen.has(t)) continue; seen.add(t); const row = rowOf(t), w = row.reduce((n, b) => n + b.nx * 3 + b.gap, 0); if (w > 98 || !clear(row)) continue; tried++;
    const s = solve(row, STEP.least[1]); if (!s || s.n < STEP.least[0] || s.win.length / s.all > STEP.max || STEP.keep && !s.lost || !STEP.habit && habit(row, s.n)) continue;
    keepers.push({ b: k, t, n: s.n, wins: s.win.length, all: s.all, lost: s.lost, plan: s.plan, bill: s.win[0][1].bill, chain: s.win[0][1].best, w: Math.round(w) }) }
  fs.writeFileSync(out, keepers.map(q => JSON.stringify(q)).join('\n') + '\n'); console.log(`step ${k}: ${tried} rows tried, ${keepers.length} kept`); process.exit(0) }
