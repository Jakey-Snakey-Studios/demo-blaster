/* The bonus street after every Rampage district: traffic at a standstill, a handful of shells, and nobody shoots back.
   A vehicle that blows up takes along whatever stands close enough. What counts is the gap between the two, never the middle of them, so what you see is what you get: a car takes the next one in its lane, bumper to bumper; a big one reaches over a gap and into the lanes beside it; and the pickup with the gas tanks reaches furthest of all. A shell on the road between two lanes starts both.
   The count goes on for as long as something blows up, and every vehicle pays its number in the count.
   Only rules in here, no pictures. */
export const SHELLS = 3, HOLD = 1.35, PAY = 5e4, TOP = 20, SWEEP = 5e6, SHOT = 3;
/* the four lanes, and how far out to each side a vehicle can still be seen */
export const LANES = [2.3, 6.5, 11.3, 15.5], WIDE = [26, 24, 20.5, 17.5];
/* l, w, h: how long, wide and high. far: what its blast reaches, from bumper to bumper. pay: how many cars it is worth. b, k: how hard it hits the street, how big it looks. n: how often it turns up */
export const SORT = {
  car: { l: 4.7, w: 2, h: 1.4, far: 1.7, pay: 1, b: 3, k: 1, n: 46 },
  taxi: { l: 5, w: 2, h: 1.5, far: 1.7, pay: 1, b: 3, k: 1, n: 14 },
  postvan: { l: 5.3, w: 2.1, h: 2, far: 1.7, pay: 1, b: 3, k: 1, n: 9 },
  service: { l: 5.3, w: 2.2, h: 2.2, far: 1.7, pay: 1, b: 3, k: 1, n: 8 },
  ambulance: { l: 6.6, w: 2.45, h: 2.45, far: 2.4, pay: 3, b: 3.6, k: 1.25, n: 4, big: 1 },
  towtruck: { l: 6.9, w: 2.35, h: 2.35, far: 2.4, pay: 3, b: 3.6, k: 1.25, n: 4, big: 1 },
  garbage: { l: 7.6, w: 2.6, h: 2.8, far: 2.4, pay: 3, b: 3.8, k: 1.35, n: 4, big: 1 },
  schoolbus: { l: 7.9, w: 2.55, h: 2.65, far: 2.4, pay: 3, b: 3.8, k: 1.35, n: 4, big: 1 },
  firetruck: { l: 8.3, w: 2.6, h: 2.9, far: 2.4, pay: 3, b: 3.8, k: 1.35, n: 3, big: 1 },
  bus: { l: 10.4, w: 2.4, h: 2.7, far: 2.4, pay: 3, b: 3.8, k: 1.35, n: 3, big: 1 },
  gas: { l: 5.4, w: 2.2, h: 1.9, far: 6.5, pay: 5, b: 5, k: 1.9, n: 0, big: 1 } };
/* from the side of one to the side of the other */
export const gap = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - (SORT[a.s].l + SORT[b.s].l) / 2), Math.max(0, Math.abs(a.z - b.z) - (SORT[a.s].w + SORT[b.s].w) / 2));
/* from a point on the road to the side of it */
export const off = (a, x, z) => Math.hypot(Math.max(0, Math.abs(a.x - x) - SORT[a.s].l / 2), Math.max(0, Math.abs(a.z - z) - SORT[a.s].w / 2));
/* does i take j along? more: a bit extra on Easy */
export const takes = (i, j, more = 0) => gap(i, j) <= SORT[i.s].far + more;
/* what goes up in the end when i does, as bits: one for every vehicle of L */
export function spread(L, more = 0) { const near = L.map(a => L.map((b, j) => a !== b && takes(a, b, more) ? j : -1).filter(j => j >= 0)); return L.map((_, i) => { let set = 1 << i, Q = [i]; while (Q.length) for (const j of near[Q.pop()]) if (!(set >>> j & 1)) set |= 1 << j, Q.push(j); return set >>> 0 }) }
const count = v => { let n = 0; for (; v; v &= v - 1) n++; return n };
/* everything one shell can do: hit a vehicle, or the road between several of them */
export function shots(L, more = 0) { const R = spread(L, more), all = new Set(R); for (let x = -26; x <= 26; x += 1.3) for (let z = 0.6; z < 17.5; z += 1.3) { let v = 0; for (let i = 0; i < L.length; i++) if (off(L[i], x, z) <= SHOT) v |= R[i]; if (v) all.add(v >>> 0) } /* what another one does as well, and more, is not worth keeping */ const S = [...all].sort((a, b) => count(b) - count(a)), keep = []; for (const s of S) if (!keep.some(k => (s & ~k) === 0)) keep.push(s >>> 0); return keep }
/* the fewest shells that clear the street, or 9 for more than `most` */
export function fewest(L, S, most = 6) { const full = L.length > 31 ? 0xffffffff : (1 << L.length >>> 0) - 1 >>> 0; const go = (left, n) => { if (!left) return n; if (n >= best - 1) return 99; /* the vehicle that fewest shells can reach comes first */ let pick = null; for (let i = 0; i < L.length; i++) if (left >>> i & 1) { const c = S.filter(s => s >>> i & 1); if (!pick || c.length < pick.length) pick = c } for (const s of pick) { const r = go((left & ~s) >>> 0, n + 1); if (r < best) best = r } return best }; let best = most + 1; go(full, 0); return best > most ? 9 : best }
/* ---- making one: four lanes of standing traffic, with a gap here and there ---- */
export const dice = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const NAMES = Object.keys(SORT), SUM = NAMES.reduce((a, k) => a + SORT[k].n, 0), sort = r => { let v = r() * SUM; for (const k of NAMES) if ((v -= SORT[k].n) < 0) return k; return 'car' };
function deal(r, gas) { const L = [];
  for (let i = 0; i < 4; i++) { let x = -WIDE[i] + r() * 2.2; for (;;) { const most = 1 + (r() * 3.4 | 0); let n = 0; for (; n < most; n++) { const s = sort(r), l = SORT[s].l; if (x + l > WIDE[i]) break; L.push({ s, x: x + l / 2, z: LANES[i], i }); x += l + 0.6 + r() * 0.7 } if (n < most) break; x += r() < 0.72 ? 1.8 + r() * 1.1 : 3.6 + r() * 1.2 } }
  /* the pickups with the gas tanks stand in the two middle lanes, not at the ends */
  const mid = L.filter(a => a.s === 'car' && (a.i === 1 || a.i === 2) && Math.abs(a.x) < 15); for (let n = 0; n < gas && mid.length; n++) { const a = mid.splice(r() * mid.length | 0, 1)[0]; a.s = 'gas'; for (let q = mid.length - 1; q >= 0; q--) if (Math.abs(mid[q].x - a.x) < 14) mid.splice(q, 1) } return L }
/* level: 0 for the first district, up from there. Deals until one fits: it takes all three shells to clear it, one good shell is a big moment but not the whole street, and shooting anywhere is not enough */
export function jam(level, seed, tries = 400) { const r = dice(seed), want = SHELLS, gas = level > 1 ? 2 : 1, most = level ? 0.55 : 0.62, wild = level ? 0.23 : 0.28; let best = null;
  for (let t = 0; t < tries; t++) { const L = deal(r, gas), n = L.length; if (n < 21 || n > 31 || L.filter(a => a.s === 'gas').length < gas) continue; const big = L.filter(a => SORT[a.s].big).length; if (big < 3 || big > 8) continue;
    const S = shots(L), top = count(S[0]) / n, R = spread(L), any = R.reduce((a, v) => a + count(v), 0) / n / n, few = fewest(L, S), miss = Math.abs(few - want) * 2 + Math.max(0, top - most) * 8 + Math.max(0, 0.36 - top) * 8 + Math.max(0, any - wild) * 8; if (!best || miss < best.miss) best = { L, few, top, any, miss, t }; if (miss === 0) break }
  return best }
/* the n-th vehicle in a row, and what it pays */
export const worth = (s, n) => PAY * SORT[s].pay * Math.min(n, TOP);
