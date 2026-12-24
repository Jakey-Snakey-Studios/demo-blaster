/* Pictures of a street coming down, frozen at the same moments.   OUT=folder Q='?fx=0' EACH=1 node tools/qa/fallshots.mjs [street, from 0] [samples] [width height] */
import { chromium } from '../../../bunker-zero/tools/node_modules/playwright-core/index.mjs'; import { takeGpu, cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { exec } from 'node:child_process';
const ROOT = process.env.SRC || path.resolve(import.meta.dirname, '../..'), M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' }, [ST = 4, N = 14, W = 1920, H = 1080] = process.argv.slice(2).map(Number);
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d) })).listen(0);
await takeGpu(); const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }); setTimeout(() => { console.log('TIME LIMIT'); process.exit(5) }, 260000).unref();
let top = 0, now = 0; setInterval(() => exec('nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader', (e, o) => { if (!o) return; now = +o; top = Math.max(top, now); if (+o >= 82) { console.log('STOPPED: over 82 C'); process.exit(4) } }), 250).unref();
try {
  const pg = await br.newPage({ viewport: { width: W, height: H } }), errs = []; pg.on('pageerror', e => errs.push(e.message)); await cap60(pg);
  await pg.goto(`http://localhost:${srv.address().port}/next/index.html${process.env.Q || ''}`); await pg.waitForFunction(() => window.__ready, null, { timeout: 45000 });
  await pg.click('#gochain'); await pg.waitForTimeout(650); await pg.click(`#clist button:nth-child(${ST + 1})`); await pg.waitForTimeout(700); await pg.click('#begin'); await pg.waitForTimeout(900);
  const OUT = process.env.OUT; fs.mkdirSync(OUT, { recursive: true }); let shot = 0;
  const row = async () => { await pg.evaluate(() => { window.__paused = true; window.__still = false }); await pg.waitForTimeout(150); await pg.screenshot({ path: path.join(OUT, String(shot++).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 88 }); await pg.evaluate(() => { window.__still = true; window.__paused = false }) };
  await pg.evaluate(() => { window.__still = true }); await row(); const n = await pg.evaluate(() => __cd.BLD.length); let b = 0;
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 1 && b < n; b++) { if (await pg.evaluate(i => __cd.BLD[i].down, b)) continue; k++; const p = await pg.evaluate(i => { const b = __cd.BLD[i], p = __cd.V(b.x + b.nx * 2.3, 2.2, b.z).project(__cd.cam); return [(p.x * .5 + .5) * innerWidth, (.5 - p.y * .5) * innerHeight] }, b); await pg.mouse.move(p[0], p[1]); await pg.waitForTimeout(120); await pg.mouse.down(); await pg.mouse.up() }
    await pg.waitForTimeout(850); if (process.env.EACH || i % 2) await row(); /* hold the falling street still until the card has cooled */ if (process.env.EACH || i % 2) { await pg.evaluate(() => { window.__paused = true }); for (let w = 0; w < 14 && (w < 2 || now > 68); w++) await pg.waitForTimeout(500); await pg.evaluate(() => { window.__paused = false }) } }
  console.log('hottest', top, 'errors', JSON.stringify(errs.slice(0, 3)), await pg.evaluate(() => __cd.BLD.filter(b => b.down).length + ' of ' + __cd.BLD.length + ' down'))
} finally { await br.close(); srv.close() } process.exit(0);
