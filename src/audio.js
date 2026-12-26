/* recorded sounds only (Sonniss GDC bundles, via Bunker Zero's mastered set) */
import { cam } from './core.js';
const NAMES = ['blast1', 'blast2', 'blast3', 'blast4', 'bigboom', 'boomclose1', 'boomclose2', 'boomclose3', 'carboom', 'collapse', 'debris', 'debris2', 'subdrop', 'ambwind', 'ambfire', 'walkerstep', 'creak', 'glass', 'spray', 'rumble', 'scrap', 'beamfire', 'beamloop', 'whoosh', 'strikeslam', 'howitzer', 'clunk', 'uiclick', 'uihover', 'warn', 'hullclang', 'hitmetal1', 'hitmetal2', 'rotor', 'tankloop', 'rifle1', 'rifle2', 'rifle3', 'pistol', 'siren', 'vault', 'coins', 'arc', 'charge', 'hiss', 'horn1', 'horn2', 'horn3', 'horn4', 'ambrain', 'thunder', 'rocket', 'dive'];
let ctx = null, out; const BUF = {}, LAST = {};
let MUS = null, begun = false; const VOL = { snd: 1, mus: 1 };
/* everything is fetched and decoded behind the loading screen; sound only starts on the player's click */
export async function loadAudio() { ctx = new AudioContext(); const c = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = 0.7 * VOL.snd; out.connect(c).connect(ctx.destination); const get = async u => ctx.decodeAudioData(await fetch(u).then(r => { if (!r.ok) throw new Error(r.status + ' ' + u); return r.arrayBuffer() }));
  await Promise.all([...NAMES.map(async n => { BUF[n] = await get(`sfx/${n}.mp3`) }), get('music/play.mp3').then(b => { MUS = b })]) }
export function startAudio() { ctx.resume(); if (begun) return; begun = true; for (const n in LATER) loop(n, LATER[n]); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = BUF.ambwind; s.loop = true; g.gain.value = 0.25; s.connect(g).connect(out); s.start() }
let mus = null;
let musOn = false;
/* the two volume settings, 0 to 1 */
export function volume(snd, m) { VOL.snd = snd; VOL.mus = m; if (out) out.gain.value = 0.7 * snd; if (mus) mus.g.gain.setTargetAtTime((musOn ? 0.34 : 0.1) * m, ctx.currentTime, 0.05) }
export function music(on) { musOn = on; if (!begun) return; if (!mus) { mus = { g: ctx.createGain() }; mus.g.gain.value = 0; mus.g.connect(ctx.destination); const s = ctx.createBufferSource(); s.buffer = MUS; s.loop = true; s.connect(mus.g); s.start() } mus.g.gain.setTargetAtTime((on ? 0.34 : 0.1) * VOL.mus, ctx.currentTime, 0.4) }
export const hush = on => { if (begun) on ? ctx.suspend() : ctx.resume() };
document.addEventListener('visibilitychange', () => { if (begun) document.hidden ? ctx.suspend() : (window.__paused || ctx.resume()) });
/* at: seconds into the recording to start from; below 0, it starts that many seconds from now. Returns the sound's volume, for the few that have to be stopped early with fade() */
export const fade = (g, t = 0.15) => { g?.gain.setTargetAtTime(0, ctx.currentTime, t) };
export function snd3(n, x, y, z, { vol = 1, rate = 1, ref = 60, drift = 0.14, at = 0 } = {}) {
  if (!begun || !BUF[n] || at >= 0 && ctx.currentTime - (LAST[n] || -1) < 0.05) return; if (at >= 0) LAST[n] = ctx.currentTime;
  const d = Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z), s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
  s.buffer = BUF[n]; s.playbackRate.value = rate * (1 + (Math.random() - 0.5) * drift); g.gain.value = vol * ref / (ref + d); p.pan.value = Math.max(-0.8, Math.min(0.8, (x - cam.position.x) / 45)); s.connect(g).connect(p).connect(out); s.start(at < 0 ? ctx.currentTime - at : 0, Math.max(0, at)); return g }
/* menu clicks and warnings: flat, not placed in the street */
export function ui(n, vol = 1) { if (!begun || !BUF[n] || ctx.state !== 'running') return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = BUF[n]; g.gain.value = vol; s.connect(g).connect(out); s.start() }
export const started = () => begun;
/* a sound that runs on until it is set to 0. Asked for before the first click, it starts with that click. SEAM: the stretch of a recording that goes round without a join, in seconds; there is a little more of the same on both sides of it, because an mp3 never starts exactly at its start */
const LOOPS = {}, LATER = {}, SEAM = { ambrain: [0.3, 18.59] };
export function loop(n, vol) { if (!begun) { LATER[n] = vol; return } if (!BUF[n]) return; let l = LOOPS[n]; if (!l) { if (!vol) return; l = LOOPS[n] = { g: ctx.createGain() }; l.g.gain.value = 0; l.g.connect(out); const s = ctx.createBufferSource(); s.buffer = BUF[n]; s.loop = true; if (SEAM[n]) [s.loopStart, s.loopEnd] = SEAM[n]; s.connect(l.g); s.start() } l.g.gain.setTargetAtTime(vol, ctx.currentTime, vol ? 0.09 : 0.05) }
export const blastSound = (x, z, v) => snd3('blast' + (1 + (Math.random() * 4 | 0)), x, 5, z, { vol: v });
