/* Rampage Run: the streets back to back. Shells that are left come along, a flat street brings a few more and one upgrade, and the run is over when the shells are gone and something still stands.
   Only rules in here, no pictures, so tools/qa/runs.mjs can play whole runs without a graphics card. */
export const START = 4, FRESH = [2, 2, 2, 1, 3, 2];
/* what an upgrade says on its card, for each time it can be taken. max 0: as often as you like */
export const UPS = [
  { id: 'blast', name: 'Bigger Blast', max: 2, text: ['Low shells crack twice as deep.', 'Low shells also crack the big buildings next door.'] },
  { id: 'fire', name: 'Hotter Fires', max: 2, text: ['When a fire sets something off, the building cracks.', 'Fires set things off twice as fast.'] },
  { id: 'fall', name: 'Heavier Falls', max: 1, text: ['Falling buildings hit twice as hard.'] },
  { id: 'shells', name: 'Extra Shells', max: 0, text: ['Two more shells, right now.'] },
  { id: 'pay', name: 'Bigger Bill', max: 0, text: ['Every street from now on pays a quarter more.'] }];
export const newRun = () => ({ k: 0, bank: START, ups: { blast: 0, fire: 0, fall: 0, shells: 0, pay: 0 }, total: 0, chain: 0, order: [0, 1, 2, 3, 4, 5] });
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
/* the street the run is on: the six in order, then the six again in any order, and so on */
export const street = R => R.order[R.k % 6], round = R => R.k / 6 | 0;
/* shells that come with the next street: one fewer each time round, never less than one */
export const fresh = R => Math.max(1, FRESH[street(R)] - round(R));
export const pay = (R, v) => v * (1 + 0.25 * R.ups.pay);
/* the street is flat: count it and move on. Returns the shells that came with the next one */
export function onward(R, left, bill, chain) { R.total += pay(R, bill); R.chain = Math.max(R.chain, chain); R.k++; if (R.k % 6 === 0) { const last = R.order[5]; do shuffle(R.order); while (R.order[0] === last) } const n = fresh(R); R.bank = left + n; return n }
/* three cards, never one that is used up */
export function offer(R) { return shuffle(UPS.filter(u => !u.max || R.ups[u.id] < u.max)).slice(0, 3) }
export function take(R, id) { R.ups[id]++; if (id === 'shells') R.bank += 2 }
/* the upgrades as rules the buildings understand; no run, no upgrades. tough: every time round, each building takes one more crack */
export function rules(RULE, R) { const u = R ? R.ups : {}; RULE.power = u.blast ? 2 : 1; RULE.wide = u.blast > 1; RULE.hot = u.fire > 0; RULE.heavy = u.fall > 0; RULE.tough = R ? round(R) : 0 }
