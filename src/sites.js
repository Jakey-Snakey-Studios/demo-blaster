/* What there is to knock down. A building: skin, bays wide (3 m each), floors, tint, extras.
   Skins: p r t brick and plaster apartments; f factory; a b c d e office towers; k parking garage; u building site (a crane when the gap before it is 3.5 m or more); h brick smokestack (nx 1, nz 1).
   Extras: gap (metres of open ground before it), secs (parts it breaks into), keep (must be left standing), roof. */
const W = 0xffffff, GREY = 0xc4bdb8, COOL = 0xc3ccd2, WARM = 0xe8d6cc, OLIVE = 0xd4d9c8, B = (skin, nx, fl, tint = W, o = {}) => ({ skin, nx, fl, tint, ...o });
export const LIGHT = { morning: { name: 'Morning', sun: [0xffc892, 4.4, -62, 36, 25], sky: 0.9 }, noon: { name: 'Midday', sun: [0xffeedb, 4.3, 48, 48, 38], sky: 3.6 }, sunset: { name: 'Sunset', sun: [0xffa566, 4.8, -58, 24, 30], sky: 0.5 } };
const brown = [B('r', 5, 5, GREY), B('t', 6, 6), B('p', 4, 7), B('r', 6, 5, COOL)], brown2 = [B('t', 5, 6, OLIVE), B('p', 7, 5), B('r', 4, 8), B('t', 5, 6)];
const works = [B('f', 7, 4), B('f', 4, 6, GREY, { gap: 1.5 }), B('f', 8, 4, WARM, { gap: 1.5 })], works2 = [B('f', 6, 5, COOL), B('k', 6, 4), B('f', 7, 5)], works3 = [B('f', 9, [4, 7, 4]), B('t', 4, 6, OLIVE, { gap: 1 }), B('f', 6, 5, GREY)];
const park = [B('k', 8, 5), B('u', 6, 6, W, { gap: 4 }), B('t', 4, 5, W, { gap: 1.5 })], park2 = [B('u', 5, 6), B('k', 7, 6, W, { gap: 1.5 }), B('a', 5, 8, W, { gap: 1.5 })];
const towers = [B('b', 5, 8, COOL), B('c', 5, 9), B('e', 6, 8), B('a', 5, 9)], towers2 = [B('d', 5, 9), B('a', 6, 8, COOL), B('b', 4, 10), B('c', 6, 8)];
const down = [B('c', 6, [7, 11], W, { high: 1 }), B('b', 9, [6, 12, 6]), B('d', 6, [11, 7])], down2 = [B('e', 6, [6, 10]), B('a', 9, [8, 13, 8], W, { gap: 1 }), B('k', 6, 5, W, { gap: 1 })];
const stack = (fl, tint) => B('h', 1, fl, tint, { nz: 1, gap: 2.6 }), yard = [B('t', 5, 5, OLIVE), B('u', 8, 6, W, { gap: 4 }), B('b', 4, 8, COOL, { gap: 1 })], yard2 = [B('u', 6, 5, W, { gap: 4 }), B('r', 5, 5, GREY, { gap: 1 }), B('u', 6, 6, W, { gap: 1 })];
const stacks = [B('f', 5, 4), stack(12, W), B('f', 4, 5, WARM, { gap: 2.6 }), stack(10, GREY), B('f', 5, 4, COOL, { gap: 2.6 })];
const main = [B('t', 5, 6, OLIVE), B('k', 6, 4, W, { gap: 1 }), B('c', 5, 9, W, { gap: 1 }), B('f', 5, 5, W, { gap: 1 })];
const slim = (skin, fl, tint) => B(skin, 3, fl, tint, { secs: 1, gap: 2.6 }), domino = [slim('a', 9), slim('r', 8, GREY), slim('c', 8), slim('t', 7), slim('e', 7), slim('p', 6)];
export const SITES = [{ name: 'Main Street', row: main }, { name: 'Brownstone Row', row: brown }, { name: 'Old Works', row: works3 }, { name: 'Park And Wreck', row: park, high: 1, pic: '3b' }, { name: 'Four Towers', row: towers }, { name: 'Downtown', row: down, high: 1 }, { name: 'Domino Run', row: domino, high: 1 }, { name: 'Under Construction', row: yard, high: 1, pic: 8 }, { name: 'Smokestacks', row: stacks, high: 1, pic: 9 }, { name: 'Surprise Me', row: null, pic: 7 }];
/* par: cannon shots for three stars, throws: the same for the Gravity Beam (two stars at 1.5 times that). Set from tools/qa/sim_casual.mjs so that loose aim earns two. limit and most: out of shots, cannon and beam. */
export const JOBS = [
  { name: 'First Swing', light: 'morning', brief: 'Shoot out the ground floor. When the columns go, the building goes.', par: 15, throws: 10, s: [{ row: [B('p', 5, 4), B('f', 5, 3, W, { gap: 4 })] }] },
  { name: 'Brownstone Row', light: 'morning', brief: 'Two blocks of old brick. Leave nothing standing.', par: 55, throws: 42, s: [{ row: brown }, { row: brown2 }] },
  { name: 'Park And Wreck', light: 'noon', brief: 'The parking garages are full. Bring them down, cars and all.', par: 95, throws: 35, pic: '2b', s: [{ row: park, high: 1 }, { row: park2 }] },
  { name: 'Careful Now', light: 'noon', brief: 'Leave the green buildings standing. A building falls towards the side you shoot out.', par: 22, throws: 13, keep: 1, s: [{ row: [B('r', 4, 5, GREY, { keep: 1 }), B('a', 4, 7, W, { secs: 1, gap: 1.5 })], shift: -13, hint: 1 }, { row: [B('t', 4, 5, W, { keep: 1 }), B('f', 8, 6, W, { gap: 3 }), B('r', 4, 5, COOL, { keep: 1, gap: 3 })] }] },
  { name: 'Domino Run', light: 'sunset', brief: 'Six buildings in a row. Start at the end and let them do the work.', par: 9, throws: 8, limit: 20, most: 18, s: [{ row: domino, high: 1 }] },
  { name: 'Old Works', light: 'sunset', brief: 'Three factory yards, water tanks included.', par: 90, throws: 48, s: [{ row: works }, { row: works2 }, { row: works3 }] },
  { name: 'Four Towers', light: 'noon', brief: 'Eight office towers in two blocks. Cut one high and its own weight does the rest.', par: 68, throws: 44, s: [{ row: towers }, { row: towers2 }] },
  { name: 'Downtown', light: 'sunset', brief: 'The tallest blocks in the city. Take them apart from any floor you like.', par: 80, throws: 42, s: [{ row: down, high: 1 }, { row: down2, high: 1 }] },
  { name: 'Under Construction', light: 'morning', brief: 'Two building sites. Three hits on the crane and it comes down on whatever is beside it.', par: 68, throws: 35, s: [{ row: yard, high: 1 }, { row: yard2, high: 1 }] },
  { name: 'Smokestacks', light: 'sunset', brief: 'Drop the smokestacks across the factory roofs.', par: 26, throws: 15, s: [{ row: stacks, high: 1 }] }];
const pick = a => a[Math.random() * a.length | 0];
/* a new street every time */
export function surprise() { const row = []; let w = 0, high = 0; while (w < 56) { const skin = pick(['p', 'r', 't', 'f', 'f', 'a', 'b', 'c', 'd', 'e', 'k', 'u', 'h']), tall = 'abcde'.includes(skin), nx = pick(skin === 'h' ? [1] : skin === 'k' ? [6, 7] : skin === 'u' ? [5, 6, 7] : [3, 4, 5, 6]), gap = !row.length ? 0 : skin === 'u' ? 4 : skin === 'h' ? 2.6 : pick([0, 0, 1, 1.5, 3]), step = tall && nx === 6 && Math.random() < 0.5, fl = step ? pick([[6, 10], [11, 7]]) : skin === 'h' ? pick([9, 10, 11]) : tall ? pick([7, 8, 9, 10]) : pick(skin === 'k' ? [4, 5] : [4, 5, 6, 7]); if (step || skin === 'u' || skin === 'h') high = 1; row.push(B(skin, nx, fl, pick([W, W, GREY, COOL, WARM, OLIVE]), { gap, ...(skin === 'h' ? { nz: 1 } : {}) })); w += nx * 3 + gap } return { row, high } }
/* set a row out along the street, centred on what the player sees */
export function place(row, shift = 0) { const all = row.reduce((n, b) => n + b.nx * 3 + (b.gap || 0), 0); let x = -all / 2 + 1 + shift; return row.map(b => { x += b.gap || 0; const o = { ...b, x }; x += b.nx * 3; return o }) }
