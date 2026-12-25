/* One whole Rampage Run with the real pointer, start to finish, in one hidden window, then burning rubble looked at closely. Drawn only in short bursts, which are saved as video from the player's view.
   OUT=folder [MAX=430 longest run, s] [ONLY=run, walk, rubble or units, or a few of them: walk,units] node tools/qa/fullrun.mjs */
import { chromium } from './card.mjs'; import { takeGpu, cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), OUT = process.env.OUT, MAX = +(process.env.MAX || 430) * 1000, M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' }; fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(u)] || 'application/octet-stream' }); r.end(d) }) }).listen(0);
process.env.COOL ??= '1'; await takeGpu(); const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }); setTimeout(() => { console.log('TIME LIMIT'); process.exit(5) }, 590000).unref();
try {
  const pg = await br.newPage({ viewport: { width: +(process.env.W || 1280), height: +(process.env.H || 720) } }), errs = []; pg.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1])); pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()) }); await cap60(pg); await pg.addInitScript(() => { window.__still = true });
  await pg.goto(`http://localhost:${srv.address().port}/next/index.html`); await pg.waitForFunction(() => window.__ready, null, { timeout: 60000 }); await pg.waitForTimeout(600); await pg.evaluate(() => { __cd.JAM.skip = true }); /* no bonus streets here: jam.mjs and newbie.mjs play those */
  const on = () => pg.evaluate(() => [...document.querySelectorAll('.panel')].filter(p => !p.hidden).map(p => p.id).join() || 'play'), click = async s => { await pg.waitForTimeout(460); await pg.waitForFunction(() => !document.body.classList.contains('wait'), null, { timeout: 5000 }); await pg.click(s); await pg.waitForTimeout(520) };
  /* one picture of a screen, and the way past a news flash */
  const look = async n => { await pg.evaluate(() => { window.__still = false }); await pg.waitForTimeout(260); await pg.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 86 }); await pg.evaluate(() => { window.__still = true }) }; let flash = 0; const past = async () => { if (await on() !== 'news') return; await look('news' + flash++); console.log('news:', await pg.evaluate(() => document.querySelector('#nh').textContent + ' / ' + document.querySelector('#ns').textContent)); await click('#news') };
  /* draws and records for a while; the street keeps moving at its own speed */
  const film = async (n, ms, during) => {
    await pg.evaluate(() => { window.__still = false; const r = window.__rec = new MediaRecorder(document.querySelector('#c').captureStream(30), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 12e6 }); window.__parts = []; r.ondataavailable = e => __parts.push(e.data); r.start() });
    if (during) await during(); await pg.waitForTimeout(ms); await pg.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 86 });
    const b = await pg.evaluate(async () => { await new Promise(r => { __rec.onstop = r; __rec.stop() }); window.__still = true; const u = new Uint8Array(await new Blob(__parts).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) }); fs.writeFileSync(path.join(OUT, n + '.webm'), Buffer.from(b, 'base64')) };
  /* a fair player: shoots what shoots back most of the time, else a part of the nearest building that is still closed */
  await pg.evaluate(() => { window.__aim = (units = 0.6) => { const px = v => { const p = v.clone().project(__cd.cam); return [(p.x * .5 + .5) * innerWidth, (.5 - p.y * .5) * innerHeight] }, A = __cd.army(), U = [...A.HELI.filter(h => h.st === 'here').map(h => h.g.position), ...A.CARS2.filter(u => !u.c.dead && u.st === 'here').map(u => u.c.g.position.clone().setY(1)), ...A.PEOPLE.filter(P => P.st === 'aim').map(P => P.g.position.clone().setY(P.g.position.y + 1.1))]; if (U.length && Math.random() < units) return px(U[0]);
    const b = __cd.BLD.filter(b => !b.down && !b.going).sort((a, b) => a.x - b.x)[0]; if (!b) return null; if (b.kind === 'tower') return px(__cd.V(b.x + 3, 9, b.z - 2)); let x, y; for (let i = 0; i < 30; i++) { x = b.x + 0.5 + Math.random() * (b.nx * 3 - 1); y = 0.8 + Math.random() * (b.fl * 3 - 1); if (__cd.zoneGain(b, x, y) >= 1) break } return px(__cd.V(x, y, b.z)) } });
  const fire = async units => { const p = await pg.evaluate(u => __aim(u), units); if (!p) return false; await pg.mouse.move(Math.max(4, Math.min(1275, p[0])), Math.max(4, Math.min(715, p[1])), { steps: 2 }); await pg.waitForTimeout(110); await pg.mouse.down(); await pg.mouse.up(); return true };
  const only = process.env.ONLY || '', does = n => !only || only.split(',').includes(n); if (does('run')) {
    await click('#gorun'); await click('#runbegin'); await past(); const T0 = Date.now(); let k = 0, end = '';
    while (Date.now() - T0 < MAX && !end) {
      const t0 = Date.now(); let fired = 0, filmed = 0;
      for (;;) {
        const s = await on(); if (s !== 'play') { if (s !== 'pick') end = s; break }
        if (Date.now() - t0 > 75000) { end = 'STUCK: ' + JSON.stringify(await pg.evaluate(() => ({ moving: __cd.moving(), limit: __cd.G.limit, shots: __cd.G.shots, up: __cd.BLD.filter(b => !b.down).map(b => [b.x, !!b.going, b.cracks]) }))); break }
        if (!(await pg.evaluate(() => __cd.run()?.dead))) { if (!filmed && Date.now() - t0 > 7000) { filmed = 1; await film(`run${String(k + 1).padStart(2, '0')}`, 300, async () => { for (let i = 0; i < 4; i++) { await fire(0.5); await pg.waitForTimeout(720) } }) } else if (await fire(0.5)) fired++ }
        await pg.waitForTimeout(560) }
      const R = await pg.evaluate(() => { const r = __cd.run(); return r && { cleared: r.k, hp: Math.round(r.hp) + '/' + r.max, wrecked: r.wrecked, total: Math.round(r.total / 1e5) / 10, ups: Object.entries(r.ups).filter(u => u[1]).map(u => u.join('')).join(' '), shots: __cd.G.shots, debris: __cd.debrisCount(), fires: __cd.FIRESET.length, slow: (window.__slow || []).length, kids: __cd.S.children.length, geo: __cd.R.info.memory.geometries, tex: __cd.R.info.memory.textures, heap: Math.round(performance.memory.usedJSHeapSize / 1e6) } });
      console.log(`street ${++k} ${Math.round((Date.now() - t0) / 1000)} s, shells ${fired}`, JSON.stringify(R)); if (end) break;
      if (k < 4) await look('pick' + k); await click(`#plist button:nth-child(${1 + k % 3})`); await past() }
    console.log('run over after', Math.round((Date.now() - T0) / 1000), 's:', end || 'time was up');
    await pg.evaluate(() => { window.__still = false }); await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(OUT, 'over.jpg'), type: 'jpeg', quality: 86 }); await pg.evaluate(() => { window.__still = true });
    console.log('ending', (await pg.evaluate(() => document.querySelector('.panel:not([hidden])')?.innerText.replace(/\s+/g, ' '))) || '');
    console.log('slow frames', JSON.stringify(await pg.evaluate(() => (window.__slow || []).slice(0, 8)))) }
  /* rubble: light the street, let it burn, bring it down and watch the heap */
  const street = n => pg.evaluate(n => { __cd.runStart(); const r = __cd.run(); r.k = n; __cd.job(__cd.RAMP0 + n); __cd.show('') }, n);
  /* the walk into a street, with and without a landmark, and the armour running out */
  if (does('walk')) { for (const n of [1, 2, 11]) { await film('walk' + n, 2300, () => street(n)); await pg.waitForTimeout(300) } await film('dead', 1700, () => pg.evaluate(() => __cd.hurt(9999, 0, true))); await pg.waitForTimeout(900) }
  if (does('rubble')) {
    await street(3); await pg.waitForTimeout(600); await pg.evaluate(() => { __cd.ARMY.on = false; for (const b of __cd.BLD) for (const f of [0, 1, 2]) { const o = b.bays?.find(o => o.role === 'front' && o.f === f); if (o) __cd.catchFire(o.c, 3.4, 0) } }); await pg.waitForTimeout(3500); console.log('fires lit', await pg.evaluate(() => __cd.FIRESET.length)); await film('burning', 1200);
    for (let n = 0, k = 0; n < 45 && k < 4; n++) { if (await on() !== 'play' || !(await fire(0))) break; await pg.waitForTimeout(640); const h = await pg.evaluate(() => __cd.FIRESET.filter(f => f.heat > .3 && (f.o.part || f.o.wreck)).length); if (h && n % 5 === 4) { console.log('fires on rubble', h); await film('rubble' + k++, 1500) } } }
  /* the units, one kind after another: first nobody shoots back, then only at them */
  const count = () => pg.evaluate(() => { const a = __cd.army(), r = __cd.run(); return { people: a.people, cars: a.cars, tanks: a.tanks, helis: a.helis, hp: Math.round(r.hp), wrecked: r.wrecked } });
  if (does('units')) for (const [n, wait] of [[0, 9000], [6, 11000], [10, 15000], [13, 15000]]) { await street(n); await pg.waitForTimeout(wait); await film('units' + n, 2300); console.log('units on street', n + 1, JSON.stringify(await count())); await pg.waitForTimeout(700); await film('hits' + n, 1700, async () => { for (let i = 0; i < 6; i++) { await fire(1); await pg.waitForTimeout(660) } }); console.log('   after six shells at them', JSON.stringify(await count())) }
  console.log('after', await on(), JSON.stringify(await pg.evaluate(() => __cd.FIRESET.map(f => ({ rubble: !!(f.o.part || f.o.wreck), heat: +f.heat.toFixed(2), at: [f.x, f.y, f.z].map(v => +v.toFixed(1)) })))));
  console.log('errors', JSON.stringify([...new Set(errs)].slice(0, 6)));
} finally { await br.close(); srv.close() } process.exit(0);
