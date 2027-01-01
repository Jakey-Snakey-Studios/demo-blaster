/* Rampage: district after district, three streets each. Shells never run out. The police and the army shoot back, the robot's armour carries over from street to street, and the run is over when it is gone.
   Only rules in here, no pictures. */
export const ARMOUR = 100, REPAIR = 30, PER = 3;
/* what an upgrade says on its card, for each time it can be taken. max 0: as often as you like */
export const UPS = [
  { id: 'blast', name: 'Bigger Blast', max: 2, text: ['Every blast blows open two parts of a building.', 'Blasts also shake the buildings next door.'] },
  { id: 'fire', name: 'Hotter Fires', max: 2, text: ['When a fire sets something off, the building cracks.', 'Fires set things off twice as fast.'] },
  { id: 'fall', name: 'Heavier Falls', max: 2, text: ['Falling buildings hit half again as hard.', 'Falling buildings hit twice as hard.'] },
  { id: 'scrap', name: 'Flying Scrap', max: 2, text: ['A wrecked car or tank cracks the building behind it.', 'It cracks the building in two places.'] },
  { id: 'quick', name: 'Quick Loader', max: 2, text: ['The laser burns through a quarter faster.', 'And a quarter faster again.'] },
  { id: 'plate', name: 'Armour Plate', max: 0, text: ['25 more armour, and repaired in full.'] },
  { id: 'patch', name: 'Field Repairs', max: 0, text: ['15 more armour patched up after every street.'] },
  { id: 'pay', name: 'Bigger Bill', max: 0, text: ['Every street from now on pays a quarter more.'] }];
export const newRun = () => ({ k: 0, hp: ARMOUR, max: ARMOUR, ups: { blast: 0, fire: 0, fall: 0, scrap: 0, quick: 0, plate: 0, patch: 0, pay: 0 }, total: 0, chain: 0, wrecked: 0, heat: -2 });
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
/* the street the run is on, its district, and how many times round. n: how many streets there are in all */
export const street = (R, n) => R.k % n, district = (R, n) => R.k % n / PER | 0, round = (R, n) => R.k / n | 0;
export const pay = (R, v) => v * (1 + 0.25 * R.ups.pay);
/* seconds between shells, as a share of the usual */
export const loader = R => 0.75 ** (R ? R.ups.quick : 0);
/* Heat: whoever comes out of a street hardly scratched gets more of them in the next one, whoever comes out badly gets fewer. So a run ends for a good player too, and a beginner is left alone. A run starts two steps below zero: a street holds eight or nine buildings, and somebody slow stands in it for a minute */
export const HOT = 30, warmer = R => Math.max(-3, Math.min(HOT, R.heat + (R.hp > R.max * 0.75 ? 1 : R.hp < R.max * 0.4 ? -1 : 0)));
/* the street is flat: count it, patch the armour up a little and move on. Returns what was repaired */
export function onward(R, bill, chain) { R.total += pay(R, bill); R.chain = Math.max(R.chain, chain); R.k++; R.heat = warmer(R); const was = R.hp; R.hp = Math.min(R.max, R.hp + REPAIR + 15 * R.ups.patch); return R.hp - was }
/* on to the next stretch of the same street: a breather, and the army takes note of how it went, as after a street. Nothing is counted yet. Returns what was repaired */
export const BREATH = 30, /* nobody walks into the next stretch with less than this share of the armour: there is no upgrade card on the way */ LEAST = 0.75;
export function breather(R) { R.heat = warmer(R); const was = R.hp; R.hp = Math.min(R.max, Math.max(R.max * (R.k < PER ? 1 /* in the first district it is mended in full */ : LEAST), R.hp + BREATH + 15 * R.ups.patch)); return R.hp - was }
/* three cards, never one that is used up. Three of them can be taken for ever, so there are always three to choose from */
export function offer(R) { return shuffle(UPS.filter(u => !u.max || R.ups[u.id] < u.max)).slice(0, 3) }
export function take(R, id) { R.ups[id]++; if (id === 'plate') R.max += 25, R.hp = R.max }
/* the upgrades as rules the buildings understand; no run, no upgrades. tough: every time round, each building has one more part to blow open */
export function rules(RULE, R, n = 15) { const u = R ? R.ups : {}; RULE.zones = !!R; RULE.power = u.blast ? 2 : 1; RULE.wide = u.blast > 1; RULE.hot = u.fire > 0; RULE.heavy = u.fall || 0; RULE.scrap = u.scrap || 0; RULE.tough = R ? round(R, n) : 0 }
