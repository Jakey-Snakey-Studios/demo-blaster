// Shared-GPU manners: wait for other sessions' *-gpu.lock files (newer than 15 min), hold our own, cap pages at 60 fps, stop at 85 C.
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
/* the machine-wide line: a test that waits in here keeps its session's place, and never starts ahead of one in front (~/.claude/hooks/line.mjs; without it nothing changes) */
const line = await import('file:///' + String(process.env.USERPROFILE).replaceAll('\\', '/') + '/.claude/hooks/line.mjs').catch(() => ({ turn: async () => '', park() {}, done() {} }));
const DIR = path.join(process.env.LOCALAPPDATA, 'Temp'), MINE = path.join(DIR, 'demo-blaster-gpu.lock');
const others = () => fs.readdirSync(DIR).filter(f => f.endsWith('-gpu.lock') && f !== path.basename(MINE)).filter(f => { try { return Date.now() - fs.statSync(path.join(DIR, f)).mtimeMs < 9e5 } catch { return false } });
const temp = () => +execSync('nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader').toString();
const free = () => { try { if (fs.readFileSync(MINE, 'utf8') === String(process.pid)) fs.unlinkSync(MINE) } catch { } };
const busy = () => +execSync('nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader,nounits').toString() > 25;
/* another of this game's own tests holds the card */
const mine = () => { try { process.kill(+fs.readFileSync(MINE, 'utf8'), 0); return true } catch (e) { if (e.code !== 'ENOENT') try { fs.unlinkSync(MINE) } catch { } return false } };
/* not every session uses the lock, so the card must also read cool and idle three times in a row */
/* the studio's shared reservation, a folder: only one session can make it, and each gives back only its own (same rules as gun-range/tools/qa/gate.mjs) */
const SHARED = path.join(DIR, 'snakey-gpu.lock'); let held = false;
const take = () => { try { fs.mkdirSync(SHARED); return held = true } catch { return false } }, give = () => { if (held) { held = false; try { fs.rmdirSync(SHARED) } catch { } } };
process.on('exit', give); for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(1));
export async function takeGpu(maxWait = +(process.env.GPU_WAIT || 45000)) { const t = Date.now(); let why = ''; for (;;) { if (!(why = await line.turn()) && !mine() && !others().filter(f => f !== 'snakey-gpu.lock').length && take()) { if (temp() < +(process.env.START_C || 74) && !busy()) break; give() } if (Date.now() - t > maxWait) { console.log('GPU BUSY or hot, not run:', why || others().join(', ') || temp() + ' C'); process.exit(3) } await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500)) }
  fs.writeFileSync(MINE, String(process.pid), { flag: 'wx' }); process.on('exit', free); line.done(); setInterval(() => { if (temp() >= 85) { console.log('STOPPED: 85 C'); process.exit(4) } }, 2000).unref() }
/* COOL=1 halves the frame rate, for picture tests when the card runs hot */
export const cap60 = pg => pg.addInitScript(gap => { const r = window.requestAnimationFrame.bind(window); let q = [], on = false, l = 0; const tick = t => { if (t - l < gap) return r(tick); l = t; const c = q; q = []; on = false; c.forEach(f => f(t)) }; window.requestAnimationFrame = f => { q.push(f); if (!on) { on = true; r(tick) } } }, process.env.COOL ? 32 : 15.5);
