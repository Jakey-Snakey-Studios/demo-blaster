/* Solves every Chain Reaction street, several at once, and prints the best openings. node tools/qa/solve.mjs [street,street] [random rounds] */
import { spawn } from 'node:child_process'; import path from 'node:path';
const HERE = import.meta.dirname, list = (process.argv[2] || '0,1,2,3,4,5').split(','), rounds = +(process.argv[3] || 12), out = {}, jobs = [];
for (const s of list) { out[s] = { L: [], R: '', err: '' }; for (let q = 0; q < 2; q++) jobs.push([s, 'search', q + '/2']); jobs.push([s, 'random', String(rounds)]) }
const run = ([s, ...args]) => new Promise(done => { const p = spawn(process.execPath, [path.join(HERE, 'chain.mjs'), ...args], { env: { ...process.env, STREET: s } }); let t = ''; p.stdout.on('data', d => { t += d }); p.stderr.on('data', d => { out[s].err += d }); p.on('close', () => { if (args[0] === 'random') out[s].R = t.trim(); else out[s].L.push(...t.trim().split('\n').filter(Boolean)); done() }) });
await Promise.all([...Array(7)].map(async () => { while (jobs.length) await run(jobs.shift()) }));
for (const s of list) { const { L, R, err } = out[s]; L.sort((a, b) => parseFloat(b) - parseFloat(a)); console.log(`== street ${s}: ${L.length} openings, ${L.filter(l => l.includes('FLAT')).length} flatten it`); for (const l of L.slice(0, 5)) console.log('  ' + l.slice(0, 150)); console.log('  ' + R); if (err) console.log('  ERROR ' + err.slice(0, 500)) }
