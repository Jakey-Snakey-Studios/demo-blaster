/* The same frozen frame with and without effects, all through a street coming down, at full size.   START_C=66 COOL=1 node tools/qa/fallcost.mjs [street, from 0] [samples] [width height]
   Between samples the game plays on normally. Milliseconds are drawn-and-waited-for (a little above the card's own time). Stops at 82 C. */
import { chromium } from '../../../bunker-zero/tools/node_modules/playwright-core/index.mjs'; import { takeGpu, cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { exec } from 'node:child_process';
const ROOT = process.env.SRC || path.resolve(import.meta.dirname, '../..'), M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' }, [ST = 4, N = 14, W = 1920, H = 1080] = process.argv.slice(2).map(Number);
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d) })).listen(0);
await takeGpu(); const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }); setTimeout(() => { console.log('TIME LIMIT'); process.exit(5) }, 90000).unref();
let top = 0; setInterval(() => exec('nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader', (e, o) => { if (!o) return; top = Math.max(top, +o); if (+o >= 82) { console.log('STOPPED: over 82 C'); process.exit(4) } }), 250).unref();
try {
  const pg = await br.newPage({ viewport: { width: W, height: H } }), errs = []; pg.on('pageerror', e => errs.push(e.message)); await cap60(pg);
  await pg.goto(`http://localhost:${srv.address().port}/next/index.html${process.env.Q || ''}`); await pg.waitForFunction(() => window.__ready, null, { timeout: 45000 });
  await pg.click('#gochain'); await pg.waitForTimeout(650); await pg.click(`#clist button:nth-child(${ST + 1})`); await pg.waitForTimeout(700); await pg.click('#begin'); await pg.waitForTimeout(900);
  const time = () => pg.evaluate(() => {
    const { R, comp, S } = __cd, g = R.getContext(), px = new Uint8Array(4), sm = R.shadowMap, fx = []; S.traverse(o => { if (o.isMesh && o.visible && o.material.isShaderMaterial && o.material.transparent) fx.push(o) });
    const sync = () => { g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); R.resetState() }, run = (n, on, sh) => { for (const o of fx) o.visible = on; const t = performance.now(); for (let i = 0; i < n; i++) { sm.needsUpdate = sh; comp.render(0) } sync(); for (const o of fx) o.visible = true; return (performance.now() - t) / n };
    run(8, true, false); run(6, true, false); const C = [[true, true], [true, false], [false, false]], T = [0, 0, 0]; for (const i of [0, 1, 2, 2, 1, 0]) T[i] += run(3, ...C[i]) / 2;
    return [...T.map(v => +v.toFixed(1)), fx.reduce((n, o) => n + (o.geometry.instanceCount === Infinity ? 1 : o.geometry.instanceCount || 0), 0)] });
  await pg.evaluate(() => { window.__still = true }); /* the street plays on, but nothing is drawn between samples, so the card rests */
  console.log('[with shadow redraw, frame, frame without effects, sprites] first row = standing'); const row = async () => { const o = await time(); console.log(JSON.stringify(o), 'effects', (o[1] - o[2]).toFixed(1), top + ' C') }; await row(); const n = await pg.evaluate(() => __cd.BLD.length); let b = 0;
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 1 && b < n; b++) { if (await pg.evaluate(i => __cd.BLD[i].down, b)) continue; k++; const p = await pg.evaluate(i => { const b = __cd.BLD[i], p = __cd.V(b.x + b.nx * 2.3, 2.2, b.z).project(__cd.cam); return [(p.x * .5 + .5) * innerWidth, (.5 - p.y * .5) * innerHeight] }, b); await pg.mouse.move(p[0], p[1]); await pg.waitForTimeout(120); await pg.mouse.down(); await pg.mouse.up() }
    await pg.waitForTimeout(850); if (i % 2) await row() }
  console.log('hottest', top, 'errors', JSON.stringify(errs.slice(0, 3)), await pg.evaluate(() => __cd.BLD.filter(b => b.down).length + ' of ' + __cd.BLD.length + ' down'))
} finally { await br.close(); srv.close() } process.exit(0);
