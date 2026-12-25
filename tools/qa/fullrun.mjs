/* One whole Rampage Run with the real pointer, start to finish, in one hidden window, then burning rubble looked at closely. Drawn only in short bursts, which are saved as video from the player's view.
   OUT=folder [MAX=430 longest run, s] [ONLY=rubble] node tools/qa/fullrun.mjs */
import { chromium } from './card.mjs'; import { takeGpu, cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), OUT = process.env.OUT, MAX = +(process.env.MAX || 430) * 1000, M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' }; fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(u)] || 'application/octet-stream' }); r.end(d) }) }).listen(0);
process.env.COOL ??= '1'; await takeGpu(); const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }); setTimeout(() => { console.log('TIME LIMIT'); process.exit(5) }, 580000).unref();
try {
  const pg = await br.newPage({ viewport: { width: +(process.env.W || 1280), height: +(process.env.H || 720) } }), errs = []; pg.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1])); pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()) }); await cap60(pg); await pg.addInitScript(() => { window.__still = true });
  await pg.goto(`http://localhost:${srv.address().port}/next/index.html`); await pg.waitForFunction(() => window.__ready, null, { timeout: 60000 }); await pg.waitForTimeout(600);
  const on = () => pg.evaluate(() => [...document.querySelectorAll('.panel')].filter(p => !p.hidden).map(p => p.id).join() || 'play'), click = async s => { await pg.click(s); await pg.waitForTimeout(520) };
  /* draws and records for a while; the street keeps moving at its own speed */
  const film = async (n, ms, during) => {
    await pg.evaluate(() => { window.__still = false; const r = window.__rec = new MediaRecorder(document.querySelector('#c').captureStream(30), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 12e6 }); window.__parts = []; r.ondataavailable = e => __parts.push(e.data); r.start() });
    if (during) await during(); await pg.waitForTimeout(ms); await pg.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 86 });
    const b = await pg.evaluate(async () => { await new Promise(r => { __rec.onstop = r; __rec.stop() }); window.__still = true; const u = new Uint8Array(await new Blob(__parts).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) }); fs.writeFileSync(path.join(OUT, n + '.webm'), Buffer.from(b, 'base64')) };
  const fire = async i => { const p = await pg.evaluate(i => { const b = __cd.BLD[i], t = b.kind === 'tower', p = __cd.V(b.x + b.nx * 1.5 + (t ? 1.8 : b.nx * 0.8), 2.2, b.z - (t ? 2.4 : 0)).project(__cd.cam); return [(p.x * .5 + .5) * innerWidth, (.5 - p.y * .5) * innerHeight] }, i); await pg.mouse.move(p[0], p[1], { steps: 3 }); await pg.waitForTimeout(130); await pg.mouse.down(); await pg.mouse.up() };
  /* a sensible player: cracks the big ones that still stop the chain, then pushes the leftmost one over */
  const next = () => pg.evaluate(() => { const L = __cd.BLD.map((b, i) => [b, i]).filter(([b]) => !b.down && !b.going).sort((a, b) => a[0].x - b[0].x); if (!L.length) return -1; const big = L.find(([b]) => !__cd.loose(b)); return (big && __cd.G.limit - __cd.G.shots > 1 ? big : L[0])[1] });
  if (process.env.ONLY !== 'rubble') {
    await click('#gorun'); await click('#runbegin'); const T0 = Date.now(); let k = 0, end = '';
    while (Date.now() - T0 < MAX && !end) {
      const t0 = Date.now(); let fired = 0, filmed = 0;
      for (;;) {
        const s = await on(); if (s !== 'play') { if (s !== 'pick') end = s; break }
        if (Date.now() - t0 > 75000) { end = 'STUCK: ' + JSON.stringify(await pg.evaluate(() => ({ moving: __cd.moving(), limit: __cd.G.limit, shots: __cd.G.shots, up: __cd.BLD.filter(b => !b.down).map(b => [b.x, !!b.going, b.cracks]) }))); break }
        if (await pg.evaluate(() => !__cd.moving() && __cd.G.shots < __cd.G.limit)) { const i = await next(); if (i >= 0) { fired++; if (!filmed && fired >= (k % 2 ? 2 : 1)) { filmed = 1; await film(`run${String(k + 1).padStart(2, '0')}`, 3200, () => fire(i)) } else await fire(i) } }
        await pg.waitForTimeout(500) }
      const R = await pg.evaluate(() => { const r = __cd.run(); return r && { cleared: r.k, bank: r.bank, total: Math.round(r.total / 1e5) / 10, ups: Object.entries(r.ups).filter(u => u[1]).map(u => u.join('')).join(' '), limit: __cd.G.limit, shots: __cd.G.shots, debris: __cd.debrisCount(), fires: __cd.FIRESET.length, slow: (window.__slow || []).length, kids: __cd.S.children.length, geo: __cd.R.info.memory.geometries, tex: __cd.R.info.memory.textures, heap: Math.round(performance.memory.usedJSHeapSize / 1e6) } });
      console.log(`street ${++k} ${Math.round((Date.now() - t0) / 1000)} s, shells ${fired}`, JSON.stringify(R)); if (end) break;
      await pg.click(`#plist button:nth-child(${1 + k % 3})`); await pg.waitForTimeout(520) }
    console.log('run over after', Math.round((Date.now() - T0) / 1000), 's:', end || 'time was up');
    await pg.evaluate(() => { window.__still = false }); await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(OUT, 'over.jpg'), type: 'jpeg', quality: 86 }); await pg.evaluate(() => { window.__still = true });
    console.log('ending', (await pg.evaluate(() => document.querySelector('.panel:not([hidden])')?.innerText.replace(/\s+/g, ' '))) || '');
    console.log('slow frames', JSON.stringify(await pg.evaluate(() => (window.__slow || []).slice(0, 8)))) }
  /* rubble: light the street, let it burn, bring it down and watch the heap */
  await pg.evaluate(() => { __cd.runStart(); const r = __cd.run(); r.k = 1; r.bank = 9; __cd.job(__cd.JOBS.length + 1); __cd.show('') }); await pg.waitForTimeout(600);
  await pg.evaluate(() => { for (const b of __cd.BLD) for (const f of [0, 1, 2]) { const o = b.bays?.find(o => o.role === 'front' && o.f === f); if (o) __cd.catchFire(o.c, 3.4, 0) } }); await pg.waitForTimeout(3500); console.log('fires lit', await pg.evaluate(() => __cd.FIRESET.length)); await film('burning', 1500);
  for (let n = 0; n < 9 && await pg.evaluate(() => __cd.BLD.some(b => !b.down && !b.going)); n++) {
    const i = await next(); if (n === 0) await film('fall', 2500, () => fire(i)); else await fire(i);
    for (let w = 0; w < 25 && await pg.evaluate(() => __cd.moving()); w++) await pg.waitForTimeout(300); if (await on() !== 'play') break;
    const h = await pg.evaluate(() => __cd.FIRESET.filter(f => f.heat > .3 && (f.o.part || f.o.wreck)).length); if (h) { console.log('fires on rubble', h); await film('rubble' + n, 2500) } }
  console.log('after', await on(), JSON.stringify(await pg.evaluate(() => __cd.FIRESET.map(f => ({ rubble: !!(f.o.part || f.o.wreck), heat: +f.heat.toFixed(2), at: [f.x, f.y, f.z].map(v => +v.toFixed(1)) })))));
  console.log('errors', JSON.stringify([...new Set(errs)].slice(0, 6)));
} finally { await br.close(); srv.close() } process.exit(0);
