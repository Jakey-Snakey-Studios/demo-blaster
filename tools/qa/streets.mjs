/* Plays Chain Reaction streets in hidden Edge with the real pointer, all in one session.
   node tools/qa/streets.mjs 0:0R 3:0R:1,2 ...   (street from 0 : paid shells : buildings to crack for free while things fall)
   PICS=1 also saves the card pictures as tools/shots/street<n>.png. URL plays a live page. */
import { chromium } from '../../../bunker-zero/tools/node_modules/playwright-core/index.mjs'; import { takeGpu, cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = process.env.SRC || path.resolve(import.meta.dirname, '../..'), M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' }, jobs = process.argv.slice(2);
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d) })).listen(0);
await takeGpu(); const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }); setTimeout(() => { console.log('TIME LIMIT'); process.exit(5) }, 60000 + 45000 * jobs.length).unref();
try {
  const pg = await br.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; pg.on('crash', () => console.log('PAGE CRASHED')); br.on('disconnected', () => console.log('BROWSER GONE')); pg.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1])); pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()) }); await cap60(pg);
  await pg.goto(process.env.URL || `http://localhost:${srv.address().port}/next/index.html${process.env.Q || ""}`); await pg.waitForFunction(() => window.__ready, null, { timeout: 45000 });
  const shot = n => pg.screenshot({ path: path.join(ROOT, 'tools/shots', n + '.png') });
  const at = (i, side) => pg.evaluate(([i, side]) => { const b = __cd.BLD[i], t = b.kind === 'tower', p = __cd.V(b.x + b.nx * 1.5 + side * (t ? 1.8 : b.nx * 0.8), 2.2, b.z - (t ? 2.4 : 0)).project(__cd.cam); return [(p.x * .5 + .5) * innerWidth, (.5 - p.y * .5) * innerHeight] }, [i, side]);
  const fire = async (i, s) => { if (await pg.evaluate(i => __cd.BLD[i].down, i)) return i + ' already down'; const p = await at(i, s); await pg.mouse.move(p[0], p[1], { steps: 3 }); await pg.waitForTimeout(160); const m = await pg.evaluate(() => [...document.querySelectorAll('.fallmark.on')].map(e => e.textContent).join('+')); await pg.mouse.down(); await pg.mouse.up(); return i + ' ' + (m || 'no label') };
  await pg.waitForTimeout(600); await shot('w_title');
  for (const [k, j] of jobs.entries()) {
    const [n, plan, free = ''] = j.split(':'), marks = [];
    if (k) { await pg.click('#all') } else await pg.click('#gochain'); await pg.waitForTimeout(650); if (!k || k === jobs.length - 1) await shot('w_streets' + k);
    await pg.click(`#clist button:nth-child(${+n + 1})`); await pg.waitForTimeout(700); if (!k) await shot('w_brief'); await pg.click('#begin'); await pg.waitForTimeout(700);
    if (process.env.PICS) { await pg.evaluate(() => { const s = document.createElement('style'); s.id = 'hideui'; s.textContent = 'body>*:not(#c){visibility:hidden!important}'; document.head.append(s); __cd.cam.children.forEach(o => { o.userData.was = o.visible; o.visible = false }) }); await pg.waitForTimeout(250); await shot('street' + n); await pg.evaluate(() => { document.querySelector('#hideui').remove(); __cd.cam.children.forEach(o => { o.visible = o.userData.was }) }) }
    await shot(`w${n}_0`); await pg.evaluate(() => { window.__ms && (__ms.length = 0); window.__slow = [] });
    for (const s of plan.split(',')) { marks.push(await fire(+s.slice(0, -1), s.endsWith('R') ? 1 : -1)); await pg.waitForTimeout(950) }
    for (const i of free.split(',').filter(Boolean)) { marks.push('free ' + await fire(+i, 1)); await pg.waitForTimeout(650) }
    let p = 1; for (let i = 0; i < 36; i++) { if (await pg.evaluate(() => !document.querySelector('#done').hidden)) break; if (i % (process.env.EVERY || 2) === 0 && p < (process.env.EVERY ? 14 : 6)) await shot(`w${n}_${p++}`); await pg.waitForTimeout(900) } await pg.waitForTimeout(1200); await shot(`w${n}_end`);
    console.log(n, marks.join(' | ')); console.log('  ', await pg.evaluate(() => { const m = [...(window.__ms || [0])].sort((a, b) => a - b); return JSON.stringify({ title: document.querySelector('#rt').textContent, stats: document.querySelector('#rn').innerText.replace(/\n/g, ' '), stars: document.querySelectorAll('#rs .on').length, used: __cd.G.shots, down: __cd.BLD.filter(b => b.down).length + ' of ' + __cd.BLD.length, next: !document.querySelector('#next').hidden, p50: +m[m.length >> 1].toFixed(1), p99: +m[m.length * .99 | 0].toFixed(1), air: __cd.hanging(9).length, washed: __cd.washed(), slow: (window.__slow || []).slice(-3) }) }));
  }
  console.log('errors', JSON.stringify([...new Set(errs)].slice(0, 6)))
} finally { await br.close(); srv.close() } process.exit(0);
