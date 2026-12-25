/* the side doors of the bonus street, through the real page without graphics: node tools/qa/page/doors.mjs */
import { X, C, T, run, seed, $ } from './boot.mjs';
let bad = 0; const ok = (what, v, more = '') => { if (!v) bad++; console.log((v ? 'ok   ' : 'BAD  ') + what + (more ? '  ' + more : '')) };
const open = () => [...document.querySelectorAll('.panel')].filter(p => !p.hidden).map(p => p.id).join() || 'play', click = q => { run(1.6); const e = typeof q === 'string' ? $(q) : q; if (!e) return ok('button ' + q, false); e.click(); run(0.1) };
const RULES = await import('file:///' + process.env.GAME.replaceAll('\\', '/') + '/src/jam.js');
const V = C.V, best = () => { const L = C.CARS.filter(c => c.jam && !c.dead); if (!L.length) return null; const S = RULES.spread(L.map(c => c.jam)), n = v => { let k = 0; for (; v; v &= v - 1) k++; return k }, i = S.map(n).reduce((b, v, i, a) => v > a[b] ? i : b, 0); return { c: L[i], n: n(S[i]) } };
const fire = () => { const b = best(); if (!b) return; const p = b.c.g.position; const s = V(p.x, 0.9, p.z).project(C.cam); C.shoot(s.x, s.y, true) };
const toBonus = d => { C.runStart(); C.run().k = d * 3 + 3; C.bonus('Suburbs', () => { C.__then = (C.__then || 0) + 1; C.job(C.RAMP0 + d * 3 + 3); C.show('') }); run(4) };
const playOut = () => { for (let i = 0; i < 6 && open() === 'play'; i++) { fire(); run(3) } run(6) };

seed(5); toBonus(0); ok('bonus street is on', C.JAM.on && open() === 'play', open()); playOut(); ok('its result page', open() === 'done' && C.JAM.on, open() + ' ' + C.JAM.down + '/' + C.JAM.total);
run(2); C.back(); run(0.2); ok('Escape on it does nothing', open() === 'done' && !!C.run(), open()); ok('Next is there', !$('#next').hidden, $('#next').textContent); click('#next'); ok('Next goes on', C.__then === 1 && !C.JAM.on, String(C.__then));
seed(6); toBonus(1); playOut(); run(2); const n0 = $('#where').textContent; const home = C.home || (() => { for (const b of document.querySelectorAll('button')) if (/Quit To Title/.test(b.textContent) && !b.closest?.('.panel')?.hidden) return b.click() }); home(); run(0.5); ok('quit from its result page', open() === 'title' && !C.run(), open());
C.site(1); C.show(''); run(1); ok('sandbox has its own name', !/Bonus/.test($('#where').textContent), $('#where').textContent); ok('and its own rules', !C.JAM.on);
{ const c = C.CARS.find(c => !c.dead), p = c.g.position, near = C.CARS.filter(o => o !== c && !o.dead && o.g.position.distanceTo(p) < 5.5).length; C.blowCar?.(c); run(1.5); ok('a car takes the next one along in the sandbox', !C.blowCar || !near || C.CARS.filter(o => o.dead).length > 1, near + ' near, dead ' + C.CARS.filter(o => o.dead).length) }
C.job(0); C.show(''); run(0.5); C.finish(false); run(3); ok('a job that failed has Play Again', open() === 'done' && !$('#again').hidden, open());
seed(8); toBonus(2); const J = C.CARS.filter(c => c.jam); const total = C.JAM.total; if (C.squash) { C.squash(J[0]); run(1); ok('a flattened vehicle counts', C.JAM.down >= 1, C.JAM.down + ' of ' + total) } else console.log('-    squash is not reachable from here');
playOut(); ok('and the street still ends', open() === 'done', open());
console.log(bad ? bad + ' BAD' : 'all good'); process.exit(bad ? 1 : 0);
