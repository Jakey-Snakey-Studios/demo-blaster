# Demo Blaster: Notes

Stage: 0.6.0 is on the test page (23 Dec 2026). 0.5.0 is public at `/demo-blaster/` since 23 Dec 2026 (Jacob: "push the update"). The test page is `/demo-blaster/next/`. The public page is `index.html` with its code in `live/`; the test page is `next/index.html` with its code in `src/`. Work only in `src/` and `next/`; after his OK, `node tools/publish.mjs` copies them to the public page. Assets are shared: add new files, never change one that is live. Not in the Showcase.

## Brief (Jacob, 22 Dec 2026)
"Another Lightgun game based around building/city demolition. Shots blast holes in buildings and roads, making craters and causing explosions."

## Theme (Jacob, 23 Dec 2026)
"WOw i love this. it's reminding me of the rampage arcade games." He wants more destruction and more arcade shooter mechanics. Theme, his idea: **"Giant alien robot?"** The player is the robot, seen from inside its head with an arm cannon in view. One trigger, no clock.

**No enemies.** An army (tanks, gunships, rockets, armour) was built and removed the same day: "No no we are turning this into the defense game, back off the enemies" (Jacob, 23 Dec 2026). Bunker Zero is the defense game. Get the arcade feel from destruction.

**A sandbox, not combat (Jacob, 23 Dec 2026, Review 1):** "This feels more like a sandbox game not a combat game, lets go with that." No power-ups, no explosives on the road ("just cars and other city objects that can be destroyed"), "multi-level demolition scenarios across various building types and other play modes", "some time spent on each level". He loved the topple into the neighbour. All background buildings must share one quality.

## Pillars
1. Everything you hit breaks where you hit it.
2. The pieces are the real thing: wall chunks, floor slabs, asphalt plates. No generic cubes.
3. One trigger. Hold it and the city comes apart.
4. Big finishes: undermine a building and it comes down.

## Name
Demo Blaster (Jacob, 23 Dec 2026). Working title was City Demolition. A quick web search found no game with exactly this name.

## Past Complaints And The Answer Here
| Complaint | Here |
|---|---|
| Falls are stiff (Review 2) | Every room falls on its own; joints snap (0.6.0) |
| Missing wall is too clean (Review 2) | Torn edges, grime, painted rooms, steel rods (0.6.0) |
| "What is it?" (building site, Review 2) | Crane, scaffolding, mixer, digger, materials (0.6.0) |
| Debris is red cubes | Each flying piece is the exact chunk that left the wall, with its own paint and brick core |
| Too many controls | One trigger |
| Recycled look | Daylight brownstone street. Own fonts since 0.5.0: Gasoek One and Asap Condensed |
| Synthetic sound | Recorded Sonniss explosions and debris only; no music yet |
| Stutter | Every chunk type, blast and wreck material is drawn once behind the loading screen |

## How The Destruction Works
- `tools/blender/fracture.py` breaks Poly Haven facade bays into 25 Voronoi chunks each (skin + 34 cm masonry core, window openings kept) and writes `assets/apartment.glb` plus the break points in `apartment.json`.
- `src/building.js`: bays are instanced; each carries a 32-bit mask of missing chunks that the vertex shader reads (colour and shadow pass), so damage adds no draw calls. Shots are tested against the break points, not the mesh.
- `src/debris.js`: flying and settled chunks in BatchedMesh, at most 2,000 pieces. The oldest go first.
- `src/ground.js`: the street is one deformable sheet with craters, torn asphalt and rubble heaps.
- **What holds it up** (`building.js`, 0.4.0): each building is split into sections. A section fails at the floor where its front columns are dead (5 of 7 pieces gone, 4 on Easy) and its front wall is mostly open. Everything above falls as one `part`; the floors below stay. A heavy part crushes the stump. The last section standing topples towards the gap, or towards the side that was shot out. Columns behind a closed wall barely take damage, and a live column has a wide invisible target so a light gun can hit it.
- **How it falls** (`fall.js`, 0.6.0): each room (one bay, one floor) is a stiff box with four corners, joined to its neighbours by joints that snap. The failing floor gives way first where it was shot (`hurt`). A tipping part hangs on at its far edge until it leans about 20 degrees (`held`). Rooms that land hard or carry too much crush; hard ones stay as wreckage (`keepWreck`). `building.js` turns that into pictures (`pose`, `thin`, `tear`). There are no graphics in `fall.js`, so `sim.mjs` tests it.
- **Careful Now stays fair:** a part with more than 5 m of open ground before a building that must stay comes straight down (`spare`).
- **Building sites** (`yard.js`): `dress()` adds the scaffolding, machines and materials to every `u` building; a crane stands beside it when the gap before it is 3.5 m or more. The models come from `tools/blender/site.py`, then `tools/fixglb.py` for pictures Blender could not save.
- Roof tanks, furniture and deck cars ride the falling part (`ride()` in `main.js`), then tumble on their own.

## Play (0.4.0)
`src/sites.js` holds everything there is to knock down: `SITES` (sandbox), `JOBS` (goals: level it, `keep`, `limit`), and `surprise()`. Skins: p r t apartments, f factory, a to e towers, k parking garage, u building site, h smokestack. A list of floors such as [6, 12, 6] makes a stepped tower.

## Chain Reaction (0.9.0)
- `CHAINS` in `sites.js` holds the streets; they sit after `JOBS` in `ALL` (main.js), so street 1 is job index 10. `chained()` is true while one is on, and `RULE.chain` switches the rules in `building.js`: `crack()`, `need()`, `loose()`, `sideOut()`, `meet()`.
- Round: `judgeChain`, `finishChain`, `bill()`, `mark`/`stepMarks` (labels) in `main.js`. Free fire while `moving()`.
- Test without a graphics card: `node tools/qa/chain.mjs 14 random`, or `node tools/qa/chain.mjs 3 plan 2R,3R,5R,0R` (building index and side). Every street must be clearable in one chain from a plan, and random play should end with chains of 2 or 3. `chainplay.mjs` plays it for real.
- He said yes to more streets (23 Dec 2026). Area one is six streets (0.10.0). The plan: about 30 in six areas, each area adding one new thing to knock over and ending in a landmark.
- `street(id, name, light, shells, [three stars, two stars], brief, row)` in `sites.js`. The id is the save key, so streets can move; The Long Street keeps id 10 from 0.9.0. Set the star limits from `node tools/qa/solve.mjs`: three stars should need the whole street in one chain, two stars about half.
- "Crack every big one, then push the end" solves most rows, so each street needs its own twist (gaps, too few shells, a landmark). Check that with solve.mjs.
- `tools/qa/streets.mjs 0:0R 3:0R:1,2` plays streets for real, and PICS=1 takes the card pictures (`assets/ui/street<n>.webp`). Two streets a run at most, or the card reaches 85 C.
- `src/tower.js` is the water tower (skin w): a one-piece landmark in `BLD` with no rooms. `fail()` hands it to `ON.tip`, and `knock()` is how it pushes what it lands on.

## Cannon (0.8.0)
- `shoot()` in `main.js` is the main weapon (tool `cannon`, saved under `gun`). Two blasts per hit: r 2, then r 3.1 with heavy 1.5 after 0.07 s. RATE 0.62 s. Recoil is `REC` in `frame()`; Screen Shake Off cuts it to a third. Looks: `cannonMuzzle`, `shell`, `cannonHit` in `fx.js`. No rings, and the barrel flash stays small so the hit is the brightest thing.
- The Gravity Beam extras (grow, catch, push over, ammo types) are parked on the branch `wip/gravity-extras`; Jacob did not like them.

## Gravity Beam (0.7.0)
- `src/grav.js`: `trigger()` grabs, or throws if something is held; `stepGrav()` moves what is held or in flight; `land()` is the hit; `berth()` picks where it floats so it never covers the aim. `initGrav()` gets what it needs from `main.js`.
- `pull()` in `building.js` takes a room (front, trim, floor, ceiling, nearest column) as one `cell`. Pulled pieces have `part` set, so `load()` counts them as gone and the building fails by its normal rules. Furniture and cars on it ride along through `ride()`.
- Throws are counted, grabs are not. `throws` and `most` in `sites.js` are the beam's star and shot limits; `par` and `limit` are the laser's. Bests are saved apart (`b` and `bg`), stars are shared.
- **Star limits come from `tools/qa/sim_casual.mjs`** (ERR=1 WILD=.5, eight runs a job), about 0.85 of the middle result, never from the perfect-aim bot. The live game needs more throws than the simulation (bot, live against simulated: First Swing 7/6, Domino Run 9/2, Under Construction 33/19), so the beam limits sit about a quarter higher or more.

## Menus (0.5.0)
- All screens are in `next/index.html`; the logic is in the menus part of `src/main.js` (`show`, `back`, `brief`, `finish`, `settings`). 1rem follows the screen size.
- The title picture is rendered by `tools/blender/title.py` (Blender 5, Cycles). The pictures in `assets/ui` are photos of the game: `site0-7` and `job0-7`, in the order of `sites.js`. Retake them when a site changes.
- `near()` in `main.js` (0 to 1) is how close a part is to falling; the outline at the top left shows it.
- A panel ignores clicks for its first 0.45 s, so test scripts must wait that long.

## Measured (22 Dec, headless Edge, RTX 4060, 1920x1080, full bot playthroughs)
- About 6 ms median, 12 ms at the 95th percentile, 12 to 19 ms at the 99th; single worst frames 60 to 82 ms, not yet traced.
- 0.2.0 (23 Dec, 960x540, capped at 60): bot finishes Normal in 46 to 50 shots, 32 to 33 s a street (0.1.0: 9 to 12 s). A second pass after the street-end fix finished all three again (48 and 74 shots on Normal, 27 on Easy) but had stalls up to 715 ms and one 32 s load. Other sessions were on the GPU that morning; not proven to be the cause. Repeat on an idle machine.
- Load about 5.6 s with an empty shader cache.
- An early run showed a freeze of about 0.5 to 0.7 s. It has not come back since audio decoding moved into loading, but that cause is not proven.
- "Target crashed" in test output means the script's time limit killed the browser, not a game crash.

## Tests
`node tools/qa/sim.mjs [easy] [job numbers]` plays every job with no graphics card in seconds: use it to tune pace and to check every job can be won. `film.mjs` makes filmstrips.
`grav.mjs <site>` grabs and throws one of each thing and takes pictures; `TOOL=beam node tools/qa/run.mjs <job>` plays a job with the beam. COOL=1 runs either at 1280x720 and 30 fps, for a hot card (60 fps at full size reached 85 to 89 C on 23 Dec).
All of them go through `tools/qa/gpu.mjs`: 60 fps cap, shared *-gpu.lock, stop at 85 C. `node tools/qa/run.mjs <street> [easy]` plays a street; `shot.mjs` takes stills; `clip.mjs` records.
