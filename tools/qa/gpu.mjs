/* The card, the heat, the time limit and whether Jacob is at the laptop are all handled by card.mjs, when the browser opens.
   Older switches still work: START_C (hottest start) and GPU_WAIT (longest wait, ms). */
export async function takeGpu() { process.env.START ??= process.env.START_C || '70'; if (process.env.GPU_WAIT) process.env.WAIT ??= String(process.env.GPU_WAIT / 1000) }
/* COOL=1 halves the frame rate, for picture tests when the card runs hot. window.__gap sets another gap for a while */
export const cap60 = pg => pg.addInitScript(gap => { const r = window.requestAnimationFrame.bind(window); let q = [], on = false, l = 0; const tick = t => { if (t - l < (window.__gap ?? gap)) return r(tick); l = t; const c = q; q = []; on = false; c.forEach(f => f(t)) }; window.requestAnimationFrame = f => { q.push(f); if (!on) { on = true; r(tick) } } }, process.env.COOL ? 32 : 15.5);
