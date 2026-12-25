/* Endless Chain Reaction: one street after another until the shells run out. A street hands out exactly the shells it can be done with; whatever is saved goes into the bag, and the bag pays for mistakes.
   Only rules in here, no pictures. */
import { rowOf } from './sites.js';
/* spare shells at the start, the most the bag holds, and what it costs to flatten one that had to stay */
export const BAG = 4, MOST = 8, FINE = 2;
/* five steps, each a little harder, and easiest first within a step: shells, then the row as text (see rowOf in sites.js).
   Made at random and solved with the rules of tools/qa/streetmath.mjs; no gap is a close call, and the best opening of every street was played with the real physics at 60 and 144 steps a second without one miss. */
const STREETS = [
 [
  '2 0:g7 c9 G5 p8 e6', '2 0:r6 C8 g5 r7 c5', '2 0:r7 p8 E7 p9 e5', '2 0:t9 P5 c6 j5 t6', '2 0:g5 p5 i7 G6 p8', '2 0:c9 R5 p5 g5 c5', '2 0:i6 g6 P5 r6 i5', '2 0:p6 D6 j7 c7 a7', 
  '2 0:i6 t5 E7 j5 r5', '2 0:c8 P5 a7 r5 p5', '2 0:t7 e6 J6 r8 g7', '2 0:t6 c5 a7 R6 t8', '2 0:e5 R6 t6 j7 t5', '2 0:t6 E6 p5 i6 p7 j7', '2 0:c7 e6 p7 C7 j7 a5', '2 0:g5 i8 C8 i6 a6 t7', 
  '2 0:e6 i6 g7 p7 D6 j5', '2 0:r6 G5 e7 c6 a7 t6', '2 0:a5 e7 g7 C7 a8 t6', '2 0:i5 p7 t7 a6 B6 g7', '2 0:a7 j5 i6 t5 D6 r7', '2 0:g9 A7 e5 p7 r7 e5', '2 0:E7 i6 j6 i6 r7', 
  '2 0:c5 e6 c7 r6 D7', '2 0:D6 g7 i6 p5 g7', '2 0:r5 g6 r7 i5 A7', '2 0:G6 j6 r5 t6 c6', '2 0:A7 c5 e6 g5 r7', '2 0:r6 c5 a6 g6 t5 B7', '2 0:J6 p5 j6 g5 p6 g6', '2 0:c6 p7 c6 p6 g7 R5', 
  '2 0:g5 p7 e5 j6 p5 B7'
 ],
 [
  '3 0:r9 A8 14:t8 r5 3:Y', '3 0:P6 a6 10:j5 r8 j6', '3 0:p5 H 12:A8 p5 14:g7', '3 0:p7 11:t6 D7 9:H t6', '3 0:c9 p5 14:A8 g5 i6', '3 0:a6 g6 c7 J5 10:r6', '3 0:g6 10:B7 3:Y 9:i9 g5', 
  '3 0:Y 3:g9 r5 11:A7 i9', '3 0:t5 i6 D7 a5 g7 12:e5', '3 0:c9 J6 g6 11:e5 c9 t5', '3 0:p6 c7 J6 c8 14:t6 r8', '3 0:p6 a7 e7 C7 14:H 14:g6', '3 0:j7 11:C7 14:H r9 i5', 
  '3 0:j6 r5 9:B7 r5 10:t8', '3 0:Y 11:C7 11:g5 i9 j7', '3 0:E7 11:g6 r6 c7 p5', '3 0:F4 11:g7 j9 3:Y 3:j8', '3 0:B7 11:r6 g5 3:Y 3:H', '3 0:a6 i6 r6 p5 14:H 8:R6', 
  '3 0:c6 D6 i6 p5 3:Y 3:r6 14:p7', '3 0:p8 i6 11:j6 r7 e5 P5 H', '3 0:p8 3:Y 3:i5 j5 11:c6 G6 H', '3 0:p7 j6 c7 14:a7 p6 C8 j5', '3 0:p6 i6 3:Y 3:c7 14:R5 p9', '3 0:H 9:p5 B7 12:a5 i7 c7', 
  '3 0:D6 i9 r5 10:g5 c8 3:Y', '3 0:r7 e7 D7 14:p6 3:Y 3:a9', '3 0:e8 R5 10:t5 p5 3:Y 3:p8', '3 0:t7 r7 e6 14:j6 3:Y 3:D7', '3 0:H 12:r5 e5 14:a5 G6', '3 0:E6 a8 c5 9:i5 10:j9', 
  '3 0:H e6 j5 t6 11:P6 12:H', '3 0:E7 11:p5 c6 g7 H H', '2 0:a9 g9 8:P5 11:H H t8', '3 0:a5 r7 3:Y 3:e7 g7 12:R6', '3 0:a7 e9 11:t7 j6 10:C6', '3 0:j6 g5 e7 j6 e6 J6 12:a6', 
  '3 0:J6 i8 14:p5 3:Y 3:i8 a7 3:Y', '3 0:i6 A7 11:j6 t5 e7 a6 H', '3 0:r6 t8 r7 14:J5 a6 g5 e5', '3 0:H c8 10:E6 12:g5 e9 10:i6', '3 0:r5 c5 H 8:P5 11:g5 9:c8', '3 0:e5 9:H g7 J5 14:t6', 
  '3 0:t5 E7 c9 11:R5 8:Y 3:a9'
 ],
 [
  '2 0:j5 t8 10:p6 i7 E6! r7', '3 0:a8 t9 11:g5 12:r5 J5! t5', '3 0:t9 R6! e5 g5 r7 e5 G6', '3 0:G5 e9 8:A7! i5 3:Y 3:r5 t7', '3 0:E6 p6 12:H e5! 3:Y 3:r8', '3 0:i6 a5! e6 C7 t8 e7', 
  '3 0:g7 H g8 9:C7 11:r7! c9', '3 0:Y 3:c5! p6 B7 3:Y 3:a5', '3 0:g6 t6! 11:r7 e7 g5 J6', '3 0:a7 r7 3:Y 12:p6! 12:G6 r7', '3 0:a9 D6 i6 e7 t5! e6', '3 0:r6 A7 j5 e5! g7 3:Y', 
  '3 0:g6 t5 e7! 14:a6 t5 J5', '3 0:r6 c6 p7 i5! 10:p5 E7 i8', '3 0:a6 C7 p7 t7 14:i5! 8:r9 p6', '2 0:r7 c5 t6 B7! c5 8:g8 H', '3 0:A7 R5! j7 g7 c6 3:Y 3:e5', '3 0:g5 11:H p7 c6! i6 B6', 
  '3 0:R5 14:Y 3:t5 H 14:c5! p6', '3 0:E6 3:Y 3:c7! 3:Y 3:e6 t6', '3 0:H c5 t7 14:r5! P5 t6', '3 0:A7 e5 a5 r6! a6 i6', '3 0:j6 a5 j7! 11:E6 8:g9 c9', '3 0:c6 14:H B6 c9 P6! 3:Y 3:t9', 
  '3 0:i5 c6 j7 r7 i7! G5', '3 0:P6 B6! e7 g5 9:i8 j9', '3 0:i6 c5 i7! a7 B6 g8 j7', '3 0:t9 A7 e5 p6 e5! t6 r6', '3 0:c5 g5 j5 p5! 9:j5 g8 R6', '3 0:Y 3:i6! j7 g6 R5 i8 r5', 
  '3 0:R6 a9 11:p6! g5 c6 p6 c5', '3 0:G6 i7 j7 p7! 11:g5 8:c9 r8', '3 0:j6 r7 c6 j6! g7 p7 A7', '3 0:r8 3:Y 3:Y 3:i9 r5! 10:c9 E7', '3 0:r6 p9 J5 e5! p7 e7', '3 0:Y 14:H p9 J5 p7! c5', 
  '3 0:p9 G6 c7! i5 g7 e6', '3 0:c8 H 3:Y 3:i5! J5 a6', '3 0:t9 3:Y 3:t6! P6 3:Y 3:r6', '3 0:H j5 p6! G5 a6 j7', '3 0:i7 r8 P6 i5! 10:p8 a7', '3 0:c7 3:Y 3:g5! 3:Y 11:B6 9:r8', 
  '3 0:R5 e6! p7 r7 i5 p6 H', '3 0:g5 r5 j7 c7! J6 9:e9', '3 0:e6 a7! 11:C6 g8 8:p5 e6', '3 0:i5 p8 10:c6 r8 E7 p7! e7', '3 0:R6 a8 H 10:r6 11:c7! i9 e5', 
  '3 0:c8 i6 10:Y 3:a5 G5 t6! 11:e9'
 ],
 [
  '4 0:p5 G5 H j7! A8 p9', '4 0:e9 D7 3:Y 3:j6! A8 r6', '4 0:D7 10:Y 3:R6! i5 r7 e7 A8', '4 0:R6 c5 D6! i6 g6 c5 R6 c8', '4 0:c8 j9 10:P5 C8 G6! e6 c7', '4 0:r9 E6! P6 H i9 3:Y 3:C7', 
  '4 0:Y 3:g7 c5! 12:E7 p8 C7 3:Y', '4 0:e5 J5 g9 J5! D7 g7 p5 g5', '4 0:Y 3:j6 E7 j7! e7 P5', '4 0:Y 3:A7 P6! A7 g5 j5 3:Y', '4 0:Y 10:E6 3:Y 3:r8 G6! R6 a7', '4 0:c7 i6! R5 t6 P5 r5', 
  '4 0:r7 D6 P6 t6! p5 e7', '4 0:i9 H p7! J5 A7 e5', '4 0:R6 e7! 3:Y 3:C6 a6 t6 a5', '4 0:H j7 C7 i5 c7 r6 10:t6! B6', '4 0:t8 9:H g6 e5! p5 E6 A7', '4 0:H r7! e5 i5 A7 t7 E6', 
  '4 0:i5 B7 a7 D6 J5! e6 a5 e5', '4 0:t9 8:c8 H G6 j7! G6', '4 0:R6 H 9:H J5 t5! p5', '3 0:g6 j6 D6 C6! g5 r5 9:e8', '4 0:i7 B6 g6 t6! p5 c6 a7 J5', '4 0:H e7 D7 i7 r7 p5! g7 A8', 
  '4 0:e7 g7 E6 a5! 8:J5 e6 g6', '4 0:H G5 c5! 14:R6 g6 14:H p7', '4 0:P6 j8 10:R5 G5! 9:H H', '4 0:B6 C7 t6! H 12:Y 3:e5', '4 0:e8 t8 9:Y 3:r7! A8 P5', '4 0:D7 B7 g7! 3:Y 3:t9 8:a5', 
  '4 0:a6 10:H H P6 A7! R6', '4 0:t5 j5! D7 E7 8:H 8:e9', '4 0:H 12:r7! B6 i6 R6 t8 p7', '4 0:t5 g5 i6! D7 r7 P6 c6', '4 0:j7 H H c7 r5 C8! R6 A7', '4 0:j7 H G5 p5! e5 g7 H B6', 
  '4 0:r6 a6 B6 p5 r6! P5 e9 t7', '4 0:Y 12:G5 p7! j6 A7 g5 r6', '4 0:R5 p7 J5 c7! H 14:a5 c9', '4 0:A8 r6 a6! E6 i5 a7 j7 p5', '4 0:e6 j9 H t8 B7 R6 p5! 3:Y', 
  '4 0:D6 j9 11:p6 c7 P5! C6 i9', '4 0:p6 10:H A7 i7 a7 C6 a5! i5'
 ],
 [
  '4 0:D6 e5! j5 c6 i5 J5! a7', '4 0:e5 14:H e5! A8 e9 J6! e7', '4 0:r6 i6! c6 r5 t7 C7! G6', '4 0:Y 3:e7! P5 g6 A8! g5 r5', '4 0:i6 D7! p8 D6 a7! 3:Y 3:g5', 
  '4 0:t7 P6! r8 c5 3:Y 3:c5! P6', '4 0:Y 10:t5 J5! i7 p5 C8! E6', '4 0:g6 i6 3:Y 3:G6 e7! t5! C8', '4 0:j5 t9 8:e5! j7 a7 B6! C6', '4 0:R5 i7! a5 r6 C8! 3:Y 3:t5', 
  '4 0:j7 3:Y 3:C8! e5 B7 t5! c7', '4 0:G6 e5! t6 3:Y 3:C8! p6 j7', '4 0:E6 r7! 3:Y 3:j7 t6 P6! c6', '4 0:c9 10:Y 3:r5 B7! i6 j7! B7', '4 0:j7 g7! D6 e6 g7 A7! e6', 
  '4 0:g7 D6! p5 t7! 3:Y 3:i6 D7 p7', '4 0:a6 P5! R6 3:Y 3:a6! r6 p7 a6', '4 0:H e5! 9:c8 B6! c7 3:Y 3:p7 B7', '4 0:H p8 C6! t5 p5! t6 R6 t5', '4 0:a6 D6 r5 p6! r6! G5 j8 3:Y', 
  '4 0:H a7 C7 a7! j5! e6 C8 p9', '4 0:G5 c5 P6 i5! e7! a7 c7', '4 0:H j5! r5! C6 r5 c6 G6', '4 0:t7 j5! t6! A7 c6 g5 P5', '4 0:E7 B7 i6! a7! g7 i6 p5', '4 0:e5 H 3:Y 3:i7! g5! A8 R6', 
  '4 0:t9 E6 g6! 10:j9 A7! t5 e7', '4 0:g6 p6 C8! 3:Y 3:a7! E7 a7', '4 0:j7 C8 g7! p5 C6! j9 c7', '4 0:a7 E7 r5! 12:H H C6! g7', '4 0:r5 E7 g7! H 11:D7! e9 H', '4 0:i6 E6 r6! c7 t6 D7! j5', 
  '4 0:g8 C8! H 9:H a5! R6 j5', '4 0:a7 3:Y 3:C6 r6! 3:Y 3:C8! i9', '4 0:a7 c9 J5! H r7! B7 g5', '4 0:g5 r5 D7 j6! t6! C6 e5', '4 0:R6 j7 c7! r7 E6! 3:Y 3:c9 e8', 
  '4 0:j7 p9 J5 c7 A8 g6! i6! t5', '4 0:c7 p5 3:Y 3:D7! e5 P6 r5! H', '4 0:j6 g5 P5! g9 J6 g6! i5 t6', '4 0:t8 9:D7 e7! 3:Y 3:B6! 3:Y 3:i8', '4 0:j5 i5! a5 C7! E7 3:Y 3:H r9', 
  '4 0:H t6 B7 j6! g7 t6 E6! i9', '4 0:H 12:C7 r5 c7 j5! t6! B7 c7', '4 0:H e7! c6! G6 c8 A7 r7 11:i9', '4 0:H D7! g6! B6 8:t8 3:Y 3:J6'
 ]];
const LIGHT = ['morning', 'noon', 'sunset', 'night'], step = k => k < 2 ? 0 : k < 5 ? 1 : k < 9 ? 2 : k < 14 ? 3 : 4;
export const newLong = () => ({ k: 0, bag: BAG, total: 0, chain: 0, fines: 0 });
/* the next street of a run, as a job. seen: names of streets played lately, on this device, newest last; it is added to. Later streets come from the harder end of their step */
export function draw(R, seen) { const L = STREETS[step(R.k)], from = R.k < 20 ? 0 : L.length >> 1, all = L.slice(from), fresh = all.filter(t => !seen.includes(t)), t = (fresh.length ? fresh : all)[Math.random() * (fresh.length || all.length) | 0]; seen.push(t); while (seen.length > 90) seen.shift(); R.row = t; return job(R) }
/* the same street again, or the one just drawn. The shells in the bag come on top of the street's own */
export function job(R) { const own = +R.row[0]; return { chain: 1, long: 1, id: 'long', name: 'Street ' + (R.k + 1), light: LIGHT[(R.k / 2 | 0) % 4], own, shells: own + R.bag, bill: [1, 1], brief: '', straight: 1, s: [{ view: 2, wide: 46, row: rowOf(R.row.slice(2)) }] } }
/* flat: used is how many shells it took. Returns how many went into the bag, or came out of it */
export function done(R, used, bill, chain) { const was = R.bag, left = +R.row[0] + R.bag - used; R.bag = Math.min(MOST, left); R.total += bill; R.chain = Math.max(R.chain, chain); R.k++; return R.bag - was }
/* one that had to stay is down: two shells, and the street again. False: the bag cannot pay for it and the run is over */
export function fine(R, used) { const spent = Math.max(0, used - +R.row[0]); if (R.bag - spent < FINE) return false; R.bag -= spent + FINE; R.fines++; return true }
