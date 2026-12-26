/* Opens the public page the way a player does: with a save from 0.5.0, the title, one Rampage street, one job; reports every failed request and page error.
   Without LIVE=1 it serves this folder under /demo-blaster/, as the site does; with it, it opens the real address.   OUT=folder [LIVE=1] node tools/qa/public.mjs */
import { chromium } from './card.mjs'; import { takeGpu, cap60 } from './gpu.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), OUT = path.resolve(process.env.OUT || 'out'), M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' }; fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (!u.startsWith('/demo-blaster/')) { r.writeHead(404); return r.end() } u = u.slice(13); if (u === '/') u = '/index.html'; fs.readFile(path.join(ROOT, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': M[path.extname(u)] || 'application/octet-stream' }); r.end(d) }) }).listen(0);
const URL0 = process.env.LIVE === '1' ? 'https://jakey-snakey-studios.github.io/demo-blaster/' : `http://localhost:${srv.address().port}/demo-blaster/`;
await takeGpu(); const br = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
try {
  const pg = await br.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()) }); pg.on('requestfailed', r => errs.push('failed ' + r.url())); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)) });
  await cap60(pg); await pg.addInitScript(s => { if (!localStorage.getItem('demo-blaster')) localStorage.setItem('demo-blaster', s) }, process.env.SAVE || '{}');
  const shot = n => pg.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 88 }), wait = ms => pg.waitForTimeout(ms), fire = async n => { for (let i = 0; i < n; i++) { await pg.mouse.click(420 + i * 60, 430); await wait(650) } };
  await pg.goto(URL0); await pg.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await wait(1500); await shot('title'); console.log('version', await pg.evaluate(() => document.querySelector('#ver').textContent), 'cards', await pg.evaluate(() => [...document.querySelectorAll('#title button')].filter(b => b.offsetParent).map(b => b.textContent.trim().replace(/\s+/g, ' ')).join(' | ')));
  /* the first card is Rampage Run */
  await pg.click('#gorun', { timeout: 8000 }); await wait(2500); await shot('after_card'); await wait(9500); await shot('street'); await fire(6); await shot('shots');
  console.log('play', JSON.stringify(await pg.evaluate(() => ({ where: document.querySelector('#where').textContent, score: document.querySelector('#score').textContent, save: localStorage.getItem('demo-blaster') }))));
  await pg.reload(); await pg.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await wait(1500); await shot('title_again');
  console.log('errors', JSON.stringify([...new Set(errs)].slice(0, 12)))
} finally { await br.close(); srv.close() } process.exit(0);
