# Demo Blaster: Notes

Stage (25 Dec 2026, early): 0.5.0 is public at `/demo-blaster/` (Jacob: "push the update", 23 Dec). Newer versions go to the hidden test page `/demo-blaster/next-look/` (0.20.0 since 25 Dec; CHANGELOG.md says what is newest). `/next/` keeps 0.10.1, the look before the new effects, to compare with. The line with everything is the branch `claude/touchdown` (it contains `claude/look-fx`, `claude/area-three`, `claude/night`, `claude/endless` and `claude/inside`; `wip/gravity-extras` is parked and not in it). Work only in `src/` and `next/` on that branch. Nothing newer than 0.5.0 goes public without Jacob's yes. Assets are shared: add new files, never change one that is live. The public page is in the Showcase since 25 Dec 2026, and its button back stands in the test page too.

**Putting a version on the test page**: `bash tools/testpage.sh <checkout on main> <branch>` stages it and refuses when a public or shared file would change; then commit and push on `main`, and compare the files online with the commit. What it does, on `main`: take the files that are new under `assets sfx fonts lib` from the branch, write its `lib/jss-look.js` as `lib/jss-look-080.js`, copy its `src/` over `next-look/` and point `next-look/main.js` at `jss-look-080.js`, and make `next-look/index.html` from its `next/index.html` (script path, "Test Build" becomes "New Look Test"). Before the commit, check that nothing under `next/ src/ live/ index.html` changes.

**Making it public, only on Jacob's yes for that build** (rehearsed in a scratch copy on 25 Dec 2026, the page came out complete): on a clean `main`, `git merge --no-commit --no-ff claude/touchdown`; three files conflict, `CHANGELOG.md`, `lib/jss-look.js` and `tools/qa/gpu.mjs`, and the branch's version is the right one for all three (no page on `main` loads `lib/jss-look.js` any more); then `node tools/publish.mjs`, look at `git diff --cached --stat`, commit, push, and compare the files online with the commit. It brings the first test page `/next/` up to the same version.

## Brief (Jacob, 22 Dec 2026)
"Another Lightgun game based around building/city demolition. Shots blast holes in buildings and roads, making craters and causing explosions."

## Theme (Jacob, 23 Dec 2026)
"WOw i love this. it's reminding me of the rampage arcade games." He wants more destruction and more arcade shooter mechanics. Theme, his idea: **"Giant alien robot?"** The player is the robot, seen from inside its head with an arm cannon in view. One trigger, no clock.

**No enemies.** An army (tanks, gunships, rockets, armour) was built and removed the same day: "No no we are turning this into the defense game, back off the enemies" (Jacob, 23 Dec 2026). Bunker Zero is the defense game. Get the arcade feel from destruction.

**A sandbox, not combat (Jacob, 23 Dec 2026, Review 1):** "This feels more like a sandbox game not a combat game, lets go with that." No power-ups, no explosives on the road ("just cars and other city objects that can be destroyed"), "multi-level demolition scenarios across various building types and other play modes", "some time spent on each level". He loved the topple into the neighbour. All background buildings must share one quality.

**Rampage has an army again (Jacob, 24 Dec 2026):** "lets expand rampage mode even further, let it resemble the rampage video game. more buildings, unique animations, small police and military sprites attacking and being destroyed. blowing up a building from only the bottom feel cheap, it should take more blasts like in the arcade game. can we build the story and progression through the levels like rampage?" The army is only in Rampage Run; jobs, Chain Reaction and the free sandbox stay without enemies. New work there adds things to break, not more defence. The day before he had said to ignore earlier objections when ideas come up again.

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
- **Area three (0.14.0): a building that has to stay** (`keep`). Only shells that were paid for can hurt it, a neighbour's fall cracks it once, a second hit loses the street. Its windows are lit (`LAMP` shader, `aLit`, `douse`, `powerCut`), so it reads without a label. From here on `RULE.straight`: a big one cracked as often on its left as on its right drops straight down, touches nobody and pays three times (`b.hits`, `even()`, `b.plumb`). `need` on a building in `sites.js` sets its own number of cracks (The Tall One: four). Streets, plans and star limits: `claude/chain-reaction-areas.md`.
- `node tools/qa/streetmath.mjs [street|all]` lists every winning plan from the rules alone in a second, and says whether the usual habit still works. Confirm the winners with `chain.mjs`.

## Rampage Run (0.12.0, rebuilt in 0.13.0)
- Streets are `RAMPS` in `sites.js`: five `DISTRICTS` of three, the third with a landmark. Each row has 8 to 10 buildings on 70 to 85 m (0.20.0; three drafts were drawn and measured, and the best of each kept). Jacob on 25 Dec 2026, about the 3 to 5 there were before: "the 4 buildings look sparce in the clip, what happened to the more buildings plan from rampage mode?" Keep them full: slim next to broad, tall next to low, at most about 200 front bays a street for the speed. `src/run.js` holds the run (`newRun`, `district`, `round`, `offer`, `take`, `rules`): upgrades, armour, how tough a lap is.
- **Stretches** (0.21.0): a street is one to three rows, `RAMPS[k].s`. The rows of 0.20.0 are written out in `RAMPS`, the others in `MORE` just below it (skin and width : floors : gap). `more()` is true while rows are left: then `judgeChain()` calls `march()` (the walk out), `arrive()` builds the next row under the dust, `breather()` in `run.js` mends some armour and lets the army ease off, and `walkIn()` brings it into the picture. One street is still one `RUN.k`: one bill, one upgrade, one film, one step in the save. `BREATH` and `LEAST` are the dials for a beginner. Tests: `STRETCH=n` for `eachstreet.mjs`, `ONLY=5.2` for `rampsim.mjs`, `__cd.stretch(n)` on the page.
- **The giant tower** (0.21.0): `giant: 4` on a building in `sites.js`, the second stretch of street 12. `sink()`, `stepSink()`, `seat()` and `finale()` in `building.js`: only the `SECT` floors from `b.live` up count, three hits a section (four on later laps). A section that is done for crushes its `BAND` worst floors, and then the floors above get new numbers, so all other rules see an ordinary tower three floors shorter. At the end `fall.js` lets it go over in one piece (`giant`, `GI`). `CLIMB` and `STEPS` in `main.js` move the camera, the light for the shadows and the haze; `ARMY.up` keeps the road quiet while the robot looks at the upper floors. Whatever aims at a building in a test asks `span(b)` which heights count.
- **Damage grid** (`RULE.zones`, `building.js`): a building is a grid of parts, up to 4 by 4 (`zoneAt`, `parts`). A fresh part counts 1, an open one 0.25, and `need()` is about 62% of the grid plus one a lap. A building two bays wide is a single column of four parts (0.20.0): three shells, four from the second lap on. With three floors it has two parts and takes two. The blast of a shell opens only the house it hit (`only` in `boom()`): the gaps are 1.2 to 3 m, and a hole next door would look like a part that counts. `goDown()` picks the way it goes: even hits drop it, one side topples it, an open middle row lets the top come down on the rest. `bare()`: with nothing left of the ground floor it comes down anyway. Shooting only low costs about twice the shells.
- **Army** (`src/army.js`): people, cars, rooftop gunners, helicopters, tanks. They come in from beyond the picture (`edge`), shoot from cover, and run for it when the last building goes (`fleeArmy`). They hurt through `hurt()` in `main.js`; armour carries over from street to street.
- **Camera:** `walkIn()` and `travel()` bring the robot in out of the dust (it looks up at a landmark first), `lean()` follows the sight softly, `slump()` is the end. The step bob and shake follow the Screen Shake switch, and players whose system asks for less motion start with both off.
- **Story**: Wrong Address (Jacob, 25 Dec 2026). The draft that was not chosen is in `claude/missing-parts-story.md`. `news()` shows a headline before each district over the player's own helicopter picture (`photo()`), `laps` has the later rounds, and each district's `end` is the last headline on the results. Since 0.19.0 all words are in `story.js`.
- **Balance** (0.20.0): `node tools/qa/page/howfar.mjs 200 16 0.08 0.12 2 8` plays whole runs through the real page with a beginner (one shell every 2 s, one in eight at units). On the 0.20.0 rows that beginner fell on street 1 in half the runs, so a run starts at heat -2 and can go down to -3 (`run.js`). `eachstreet.mjs` plays one street at a time and counts time, shells, armour, props, fires and what falls at once. Run both after every change to the rows or the army.
- `node tools/qa/rampsim.mjs [tough 0-3] [skill 0-1] [low]` plays all fifteen streets without a graphics card and reports a building that counts as down but still stands. `armysim.mjs` does the same for the army.

## Broad Buildings (0.13.0)
More than four bays wide is too broad to lean over in one piece: the columns give way one after another from the low side (`wave` in `fall.js`), and the upper floors stop being held after that. Before this fix a landmark hit on one side counted as down and kept standing.

## Collapse Film (0.14.0)
`cine()` cuts to the road in front of the last building of a street and slows the moment down (`slowed()`); a new pull of the trigger ends it after half a second. Aim is never taken away while something can still be shot, so it does not start either while a vault or a power unit in an open room is still there to take. `panTo()` turns the view a little along a chain. Setting: Film Camera (`cine`; until 0.18.0 it was called Collapse Camera).

## Landing, Lift-Off And Storms (0.19.0)
- **Films** (`drop.js` has the sums, `DROP` in `main.js` draws them): `enter()` starts the first street of every lap with the robot coming down. The long way (`FULL`, with the card) plays until it was seen to its last line or skipped twice; then the store key `landed` holds the name of that story and the short one plays. Another story starts with the long way again. `film(2, RISE, STORY.up, then)` is the way up after the last district's bonus street. A pull of the trigger skips to the landing, or to the end of the way up. `TR.t` stays at 0 while one runs, so everything that waits for the robot to walk in waits for this too. The sight comes back `FREE` seconds after the landing, and a pull counts from then on. Sounds of a film go through `dropSound()`: a page that opens stops them, and they go on from the right place. Film Camera switched off in the middle ends the film.
- **Above the clouds** (`aloft.js`): the sea of clouds is one sheet over the whole screen. Its shader walks a ray into a height map of piled round heaps, which the graphics card makes once behind the loading screen (`pile()`: 1024 points for 1500 metres, repeats without a seam). The same sheet draws the heat of coming in: orange streaks from below. Sparks are normal effects. The light up there is fixed, because the long way down only ever leads to the first street. The city is not drawn while the robot is above the clouds. `#heat` is only the glow of the engines on the way up. Nothing of all this is drawn outside a film.
- **The city that is only scenery** (`far.js`, 0.20.0): the towers behind the street are always there. `REST` is the rest of the city, `NEAR` the houses and the car park on the robot's own side of the street (only on the way down) and `HAZE` a wall of haze round the eye up to the horizon; they only show during a film (`farShow`). Two halves of a city block are moved up to the ends of what stands in the street (`farEnds`). Round the landing street stand real brick houses: `block()` in `sites.js` sets them out, `scenery()` in `building.js` builds their fronts, sides and roofs at the end of the instanced lists, and `bareStreet()` leaves them out again under the flash of the landing, by count, so it costs nothing in play.
- **Words**: all of them are in `story.js`: headlines, endings, later laps and both cards. The story is Wrong Address, chosen by Jacob on 25 Dec 2026. Its words are his call too.
- **Storms**: `LIGHT.storm` and `LIGHT.stormnight` in `sites.js`; `rain.js` has the rain, the lightning and the thunder, `ground.js` the wet road (`WET`): `mirror()` tells it which houses still stand, in what paint, and where the lamps are, and the road shows them upside down. `lapLight()` gives every later lap other weather. Rain and drops are one draw call each. With Screen Shake off a bolt flashes once, softly.
- Tests switch the films off (`cap60` in `gpu.mjs` sets `window.__nofilm`). `tools/qa/touch.mjs` is the one that films them: `ONLY=down,up,storm,look,all,road,wide,cost`. `all` takes every Rampage street as the player first sees it.
- **The game as a new player meets it**: `tools/qa/newbie.mjs`, films on, real pointer: `ONLY=first` takes a picture of every screen up to the second run, `pad` plays with a controller, `saves` closes the page and opens it again, `long` plays eight minutes and prints what a frame costs street by street. It runs at 30 frames a second, so the card idles at half its speed: only compare the end with the start (0.19.0: 13 ms and 12.8 ms over 36 streets). For real speed there is `latespeed.mjs`: `START=66 ONLY=live node tools/qa/latespeed.mjs 13` runs free at 1080p in bursts of under a second (0.19.0: about 120 fps on a burning storm street, 98 to 110 while the row falls, single frames up to 33 ms).
- **The same game without a graphics card**: `tools/qa/page/` runs the real `main.js` on a pretend page with a fake clock, a whole run in a minute. `films.mjs` follows the landing, the lift-off and the storms frame by frame, `whole.mjs` plays runs and reports anything that hangs, `doors.mjs` the bonus street, `skies.mjs` the two late skies on a slow line, `inside.mjs` the things in the rooms, `wrecks.mjs` how wrecks come to rest. Run them after every change to the rules or the films, before a test on screen. They are still node programs, so the memory limit of the machine counts for them too.

## Lighting (0.13.0)
`lib/jss-look.js` 0.8.0 (softer glow) and `lib/jss-light.js` (patches of firelight on walls and rubble, `src/light.js`), both from the studio's lighting session. Jacob said yes to them for the test page only.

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

Since 0.13.0 (all through `card.mjs`: one browser on the laptop, 80 C, 10 minutes, never while Jacob is at the laptop):
- `fullrun.mjs` plays a Rampage Run and films it (`ONLY=run,walk,units,rubble`), `cards.mjs` takes the card pictures, `menus.mjs` goes through every screen and prints the real download size for `LOAD_BYTES`, `homes.mjs` plays area three with a real pointer, `latespeed.mjs` measures a late street uncapped at 1080p.
- `together.mjs` runs several of the film tests in one browser, which takes one turn in the laptop's test line instead of four. Start it alone in its message: the gate counts every test command, and a second one beside it can use up the turn.
