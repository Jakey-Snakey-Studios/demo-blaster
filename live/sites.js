/* What there is to knock down. A building: skin, bays wide (3 m each), floors, tint, extras.
   Skins: p r t brick and plaster apartments; f factory; a b c d e office towers; k parking garage; u building site (a crane when the gap before it is 3.5 m or more); h brick smokestack (nx 1, nz 1).
   Extras: gap (metres of open ground before it), secs (parts it breaks into), keep (must be left standing), roof. */
const W = 0xffffff, GREY = 0xc4bdb8, COOL = 0xc3ccd2, WARM = 0xe8d6cc, OLIVE = 0xd4d9c8, B = (skin, nx, fl, tint = W, o = {}) => ({ skin, nx, fl, tint, ...o });
export const LIGHT = { morning: { name: 'Morning', sun: [0xffc892, 4.4, -62, 36, 25], sky: 0.9 }, noon: { name: 'Midday', sun: [0xffeedb, 4.3, 48, 48, 38], sky: 3.6 }, sunset: { name: 'Sunset', sun: [0xffa566, 4.8, -58, 24, 30], sky: 0.5 },
  /* night: the sun is the moon. bg and env: how bright the sky is and how much light it gives. sky: which part of it is behind the street, skyLight: which part lights it (the blue one). air: what dust and smoke are multiplied by. glow: how many windows are lit */
  night: { name: 'Night', sun: [0xa9c2ff, 1.9, -40, 46, 34], sky: 5, skyLight: 2.2, night: 1, bg: 0.42, env: 0.78, fog: 0x1b2536, air: [0.38, 0.42, 0.54], glow: 0.42 },
  /* rain: how hard it comes down (rain.js). over: clouds from end to end. drops: the colour of the rain in this light. near, far: how far one can see through it (60 and 260 on a dry day) */
  storm: { name: 'Storm', sun: [0xc6d3e0, 1.25, -44, 58, 36], sky: 4.6, over: 1, rain: 1, bg: 0.36, env: 0.86, fog: 0x78828b, near: 46, far: 190, air: [0.6, 0.64, 0.7], glow: 0.34, drops: [0.62, 0.7, 0.78] },
  stormnight: { name: 'Night Storm', sun: [0xa9c2ff, 1.35, -40, 46, 34], sky: 4.6, over: 1, night: 1, rain: 1, bg: 0.085, env: 0.3, fog: 0x1a212d, near: 46, far: 200, air: [0.34, 0.38, 0.5], glow: 0.5, drops: [0.36, 0.43, 0.54] } };
/* a run that goes round again meets other weather: every lap moves each street one step along this ring */
const RING = ['noon', 'storm', 'morning', 'sunset', 'night', 'stormnight'];
export const lapLight = (light, lap) => lap ? RING[(RING.indexOf(light) + lap) % RING.length] : light;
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
  { name: 'Careful Now', light: 'noon', brief: 'Leave the buildings marked Keep standing. A building falls towards the side you shoot out.', par: 22, throws: 13, keep: 1, s: [{ row: [B('r', 4, 5, GREY, { keep: 1 }), B('a', 4, 7, W, { secs: 1, gap: 1.5 })], shift: -13, hint: 1 }, { row: [B('t', 4, 5, W, { keep: 1 }), B('f', 8, 6, W, { gap: 3 }), B('r', 4, 5, COOL, { keep: 1, gap: 3 })] }] },
  { name: 'Domino Run', light: 'sunset', brief: 'Six buildings in a row. Start at the end and let them do the work.', par: 9, throws: 8, limit: 20, most: 18, s: [{ row: domino, high: 1 }] },
  { name: 'Old Works', light: 'sunset', brief: 'Three factory yards, water tanks included.', par: 90, throws: 48, s: [{ row: works }, { row: works2 }, { row: works3 }] },
  { name: 'Four Towers', light: 'noon', brief: 'Eight office towers in two blocks. Cut one high and its own weight does the rest.', par: 68, throws: 44, s: [{ row: towers }, { row: towers2 }] },
  { name: 'Downtown', light: 'sunset', brief: 'The tallest blocks in the city. Take them apart from any floor you like.', par: 80, throws: 42, s: [{ row: down, high: 1 }, { row: down2, high: 1 }] },
  { name: 'Under Construction', light: 'morning', brief: 'Two building sites. Keep hitting the crane and it comes down on whatever is beside it.', par: 68, throws: 35, s: [{ row: yard, high: 1 }, { row: yard2, high: 1 }] },
  { name: 'Smokestacks', light: 'sunset', brief: 'Drop the smokestacks across the factory roofs.', par: 26, throws: 15, s: [{ row: stacks, high: 1 }] }];
/* Chain Reaction streets, area one. A few shells for a whole street: slim towers go when something falls on them, big buildings stop the chain until they are cracked. Every street is solved by tools/qa/chain.mjs, and the star limits come from its results. Skin w is the water tower (nx 3). */
const thin = (skin, fl, tint = W, gap = 2) => B(skin, 3, fl, tint, { secs: 1, gap }), chimney = (fl, gap = 2) => B('h', 1, fl, W, { nz: 1, gap });
const street = (id, name, light, shells, bill, brief, row, o) => ({ chain: 1, id, name, light, shells, bill, brief, s: [{ view: 2, wide: 46, row, ...o }] });
export const CHAINS = [
  street('c1', 'First Push', 'morning', 3, [40e6, 18e6], 'One low shell fells a slim tower, and it takes the next one with it. Hit its left side and it falls left.', [thin('a', 9), thin('r', 8, GREY), thin('c', 8), thin('t', 7), thin('e', 8), thin('p', 6)]),
  street('c2', 'The Big One', 'noon', 4, [30e6, 15e6], 'The big building in the middle stops the chain. Crack it first with one low shell.', [thin('c', 8), thin('r', 7, GREY), B('p', 4, 6, W, { gap: 2 }), thin('a', 9), thin('t', 7, OLIVE)]),
  street('c3', 'Mind The Gap', 'sunset', 4, [35e6, 15e6], 'Open ground stops most buildings. A smokestack is long enough to reach across.', [thin('a', 8), chimney(12), B('f', 4, 4, WARM, { gap: 9 }), thin('r', 8, GREY), chimney(12), thin('c', 8, W, 9)]),
  street('c4', 'Crane Day', 'morning', 2, [28e6, 12e6], 'Two big buildings, two shells. Shells are free while anything is falling, so crack the next one before it gets hit.', [thin('t', 8, OLIVE), B('b', 4, 7, COOL, { gap: 2 }), B('u', 4, 5, W, { gap: 3.5 }), thin('r', 7), thin('e', 8)]),
  street(10, 'The Long Street', 'sunset', 5, [55e6, 30e6], 'Eight buildings, five shells. Crack the big ones down low, then push from the end.', [thin('a', 9, W, 0), thin('r', 8, GREY), B('p', 4, 6, W, { gap: 2 }), B('u', 4, 5, W, { gap: 3.5 }), chimney(12), B('f', 4, 4, WARM, { gap: 2 }), thin('c', 8), thin('t', 7, OLIVE)], { shift: -1.5 }),
  street('c6', 'Water Tower', 'noon', 4, [52e6, 28e6], 'Only the water tower reaches across the empty lot. Shoot its legs and pick your side.', [thin('c', 9), B('d', 4, 7, W, { gap: 2 }), thin('e', 7), B('w', 3, 9, W, { gap: 3 }), B('a', 4, 8, W, { gap: 12 }), thin('t', 7), thin('r', 8, GREY)]),
  /* area two */
  street('d1', 'Both Ways', 'morning', 3, [45e6, 20e6], 'The big one in the middle blocks both sides. Crack it, then start from whichever end pays more.', [thin('g', 7), thin('r', 6, GREY), thin('i', 8), B('g', 4, 6, W, { gap: 2 }), thin('j', 8), thin('t', 6, OLIVE), thin('i', 7)]),
  street('d2', 'Two Towers', 'noon', 2, [45e6, 22e6], 'Two water towers, two empty lots. One can knock over the other.', [thin('j', 8), B('w', 3, 9, W, { gap: 3 }), thin('g', 8, W, 14), B('w', 3, 9, W, { gap: 3 }), thin('i', 8, W, 14), thin('r', 7, GREY)]),
  street('d3', 'Smoke Signals', 'sunset', 2, [38e6, 20e6], 'Three smokestacks and nothing but gaps. Each one has to reach the next.', [thin('t', 7, OLIVE), chimney(12), thin('g', 8, W, 9), chimney(12), B('f', 4, 4, WARM, { gap: 11.5 }), chimney(12), thin('j', 7, W, 9)]),
  street('d4', 'Heavy Middle', 'noon', 4, [42e6, 22e6], 'Two big ones side by side. Crack both before you push.', [thin('i', 9), thin('j', 8), B('g', 4, 6, W, { gap: 2 }), B('p', 4, 6, COOL, { gap: 2 }), thin('g', 8), thin('r', 7, GREY)]),
  street('d5', 'Split Block', 'morning', 4, [21e6, 11e6], 'The gap is too wide to cross. Treat it as two streets and share the shells.', [thin('g', 8), B('j', 4, 6, W, { gap: 2 }), thin('i', 8), thin('t', 7, OLIVE, 14), B('d', 4, 7, W, { gap: 2 }), thin('g', 7)]),
  street('d6', 'Grand Avenue', 'sunset', 5, [75e6, 35e6], 'Nine in a row, with three big ones in the way. One long chain pays for everything.', [thin('i', 9, W, 0), thin('g', 8), B('j', 4, 6, W, { gap: 2 }), thin('r', 8, GREY), B('g', 4, 6, W, { gap: 2 }), chimney(12), B('p', 4, 5, WARM, { gap: 2 }), thin('j', 8), thin('t', 7, OLIVE)], { shift: -1.5 })];
/* area three: one building has to stay standing, and every street asks for something else. tools/qa/streetmath.mjs works out all the ways to play them */
const stay = b => ({ ...b, keep: 1 });
const three = [
  /* everything next to the one to keep is pushed away from it */
  street('e1', 'Hands Off', 'morning', 2, [22e6, 11e6], 'One building has to stay. Push everything away from it.', [thin('i', 9, W, 0), thin('r', 8, GREY), thin('g', 7), stay(thin('t', 6)), thin('j', 7), thin('a', 9), thin('c', 8)]),
  /* the usual habit, cracking the big one first, loses: left alone it stops the chain, and then it goes the other way */
  street('e2', 'Backstop', 'noon', 3, [18e6, 9e6], 'A big building stops a chain once. Let it do its job before you shoot it.', [thin('j', 8, W, 0), thin('r', 7, GREY), thin('i', 9), B('g', 4, 6, W, { gap: 8 }), stay(thin('t', 7, OLIVE)), thin('c', 8), thin('p', 6)]),
  /* the only way through runs into the one to keep, which can take it, once */
  street('e3', 'One Hit Only', 'sunset', 2, [15e6, 8e6], 'This one is big enough to take a hit. Just the one.', [chimney(12), thin('c', 8, W, 14), thin('g', 7), stay(B('r', 4, 6, W, { gap: 2 })), thin('i', 8), thin('j', 9)]),
  /* a short building may fall towards the one to keep, a smokestack may not */
  street('e4', 'Short And Tall', 'morning', 3, [16e6, 8e6], 'A short building falls short. A smokestack does not.', [chimney(12), thin('c', 8, W, 14), thin('t', 5, OLIVE), stay(thin('r', 7, W, 12)), chimney(12, 12), B('p', 4, 5, WARM, { gap: 3 }), thin('j', 8)]),
  /* no room on either side: once from the left, once from the right */
  street('e5', 'Straight Down', 'noon', 4, [18e6, 9e6], 'Crack a big one once on each side and it drops straight down.', [thin('i', 9, W, 0), thin('g', 8), stay(thin('t', 6)), B('d', 4, 7, W, { gap: 2 }), stay(thin('r', 6, GREY)), thin('j', 8), thin('c', 9)]),
  /* the biggest one of all between two homes: four shells, two from each side */
  street('e6', 'The Tall One', 'sunset', 7, [32e6, 15e6], 'Four cracks, two on each side. One too many on either side and it takes a home with it.', [thin('c', 9, W, 0), B('g', 4, 5, W, { gap: 2 }), stay(thin('t', 6, OLIVE)), B('i', 9, [7, 13, 7], W, { gap: 2, need: 4 }), stay(thin('r', 6)), thin('j', 8), chimney(12)])];
/* streets that are solved but in no menu yet; the tests count them after the others */
export const DRAFTS = [
  /* one paid shell, the rest while things fall, to both sides */
  street('f1', 'Both At Once', 'noon', 1, [38e6, 16e6], 'One shell. The rest are free while something is falling, so work both sides at once.', [thin('i', 8, W, 0), B('j', 4, 6, W, { gap: 2 }), thin('g', 8), stay(thin('t', 6)), thin('r', 8, GREY), B('d', 4, 6, W, { gap: 2 }), thin('a', 9)]),
  /* two to keep: the slim one behind a big neighbour on either side, the big one at the end of the long chain */
  street('f2', 'Last Call', 'sunset', 4, [21e6, 11e6], 'Two to keep. The big one can take a hit, the slim one cannot.', [thin('i', 9, W, 0), B('g', 4, 6, W, { gap: 2 }), stay(thin('t', 6, OLIVE)), B('d', 4, 5, W, { gap: 2 }), chimney(10), thin('r', 7, GREY, 12), thin('j', 8), stay(B('p', 4, 6, WARM, { gap: 2 }))])];
/* area four: fire. A shell above the ground floors sets a building alight. It gives way to any push, and seven seconds later it drops straight down. tools/qa/chain.mjs plays it: 3F lights building 3, W waits until it comes down. Working names */
const four = [
  /* between two homes there is no safe side to push to */
  street('g1', 'Slow Burn', 'noon', 3, [10e6, 6e6], 'Shoot it up high and it burns. A few seconds later it drops straight down.', [thin('i', 8, W, 0), stay(thin('t', 6)), thin('g', 7), stay(thin('r', 6, GREY)), thin('j', 8)]),
  /* a home at each end: the chain has to stop somewhere */
  street('g2', 'Firebreak', 'sunset', 2, [12e6, 7e6], 'A home at each end. Burn a gap, let it come down, then push towards it.', [stay(thin('t', 6, OLIVE, 0)), thin('c', 8), thin('g', 7), thin('i', 7), thin('a', 8), stay(thin('r', 6))]),
  /* straight down by hand takes two shells each, and there are three */
  street('g3', 'One Shell Each', 'morning', 3, [18e6, 9e6], 'Big ones burn as well as small ones. One shell is enough.', [B('j', 4, 5, W, { gap: 0 }), stay(thin('p', 6)), B('g', 4, 7, W, { gap: 2 }), stay(thin('t', 6, OLIVE)), thin('c', 8), thin('i', 9)]),
  /* one side may lean on the big home, the other side needs a gap */
  street('g4', 'Pick A Side', 'noon', 3, [8e6, 5e6], 'The big home can take one hit. The other side needs a gap.', [stay(thin('r', 6, GREY, 0)), thin('j', 8), thin('g', 7), stay(B('p', 4, 6, W, { gap: 2 })), thin('i', 7), thin('c', 7), stay(thin('t', 6))]),
  /* two paid shells: the cracks have to be free ones, while the burnt one comes down */
  street('g5', 'Long Fuse', 'night', 2, [11e6, 5e6], 'Two shells. While a building comes down more are free, but a free one lights nothing.', [stay(thin('t', 6, W, 0)), thin('a', 8), B('g', 4, 5, W, { gap: 2 }), B('j', 4, 5, W, { gap: 2 }), thin('i', 8), stay(thin('r', 6, GREY))]),
  street('g6', 'Fire Line', 'night', 5, [27e6, 14e6], 'Three homes, two halves. Only the big one can take a hit, and only once.', [stay(thin('r', 6, W, 0)), thin('c', 8), B('g', 4, 5, W, { gap: 2 }), thin('j', 8), stay(B('p', 4, 6, W, { gap: 2 })), thin('i', 8), B('d', 4, 6, W, { gap: 2 }), thin('a', 8), stay(thin('t', 6, OLIVE))].map(b => ({ ...b, gap: Math.min(b.gap, 1.6) })))];
/* a street written as text, for the endless ones: a9 is a slim tower with skin a and 9 floors, P6 a big building with skin p, H a smokestack, Y a water tower. 12: in front is open ground in metres (2 when left out), ! after it means it has to stay */
const TINT = { r: GREY, t: OLIVE, f: WARM, b: COOL };
export const rowOf = text => text.split(' ').map(w => { const [, g, k, n, keep] = /^(?:([\d.]+):)?([A-Za-z])(\d*)(!?)$/.exec(w), gap = +(g ?? 2), c = k.toLowerCase(), b = k === 'H' ? chimney(12, gap) : k === 'Y' ? B('w', 3, 9, W, { gap }) : k === c ? thin(c, +n, TINT[c] ?? W, gap) : B(c, 4, +n, TINT[c] ?? W, { gap }); return keep ? stay(b) : b });
for (const s of [...three, ...four, ...DRAFTS]) s.straight = 1; for (const s of four) s.fuse = 1; CHAINS.push(...three, ...four);
/* Rampage: five districts of three streets, the last one of each with a landmark. New fronts: g brick piers and blue glass, i tall gold ribs, j grey bands with the lights on */
const stretch = (row, o) => ({ view: 2, wide: 46, row, ...o }), ramp = (light, row, o) => ({ chain: 1, ramp: 1, name: '', light, bill: [1, 1], s: [stretch(row, o)] }), G = (skin, nx, fl, tint = W, gap = 1.6) => B(skin, nx, fl, tint, { gap });
/* the names of the districts. What the news says about them is in story.js */
export const DISTRICTS = ['Suburbs', 'Old Town', 'Docks', 'Downtown', 'Army Base'].map(name => ({ name }));
/* behind the traffic of the bonus street, one for each district. Seen from above, so nothing taller than six floors is needed */
export const JAMS = [
  { light: 'noon', row: [G('t', 5, 4, OLIVE, 0), G('p', 5, 4, WARM), G('r', 4, 5, GREY), G('p', 4, 4), G('t', 5, 4)] },
  { light: 'morning', row: [G('r', 5, 6, GREY, 0), G('g', 4, 6), G('t', 5, 6, OLIVE), G('p', 4, 5, WARM), G('r', 5, 6, COOL)] },
  { light: 'sunset', row: [G('f', 7, 4, W, 0), G('t', 4, 5, OLIVE), G('f', 6, 5, WARM), G('f', 6, 4, GREY)] },
  { light: 'noon', row: [G('c', 5, 6, W, 0), G('i', 4, 6), G('b', 5, 6, COOL), G('a', 4, 6), G('e', 5, 6)] },
  { light: 'night', row: [G('d', 5, 6, GREY, 0), G('j', 5, 6), G('c', 4, 6), G('g', 4, 6), G('d', 5, 6)] }];
export const RAMPS = [
  ramp('morning', [G('t', 3, 5, OLIVE, 0), G('r', 2, 6, GREY, 1.3), G('p', 4, 3, W, 1.5), G('j', 2, 7, W, 1.8), G('r', 2, 3, COOL, 1.6), G('g', 3, 5, W, 1.3), G('p', 2, 4, WARM, 1.3), G('t', 2, 6, W, 1.3)]),
  ramp('morning', [G('r', 3, 7, GREY, 0), G('p', 2, 3, W, 1.4), G('t', 2, 6, OLIVE, 1.4), G('f', 5, 3, WARM, 1.8), G('g', 2, 5, W, 1.8), G('r', 3, 4, COOL, 1.3), G('p', 2, 6, WARM, 1.3), G('a', 2, 8, W, 1.3)]),
  ramp('noon', [G('j', 2, 7, W, 0), G('p', 3, 5, W, 1.4), G('t', 2, 3, OLIVE, 1.4), B('w', 3, 9, W, { gap: 3 }), G('r', 4, 3, GREY, 3), G('g', 2, 6, W, 1.6), G('t', 2, 4, W, 1.4), G('p', 3, 7, WARM, 1.3)]),
  ramp('noon', [G('p', 3, 4, W, 0), G('r', 2, 6, GREY, 1.2), G('t', 3, 7, OLIVE, 1.4), G('g', 2, 9, W, 1.6), G('f', 2, 3, W, 1.8), G('p', 4, 5, WARM, 1.4), G('j', 2, 6, W, 1.4), G('r', 3, 8, COOL, 1.3), G('t', 2, 9, W, 1.2)]),
  ramp('sunset', [G('r', 3, 7, GREY, 0), G('t', 2, 3, W, 1.4), G('j', 2, 9, W, 1.4), G('k', 5, 3, W, 2), G('p', 2, 9, WARM, 2), G('t', 3, 7, OLIVE, 1.2), G('r', 2, 8, COOL, 1.2), G('p', 4, 6, W, 1.2)]),
  ramp('sunset', [G('f', 3, 5, W, 0), G('p', 3, 7, W, 1.2), G('r', 2, 3, GREY, 1.4), B('g', 6, [6, 10, 6], COOL, { gap: 2.2 }), G('t', 2, 3, OLIVE, 2.2), G('p', 2, 8, WARM, 1.4), G('r', 3, 5, COOL, 1.2), G('t', 2, 7, W, 1.2)]),
  ramp('morning', [G('f', 4, 4, W, 0), G('t', 2, 6, OLIVE, 1.4), chimney(11, 2.4), G('f', 3, 3, WARM, 2.4), G('u', 5, 6, W, 3.5), G('r', 2, 7, GREY, 3), G('p', 2, 3, W, 1.4), G('f', 3, 5, COOL, 1.4)]),
  ramp('storm', [G('t', 3, 5, OLIVE, 0), G('p', 2, 3, W, 1.4), G('j', 2, 8, W, 1.4), G('k', 5, 4, W, 1.4), chimney(11, 2.2), G('f', 3, 6, GREY, 2.2), chimney(11, 2.2), G('f', 5, 4, W, 2.2)]),
  ramp('sunset', [G('r', 2, 5, GREY, 0), G('t', 2, 7, OLIVE, 1.2), G('f', 3, 3, COOL, 1.2), chimney(11, 2.2), B('f', 7, [4, 7, 4], W, { gap: 2.2 }), B('w', 3, 9, W, { gap: 3 }), G('p', 2, 3, W, 3), G('j', 2, 6, W, 1.4)]),
  ramp('noon', [G('b', 3, 7, W, 0), G('r', 2, 4, GREY, 1.4), G('i', 2, 9, W, 1.4), G('e', 2, 7, W, 1.3), G('d', 3, 10, W, 1.4), G('j', 2, 11, W, 1.6), G('p', 2, 3, W, 2), G('c', 5, 10, W, 1.8), G('a', 2, 8, W, 1.3)]),
  ramp('sunset', [G('j', 4, 8, W, 0), G('d', 2, 5, GREY, 1.4), B('g', 4, [8, 11], COOL, { gap: 1.6 }), G('r', 3, 4, GREY, 2.4), B('d', 4, [11, 8], W, { gap: 2.4 }), G('a', 2, 7, W, 1.6), G('j', 2, 9, COOL, 1.4), G('t', 2, 3, OLIVE, 1.4)]),
  ramp('sunset', [G('d', 3, 7, GREY, 0), G('j', 2, 10, W, 1.4), G('r', 2, 3, GREY, 1.4), G('c', 3, 8, W, 1.4), G('g', 2, 11, W, 1.5), G('t', 2, 4, OLIVE, 1.5), G('e', 3, 6, W, 1.4), G('i', 2, 9, W, 1.5), G('p', 2, 3, WARM, 1.4), G('b', 2, 7, W, 1.4)]),
  ramp('night', [G('k', 5, 3, W, 0), G('d', 2, 10, GREY, 1.3), G('f', 2, 3, W, 1.2), G('c', 2, 9, W, 1.2), G('j', 2, 11, W, 1.2), G('e', 2, 9, W, 1.2), G('f', 2, 3, COOL, 1.2), G('d', 2, 10, W, 1.2), G('k', 5, 3, COOL, 1.3)]),
  ramp('stormnight', [G('j', 2, 7, W, 0), G('u', 5, 6, W, 3.5), G('f', 2, 4, COOL, 3), chimney(11, 2.2), G('c', 3, 7, W, 2.2), G('d', 2, 10, GREY, 1.4), G('f', 2, 3, W, 1.4), G('e', 2, 7, W, 1.4), G('j', 2, 9, GREY, 1.2)]),
  ramp('night', [G('d', 2, 6, GREY, 0), G('f', 2, 3, W, 1.2), G('c', 2, 9, W, 1.2), G('e', 2, 5, W, 1.2), B('j', 8, [6, 9, 12, 9], W, { gap: 1.3 }), G('f', 2, 4, COOL, 1.4), G('i', 2, 8, W, 1.2), G('d', 2, 10, W, 1.2), G('b', 2, 6, W, 1.2)])];
/* a street is two or three stretches, one after the other: the robot flattens one, walks on, and the next one comes out of the dust. Written as skin and width : floors : gap before it. `after` comes behind the row above, `before` in front of it, so that a landmark always stands at the end. The first stretch of street 1 stays the row above: the block of the landing is built round it.
   Rules: 8 to 10 buildings (the wet road mirrors ten), 75 to 85 m, at most 200 front bays, slim next to broad, tall next to low, never two of a kind side by side, only skins the district has */
const PAINT = { r: [GREY, COOL], t: [OLIVE, W], p: [WARM, W], f: [W, WARM, COOL], d: [GREY, W], g: [W, COOL], c: [W, COOL], j: [W, GREY] };
const line = text => { const n = {}; return text.split(' ').map(q => { const [a, fl, gap] = q.split(':'), k = a[0], L = PAINT[k] || [W]; return k === 'h' ? chimney(+fl, +gap) : /* the stepped tower that stood at the end of Downtown */ k === 'I' ? B('i', 7, [7, +fl, 7], W, { gap: +gap }) : G(k, +a.slice(1), +fl, L[(n[k] = (n[k] ?? -1) + 1) % L.length], +gap) }) };
/* the giant towers: the last stretch of every district (Jacob, 26 Dec 2026: "work that giant tower in more frequently"). Seven floors to a section (see sink() in building.js), 'j2:6' notation for the houses on its left and right. EYE: where the camera stands and what it looks at, because no roof has to be in the picture here */
const EYE = { eye: [7.5, 39, 10.5] }, giant = (skin, n, tint, left, right) => [...line(left), B(skin, 7, n * 7, tint, { gap: 2.2, secs: 1, giant: n }), ...line(right)];
const TOWERS = [
  giant('j', 3, W, 't2:5:0 r2:3:1.4 p2:6:1.4', 'g2:4:2.2 t2:6:1.4 r2:3:1.4'),
  giant('g', 3, COOL, 'r2:6:0 p2:3:1.4 t2:7:1.4', 'f2:3:2.2 j2:7:1.4 r2:5:1.4'),
  giant('j', 4, GREY, 'f2:4:0 t2:7:1.4 p2:3:1.4', 'r2:5:2.2 f2:3:1.4 t2:6:1.4'),
  giant('i', 4, W, 't2:5:0 d2:7:1.4 r2:3:1.4', 'p2:4:2.2 j2:6:1.4 t2:3:1.4'),
  giant('d', 4, GREY, 'f2:3:0 c2:7:1.4 e2:5:1.4', 'j2:6:2.2 f2:4:1.4 b2:7:1.4')];
/* and one in the Sandbox, to knock over at any time */
SITES.forEach((q, i) => { q.pic ??= i }); SITES.splice(1, 0, { name: 'Giant Tower', row: giant('i', 4, W, 't2:5:0 d2:7:1.4 r2:3:1.4', 'p2:4:2.2 j2:6:1.4 t2:3:1.4'), view: 2, ...EYE, pic: 10 });
const MORE = [
  { after: ['p2:5:0 t3:4:1.3 r2:7:1.3 g2:5:1.4 p3:3:1.5 j2:6:1.6 t2:4:1.3 r3:6:1.3 p2:3:1.3 t2:7:1.3'] },
  { after: ['t2:6:0 r2:4:1.3 p3:6:1.3 g2:7:1.5 r3:3:1.4 t2:5:1.3 a2:8:1.5 p2:4:1.4 f3:3:1.6 r2:6:1.4'] },
  {},
  { after: ['t2:8:0 p2:4:1.2 r3:6:1.2 g2:9:1.4 p2:6:1.3 f3:3:1.5 r2:8:1.4 t3:5:1.2 j2:7:1.4 p2:9:1.2'] },
  { after: ['p3:8:0 r2:5:1.2 t2:9:1.2 k5:3:1.8 g2:7:1.8 r2:3:1.2 p3:6:1.2 t2:8:1.2 j3:5:1.4', 'r4:5:0 p2:8:1.2 g2:6:1.4 t3:9:1.3 f3:3:1.6 j2:8:1.5 r2:4:1.2 p4:7:1.2'] },
  {},
  { after: ['f3:3:0 p2:7:1.3 t2:4:1.3 f3:6:1.4 h1:11:2.2 r2:5:2.2 f3:4:1.4 j2:8:1.4 t2:3:1.3 p3:6:1.3'] },
  { after: ['k5:3:0 f3:6:1.4 r2:8:1.4 h1:11:2.2 f4:4:2.2 t2:7:1.4 p2:3:1.3 f3:5:1.4 j2:8:1.4', 'f4:5:0 p2:7:1.4 u5:5:3.5 f3:3:3 t2:8:1.4 r2:4:1.3 f3:6:1.4 j2:7:1.5'] },
  {},
  { after: ['a2:9:0 d3:6:1.4 r2:3:1.4 i2:10:1.5 b3:8:1.4 j2:5:1.4 c2:11:1.6 p2:4:1.6 e2:9:1.4 g2:7:1.4'] },
  { after: ['e3:9:0 g2:11:1.5 t2:4:1.5 a3:7:1.4 i2:10:1.5 r3:3:1.5 c2:8:1.4 d2:11:1.5 b3:6:1.4', 'd3:8:0 t2:5:1.4 c2:10:1.6 j3:6:1.4 g2:11:1.6 p2:3:1.6 I7:13:1.8 r2:5:1.8'] },
  {},
  { after: ['c2:8:0 f2:3:1.2 j2:10:1.2 k5:3:1.3 d2:9:1.3 e2:6:1.2 f2:4:1.2 b2:11:1.2 i2:7:1.2 d2:8:1.2'] },
  { after: ['e3:6:0 d2:10:1.2 f3:3:1.4 j2:8:1.4 h1:11:2.2 c2:7:2.2 k5:3:1.4 d2:9:1.4 b2:6:1.2', 'd2:9:0 u5:6:3.5 f2:3:3 j3:7:1.4 b2:10:1.3 f3:4:1.3 e2:8:1.2 c2:6:1.2'] },
  {}];
MORE.forEach(({ after = [] }, i) => { RAMPS[i].s.push(...after.map(t => stretch(line(t)))) }); TOWERS.forEach((row, i) => RAMPS[i * 3 + 2].s.push(stretch(row, EYE)));
const pick = a => a[Math.random() * a.length | 0];
/* a new street every time */
export function surprise() { const row = []; let w = 0, high = 0; while (w < 56) { const skin = pick(['p', 'r', 't', 'f', 'f', 'a', 'b', 'c', 'd', 'e', 'g', 'i', 'j', 'k', 'u', 'h']), tall = 'abcdegij'.includes(skin), nx = pick(skin === 'h' ? [1] : skin === 'k' ? [6, 7] : skin === 'u' ? [5, 6, 7] : [3, 4, 5, 6]), gap = !row.length ? 0 : skin === 'u' ? 4 : skin === 'h' ? 2.6 : pick([0, 0, 1, 1.5, 3]), step = tall && nx === 6 && Math.random() < 0.5, fl = step ? pick([[6, 10], [11, 7]]) : skin === 'h' ? pick([9, 10, 11]) : tall ? pick([7, 8, 9, 10]) : pick(skin === 'k' ? [4, 5] : [4, 5, 6, 7]); if (step || skin === 'u' || skin === 'h') high = 1; row.push(B(skin, nx, fl, pick([W, W, GREY, COOL, WARM, OLIVE]), { gap, ...(skin === 'h' ? { nz: 1 } : {}) })); w += nx * 3 + gap } return { row, high } }
/* set a row out along the street, centred on what the player sees */
export function place(row, shift = 0) { const all = row.reduce((n, b) => n + b.nx * 3 + (b.gap || 0), 0); let x = -all / 2 + 1 + shift; return row.map(b => { x += b.gap || 0; const o = { ...b, x }; x += b.nx * 3; return o }) }
/* the rest of the block round a row that place() has set out, for the landing: brick houses on both sides of it and a second row behind the yards, out to `out` metres. The same every time */
export function block(row, out = 104) { let n = 3; const rn = () => { const v = Math.sin(++n * 37.71) * 43758.5453; return v - Math.floor(v) }, any = a => a[rn() * a.length | 0], houses = [], last = row.at(-1);
  const go = (x, to, z) => { const s = Math.sign(to - x); let skin = ''; while ((to - x) * s > 0) { const nx = 3 + (rn() * 3 | 0), was = skin; skin = any([...'prtprtprtg'].filter(k => k !== was)); houses.push({ skin, nx, nz: 3, fl: 3 + (rn() * 3.4 | 0), tint: any([W, W, GREY, COOL, WARM, OLIVE]), x: s > 0 ? x : x - nx * 3, z }); x += s * (nx * 3 + any([0.3, 1.2, 1.6, 2.4])) } return x };
  return { x0: go(row[0].x - 1.6, -out, row[0].z ?? -5), x1: go(last.x + last.nx * 3 + 1.6, out, row[0].z ?? -5), back: go(-out, out, -24), houses } }
/* where the camera stands when a whole street has to be in the picture: far enough back for both ends, closer for a short one. In Rampage it also tips down, so that the police and the army stand well inside the picture and not along its bottom edge: as far as the roofs allow, always far enough to show the road out to ROAD metres, and it steps back when a tall roof would not fit. The game and tools/qa/layout.mjs both use these sums */
export const ROAD = 16;
export function view(D, ramp, aspect = 16 / 9) { if (D.eye) return { y: D.eye[0], z: D.eye[1] * Math.max(1, 16 / 9 / aspect), ty: D.eye[2] }; const w = D.row.reduce((n, b) => n + b.nx * 3 + (b.gap || 0), 0), far = 1.777 / aspect, half = 25 * Math.PI / 180, tall = Math.max(...D.row.map(b => b.skin === 'w' ? 27 : Math.max(...[b.fl].flat()) * 3)); let q = Math.min(1.18, Math.max(D.zoom || 0.74, (w + 6) / 94));
  for (;; q += 0.01) { const y = 13 - (1 - q) * 6, z = (58 * q - 6) * Math.max(1, far) + 5 * Math.max(0, far - 1), ty = 16.5 - (1 - q) * 9; if (!ramp) return { y, z, ty }; /* heights in the picture run from -1 to 1. lift: the tip that puts the tallest roof at v, or the near road at -v */ const at = v => Math.atan(v * Math.tan(half)), roof = v => Math.atan((tall - y) / (z + 5)) - at(v), road = v => at(v) - Math.atan(y / (z - ROAD)); const tip = Math.min(Math.atan((ty - y) / (z + 6)), Math.max(roof(0.5), road(0.62)), Math.max(roof(0.8), road(0.82)), road(0.96)); if (q >= 1.18 || tip > roof(0.92) && tip < at(0.77) - Math.atan(y / (z - 11))) return { y, z, ty: y + Math.tan(tip) * (z + 6) } } }
