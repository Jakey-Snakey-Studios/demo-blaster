/* Plays the endless Chain Reaction in the real game loop, without a graphics card: is every street winnable as it stands in the game, does the bag add up, does every run end where it should?
   node tools/qa/long.mjs [runs] [slips, 0 to 1: how often a shell goes somewhere silly] [seconds]      V=1 prints every results screen */
import { shot, at, run, page, done, LOG, I, B, C, $ } from './real.mjs'; import { solve } from './streetmaker.mjs'; import { rowOf } from '../../src/sites.js';
const [runs, slip, secs] = [+(process.argv[2] || 3), +(process.argv[3] || 0), +(process.argv[4] || 45)], t0 = Date.now(), late = () => Date.now() - t0 > secs * 1e3, all = []; let odd = 0; const bad = s => { odd++; console.log('  !! ' + s) };
for (let q = 0; q < runs && !late(); q++) {
  $('#longbegin').click(); const say = [];
  for (let guard = 0; guard < 60 && !late(); guard++) {
    const R = I.LONG, text = R.row.slice(2), own = +R.row[0], k = R.k + 1, bag = R.bag, from = LOG.length, P = solve(rowOf(text)).plan.split(','), fired = []; if (I.G.limit !== own + bag) bad(`street ${k}: ${I.G.limit} shells, not ${own} and ${bag}`); run(1.2);
    for (let i = 0; i < 20 && !done(); i++) {
      let s = P[0]; if (!s || Math.random() < slip) { const L = B.BLD.map((b, i) => i).filter(i => !B.BLD[i].down && !B.BLD[i].going && !B.BLD[i].keep); if (!L.length) { run(1, done); continue } s = L[Math.random() * L.length | 0] + (Math.random() < 0.5 ? 'L' : 'R') } else P.shift();
      const n = parseInt(s), b = B.BLD[n], d = s.endsWith('R') ? 1 : -1; if (b.down || b.going) continue; const p = at(n, d * 0.8, 2.3); if (b.kind === 'tower') p.set(b.x + b.nx * 1.5 + d * 1.8, 2.2, b.z - 2.4);
      fired.push(s); shot(p); run(1.2, done); run(40, () => done() || !C.moving()); run(0.4, done) }
    run(30, done); if (!done()) { bad(`street ${k} never ends: ${text} ${fired} ${LOG.slice(from).join(' | ')}`); break }
    const title = $('#rt').textContent, flat = /Flattened/.test(title); if (!flat && !slip) bad(`street ${k} not flat with its best opening: ${text} ${fired} ${LOG.slice(from).join(' | ')}`);
    say.push(`${k}${flat ? '' : ' ' + title} ${I.G.shots}/${own} bag ${bag}>${I.LONG.bag}`); if (process.env.V) console.log('  ', page(), '|', $('#rb').textContent); if ($('#next').hidden) break; run(1.5); $('#next').click(); if (done()) { bad('the results stay up'); break } }
  all.push(I.LONG.k); console.log(`run ${q + 1}: ${say.join('  ')}`); run(1.5); if (!$('#again').hidden) $('#again').click() }
console.log(`slips ${slip}: streets per run ${all.join(' ')}, faults ${odd}`); process.exit(odd ? 1 : 0);
