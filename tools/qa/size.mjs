/* Old look against new at full size, in short bursts with rests so the card stays cool. Run through a gate that holds the shared lock.   node tools/qa/size.mjs <0|1|nowear|noao> [job, 15 = Water Tower, none = Main Street] */
import { chromium } from '../../../bunker-zero/tools/node_modules/playwright-core/index.mjs'; import { cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' }, [look = '1', job] = process.argv.slice(2);
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d) })).listen(0);
const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }); setTimeout(() => { console.log('TIME LIMIT'); process.exit(5) }, 80000).unref();
try {
  const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text())); await cap60(pg);
  await pg.goto(`http://localhost:${srv.address().port}/next/index.html?look=${look}`); await pg.waitForFunction(() => window.__ready, null, { timeout: 45000 });
  await pg.evaluate(j => { j == null ? __cd.site(0) : __cd.job(+j); __cd.show('') }, job ?? null); await pg.waitForTimeout(1500);
  const r = await pg.evaluate(async () => { window.__still = true; const { R, comp } = __cd, g = R.getContext(), px = new Uint8Array(4), sm = R.shadowMap, rest = ms => new Promise(f => setTimeout(f, ms)), out = { gpu: g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL).slice(0, 45), size: g.drawingBufferWidth + 'x' + g.drawingBufferHeight };
    const sync = () => { g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); R.resetState() }, burst = (n, sh) => { for (let k = 0; k < n; k++) { sm.needsUpdate = sh; comp.render(0.016) } sync() };
    const time = async sh => { for (let i = 0; i < 8; i++) burst(5, sh); const L = []; for (let i = 0; i < 5; i++) { const t = performance.now(); burst(6, sh); L.push((performance.now() - t) / 6) } await rest(1500); return +L.sort((a, b) => a - b)[2].toFixed(1) };
    for (const [k, sh] of [['held', false], ['shadows', true], ['shadows', true], ['held', false]]) (out[k] ||= []).push(await time(sh)); return out });
  console.log(`look=${look} ${job ? 'job ' + job : 'Main Street'}`, JSON.stringify(r), 'errors', JSON.stringify(errs.slice(0, 4)))
} finally { await br.close(); srv.close() } process.exit(0);
