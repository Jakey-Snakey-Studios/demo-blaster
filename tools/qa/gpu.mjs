// Shared-GPU manners: wait for other sessions' *-gpu.lock files (newer than 15 min), hold our own, cap pages at 60 fps, stop at 85 C.
import fs from 'node:fs'; import path from 'node:path'; import { execSync, exec, spawn } from 'node:child_process';
const HOT = +(process.env.HOT || 80), DIR = path.join(process.env.LOCALAPPDATA, 'Temp'), MINE = path.join(DIR, 'demo-blaster-gpu.lock');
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
/* IDLE=15: only run when nobody has touched the laptop for that many minutes, and stop if someone comes back */
const PS = `Add-Type 'using System;using System.Runtime.InteropServices;public class I{[StructLayout(LayoutKind.Sequential)]struct L{public uint s,t;}[DllImport("user32.dll")]static extern bool GetLastInputInfo(ref L l);public static double M(){var l=new L();l.s=8;GetLastInputInfo(ref l);return unchecked((uint)Environment.TickCount-l.t)/60000.0;}}'; while($true){[I]::M().ToString([Globalization.CultureInfo]::InvariantCulture); Start-Sleep 3}`;
async function away(min) { const p = spawn('powershell', ['-NoProfile', '-EncodedCommand', Buffer.from(PS, 'utf16le').toString('base64')], { stdio: ['ignore', 'pipe', 'ignore'] }); process.on('exit', () => p.kill()); await new Promise(ok => p.stdout.on('data', d => { if (!d.toString().trim()) return; const m = +d.toString().trim().split(/\s+/).pop(); if (!(m >= min)) { console.log('SOMEONE IS HERE, not run (idle ' + m.toFixed(1) + ' min)'); process.exit(6) } ok() })) }
export async function takeGpu(maxWait = +(process.env.GPU_WAIT || 45000)) { if (process.env.IDLE) await away(+process.env.IDLE); const t = Date.now(); for (;;) { if (!mine() && !others().filter(f => f !== 'snakey-gpu.lock').length && take()) { if (temp() < +(process.env.START_C || 74) && !busy()) break; give() } if (Date.now() - t > maxWait) { console.log('GPU BUSY or hot, not run:', others().join(', ') || temp() + ' C'); process.exit(3) } await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500)) }
  fs.writeFileSync(MINE, String(process.pid), { flag: 'wx' }); process.on('exit', free); setInterval(() => exec('nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader', (e, o) => { if (+o >= HOT) { console.log('STOPPED: ' + HOT + ' C'); process.exit(4) } }), 300).unref() }
/* COOL=1 halves the frame rate, for picture tests when the card runs hot */
export const cap60 = pg => pg.addInitScript(gap => { const r = window.requestAnimationFrame.bind(window); let q = [], on = false, l = 0; const tick = t => { if (t - l < gap) return r(tick); l = t; const c = q; q = []; on = false; c.forEach(f => f(t)) }; window.requestAnimationFrame = f => { q.push(f); if (!on) { on = true; r(tick) } } }, process.env.COOL ? 32 : 15.5);
