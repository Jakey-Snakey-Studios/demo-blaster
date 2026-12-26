/* The walk from one stretch of a street to the next, and the giant tower, with the real main.js and no graphics: node tools/qa/page/climb.mjs [walk|tower] */
import { X, C, T, run, seed, $ } from './boot.mjs';
const only = process.argv[2], S = C.S, cam = C.cam, wash = () => +$('#wash').style.opacity || 0, open = () => [...document.querySelectorAll('.panel')].filter(p => !p.hidden).map(p => p.id).join() || 'play'; let faults = 0;
const ok = (what, good, more = '') => { if (!good) faults++; console.log((good ? 'ok   ' : 'BAD  ') + what + (more === '' ? '' : '  ' + more)) };
const to = (k, n = 0) => { C.runStart(); X.RUN.k = k; C.job(C.RAMP0 + k % 15); C.show(''); if (n) C.stretch(n); X.RUN.hp = X.RUN.max = 1e9; let i = 0; while (C.TR.t >= 0 && i++ < 600) run(1 / 60) };
/* one frame after the other: how far the camera moves and turns */
function follow(secs, each) { const L = []; let p = cam.position.clone(), q = cam.quaternion.clone(); run(secs, () => { const a = cam.position, b = cam.quaternion, o = { step: a.distanceTo(p), turn: b.angleTo(q), y: a.y, wash: wash(), t: C.TR.t, tx: C.TR.x, tz: C.TR.z, k: C.G.k, nan: ![...a.toArray(), ...b.toArray()].every(Number.isFinite) }; L.push(o); p = a.clone(); q = b.clone(); return each ? each(o) !== false : true }); return L }
const most = (L, f) => L.reduce((m, o) => Math.max(m, f(o)), -1e9);
const flatten = () => { for (const b of C.BLD) if (!b.down && !b.going) { b.going = true; C.fail(b, b.secs.filter(c => c.cut > 0), 0, 'down') } };

if (only !== 'tower') {
  for (const still of [false, true]) {
    const name = still ? 'without shaking: ' : 'walk: '; seed(5); C.set.cine = 1; C.set.shake = still ? 0 : 1; to(4); X.RUN.max = 100; X.RUN.hp = 40; flatten(); const paid = C.bill(); let began = 0, men = 0; const t0 = T.ms, sec = () => (T.ms - t0) / 1e3;
    const L = follow(16, () => { if (C.TR.out && !began) began = sec(); if (C.TR.out && C.army().PEOPLE.some(P => P.st === 'fall' || P.st === 'melt')) men++; return !(C.G.k === 1 && C.TR.t < 0) }), swap = L.findIndex(o => o.k === 1), seen = L.filter((o, i) => i > 1 && Math.abs(i - swap) > 2);
    ok(name + 'the next stretch comes', C.G.k === 1 && C.TR.t < 0, `after ${sec().toFixed(1)} s, walks from ${began.toFixed(1)} s, built in ${C.TR.ms?.toFixed(0)} ms`);
    ok(name + 'no number is lost', !L.some(o => o.nan));
    ok(name + 'the change is behind the dust', swap > 1 && L.slice(swap - 1, swap + 3).every(o => o.wash > 0.95), L.slice(Math.max(0, swap - 2), swap + 6).map(o => o.wash.toFixed(2)).join());
    ok(name + 'no jump in the picture', most(seen, o => o.step) < 1.6, most(seen, o => o.step).toFixed(2) + ' m in a frame');
    if (still) ok(name + 'the view does not move', most(L, o => Math.abs(o.tx) + Math.abs(o.tz)) === 0); else ok(name + 'it goes forwards', -most(L, o => -o.tz) < -15 && most(L, o => Math.abs(o.tx)) === 0, (-most(L, o => -o.tz)).toFixed(0) + ' m');
    ok(name + 'nobody is left half melted', men === 0, men); ok(name + 'armour is mended', X.RUN.hp >= 70, Math.round(X.RUN.hp)); ok(name + 'still the same street', X.RUN.k === 4 && open() === 'play'); ok(name + 'the bill goes on', C.bill() >= paid && paid > 0);
    ok(name + 'no landing block', !S.children.some(m => m.userData?.own !== undefined && m.count > m.userData.own)); run(6); ok(name + 'the army comes again', C.army().people + C.army().cars > 0) }
  C.set.shake = 1; to(4); flatten(); follow(12, () => !(C.TR.out && C.TR.t > 0.3)); const mid = C.TR.out; C.site(2); C.show(''); run(0.3); ok('quit in the middle of the walk', mid && !C.TR.z && !C.TR.out && C.TR.t < 0 && wash() === 0);
  /* a whole street of three: one bill, one upgrade */
  to(4); for (let i = 0; i < 3; i++) { flatten(); follow(14, () => open() === 'play' && !(C.G.k === i + 1 && C.TR.t < 0)) } run(3); ok('after the third one the street is over', open() !== 'play' && X.RUN.k === 5, open() + ' ' + X.RUN.k) }

if (only !== 'walk') {
  const V = C.V, shot = (b, x, y) => { const p = V(x, y, b.z).project(cam); X.M.x = p.x; X.M.y = p.y; X.M.q = true; return Math.abs(p.x) < 1 && Math.abs(p.y) < 1 };
  for (const film of [1, 0]) {
    const name = film ? 'tower: ' : 'tower without films: '; C.set.cine = film; seed(8 + film); to(11, 1); const b = C.BLD.find(b => b.giant); ok(name + 'it stands there', b?.fl === 28, b?.fl); let shells = 0, off = 0;
    for (let s = 0; s < 4; s++) {
      let n = 0; while (!b.sink && !b.going && n++ < 9) { const [y0, y1] = C.span(b); let x, y, w = 0; do { x = b.x + 1 + Math.random() * (b.nx * 3 - 2); y = y0 + Math.random() * (y1 - y0) } while (C.zoneGain(b, x, y) < 1 && w++ < 20); if (!shot(b, x, y)) off++; shells++; run(0.62) }
      if (s === 3) break; const L = follow(4), lost = C.PROPS.filter(q => q.b === b && q.slab && !q.ride && Math.abs(q.g.position.y - (q.roof ? b.fl * 3 + 0.18 : q.f * 3 + 0.18)) > 0.4);
      ok(name + `section ${s + 1}`, b.stage === s + 1 && b.fl === 25 - 3 * s, `${n} shells, ${b.fl} floors, eye at ${cam.position.y.toFixed(0)} m`);
      ok(name + 'the climb is smooth', !L.some(o => o.nan) && most(L, o => o.step) < 0.9 && most(L, o => o.turn) < 0.05, `${most(L, o => o.step).toFixed(2)} m, ${most(L, o => o.turn).toFixed(3)}`);
      ok(name + 'furniture stands on its floor', !lost.length, lost.slice(0, 3).map(q => `f${q.f} at ${q.g.position.y.toFixed(1)}${q.roof ? ' roof' : ''}`).join()) }
    ok(name + 'every shell was in the picture', off === 0, `${off} of ${shells}`); let cut = 0; const t0 = T.ms, L = follow(20, () => { if (document.body.classList.contains('cine')) cut++; return open() === 'play' });
    ok(name + 'everything comes down', C.BLD.every(b => b.down), `${((T.ms - t0) / 1e3).toFixed(1)} s, chain ${C.CH.best}`); ok(name + (film ? 'the film shows it' : 'no film, the view comes down'), film ? cut > 30 : !cut && cam.position.y < 10, `${cut} frames, eye at ${cam.position.y.toFixed(1)} m`);
    if (!film) ok(name + 'smooth on the way down', most(L.slice(0, 300), o => o.step) < 0.9, most(L.slice(0, 300), o => o.step).toFixed(2)); ok(name + 'the street ends', open() !== 'play', open()) }
  C.set.cine = 1; to(11, 1); const b = C.BLD.find(b => b.giant); C.crack(b, b.x + 3, 0, 9); run(3); ok('halfway up', C.CP.y > 12, C.CP.y.toFixed(1)); C.site(2); C.show(''); run(0.3); ok('quitting there puts everything back', C.CP.y < 20 && C.sun().target.position.y === 4, C.CP.y.toFixed(1)); to(0); ok('and the next run starts on the road', C.CP.y < 14 && C.ARMY.up === 0) }
console.log(`faults ${faults}${globalThis.__err ? ', ERROR ' + globalThis.__err : ''}`); process.exit(0);
