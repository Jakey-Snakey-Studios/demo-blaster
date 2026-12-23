// Headless Edge (RTX), muted. node tools/qa/shot.mjs <name> <query> <wait ms> [actions json]
import { chromium } from '../../../bunker-zero/tools/node_modules/playwright-core/index.mjs';
import { takeGpu, cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), OUT = path.join(import.meta.dirname, '..', 'shots'); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.hdr': 'application/octet-stream' };
const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, p === '/' ? 'index.html' : p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d) }) }).listen(0);
const [name, query = '', wait = '1500', acts = '[]'] = process.argv.slice(2);
let hb; const br = await (await takeGpu(), chromium).launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
try {
  const pg = await br.newPage({ viewport: process.env.SMALL ? { width: 1280, height: 720 } : { width: 1920, height: 1080 } }); const errs = []; pg.on('crash', () => console.log('CRASH at', Date.now() - T0, 'ms')); const T0 = Date.now(); if (process.env.HB) hb = setInterval(async () => { try { console.log('hb', Date.now() - T0, JSON.stringify(await pg.evaluate(() => ({ heap: Math.round(performance.memory.usedJSHeapSize / 1e6), deb: window.__cd?.debrisCount(), geo: window.__cd?.R.info.memory.geometries, tex: window.__cd?.R.info.memory.textures })))) } catch {} }, 1500); pg.on('pageerror', e => errs.push(e.message)); pg.on('requestfailed', r => errs.push('FAIL ' + r.url())); pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()) }); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()) });
  await cap60(pg);
  await pg.goto(`http://localhost:${srv.address().port}/${process.env.PAGE || "next/index.html"}${query}`, { timeout: 60000 }); await pg.waitForFunction(() => window.__ready, null, { timeout: 45000 }).catch(() => { console.log('NOT READY', [...new Set(errs)].slice(0, 8).join('\n')); throw new Error('not ready') });
  await pg.waitForTimeout(+wait);
  for (const a of JSON.parse(acts)) {
    if (a.click) { await pg.mouse.move(a.click[0], a.click[1], { steps: 4 }); await pg.mouse.down({ button: a.btn || 'left' }); await pg.mouse.up({ button: a.btn || 'left' }) }
    if (a.down) await pg.mouse.down({ button: a.btn || 'left' }); if (a.up) await pg.mouse.up({ button: a.btn || 'left' });
    if (a.move) await pg.mouse.move(a.move[0], a.move[1], { steps: 6 });
    if (a.wait) await pg.waitForTimeout(a.wait);
    if (a.shot) await pg.screenshot({ path: path.join(OUT, a.shot + '.png') });
    if (a.eval) console.log(JSON.stringify(await pg.evaluate(a.eval)));
  }
  await pg.screenshot({ path: path.join(OUT, name + '.png') });
  console.log('gpu', await pg.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL) }));
  if (errs.length) console.log('ERR', errs.slice(0, 6));
} finally { clearInterval(hb); await br.close(); srv.close(); }
