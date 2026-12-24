/* What each part of the picture costs the graphics card, at full size. Short on purpose: under a second a case with rests between, so the card stays cool.
   QUICK=1 START_C=66 node tools/qa/cost.mjs [0 Main Street, 1 Water Tower] [width height]   Milliseconds a frame: wall = drawn and waited for, gpu = the card's own timer. */
import { chromium } from '../../../bunker-zero/tools/node_modules/playwright-core/index.mjs'; import { takeGpu, cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' }, [ONE = 0, W = 1920, H = 1080] = process.argv.slice(2).map(Number);
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d) })).listen(0);
await takeGpu(); const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }); setTimeout(() => { console.log('TIME LIMIT'); process.exit(5) }, 80000).unref();
try {
  const pg = await br.newPage({ viewport: { width: W, height: H } }), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.text().startsWith('COST') && console.log(m.text())); await cap60(pg);
  await pg.goto(`http://localhost:${srv.address().port}/next/index.html${process.env.Q || ""}`); await pg.waitForFunction(() => window.__ready, null, { timeout: 45000 });
  console.log(await pg.evaluate(() => { window.__still = true; const g = __cd.R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(x.UNMASKED_RENDERER_WEBGL) + ' ' + g.drawingBufferWidth + 'x' + g.drawingBufferHeight }));
  const { exec, execSync } = await import('node:child_process'), CLK = [], clk = setInterval(() => exec('nvidia-smi --query-gpu=clocks.gr,temperature.gpu,utilization.gpu --format=csv,noheader,nounits', (e, o) => { if (!o) return; CLK.push(o.trim()); if (+o.split(',')[1] >= 82) { console.log('STOPPED: over 82 C', CLK.join(' | ')); process.exit(4) } }), 250);
  for (const [name, start] of [['Main Street', () => { __cd.site(0); __cd.show('') }], ['Water Tower', () => { __cd.job(15); __cd.show('') }]].slice(ONE, ONE + 1)) {
    await pg.evaluate(start); await pg.waitForTimeout(1500);
    const r = await pg.evaluate(async QUICK => {
      const { R, comp, bloom } = __cd, g = R.getContext(), px = new Uint8Array(4), sm = R.shadowMap, out = new Proxy({}, { set(o, k, v) { o[k] = v; console.log('COST ' + k + ' ' + JSON.stringify(v)); return true } }), rest = ms => new Promise(f => setTimeout(f, ms));
      /* one case: 40 frames to bring the card up to speed, then 5 bursts of 6. Every case runs twice, the second time in reverse order, so a card that speeds up or slows down shows as two different numbers instead of a false result */
      const out0 = {}, X = g.getExtension('EXT_disjoint_timer_query_webgl2'), sync = () => { g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); R.resetState() };
      const burst = (n, sh) => { for (let k = 0; k < n; k++) { sm.needsUpdate = sh; comp.render(0.016) } }, mid = l => l.length ? +l.sort((a, b) => a - b)[l.length >> 1].toFixed(1) : null;
      const time = async sh => { const L = [], Q = []; for (let i = 0; i < (QUICK ? 3 : 8); i++) { burst(5, sh); sync() } for (let i = 0; i < (QUICK ? 3 : 5); i++) { const q = X && g.createQuery(), t = performance.now(); if (q) g.beginQuery(X.TIME_ELAPSED_EXT, q); burst(6, sh); if (q) { g.endQuery(X.TIME_ELAPSED_EXT); Q.push(q) } sync(); L.push((performance.now() - t) / 6) } await rest(200); return { wall: mid(L), gpu: X && !g.getParameter(X.GPU_DISJOINT_EXT) ? mid(Q.filter(q => g.getQueryParameter(q, g.QUERY_RESULT_AVAILABLE)).map(q => g.getQueryParameter(q, g.QUERY_RESULT) / 6e6)) : null } };
      const smp = n => { for (const t of [comp.renderTarget1, comp.renderTarget2]) if (t.samples !== n) { t.samples = n; t.dispose() } };
      /* TRY: ideas under test. order = fronts first, hidden cores late, ground last; pcf = the plainer soft shadow filter */
      const all = f => __cd.S.traverse(o => { if (o.isMesh) f(o) }), TRY = { base() { all(o => { if (o.userData.ro0 !== undefined) o.renderOrder = o.userData.ro0 }); if (sm.type !== 2) { sm.type = 2; all(o => { for (const m of [o.material].flat()) m.needsUpdate = true }) } },
        order() { all(o => { const m = [o.material].flat()[0]; if (m.transparent) return; o.userData.ro0 ??= o.renderOrder; o.geometry.boundingBox || o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, flat = b.max.x - b.min.x > 60 && !o.isInstancedMesh; o.renderOrder = flat ? 3 : m.name === 'core' ? 2 : o.isInstancedMesh ? -1 : 0 }) },
        pcf() { sm.type = 1; all(o => { for (const m of [o.material].flat()) m.needsUpdate = true }) } };
      if (QUICK) { for (const k of ['base', 'order', 'pcf', 'base']) { TRY[k](); (out0[k] ||= []).push(await time(false)); await rest(2500) } console.log('COST try (pcf keeps the order) ' + JSON.stringify(out0)) }
      const CASES = QUICK ? [] : [['shadows every frame', 1, 1, 4], ['shadows held', 0, 1, 4], ['held, no bloom', 0, 0, 4], ['held, 2 samples', 0, 1, 2], ['held, 0 samples', 0, 1, 0]], both = {};
      for (const [k, sh, bl, n] of [...CASES, ...CASES.slice().reverse()]) { bloom.enabled = !!bl; smp(n); (both[k] ||= []).push(await time(!!sh)); await rest(QUICK ? 2500 : 1200) }
      bloom.enabled = true; smp(4); for (const k in both) out[k] = both[k];
      R.info.autoReset = false; R.info.reset(); sm.needsUpdate = false; comp.render(0.016); out.calls = R.info.render.calls; out.tris = R.info.render.triangles; R.info.reset(); sm.needsUpdate = true; comp.render(0.016); out.callsWithShadows = R.info.render.calls; out.trisWithShadows = R.info.render.triangles; R.info.autoReset = true;
      const T = {}; __cd.S.traverseVisible(o => { if (!o.isMesh) return; const G = o.geometry, n = (G.index ? G.index.count : G.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); let k = o, w = o.name; while (!w && k.parent) { k = k.parent; w = k.name } const id = (o.isBatchedMesh ? 'batched ' : o.isInstancedMesh ? 'inst ' : '') + (w || o.material.name || '?') + (o.castShadow ? ' +shadow' : ''); T[id] = (T[id] || 0) + n });
      out.top = Object.entries(T).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => k + ' ' + Math.round(n / 1e3) + 'k').join(', '); return out }, !!process.env.QUICK);
    console.log(name, JSON.stringify(r));
  }
  clearInterval(clk); console.log('card (MHz, C, % used)', CLK.join(' | ')); console.log('errors', JSON.stringify(errs.slice(0, 4)))
} finally { await br.close(); srv.close() } process.exit(0);
