/* Whole runs with the real main.js: how many streets until the armour is gone. Real repair, real heat, one of the three real cards taken at random; the bonus streets are left out.
   [GAME=folder of another copy] [EXTRA=more repair after a street] [GAPX=army comes slower by this factor] node tools/qa/page/howfar.mjs seconds runs aim-error share-of-shots-at-units seconds-a-shot [most streets]
   A beginner: 200 16 0.08 0.12 2 8. Somebody slow: 200 6 0.05 0.25 1.3 8. On the streets of 0.19.0 the beginner got through 3.9 of 8 streets */
import { X, C, T, run, seed, A, url } from './boot.mjs';
const RM = await import(url('src/run.js')), a = process.argv.slice(2).map(Number), [secs, runs, ERR, share, pace, most = 60] = a, EXTRA = +(process.env.EXTRA || 0), GAPX = +(process.env.GAPX || 1), V = C.V, hr = () => Number(process.hrtime.bigint()) / 1e6, t0 = hr(), late = () => hr() - t0 > secs * 1e3;
for (const f of A.FORCE) f.gap *= GAPX; const DMG = +(process.env.DMG || 1), hurt0 = A.ARMY.hurt; A.ARMY.hurt = (n, x, big) => hurt0(n * DMG, x, big);
const g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15 * ERR, out = [];
const tall = b => Math.max(...[b.fl].flat()) * 3;
for (let q = 0; q < runs && !late(); q++) { seed(q * 37 + 5); C.runStart(); const R = X.RUN, L = [], took = []; let cut = false;
  while (!R.dead && R.k < most) { if (late()) { cut = true; break } const k = R.k; C.job(C.RAMP0 + k % C.RAMPS.length); C.show(''); let n = 0; while (C.TR.t >= 0 && n++ < 600) run(1 / 60); const t1 = T.ms, hp0 = R.hp; let low = R.hp;
    const each = () => { if (C.mode() === 'play') low = Math.min(low, R.hp); return C.mode() === 'play' && !R.dead };
    while (C.mode() === 'play' && !R.dead && (T.ms - t1) / 1e3 < 200) { const N = C.army(), U = [...N.HELI.filter(h => h.st === 'here').map(h => h.g.position), ...N.CARS2.filter(u => !u.c.dead && u.st === 'here').map(u => u.c.g.position.clone().setY(1)), ...N.PEOPLE.filter(P => P.st === 'aim').map(P => P.g.position.clone().setY(P.g.position.y + 1.1))]; let p = null;
      if (U.length && Math.random() < share) p = U[Math.random() * U.length | 0].clone(); else { const b = C.BLD.filter(b => !b.out && !b.down && !b.going).sort((a, b) => a.x - b.x)[0]; if (b) { let x, y, w = 0; do { x = b.x + 0.4 + Math.random() * (b.nx * 3 - 0.8); y = 0.8 + Math.random() * (tall(b) - 1.2) } while (Math.random() < 0.7 && C.zoneGain(b, x, y) < 1 && ++w < 12); p = b.kind === 'tower' ? V(b.x + 4.5, 9, b.z - 2) : V(x, y, b.z) } }
      if (p) { p.project(C.cam); X.M.x = p.x + g(); X.M.y = p.y + g() * 16 / 9; X.M.q = true } run(pace * (0.8 + Math.random() * 0.4), each) }
    L.push(Math.round(hp0 - low)); took.push((T.ms - t1) / 1e3); if (R.dead) break; if (R.k === k) { console.log('  street did not end', k + 1); cut = true; break }
    R.hp = Math.min(R.max, R.hp + EXTRA); const O = RM.offer(R); RM.take(R, O[Math.random() * O.length | 0].id) }
  out.push({ k: R.k, cut, L, s: took.reduce((n, s) => n + s, 0), heat: R.heat }); console.log(`run ${q + 1}: ${R.k} streets flat${cut ? ' (cut off by the time limit)' : ''}, ${(out.at(-1).s / 60).toFixed(1)} minutes of play, heat ${R.heat}, armour lost ${L.join(' ')}`) }
const F = out.filter(r => !r.cut), m = f => (F.reduce((n, r) => n + f(r), 0) / Math.max(1, F.length)).toFixed(1); console.log(`ALL ${F.length} finished runs: ${m(r => r.k)} streets (${F.map(r => r.k).sort((a, b) => a - b).join(' ')}), ${m(r => r.s / 60)} minutes${globalThis.__err ? '  ERROR ' + globalThis.__err : ''} (${((hr() - t0) / 1e3).toFixed(0)} s)`); process.exit(0);
