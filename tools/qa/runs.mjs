/* Balance of Rampage Run, no graphics card: node tools/qa/runs.mjs [runs a player, 16]. See runplay.mjs for the three players. */
import { spawn } from 'node:child_process'; import path from 'node:path';
const N = +(process.argv[2] || 16), P = { wild: 0, casual: 0.5, good: 1 }, W = 2, res = {}, errs = [];
const one = (k, s) => new Promise(done => { const p = spawn(process.execPath, [path.join(import.meta.dirname, 'runplay.mjs'), s, Math.ceil(N / W)]); let t = ''; p.stdout.on('data', d => { t += d }); p.stderr.on('data', d => errs.push(String(d).slice(0, 400))); p.on('close', () => { try { (res[k] ??= []).push(...JSON.parse(t.trim().split('\n').pop())) } catch { errs.push(k + ': no result') } done() }) });
await Promise.all(Object.entries(P).flatMap(([k, s]) => Array.from({ length: W }, () => one(k, s))));
for (const k in P) { const L = (res[k] || []).sort((a, b) => a[0] - b[0]), c = {}; for (const r of L) c[r[2] || 'still going at 18'] = (c[r[2] || 'still going at 18'] || 0) + 1; const m = L[L.length >> 1]; console.log(k.padEnd(7), 'runs', L.length, '| streets flattened', L.map(r => r[0]).join(' '), '| middle', m?.[0], '$' + m?.[1] + 'M | ended on', JSON.stringify(c), '| shells, best run', L.at(-1)?.[3]) }
if (errs.length) console.log('ERRORS', errs.slice(0, 3).join('\n'));
