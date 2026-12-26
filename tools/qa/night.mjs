/* A look sheet for the night streets: the same frozen moment in several moods, so the numbers in LIGHT.night (src/sites.js) can be picked from pictures. Then the street under fire, a film, and an area-four street with only the homes lit.
   OUT=folder [ROOT=another checkout] node tools/qa/night.mjs */
import { chromium } from './card.mjs'; import { takeGpu, cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(process.env.ROOT || path.join(import.meta.dirname, '../..')), OUT = process.env.OUT, M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' }; fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(u)] || 'application/octet-stream' }); r.end(d) }) }).listen(0);
process.env.COOL ??= '1'; await takeGpu(); const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }); setTimeout(() => { console.log('TIME LIMIT'); process.exit(5) }, 200000).unref();
try {
  const pg = await br.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; pg.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1])); pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()) }); await cap60(pg); await pg.addInitScript(() => { window.__still = true });
  await pg.goto(`http://localhost:${srv.address().port}/next/index.html`); await pg.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  /* the night sky is fetched after the start */
  const sky = await pg.waitForFunction(() => { window.__day ??= __cd.S.background; __cd.mood(__cd.LIGHT.night); return __cd.S.background !== window.__day }, null, { timeout: 15000, polling: 250 }).then(() => 'here', () => 'NEVER CAME');
  const freeze = on => pg.evaluate(on => { window.__paused = on; window.__still = !on }, on), look = async n => { await pg.waitForTimeout(170); await pg.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 86 }) };
  const run = async (n, wait) => { await pg.evaluate(n => { __cd.runStart(); const r = __cd.run(); r.k = n; r.hp = r.max = 9999; __cd.job(__cd.RAMP0 + n); __cd.show('') }, n); await pg.waitForTimeout(wait) };
  const hit = (i, side, y) => pg.evaluate(([i, side, y]) => { const b = __cd.BLD[Math.min(i, __cd.BLD.length - 1)], p = __cd.V(b.x + b.nx * 1.5 + side * b.nx * 0.8, y, b.z).project(__cd.cam); __cd.shoot(p.x, p.y) }, [i, side, y]);
  await run(12, 11000); await freeze(true);
  /* bg: the sky, env: light from the sky, sun: the moon, rot: which part of the sky, exp: exposure */
  const A = { bg: 0.42, env: 0.55, sun: 1.3, rot: 2.2, exp: 0.95 };
  for (const [n, o] of Object.entries({ a_first: {}, b_darker: { bg: 0.28, env: 0.36, sun: 0.9 }, c_brighter: { bg: 0.6, env: 0.85, sun: 2 }, d_moon: { env: 0.36, sun: 2.4 }, e_sky: { env: 0.95, sun: 0.7 }, f_rot1: { rot: 0.6 }, g_rot2: { rot: 3.6 }, h_rot3: { rot: 5 }, i_exposure: { exp: 1.3 } })) {
    await pg.evaluate(v => { const L = __cd.LIGHT.night; __cd.mood({ ...L, bg: v.bg, env: v.env }); __cd.sun().intensity = v.sun; __cd.S.backgroundRotation.y = __cd.S.environmentRotation.y = v.rot; __cd.R.toneMappingExposure = v.exp }, { ...A, ...o }); await look(n) }
  await pg.evaluate(v => { __cd.R.toneMappingExposure = v }, A.exp); await freeze(false);
  /* the finale under fire, as a film */
  await run(14, 9000); await pg.evaluate(() => { window.__still = false; const r = window.__rec = new MediaRecorder(document.querySelector('#c').captureStream(30), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 12e6 }); window.__parts = []; r.ondataavailable = e => __parts.push(e.data); r.start() });
  for (let q = 0; q < 10; q++) { await hit([4, 2, 6][q % 3] /* 4 is the landmark */, q % 2 ? 1 : -1, 3 + q * 2.6 % 20); await pg.waitForTimeout(850); if (q === 5) await look('fire1') } await look('fire2'); await pg.waitForTimeout(2500);
  const b = await pg.evaluate(async () => { await new Promise(r => { __rec.onstop = r; __rec.stop() }); window.__still = true; const u = new Uint8Array(await new Blob(__parts).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) }); fs.writeFileSync(path.join(OUT, 'night.webm'), Buffer.from(b, 'base64'));
  /* area four at night: only the homes have their lights on, and one building burns */
  if (await pg.evaluate(() => !!__cd.CHAINS[23])) { await pg.evaluate(() => { __cd.brief(__cd.JOBS.length + 23); __cd.show('') }); await pg.waitForTimeout(900); await pg.evaluate(() => { window.__still = false }); await look('homes'); await hit(7, 0, 11); await pg.waitForTimeout(5200); await look('burning'); await pg.waitForTimeout(3300); await look('burnt') }
  console.log('night sky', sky, 'frame ms', await pg.evaluate(() => { const m = [...__ms].sort((a, b) => a - b); return `middle ${m[m.length >> 1].toFixed(1)}, slowest 1% ${m[m.length * .99 | 0].toFixed(1)}` }), 'errors', JSON.stringify([...new Set(errs)].slice(0, 6)));
} finally { await br.close(); srv.close() } process.exit(0);
