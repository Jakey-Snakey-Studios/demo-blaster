/* Several of the film tests in this folder, one after another in ONE browser: one turn in the test line and one browser start instead of three.
   OUT=folder node tools/qa/together.mjs fullrun:walk,units,rubble cards menus
   What follows the colon is that test's ONLY. Each test writes into OUT/<its name>. One that fails is reported and the next one goes on.
   card.mjs still guards the whole time: ten minutes at most, heat, memory, and it stops as soon as Jacob is back at the laptop. No test starts after 7 minutes.
   Not for latespeed.mjs: it needs a browser that runs free, and that would only heat the card while the others film. */
import { chromium } from './card.mjs'; import { takeGpu } from './gpu.mjs'; import path from 'node:path';
const OUT = path.resolve(process.env.OUT || 'out'), parts = process.argv.slice(2), open = chromium.launch.bind(chromium), quit = process.exit.bind(process), DONE = { done: true }, failed = [];
process.env.COOL ??= '1'; await takeGpu();
const br = await open({ channel: 'msedge', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }), T0 = Date.now(), sec = () => Math.round((Date.now() - T0) / 1000);
/* each test asks for its own browser and closes it: it gets this one, and only its own pages are closed */
chromium.launch = async () => { const mine = []; return { newPage: async o => { const p = await br.newPage(o); mine.push(p); return p }, close: async () => { for (const p of mine) await p.close().catch(() => { }) } } };
/* a test ends with exit(0): that only ends the test. 5 is a test's own time limit, whose clock goes on after the test has finished. Everything else is card.mjs stopping the run. */
process.exit = c => { if (c === 5) { console.log("(one test's own clock: nothing was stopped)"); return } if (c) quit(c); throw DONE };
for (const [i, p] of parts.entries()) {
  const [name, only] = p.split(':'); if (sec() > 420) { console.log(`=== ${name} NOT RUN, ${sec()} s have gone`); failed.push(name); continue }
  console.log(`=== ${name}${only ? ' ' + only : ''}, from ${sec()} s`); process.env.OUT = path.join(OUT, name); if (only) process.env.ONLY = only; else delete process.env.ONLY;
  await import(`./${name}.mjs?${i}`).catch(async e => { if (e !== DONE) { failed.push(name); console.log(`!!! ${name} failed: ${e?.stack?.split('\n').slice(0, 4).join(' | ') || e}`); /* if card.mjs is stopping the run, it ends here and the tests that never ran are not called failed */ await new Promise(r => setTimeout(r, 1500)) } }) }
await br.close(); console.log(`=== all done after ${sec()} s${failed.length ? ', NOT DONE: ' + failed.join(', ') : ''}`); quit(failed.length ? 1 : 0);
